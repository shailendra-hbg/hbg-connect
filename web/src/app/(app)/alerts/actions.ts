"use server";

/* critical-alerts.php alert modal: Acknowledge, Save (owner + note), Escalate, Resolve. Every change is logged on the
   alert's activity and in the audit log; a new owner is notified by email. */

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, alertEvents, alerts } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { mailLayout, sendMail } from "@/lib/mail";
import { ownersWithTeams } from "@/lib/alerts";
import { ALERT_SEVERITIES, SEV_LABEL, alertRef } from "@/config/alerts";

type Res = { ok?: boolean; error?: string; message?: string };
const appUrl = () => (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");

async function load(id: number) {
  const user = await assertPermission("alerts");
  if (!canDo(user.permissions, "Alert.Edit")) throw new Error("You don't have permission to do that");
  const [a] = await db.select().from(alerts).where(eq(alerts.id, id));
  if (!a) throw new Error("Alert not found");
  return { user, a };
}
const refresh = () => ["/alerts/critical", "/alerts/api", "/alerts/integrations", "/alerts/allocation", "/alerts/history", "/dashboard"].forEach((p) => revalidatePath(p));
const log = (alertId: number, userId: number | null, note: string) => db.insert(alertEvents).values({ alertId, userId, note: note.slice(0, 600) });

async function notify(ownerId: number, a: { id: number; title: string; severity: string }, why: string) {
  const o = (await ownersWithTeams()).find((x) => x.id === ownerId);
  if (!o?.active) return "";
  const r = await sendMail(o.email, `[${SEV_LABEL[a.severity]}] ${a.title}`, mailLayout({
    firstName: o.name.split(" ")[0], heading: `${SEV_LABEL[a.severity]} alert ${alertRef(a.id)}`, intro: `${why}: ${a.title}.`, button: "Open alert", link: `${appUrl()}/alerts/critical?id=${a.id}&status=all`,
    footer: "You are receiving this because you own this alert in HBG Connect.",
  }));
  return r.ok ? " notified in-app and by email." : " notified in-app (email could not be sent).";
}

export async function acknowledgeAlert(id: number): Promise<Res> {
  try {
    const { user, a } = await load(id);
    if (a.status !== "open") return { error: "Only open alerts can be acknowledged." };
    await db.update(alerts).set({ status: "acknowledged", acknowledgedBy: user.id, acknowledgedAt: new Date() }).where(eq(alerts.id, id));
    await audit(user.id, "acknowledged", "alert", id, `${alertRef(id)} acknowledged`, { previous: "open", next: "acknowledged" });
    refresh();
    return { ok: true, message: `${alertRef(id)} acknowledged` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}

export async function saveAlert(id: number, ownerId: number | null, note: string): Promise<Res> {
  try {
    const { user, a } = await load(id);
    note = note.trim();
    const changes: string[] = [];
    if (ownerId && ownerId !== a.ownerId) {
      const owners = await ownersWithTeams(), o = owners.find((x) => x.id === ownerId), prev = owners.find((x) => x.id === a.ownerId);
      if (!o?.active) return { error: "Choose an active owner." };
      await db.update(alerts).set({ ownerId }).where(eq(alerts.id, id));
      const sent = await notify(ownerId, a, "This alert was assigned to you");
      await log(id, user.id, `Assigned to ${o.name} (${o.team}) from ${prev?.name ?? "Unassigned"}. ${o.name}${sent}`);
      await audit(user.id, "assigned", "alert", id, `${alertRef(id)} assigned to ${o.name}`, { previous: prev?.name ?? null, next: o.name });
      changes.push("owner");
    }
    if (note) { await log(id, user.id, note); changes.push("note"); }
    if (!changes.length) return { error: "Change the owner or add a note first." };
    refresh();
    return { ok: true, message: `${alertRef(id)} saved` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}

/** raises the severity one step; a Critical alert escalates to Leadership */
export async function escalateAlert(id: number, note: string): Promise<Res> {
  try {
    const { user, a } = await load(id);
    if (a.status === "resolved") return { error: "A resolved alert cannot be escalated." };
    const i = ALERT_SEVERITIES.indexOf(a.severity);
    const next = i > 0 ? ALERT_SEVERITIES[i - 1] : a.severity;
    await db.update(alerts).set({ severity: next, escalations: a.escalations + 1 }).where(eq(alerts.id, id));
    let sent = "";
    if (i > 0 && a.ownerId) sent = await notify(a.ownerId, { ...a, severity: next }, `This alert was escalated to ${SEV_LABEL[next]}`);
    await log(id, user.id, i > 0 ? `Escalated to ${SEV_LABEL[next]}${note.trim() ? `: ${note.trim()}` : ""}. Owner${sent || " notified again."}` : `Escalated to Leadership${note.trim() ? `: ${note.trim()}` : ""}. Leadership notified in-app.`);
    await audit(user.id, "escalated", "alert", id, `${alertRef(id)} escalated${i > 0 ? ` to ${SEV_LABEL[next]}` : " to Leadership"}`, { previous: a.severity, next });
    refresh();
    return { ok: true, message: `${alertRef(id)} escalated` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}

export async function resolveAlert(id: number, note: string): Promise<Res> {
  try {
    const { user, a } = await load(id);
    if (a.status === "resolved") return { error: "This alert is already resolved." };
    if (!note.trim()) return { error: "Say how it was resolved." };
    const now = new Date();
    await db.update(alerts).set({ status: "resolved", resolvedAt: now, resolvedBy: user.id, resolutionNote: note.trim().slice(0, 500), ...(a.acknowledgedAt ? {} : { acknowledgedBy: user.id, acknowledgedAt: now }) }).where(eq(alerts.id, id));
    await audit(user.id, "resolved", "alert", id, `${alertRef(id)} resolved: ${note.trim().slice(0, 300)}`, { previous: a.status, next: "resolved" });
    refresh();
    return { ok: true, message: `${alertRef(id)} resolved` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}
