"use server";

/* supplier-allocation.php: edit one allocation, or pause / resume / change CPI on several. Every field change is written to
   allocation_changes (the survey's allocation history) and the Audit Log; the survey's allocation version goes up. */

import { eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, allocationChanges, suppliers, surveys, surveySuppliers } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { CONFIG_READ_ONLY } from "@/config/survey-config";

type Res = { ok?: boolean; error?: string; message?: string };
type Row = typeof surveySuppliers.$inferSelect;
async function gate() {
  const user = await assertPermission("routing");
  if (!canDo(user.permissions, "Routing.Edit")) throw new Error("You don't have permission to do that");
  return user;
}
const fail = (e: unknown): Res => ({ error: e instanceof Error ? e.message : "Failed" });
const iso = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "");
const show: Record<string, (v: unknown) => string> = {
  status: (v) => String(v)[0].toUpperCase() + String(v).slice(1), cpi: (v) => `$${Number(v).toFixed(2)}`, allocationPct: (v) => `${v}%`, trafficCap: (v) => (v == null ? "No cap" : String(v)),
  dailyCap: (v) => (v ? String(v) : "No cap"), priority: String, qualityThreshold: String, startDate: (v) => iso(v as Date | null) || "—", endDate: (v) => iso(v as Date | null) || "—",
};
const LABEL: Record<string, string> = { status: "Allocation Status", cpi: "Supplier CPI", allocationPct: "Allocation %", trafficCap: "Traffic Cap", dailyCap: "Daily Cap", priority: "Priority", qualityThreshold: "Min Quality", startDate: "Start Date", endDate: "End Date" };

/** write the changed fields, log them and bump each touched survey's allocation version */
async function apply(userId: number, rows: Row[], next: (r: Row) => Partial<Row>, reason: string) {
  const touched = new Set<number>(), logs: (typeof allocationChanges.$inferInsert)[] = [];
  for (const r of rows) {
    const n = next(r), diff = (Object.keys(n) as (keyof Row)[]).filter((k) => show[k as string] && show[k as string](r[k]) !== show[k as string](n[k]));
    if (!diff.length) continue;
    await db.update(surveySuppliers).set(n).where(eq(surveySuppliers.id, r.id));
    touched.add(r.surveyId);
    for (const k of diff) logs.push({ allocationId: r.id, surveyId: r.surveyId, supplierId: r.supplierId, field: LABEL[k as string], previousValue: show[k as string](r[k]).slice(0, 60), newValue: show[k as string](n[k]).slice(0, 60), userId, reason: reason.slice(0, 300) });
  }
  if (logs.length) await db.insert(allocationChanges).values(logs);
  if (touched.size) {
    const svs = await db.select({ id: surveys.id, v: surveys.allocationVersion, projectId: surveys.projectId }).from(surveys).where(inArray(surveys.id, [...touched]));
    for (const s of svs) { await db.update(surveys).set({ allocationVersion: s.v + 1 }).where(eq(surveys.id, s.id)); revalidatePath(`/surveys/${s.id}`, "layout"); revalidatePath(`/projects/${s.projectId}/allocation`); }
  }
  revalidatePath("/routing/supplier-allocation");
  revalidatePath("/routing/traffic");
  return logs;
}
async function editable(ids: number[]) {
  const rows = ids.length ? await db.select().from(surveySuppliers).where(inArray(surveySuppliers.id, ids)) : [];
  if (!rows.length) throw new Error("Allocation not found.");
  const svs = await db.select({ id: surveys.id, code: surveys.code, status: surveys.status }).from(surveys).where(inArray(surveys.id, [...new Set(rows.map((r) => r.surveyId))]));
  const locked = svs.filter((s) => CONFIG_READ_ONLY.includes(s.status));
  if (locked.length) throw new Error(`${locked.map((s) => s.code).join(", ")} ${locked.length > 1 ? "are" : "is"} ${locked[0].status} and cannot be changed.`);
  return rows;
}

const editSchema = z.object({
  status: z.enum(["active", "paused"]), cpi: z.coerce.number().gt(0, "Enter a CPI above 0.").max(10000), pct: z.coerce.number().int().min(0).max(100),
  cap: z.coerce.number().int().min(0).max(10_000_000).nullable(), daily: z.coerce.number().int().min(0).max(10_000_000).nullable(), priority: z.coerce.number().int().min(1).max(3),
  quality: z.coerce.number().min(0).max(100), start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(), end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  reason: z.string().trim().min(1, "Add a reason.").max(300),
});
export type AllocEdit = z.input<typeof editSchema>;

export async function updateAllocation(id: number, input: AllocEdit): Promise<Res> {
  try {
    const user = await gate();
    const p = editSchema.safeParse(input);
    if (!p.success) return { error: p.error.issues[0].message };
    const v = p.data;
    if (v.start && v.end && v.end < v.start) return { error: "End date must be on or after the start date." };
    const [r] = await editable([id]);
    const logs = await apply(user.id, [r], () => ({
      status: v.status, cpi: Math.round(v.cpi * 100) / 100, allocationPct: v.pct, trafficCap: v.cap, dailyCap: v.daily ?? 0, priority: v.priority, qualityThreshold: v.quality,
      startDate: v.start ? new Date(v.start) : null, endDate: v.end ? new Date(v.end) : null,
    }), v.reason);
    if (!logs.length) return { error: "No changes to save." };
    const [s] = await db.select({ name: suppliers.name }).from(suppliers).where(eq(suppliers.id, r.supplierId));
    await audit(user.id, "updated", "survey_supplier", id, `${s?.name ?? "Supplier"} allocation: ${logs.map((l) => `${l.field} ${l.previousValue} → ${l.newValue}`).join("; ")}. ${v.reason}`.slice(0, 300));
    return { ok: true, message: `${logs.length} change${logs.length > 1 ? "s" : ""} saved` };
  } catch (e) { return fail(e); }
}

export async function bulkAllocations(ids: number[], act: "pause" | "resume" | "cpi", pct: number, reason: string): Promise<Res> {
  try {
    const user = await gate();
    const why = reason.trim();
    if (!why) return { error: "Add a reason." };
    if (!["pause", "resume", "cpi"].includes(act)) return { error: "Unknown action." };
    if (act === "cpi" && (!Number.isFinite(pct) || pct === 0 || pct < -90 || pct > 500)) return { error: "Enter a CPI change between -90% and 500%." };
    const rows = await editable([...new Set(ids)].slice(0, 500));
    const f = 1 + pct / 100;
    const logs = await apply(user.id, rows, (r) => act === "cpi" ? { cpi: Math.max(0.01, Math.round(r.cpi * f * 100) / 100) } : { status: act === "pause" ? "paused" : "active" }, why);
    if (!logs.length) return { error: "Nothing to change." };
    const n = new Set(logs.map((l) => l.allocationId)).size;
    const what = act === "cpi" ? `CPI changed by ${pct > 0 ? "+" : ""}${pct}%` : act === "pause" ? "paused" : "resumed";
    await audit(user.id, "bulk_updated", "survey_supplier", rows[0].id, `${n} allocation(s) ${what}. ${why}`.slice(0, 300), { previous: rows.map((r) => r.id).join(","), next: what });
    return { ok: true, message: `${n} allocation${n > 1 ? "s" : ""} ${what}` };
  } catch (e) { return fail(e); }
}

/** traffic-distribution.php Rebalance: new target shares for the active suppliers on one survey (must add up to 100) */
export async function rebalanceSplit(surveyId: number, shares: { id: number; pct: number }[], reason: string): Promise<Res> {
  try {
    const user = await gate();
    const why = reason.trim();
    if (!why) return { error: "Add a reason." };
    if (!shares.length || shares.some((x) => !Number.isInteger(x.pct) || x.pct < 0 || x.pct > 100)) return { error: "Shares must be whole numbers from 0 to 100." };
    if (shares.reduce((t, x) => t + x.pct, 0) !== 100) return { error: "Shares must add up to 100%." };
    const rows = await editable(shares.map((x) => x.id));
    if (rows.some((r) => r.surveyId !== surveyId || r.status !== "active")) return { error: "Only active suppliers on this survey can be rebalanced." };
    const want = new Map(shares.map((x) => [x.id, x.pct]));
    const logs = await apply(user.id, rows, (r) => ({ allocationPct: want.get(r.id)! }), why);
    if (!logs.length) return { error: "No changes to save." };
    const [s] = await db.select({ code: surveys.code }).from(surveys).where(eq(surveys.id, surveyId));
    await audit(user.id, "rebalanced", "survey", surveyId, `${s?.code ?? "Survey"} split rebalanced: ${logs.map((l) => l.previousValue + " → " + l.newValue).join(", ")}. ${why}`.slice(0, 300));
    return { ok: true, message: `${s?.code ?? "Survey"} split saved` };
  } catch (e) { return fail(e); }
}
