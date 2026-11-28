"use server";

/* suspicious-activity.php: review decisions on flagged events. Confirm fraud (with follow-ups: reject the complete, exclude
   the respondent for 90 days, blocklist the device), clear as a false positive (counts on the rule's false-positive rate
   on the Fraud Dashboard), or keep in review (assigned to you). Bulk: assign to me, confirm or clear. */

import { and, desc, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, blocklist, fraudRuleDaily, fraudRules, qualityEvents, respondents } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { EVENT_TYPES, isOpen } from "@/config/quality-events";

type Res = { ok?: boolean; error?: string; message?: string };
type Ev = typeof qualityEvents.$inferSelect;
const fail = (e: unknown): Res => ({ error: e instanceof Error ? e.message : "Failed" });
async function gate() {
  const user = await assertPermission("quality");
  if (!canDo(user.permissions, "Quality.Approve")) throw new Error("You don't have permission to do that");
  return user;
}
const refresh = () => { revalidatePath("/quality", "layout"); };

/** a cleared flag counts as a false positive on its fraud rule (latest day of that rule and supplier) */
async function countFalsePositive(e: Ev) {
  const code = EVENT_TYPES[e.type]?.rule.split(" ")[0];
  if (!code?.startsWith("FR-")) return;
  const [r] = await db.select({ id: fraudRules.id }).from(fraudRules).where(eq(fraudRules.code, code));
  if (!r) return;
  const [row] = await db.select().from(fraudRuleDaily).where(and(eq(fraudRuleDaily.ruleId, r.id), eq(fraudRuleDaily.supplierId, e.supplierId))).orderBy(desc(fraudRuleDaily.day)).limit(1);
  if (row && row.cleared < row.hits) await db.update(fraudRuleDaily).set({ cleared: row.cleared + 1 }).where(eq(fraudRuleDaily.id, row.id));
}
async function blockOnce(type: string, value: string, reason: string, userId: number) {
  const [dup] = await db.select({ id: blocklist.id }).from(blocklist).where(and(eq(blocklist.value, value), eq(blocklist.status, "active")));
  if (dup) return false;
  await db.insert(blocklist).values({ type, value, reason: reason.slice(0, 300), source: "suspicious-activity", status: "active", createdById: userId, expiresAt: type === "respondent" ? new Date(Date.now() + 90 * 86_400_000) : null });
  return true;
}

async function decide(e: Ev, decision: "confirm" | "clear" | "keep", follow: { reject?: boolean; exclude?: boolean; device?: boolean }, reason: string, userId: number) {
  const done: string[] = [];
  if (decision === "keep") {
    await db.update(qualityEvents).set({ status: "In Review", assigneeId: userId }).where(eq(qualityEvents.id, e.id));
    return "kept in review and assigned to you";
  }
  const status = decision === "confirm" ? "Confirmed" : "Cleared";
  if (decision === "confirm") {
    if (follow.reject) done.push("complete rejected");
    if (follow.exclude) {
      const [r] = await db.select().from(respondents).where(eq(respondents.code, e.respondentRef));
      if (r && r.status !== "Excluded") {
        const until = new Date(Date.now() + 90 * 86_400_000).toISOString().slice(0, 10);
        const [b] = await db.insert(blocklist).values({ type: "respondent", value: r.pid, reason: `${reason} (${r.code}, ${e.code})`.slice(0, 300), source: "respondent-quality", status: "active", expiresAt: new Date(`${until}T23:59:59Z`), createdById: userId }).$returningId();
        await db.update(respondents).set({ status: "Excluded", statusScope: "All clients", excludedUntil: until, statusBy: userId, statusAt: new Date(), blocklistId: b.id }).where(eq(respondents.id, r.id));
        done.push("respondent excluded for 90 days");
      } else if (!r && await blockOnce("respondent", e.respondentRef, `${reason} (${e.code})`, userId)) done.push("respondent excluded for 90 days");
    }
    if (follow.device && await blockOnce("device", e.device, `${reason} (${e.code})`, userId)) done.push("device blocklisted");
  } else await countFalsePositive(e);
  await db.update(qualityEvents).set({ status, reviewedBy: userId, reviewedAt: new Date(), assigneeId: e.assigneeId ?? userId, decisionNote: [reason, ...done].join("; ").slice(0, 300) }).where(eq(qualityEvents.id, e.id));
  return `${status === "Confirmed" ? "confirmed as fraud" : "cleared as a false positive"}${done.length ? ` (${done.join(", ")})` : ""}`;
}

export async function decideEvent(id: number, decision: "confirm" | "clear" | "keep", follow: { reject?: boolean; exclude?: boolean; device?: boolean }, reasonIn: string): Promise<Res> {
  try {
    const user = await gate();
    const reason = reasonIn.trim().slice(0, 300);
    if (!reason) return { error: "Add a reason." };
    if (!["confirm", "clear", "keep"].includes(decision)) return { error: "Choose a decision." };
    const [e] = await db.select().from(qualityEvents).where(eq(qualityEvents.id, id));
    if (!e) return { error: "Event not found." };
    if (!isOpen(e.status)) return { error: `${e.code} is already ${e.status.toLowerCase()}.` };
    const what = await decide(e, decision, follow, reason, user.id);
    await audit(user.id, decision === "confirm" ? "confirmed" : decision === "clear" ? "cleared" : "assigned", "quality_event", id, `${e.code} ${what}. ${reason}`.slice(0, 300), { previous: e.status, next: decision === "keep" ? "In Review" : decision === "confirm" ? "Confirmed" : "Cleared" });
    refresh();
    return { ok: true, message: `${e.code} ${what}` };
  } catch (err) { return fail(err); }
}

export async function bulkEvents(ids: number[], act: "assign" | "confirm" | "clear", reasonIn: string): Promise<Res> {
  try {
    const user = await gate();
    const reason = reasonIn.trim().slice(0, 300);
    if (!reason) return { error: "Add a reason." };
    const list = (ids.length ? await db.select().from(qualityEvents).where(inArray(qualityEvents.id, [...new Set(ids)].slice(0, 200))) : []).filter((e) => isOpen(e.status));
    if (!list.length) return { error: "No open events selected." };
    for (const e of list) {
      if (act === "assign") await db.update(qualityEvents).set({ assigneeId: user.id, status: "In Review" }).where(eq(qualityEvents.id, e.id));
      else await decide(e, act, {}, reason, user.id);
    }
    const verb = act === "assign" ? "assigned to you" : act === "confirm" ? "confirmed as fraud" : "cleared as false positives";
    await audit(user.id, act === "assign" ? "assigned" : act === "confirm" ? "confirmed" : "cleared", "quality_event", list[0].id, `${list.length} event(s) ${verb}: ${list.map((e) => e.code).join(", ")}. ${reason}`.slice(0, 300));
    refresh();
    return { ok: true, message: `${list.length} event${list.length > 1 ? "s" : ""} ${verb}` };
  } catch (err) { return fail(err); }
}
