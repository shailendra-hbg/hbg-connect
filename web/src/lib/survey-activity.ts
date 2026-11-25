import "server-only";
import { and, desc, eq, notLike } from "drizzle-orm";
import { db, auditLogs, surveys, users } from "@/db";

export type EventType = "Status" | "Configuration" | "Pricing" | "Quota" | "Supplier" | "Targeting" | "API";
export type Actor = "User" | "API" | "System";
export type ActivityRow = {
  id: number; surveyId: number; code: string; survey: string; status: string; at: string; type: EventType; title: string;
  actor: Actor; by: string; previous: string | null; next: string | null; note: string; version: string;
};

/* survey-activity.php event types, from the audit action and summary */
function typeOf(action: string, summary: string): EventType {
  if (action === "status_changed") return "Status";
  if (action === "synced" || /\bapi\b|ingest/i.test(summary)) return "API";
  if (/\bcpi\b|pric/i.test(summary)) return "Pricing";
  if (/quota/i.test(summary)) return "Quota";
  if (/supplier|allocat/i.test(summary)) return "Supplier";
  if (/targeting|qualif/i.test(summary)) return "Targeting";
  return "Configuration";
}

/** "saved quotas v2 (3 changes): note" → title, note and version */
function split(summary: string) {
  const m = summary.match(/^(.*?(?:\)|\bto \w+))\s*:\s(.+)$/);
  return { title: m ? m[1] : summary, note: m ? m[2] : "", version: summary.match(/\bv(\d+)\b/)?.[1] ?? "" };
}

/** recent survey audit records (newest first), shaped for the Activity Log */
export async function surveyActivity(limit = 2000): Promise<ActivityRow[]> {
  const rows = await db.select({ a: auditLogs, by: users.name, code: surveys.code, survey: surveys.name, status: surveys.status }).from(auditLogs)
    .innerJoin(surveys, eq(auditLogs.entityId, surveys.id)).leftJoin(users, eq(auditLogs.userId, users.id))
    .where(and(eq(auditLogs.entityType, "survey"), notLike(auditLogs.action, "viewed%"))).orderBy(desc(auditLogs.createdAt), desc(auditLogs.id)).limit(limit);
  return rows.map(({ a, by, code, survey, status }) => {
    const type = typeOf(a.action, a.summary), { title, note, version } = split(a.summary);
    const actor: Actor = a.userId ? "User" : type === "API" ? "API" : "System";
    /* status moves: "from ready to live" → Ready → Live */
    const move = type === "Status" ? a.summary.match(/from (\w+) to (\w+)/) : null;
    const cap = (x: string) => x[0].toUpperCase() + x.slice(1);
    return {
      id: a.id, surveyId: a.entityId!, code, survey, status, at: a.createdAt.toISOString(), type, title: move ? "Status changed" : cap(title),
      actor, by: by ?? (actor === "API" ? "Client API" : "System"),
      previous: move ? cap(move[1]) : a.previousValue, next: move ? cap(move[2]) : a.newValue, note, version,
    };
  });
}

/** everything survey-activity.php shows: rows, the survey filter and the 7-day summary (all surveys) */
export async function activityPageData() {
  const [rows, list] = await Promise.all([
    surveyActivity(),
    db.select({ id: surveys.id, code: surveys.code, name: surveys.name, status: surveys.status }).from(surveys).orderBy(desc(surveys.id)),
  ]);
  const today = new Date().setHours(0, 0, 0, 0);
  const recent = rows.filter((r) => new Date(r.at).getTime() >= today - 6 * 86_400_000);
  const status = recent.filter((r) => r.type === "Status");
  return {
    rows, surveys: list, today,
    summary: {
      events: recent.length, surveys: new Set(recent.map((r) => r.surveyId)).size, status: status.length, system: status.filter((r) => r.actor === "System").length,
      pricing: recent.filter((r) => r.type === "Pricing").length, api: recent.filter((r) => r.type === "API").length,
    },
  };
}
