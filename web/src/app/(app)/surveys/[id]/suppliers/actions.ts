"use server";

/* supplier-eligibility.php: Save Allocations (approved suppliers, exclusions and allocation rules;
   versioned, audited, and logged to allocation_changes for Supplier Allocation). */

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, allocationChanges, surveys, surveySuppliers, surveySupplierExclusions } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { errorState, type ActionState } from "@/lib/actions";
import { CONFIG_READ_ONLY } from "@/config/survey-config";
import { allocationRulesOf, eligibility, eligibilityChanges, type EligibilityState } from "@/config/eligibility";
import { eligibilityStateOf } from "./state";

const whole = (v: unknown, min: number, max = Number.MAX_SAFE_INTEGER) => v !== "" && Number.isInteger(Number(v)) && Number(v) >= min && Number(v) <= max;
/* same field names as Supplier Allocation's Recent Allocation Changes */
const FIELD_LABEL: Record<string, string> = { status: "Allocation Status", allocation: "Allocation %", CPI: "Supplier CPI", priority: "Priority", "traffic cap": "Traffic Cap", "daily cap": "Daily Cap", "quality threshold": "Quality Threshold", "start date": "Start Date", "end date": "End Date" };
const orNull = (v: number | "") => (v === "" ? null : Number(v));

export async function saveAllocations(id: number, _: ActionState, fd: FormData): Promise<NonNullable<ActionState> & { version?: number }> {
  try {
    const user = await assertPermission("surveys");
    const [s] = await db.select().from(surveys).where(eq(surveys.id, id));
    if (!s) return { error: "Survey not found" };
    if (CONFIG_READ_ONLY.includes(s.status)) return { error: `A ${s.status} survey cannot be edited.` };
    if (Number(fd.get("version")) !== s.allocationVersion) return { error: "Someone else saved this survey first. Reload to see their changes." };
    const note = String(fd.get("note") ?? "").trim();
    if (!note) return { error: "Please fix the highlighted fields.", fieldErrors: { note: "Add a short note for the allocation history." } };

    const b = JSON.parse(String(fd.get("payload") ?? "{}")) as EligibilityState;
    const cur = await eligibilityStateOf(s);
    const sup = new Map(cur.suppliers.map((x) => [x.id, x]));
    const nameOf = (sid: number) => sup.get(sid)?.name ?? `Supplier ${sid}`;
    const rules = allocationRulesOf(b.rules);
    if (!["percent", "priority"].includes(rules.mode) || !whole(rules.margin, 0, 100) || !whole(rules.quality, 0, 100)) return { error: "Check the allocation rules." };
    const excludedIds = b.excluded.map((x) => x.supplierId);
    for (const a of b.alloc) {
      const x = sup.get(a.supplierId);
      if (!x) return { error: "Unknown supplier." };
      if (excludedIds.includes(a.supplierId)) return { error: `${x.name} is excluded and cannot be approved.` };
      if (!(Number(a.cpi) > 0)) return { error: `Enter a CPI above 0 for ${x.name}.` };
      if (!whole(a.pct, 0, 100)) return { error: `Allocation for ${x.name} must be 0 to 100%.` };
      if (!whole(a.priority, 1, 3)) return { error: `Priority for ${x.name} must be 1, 2 or 3.` };
      if ((a.cap !== "" && !whole(a.cap, 0)) || (a.daily !== "" && !whole(a.daily, 0))) return { error: `Caps for ${x.name} must be whole numbers.` };
      if (a.start && a.end && a.end < a.start) return { error: `End date is before start date for ${x.name}.` };
      /* a new supplier must pass the eligibility check */
      if (a.id.startsWith("new") && !eligibility(x, cur.facts, rules, false, cur.clientBlocks.find((c) => c.supplierId === x.id)?.reason).ok) return { error: `${x.name} is not eligible for this survey.` };
    }
    if (new Set(b.alloc.map((a) => a.supplierId)).size !== b.alloc.length) return { error: "Each supplier can be added once." };
    if (b.excluded.some((x) => !x.reason?.trim())) return { error: "Add a reason for each exclusion." };

    const next = { alloc: b.alloc, excluded: b.excluded, rules };
    const changes = eligibilityChanges(cur.state, next, nameOf);
    if (!changes.length) return { error: "No changes to save." };
    const version = s.allocationVersion + 1;
    await db.transaction(async (tx) => {
      const keep = b.alloc.filter((a) => !a.id.startsWith("new")).map((a) => Number(a.id));
      const gone = cur.state.alloc.filter((a) => !keep.includes(Number(a.id))).map((a) => Number(a.id));
      if (gone.length) await tx.delete(surveySuppliers).where(and(eq(surveySuppliers.surveyId, id), inArray(surveySuppliers.id, gone)));
      for (const a of b.alloc) {
        const row = {
          status: a.status, cpi: Number(a.cpi), allocationPct: Number(a.pct), trafficCap: orNull(a.cap), dailyCap: Number(a.daily || 0), priority: Number(a.priority),
          qualityThreshold: a.quality === "" ? rules.quality : Number(a.quality), startDate: a.start ? new Date(a.start) : null, endDate: a.end ? new Date(a.end) : null,
        };
        if (a.id.startsWith("new")) await tx.insert(surveySuppliers).values({ surveyId: id, supplierId: a.supplierId, ...row });
        else await tx.update(surveySuppliers).set(row).where(and(eq(surveySuppliers.id, Number(a.id)), eq(surveySuppliers.surveyId, id)));
      }
      await tx.delete(surveySupplierExclusions).where(eq(surveySupplierExclusions.surveyId, id));
      if (b.excluded.length) await tx.insert(surveySupplierExclusions).values(b.excluded.map((x) => ({ surveyId: id, supplierId: x.supplierId, reason: x.reason.trim().slice(0, 300), createdBy: user.id })));
      await tx.update(surveys).set({ excludedSuppliers: excludedIds.join(",") || null, allocationRules: rules, allocationVersion: version }).where(eq(surveys.id, id));
      /* field-level changes also feed Supplier Allocation's Recent Allocation Changes */
      const byAlloc = new Map(cur.state.alloc.map((a) => [a.supplierId, Number(a.id)]));
      const logged = changes.filter((c) => c.supplierId && byAlloc.has(c.supplierId) && c.field);
      if (logged.length) await tx.insert(allocationChanges).values(logged.map((c) => ({
        allocationId: byAlloc.get(c.supplierId!)!, surveyId: id, supplierId: c.supplierId!, field: (FIELD_LABEL[c.field!] ?? c.field!).slice(0, 40), previousValue: c.from.slice(0, 60), newValue: c.to.slice(0, 60), userId: user.id, reason: note.slice(0, 300),
      })));
    });
    const list = (k: "from" | "to") => changes.map((c) => `${c.label}: ${c[k]}`).join("; ");
    await audit(user.id, "updated", "survey", id, `saved supplier allocations v${version} (${changes.length} change${changes.length > 1 ? "s" : ""}): ${note}`, { previous: list("from"), next: list("to") });
    revalidatePath(`/surveys/${id}`, "layout");
    revalidatePath(`/projects/${s.projectId}/allocation`);
    return { ok: true, version };
  } catch (e) {
    return { ...errorState(e) };
  }
}
