"use server";

/* allocation-rules.php: add / edit / duplicate, turn on or off, delete, set as default and apply to surveys.
   Reasons and change notes go to the Audit Log with the version. */

import { and, eq, inArray, ne, notInArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, allocationPolicies, surveys } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { METHODS, splitError } from "@/config/allocation-policies";

type Res = { ok?: boolean; error?: string; message?: string };
async function gate() {
  const user = await assertPermission("routing");
  if (!canDo(user.permissions, "Routing.Edit")) throw new Error("You don't have permission to do that");
  return user;
}
const fail = (e: unknown): Res => ({ error: e instanceof Error ? e.message : "Failed" });
const refresh = () => { revalidatePath("/routing/allocation-rules"); revalidatePath("/routing/supplier-allocation"); };
const reasonOf = (r: string) => { const t = r.trim().slice(0, 500); if (!t) throw new Error("Add a reason."); return t; };
async function find(id: number) {
  const [p] = await db.select().from(allocationPolicies).where(eq(allocationPolicies.id, id));
  if (!p || p.status === "deleted") throw new Error("Policy not found.");
  return p;
}

const num = (min: number, max: number) => z.coerce.number().min(min).max(max);
const schema = z.object({
  name: z.string().trim().min(1, "Enter a policy name.").max(160),
  method: z.enum(Object.keys(METHODS) as [string, ...string[]]),
  splits: z.array(z.object({ sup: z.coerce.number().int().positive(), pct: num(0, 100), priority: z.coerce.number().int().min(1).max(99), cap: z.coerce.number().int().min(1).max(1_000_000).nullable() })).max(20),
  perf: z.object({ conv: num(0, 100), window: z.coerce.number().int().min(1).max(365), min: z.coerce.number().int().min(0).max(100000), floor: num(0, 100), ceil: num(0, 100) }),
  commercial: z.object({ margin: num(0, 100), maxCpi: num(1, 100), cost: z.coerce.number().min(0).max(10_000_000).nullable() }),
  pacing: z.object({ mode: z.enum(["even", "front", "asap"]), hourly: z.coerce.number().int().min(1).max(1_000_000).nullable(), supplier: z.boolean() }),
  scope: z.object({ clients: z.array(z.coerce.number().int().positive()).max(50), countries: z.array(z.string().max(8)).max(50) }),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  active: z.boolean(),
  note: z.string().trim().min(1, "Add a short note for the routing history.").max(500),
});
export type PolicyInput = z.input<typeof schema>;

export async function savePolicy(id: number | null, input: PolicyInput): Promise<Res> {
  try {
    const user = await gate();
    const p = schema.safeParse(input);
    if (!p.success) return { error: p.error.issues[0].message };
    const v = p.data;
    if (new Set(v.splits.map((s) => s.sup)).size !== v.splits.length) return { error: "Each supplier can be listed once." };
    const err = splitError(v);
    if (err) return { error: `Fix the supplier split: ${err}` };
    if (v.startDate && v.endDate && v.endDate < v.startDate) return { error: "End date must be on or after the start date." };
    const row = { name: v.name, method: v.method, splits: v.splits, perf: v.perf, commercial: v.commercial, pacing: v.pacing, scope: v.scope, startDate: v.startDate, endDate: v.endDate, status: v.active ? "active" : "inactive", updatedBy: user.id };
    if (id) {
      const cur = await find(id);
      if (cur.isDefault && !v.active) return { error: "The default policy must stay on." };
      await db.update(allocationPolicies).set({ ...row, version: cur.version + 1 }).where(eq(allocationPolicies.id, id));
      await audit(user.id, "updated", "allocation_policy", id, `${cur.code} saved as v${cur.version + 1}: ${v.note}`.slice(0, 300), { previous: JSON.stringify({ method: cur.method, splits: cur.splits, commercial: cur.commercial }), next: JSON.stringify({ method: v.method, splits: v.splits, commercial: v.commercial }) });
      refresh();
      return { ok: true, message: `${cur.code} saved as version ${cur.version + 1}` };
    }
    const codes = await db.select({ code: allocationPolicies.code }).from(allocationPolicies);
    const code = `AR-${String(codes.reduce((m, c) => Math.max(m, Number(c.code.slice(3)) || 0), 0) + 1).padStart(4, "0")}`;
    const [res] = await db.insert(allocationPolicies).values({ ...row, code, isDefault: false, version: 1 }).$returningId();
    await audit(user.id, "created", "allocation_policy", res.id, `${code} ${v.name} created: ${v.note}`.slice(0, 300));
    refresh();
    return { ok: true, message: `${code} created` };
  } catch (e) { return fail(e); }
}

export async function setPolicyState(id: number, kind: "on" | "off" | "delete" | "default", reason: string): Promise<Res> {
  try {
    const user = await gate();
    const why = reasonOf(reason);
    const p = await find(id);
    if ((kind === "off" || kind === "delete") && p.isDefault) return { error: `The default policy cannot be ${kind === "off" ? "turned off" : "deleted"}. Set another policy as default first.` };
    if (kind === "default") {
      await db.update(allocationPolicies).set({ isDefault: false }).where(and(eq(allocationPolicies.isDefault, true), ne(allocationPolicies.id, id)));
      await db.update(allocationPolicies).set({ isDefault: true, status: "active", version: p.version + 1, updatedBy: user.id }).where(eq(allocationPolicies.id, id));
    } else if (kind === "delete") {
      await db.update(allocationPolicies).set({ status: "deleted", updatedBy: user.id }).where(eq(allocationPolicies.id, id));
      await db.update(surveys).set({ allocationPolicyId: null }).where(eq(surveys.allocationPolicyId, id));
    } else {
      await db.update(allocationPolicies).set({ status: kind === "on" ? "active" : "inactive", version: p.version + 1, updatedBy: user.id }).where(eq(allocationPolicies.id, id));
    }
    const verb = { on: "turned on", off: "turned off", delete: "deleted", default: "set as default" }[kind];
    await audit(user.id, kind === "delete" ? "deleted" : kind === "default" ? "set_default" : kind === "on" ? "activated" : "deactivated", "allocation_policy", id, `${p.code} ${verb}. ${why}`.slice(0, 300));
    refresh();
    return { ok: true, message: `${p.code} ${verb}` };
  } catch (e) { return fail(e); }
}

/** a survey uses one policy: applying moves it off any other policy */
export async function applyPolicy(id: number, surveyIds: number[], reason: string): Promise<Res> {
  try {
    const user = await gate();
    const why = reasonOf(reason);
    const p = await find(id);
    const ids = [...new Set(surveyIds.filter((n) => Number.isInteger(n) && n > 0))].slice(0, 500);
    const before = await db.select({ id: surveys.id }).from(surveys).where(eq(surveys.allocationPolicyId, id));
    await db.update(surveys).set({ allocationPolicyId: null }).where(ids.length ? and(eq(surveys.allocationPolicyId, id), notInArray(surveys.id, ids)) : eq(surveys.allocationPolicyId, id));
    if (ids.length) await db.update(surveys).set({ allocationPolicyId: id }).where(inArray(surveys.id, ids));
    await db.update(allocationPolicies).set({ version: p.version + 1, updatedBy: user.id }).where(eq(allocationPolicies.id, id));
    await audit(user.id, "applied", "allocation_policy", id, `${p.code} applied to ${ids.length} survey(s). ${why}`.slice(0, 300), { previous: before.map((b) => b.id).join(","), next: ids.join(",") });
    refresh();
    return { ok: true, message: `${p.code} applied to ${ids.length} survey${ids.length === 1 ? "" : "s"}` };
  } catch (e) { return fail(e); }
}
