"use server";

/* routing-rules.php: add / edit / duplicate, turn on or off, delete (soft, history kept), priority order and simulation.
   Every change is a new version in Rule History and an Audit Log entry. */

import { and, asc, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, clients, routingRules, routingRuleVersions, suppliers, surveys } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { simulateRouting, type SimProfile } from "@/lib/routing-rules";
import { FIELDS, RULE_TYPES, actionText, condsText, type Names, type RuleSettings } from "@/config/routing-rules";

type Res = { ok?: boolean; error?: string; message?: string };
async function gate() {
  const user = await assertPermission("routing");
  if (!canDo(user.permissions, "Routing.Edit")) throw new Error("You don't have permission to do that");
  return user;
}
const fail = (e: unknown): Res => ({ error: e instanceof Error ? e.message : "Failed" });
const refresh = () => revalidatePath("/routing/rules");
async function names(): Promise<Names> {
  const [c, s, v] = await Promise.all([db.select({ id: clients.id, name: clients.name }).from(clients), db.select({ id: suppliers.id, name: suppliers.name }).from(suppliers), db.select({ id: surveys.id, code: surveys.code }).from(surveys)]);
  return { clients: Object.fromEntries(c.map((x) => [x.id, x.name])), suppliers: Object.fromEntries(s.map((x) => [x.id, x.name])), surveys: Object.fromEntries(v.map((x) => [x.id, x.code])) };
}
async function version(ruleId: number, v: number, userId: number, change: string, note: string | null) {
  await db.insert(routingRuleVersions).values({ ruleId, version: v, userId, changeText: change.slice(0, 600), note: note?.slice(0, 500) || null, createdAt: new Date() });
}

const ids = z.array(z.coerce.number().int().positive()).max(50);
const ruleSchema = z.object({
  name: z.string().trim().min(1, "Enter a rule name.").max(160),
  type: z.enum(Object.keys(RULE_TYPES) as [string, ...string[]]),
  priority: z.coerce.number().int().min(1).max(999),
  conds: z.array(z.tuple([z.string(), z.string(), z.string().max(60)])).max(12)
    .refine((l) => l.every(([f, op]) => FIELDS[f]?.ops.includes(op)), "Invalid condition"),
  settings: z.object({
    boost: z.coerce.number().min(0).max(100).optional(), mode: z.enum(["percent", "even", "priority"]).optional(), cap: z.coerce.number().int().min(1).max(1_000_000).optional(),
    per: z.enum(["hour", "day"]).optional(), margin: z.coerce.number().min(0).max(100).optional(), quality: z.coerce.number().min(0).max(100).optional(),
    then: z.enum(["next", "alt", "nomatch"]).optional(), tries: z.coerce.number().int().min(1).max(10).optional(), survey: z.coerce.number().int().positive().nullable().optional(),
  }),
  scope: z.object({ clients: ids, surveys: ids, suppliers: ids }),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  active: z.boolean(),
  note: z.string().trim().min(1, "Add a short note for the routing history.").max(500),
});
export type RuleInput = z.input<typeof ruleSchema>;

export async function saveRule(id: number | null, input: RuleInput): Promise<Res> {
  try {
    const user = await gate();
    const p = ruleSchema.safeParse(input);
    if (!p.success) return { error: p.error.issues[0].message };
    const v = p.data;
    if (v.startDate && v.endDate && v.endDate < v.startDate) return { error: "End date must be on or after the start date." };
    const conds = v.conds.map(([f, op, val]) => [f, op, ["matches survey", "supported by survey"].includes(op) ? "" : val] as [string, string, string]);
    const n = await names();
    const describe = (type: string, c: typeof conds, s: RuleSettings) => `${condsText(type, c, n)} → ${actionText(type, s, n)}`;
    const row = { name: v.name, ruleType: v.type, priority: v.priority, conds, settings: v.settings, scope: v.scope, startDate: v.startDate, endDate: v.endDate, status: v.active ? "active" : "inactive", updatedBy: user.id };
    if (id) {
      const [r] = await db.select().from(routingRules).where(and(eq(routingRules.id, id), eq(routingRules.kind, "routing")));
      if (!r || r.status === "deleted") return { error: "Rule not found." };
      const before = describe(r.ruleType ?? "", r.conds ?? [], r.settings ?? {}), after = describe(v.type, conds, v.settings);
      const change = before === after ? "Name, scope or schedule updated" : `${before} → ${after}`;
      await db.update(routingRules).set({ ...row, version: r.version + 1 }).where(eq(routingRules.id, id));
      await version(id, r.version + 1, user.id, change, v.note);
      await audit(user.id, "updated", "routing_rule", id, `${r.code}: ${change}`.slice(0, 300), { previous: before, next: after });
      refresh();
      return { ok: true, message: `${r.code} saved as version ${r.version + 1}` };
    }
    const codes = await db.select({ code: routingRules.code }).from(routingRules).where(eq(routingRules.kind, "routing"));
    const next = codes.reduce((m, c) => Math.max(m, Number(c.code?.slice(3) ?? 0)), 0) + 1;
    const code = `RR-${String(next).padStart(4, "0")}`;
    const [res] = await db.insert(routingRules).values({ ...row, code, kind: "routing", conditions: "", action: "", version: 1 }).$returningId();
    const change = `Rule created: ${describe(v.type, conds, v.settings)}`;
    await version(res.id, 1, user.id, change, v.note);
    await audit(user.id, "created", "routing_rule", res.id, `${code}: ${change}`.slice(0, 300));
    refresh();
    return { ok: true, message: `${code} created` };
  } catch (e) { return fail(e); }
}

export async function toggleRule(id: number, on: boolean, reason: string): Promise<Res> {
  try {
    const user = await gate();
    if (!reason.trim()) return { error: "Add a reason." };
    const [r] = await db.select().from(routingRules).where(and(eq(routingRules.id, id), eq(routingRules.kind, "routing")));
    if (!r || r.status === "deleted") return { error: "Rule not found." };
    await db.update(routingRules).set({ status: on ? "active" : "inactive", version: r.version + 1, updatedBy: user.id }).where(eq(routingRules.id, id));
    await version(id, r.version + 1, user.id, `Turned ${on ? "on" : "off"}`, reason.trim());
    await audit(user.id, on ? "activated" : "deactivated", "routing_rule", id, `${r.code}: turned ${on ? "on" : "off"}. ${reason.trim()}`.slice(0, 300), { previous: r.status, next: on ? "active" : "inactive" });
    refresh();
    return { ok: true, message: `${r.code} turned ${on ? "on" : "off"}` };
  } catch (e) { return fail(e); }
}

export async function deleteRule(id: number, reason: string): Promise<Res> {
  try {
    const user = await gate();
    if (!reason.trim()) return { error: "Add a reason." };
    const [r] = await db.select().from(routingRules).where(and(eq(routingRules.id, id), eq(routingRules.kind, "routing")));
    if (!r || r.status === "deleted") return { error: "Rule not found." };
    await db.update(routingRules).set({ status: "deleted", version: r.version + 1, updatedBy: user.id }).where(eq(routingRules.id, id));
    await version(id, r.version + 1, user.id, "Deleted", reason.trim());
    await audit(user.id, "deleted", "routing_rule", id, `${r.code} ${r.name} deleted. ${reason.trim()}`.slice(0, 300), { previous: r.status, next: "deleted" });
    refresh();
    return { ok: true, message: `${r.code} deleted` };
  } catch (e) { return fail(e); }
}

/** swap priority with the neighbouring rule */
export async function moveRule(id: number, dir: "up" | "down"): Promise<Res> {
  try {
    const user = await gate();
    const list = await db.select().from(routingRules).where(and(eq(routingRules.kind, "routing"), ne(routingRules.status, "deleted"))).orderBy(asc(routingRules.priority), asc(routingRules.id));
    const i = list.findIndex((r) => r.id === id), j = dir === "up" ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= list.length) return { error: "Cannot move further." };
    const r = list[i], o = list[j];
    let rp = o.priority, op = r.priority;
    if (rp === op) rp += dir === "up" ? -1 : 1;
    rp = Math.max(1, rp);
    for (const [x, from, to] of [[r, r.priority, rp], [o, o.priority, op]] as const) {
      await db.update(routingRules).set({ priority: to, version: x.version + 1, updatedBy: user.id }).where(eq(routingRules.id, x.id));
      await version(x.id, x.version + 1, user.id, `Priority ${from} → ${to}`, null);
    }
    await audit(user.id, "reordered", "routing_rule", r.id, `${r.code} priority ${r.priority} → ${rp}; ${o.code} ${o.priority} → ${op}`);
    refresh();
    return { ok: true, message: `${r.code} moved ${dir}` };
  } catch (e) { return fail(e); }
}

export async function runSimulation(p: SimProfile) {
  try {
    await assertPermission("routing");
    if (!["D", "M", "T"].includes(p.device) || !Number.isInteger(p.supplier)) return { error: "Choose a profile." };
    return { ok: true, result: await simulateRouting({ supplier: p.supplier, country: String(p.country).slice(0, 8), language: String(p.language).slice(0, 40), device: p.device }) };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}
