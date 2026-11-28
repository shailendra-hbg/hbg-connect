"use server";

/* fraud-dashboard.php: edit a fraud rule (threshold, action, severity), turn it on or off, and block a risk source
   (adds it to the Blocklist). Each needs a reason and is written to the Audit Log. */

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, blocklist, fraudRules, fraudSources } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";

type Res = { ok?: boolean; error?: string; message?: string };
async function gate() {
  const user = await assertPermission("quality");
  if (!canDo(user.permissions, "Quality.Configure")) throw new Error("You don't have permission to do that");
  return user;
}
const fail = (e: unknown): Res => ({ error: e instanceof Error ? e.message : "Failed" });
const refresh = () => { revalidatePath("/quality/fraud"); revalidatePath("/quality/blocklist"); };

export async function saveFraudRule(id: number, param: number | null, action: string, severity: string, reasonIn: string): Promise<Res> {
  try {
    const user = await gate();
    const reason = reasonIn.trim().slice(0, 300);
    if (!reason) return { error: "Add a reason." };
    if (!["Block", "Flag", "Score"].includes(action) || !["Low", "Medium", "High", "Critical"].includes(severity)) return { error: "Choose an action and severity." };
    const [r] = await db.select().from(fraudRules).where(eq(fraudRules.id, id));
    if (!r) return { error: "Rule not found." };
    if (r.param != null && (param == null || !Number.isFinite(param) || param < (r.minValue ?? 0) || param > (r.maxValue ?? 1e9))) return { error: `Enter a value from ${r.minValue} to ${r.maxValue}.` };
    const next = { param: r.param == null ? null : param, action, severity };
    const diff = [r.param !== next.param ? `threshold ${r.param} → ${next.param} ${r.unit ?? ""}`.trim() : "", r.action !== action ? `action ${r.action} → ${action}` : "", r.severity !== severity ? `severity ${r.severity} → ${severity}` : ""].filter(Boolean);
    if (!diff.length) return { error: "No changes to save." };
    await db.update(fraudRules).set({ ...next, version: r.version + 1, updatedBy: user.id, updatedAt: new Date() }).where(eq(fraudRules.id, id));
    await audit(user.id, "updated", "fraud_rule", id, `${r.code} ${r.name}: ${diff.join("; ")}. ${reason}`.slice(0, 300), { previous: `${r.param ?? "-"} / ${r.action} / ${r.severity}`, next: `${next.param ?? "-"} / ${action} / ${severity}` });
    refresh();
    return { ok: true, message: `${r.code} saved as version ${r.version + 1}` };
  } catch (e) { return fail(e); }
}

export async function toggleFraudRule(id: number, on: boolean, reasonIn: string): Promise<Res> {
  try {
    const user = await gate();
    const reason = reasonIn.trim().slice(0, 300);
    if (!reason) return { error: "Add a reason." };
    const [r] = await db.select().from(fraudRules).where(eq(fraudRules.id, id));
    if (!r) return { error: "Rule not found." };
    if (r.active === on) return { error: `${r.code} is already ${on ? "on" : "off"}.` };
    await db.update(fraudRules).set({ active: on, offSince: on ? null : new Date().toISOString().slice(0, 10), version: r.version + 1, updatedBy: user.id, updatedAt: new Date() }).where(eq(fraudRules.id, id));
    await audit(user.id, on ? "activated" : "deactivated", "fraud_rule", id, `${r.code} ${r.name} turned ${on ? "on" : "off"}. ${reason}`.slice(0, 300), { previous: r.active ? "on" : "off", next: on ? "on" : "off" });
    refresh();
    return { ok: true, message: `${r.code} turned ${on ? "on" : "off"}` };
  } catch (e) { return fail(e); }
}

export async function blockSource(sourceId: number, reasonIn: string): Promise<Res> {
  try {
    const user = await gate();
    const reason = reasonIn.trim().slice(0, 300);
    if (!reason) return { error: "Add a reason." };
    const [s] = await db.select().from(fraudSources).where(eq(fraudSources.id, sourceId));
    if (!s) return { error: "Source not found." };
    const [dup] = await db.select({ id: blocklist.id }).from(blocklist).where(and(eq(blocklist.value, s.value), eq(blocklist.status, "active")));
    if (dup) return { error: `${s.value} is already on the blocklist.` };
    const [res] = await db.insert(blocklist).values({ type: s.blocklistType, value: s.value, reason, source: "fraud", status: "active", createdById: user.id }).$returningId();
    await audit(user.id, "created", "blocklist", res.id, `${s.type} ${s.value} added to the blocklist from the Fraud Dashboard. ${reason}`.slice(0, 300));
    refresh();
    return { ok: true, message: `${s.value} added to the blocklist` };
  } catch (e) { return fail(e); }
}
