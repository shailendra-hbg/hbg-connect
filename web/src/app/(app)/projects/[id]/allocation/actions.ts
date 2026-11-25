"use server";

/* supplier-allocation.php → Allocate Supplier / edit: saves the allocation and logs each changed field. */

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, allocationChanges, surveys, surveySuppliers, suppliers } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { errorState, parseForm, zf, type ActionState } from "@/lib/actions";
import { checkAllocationTotal } from "@/lib/allocation";
import { ALLOCATION_STATUSES, PRIORITY_LABEL } from "@/config/options";
import { titleCase } from "@/lib/utils";

const schema = z.object({
  surveyId: zf.int(1),
  supplierId: zf.int(1),
  status: zf.oneOf(ALLOCATION_STATUSES),
  cpi: zf.num(0),
  allocationPct: z.coerce.number().int().min(0, "Enter a percentage from 0 to 100").max(100, "Enter a percentage from 0 to 100"),
  priority: z.coerce.number().int().min(1).max(3),
  dailyCap: zf.int(0),
  maxCompletes: zf.int(0),
  qualityThreshold: z.coerce.number().min(0, "Enter a score from 0 to 100").max(100, "Enter a score from 0 to 100"),
  startDate: zf.date(),
  endDate: zf.date(),
  notes: zf.optStr(500),
  changeReason: zf.optStr(300),
}).refine((d) => !d.startDate || !d.endDate || d.endDate >= d.startDate, { message: "End date must be after start date", path: ["endDate"] });

const MESSAGES: Record<string, string> = { surveyId: "Select a survey", supplierId: "Select a supplier", cpi: "Enter the supplier CPI", dailyCap: "Enter the daily traffic cap", maxCompletes: "Enter the total traffic cap" };

/* the fields shown in Recent Allocation Changes */
const num = (n: number) => n.toLocaleString("en-US");
const TRACKED: [string, (a: z.infer<typeof schema>) => string][] = [
  ["Allocation Status", (a) => titleCase(a.status)],
  ["Allocation %", (a) => `${a.allocationPct}%`],
  ["Supplier CPI", (a) => `$${a.cpi.toFixed(2)}`],
  ["Priority", (a) => PRIORITY_LABEL[a.priority]],
  ["Daily Cap", (a) => num(a.dailyCap)],
  ["Total Cap", (a) => num(a.maxCompletes)],
  ["Quality Threshold", (a) => a.qualityThreshold.toFixed(1)],
];

export async function saveAllocation(projectId: number, allocationId: number | null, _: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const user = await assertPermission("surveys");
    const p = parseForm(schema, fd);
    if (p.state) {
      for (const k of Object.keys(p.state.fieldErrors ?? {})) if (MESSAGES[k]) p.state.fieldErrors![k] = MESSAGES[k];
      return p.state;
    }
    const { changeReason, ...data } = p.data;
    const [sv] = await db.select({ code: surveys.code }).from(surveys).where(and(eq(surveys.id, data.surveyId), eq(surveys.projectId, projectId)));
    if (!sv) return { error: "Please fix the highlighted fields.", fieldErrors: { surveyId: "Survey not found in this project" } };
    const [sup] = await db.select({ name: suppliers.name, status: suppliers.status }).from(suppliers).where(eq(suppliers.id, data.supplierId));
    if (!sup) return { error: "Please fix the highlighted fields.", fieldErrors: { supplierId: "Supplier not found" } };

    let id = allocationId;
    let changes: { field: string; previousValue: string | null; newValue: string }[];
    if (id) {
      const [before] = await db.select().from(surveySuppliers).where(eq(surveySuppliers.id, id));
      if (!before) return { error: "Allocation not found." };
      const prev = { ...data, ...before, status: before.status as (typeof ALLOCATION_STATUSES)[number], changeReason };
      changes = TRACKED.map(([field, f]) => ({ field, previousValue: f(prev), newValue: f(p.data) })).filter((c) => c.previousValue !== c.newValue);
      if (changes.length && !changeReason) return { error: "Please fix the highlighted fields.", fieldErrors: { changeReason: "Enter a reason for this change" } };
      /* survey and supplier stay fixed on an existing allocation */
      const { surveyId: _s, supplierId: _p, ...rest } = data;
      void _s; void _p;
      await db.update(surveySuppliers).set(rest).where(eq(surveySuppliers.id, id));
    } else {
      if (sup.status !== "active") return { error: "Only active suppliers can be allocated.", fieldErrors: { supplierId: "Supplier is not active" } };
      const [dup] = await db.select({ id: surveySuppliers.id }).from(surveySuppliers).where(and(eq(surveySuppliers.surveyId, data.surveyId), eq(surveySuppliers.supplierId, data.supplierId)));
      if (dup) return { error: "This supplier is already allocated to the survey.", fieldErrors: { supplierId: "Already allocated to this survey" } };
      [{ id }] = await db.insert(surveySuppliers).values(data).$returningId();
      changes = [{ field: "Allocation Status", previousValue: null, newValue: titleCase(data.status) }, { field: "Allocation %", previousValue: null, newValue: `${data.allocationPct}%` }];
    }
    if (changes.length) {
      await db.insert(allocationChanges).values(changes.map((c) => ({ ...c, allocationId: id!, surveyId: data.surveyId, supplierId: data.supplierId, userId: user.id, reason: changeReason ?? "New allocation" })));
    }
    const total = await checkAllocationTotal(user.id, data.surveyId);
    await audit(user.id, "updated", "survey", data.surveyId, `${allocationId ? "updated" : "allocated"} ${sup.name} at ${data.allocationPct}% / ${data.status} (total ${total}%)`);
  } catch (e) {
    return errorState(e);
  }
  revalidatePath(`/projects/${projectId}`, "layout");
  return { ok: true };
}
