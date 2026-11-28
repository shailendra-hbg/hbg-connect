import "server-only";
import { and, desc, eq, gte, inArray, max, ne } from "drizzle-orm";
import { db, apiErrors, apiLogs, auditLogs, integrationOutages, integrations, syncJobs, users, webhooks } from "@/db";
import { LOG_CATEGORY } from "@/config/api-exceptions";

/* integration-failures.php: integration status (24 h / 30 days), sync jobs, outages and per-integration detail.
   Windows end at the latest logged call when nothing has been logged today, so the page agrees with API Exceptions. */

type Sp = Record<string, string | undefined>;
const DAY = 86_400_000;
export const incRef = (id: number) => `INC-${String(id).padStart(6, "0")}`;
export const errRef = (id: number) => `ERR-${String(id).padStart(6, "0")}`;
const mins = (a: Date, b: Date) => Math.max(0, Math.round((b.getTime() - a.getTime()) / 60000));

export async function loadIntegrationFailures(sp: Sp) {
  const [[{ last }], ints, people] = await Promise.all([
    db.select({ last: max(apiLogs.createdAt) }).from(apiLogs),
    db.select().from(integrations).orderBy(integrations.name),
    db.select({ id: users.id, name: users.name }).from(users),
  ]);
  const now = new Date();
  const anchor = last && last.toISOString().slice(0, 10) < now.toISOString().slice(0, 10) ? last : now;
  const since30 = new Date(anchor.getTime() - 30 * DAY), since24 = new Date(anchor.getTime() - DAY);
  const list = ints.filter((i) => !sp.dir || i.type === sp.dir);
  const ids = list.map((i) => i.id);
  const person = new Map(people.map((p) => [p.id, p.name]));
  const [logs, outages, problems, jobs, hooks, changes] = await Promise.all([
    ids.length ? db.select({ integrationId: apiLogs.integrationId, endpoint: apiLogs.endpoint, status: apiLogs.statusCode, errorType: apiLogs.errorType, at: apiLogs.createdAt }).from(apiLogs).where(and(inArray(apiLogs.integrationId, ids), gte(apiLogs.createdAt, since30))) : [],
    db.select().from(integrationOutages).where(gte(integrationOutages.startedAt, since30)).orderBy(desc(integrationOutages.startedAt)),
    db.select({ id: apiErrors.id, integrationId: apiErrors.integrationId, severity: apiErrors.severity, message: apiErrors.message }).from(apiErrors).where(ne(apiErrors.status, "resolved")),
    db.select().from(syncJobs).orderBy(syncJobs.integrationId, syncJobs.id),
    db.select({ integrationId: webhooks.integrationId }).from(webhooks).where(and(eq(webhooks.status, "failed"), gte(webhooks.createdAt, since24))),
    ids.length ? db.select().from(auditLogs).where(and(eq(auditLogs.entityType, "integration"), inArray(auditLogs.entityId, ids))).orderBy(desc(auditLogs.createdAt)).limit(300) : [],
  ]);
  const name = new Map(ints.map((i) => [i.id, i]));
  const downOf = (id: number, from: Date, to: Date) => outages.filter((o) => o.integrationId === id).reduce((m, o) => {
    const s = o.startedAt < from ? from : o.startedAt, e = (o.endedAt ?? now) > to ? to : o.endedAt ?? now;
    return m + (e > s ? mins(s, e) : 0);
  }, 0);
  const SEV = ["critical", "high", "medium", "low"];

  const rows = list.map((i) => {
    const mine = logs.filter((l) => l.integrationId === i.id);
    const day = mine.filter((l) => l.at >= since24), fail24 = day.filter((l) => l.status >= 400).length;
    const fail30 = mine.filter((l) => l.status >= 400).length;
    const down = downOf(i.id, since30, now);
    const okAt = mine.filter((l) => l.status < 400).reduce<Date | null>((m, l) => (!m || l.at > m ? l.at : m), null);
    const probs = problems.filter((p) => p.integrationId === i.id).sort((a, b) => SEV.indexOf(a.severity) - SEV.indexOf(b.severity)).map((p) => ({ ref: errRef(p.id), severity: p.severity, message: p.message }));
    const last14 = Array.from({ length: 14 }, (_, k) => {
      const e = new Date(anchor.getTime() - k * DAY), s = new Date(e.getTime() - DAY);
      const ls = mine.filter((l) => l.at > s && l.at <= e), f = ls.filter((l) => l.status >= 400);
      const tally = new Map<string, number>();
      for (const l of f) { const c = LOG_CATEGORY[l.errorType ?? ""] ?? "Other"; tally.set(c, (tally.get(c) ?? 0) + 1); }
      const top = [...tally.entries()].sort((a, b) => b[1] - a[1])[0];
      return { day: e.toISOString().slice(0, 10), calls: ls.length, rate: ls.length ? (f.length / ls.length) * 100 : 0, down: downOf(i.id, s, e), main: top ? `${top[0]} (${top[1]})` : "—" };
    });
    return {
      id: i.id, code: i.code, name: i.name, type: i.type, environment: i.environment, status: i.status, health: i.health, apiVersion: i.apiVersion, liveSince: i.createdAt,
      owner: i.ownerId ? person.get(i.ownerId) ?? "—" : "—", calls24: day.length, fail24, rate24: day.length ? (fail24 / day.length) * 100 : null,
      uptime: 100 - (down / (30 * 1440)) * 100, down, calls30: mine.length, rate30: mine.length ? (fail30 / mine.length) * 100 : 0, lastSuccess: okAt, problems: probs,
      lastTest: i.lastTestResult ? `${i.lastTestResult}${i.lastTestAt ? ` (${i.lastTestAt.toISOString()})` : ""}` : null, last14,
      changes: changes.filter((c) => c.entityId === i.id).slice(0, 15).map((c) => ({ at: c.createdAt, by: c.userId ? person.get(c.userId) ?? "—" : "System", note: c.summary })),
    };
  });

  const jobRows = jobs.filter((j) => ids.includes(j.integrationId)).map((j) => {
    const i = name.get(j.integrationId)!;
    const ls = logs.filter((l) => l.integrationId === j.integrationId && l.endpoint === j.endpoint && l.at >= since24), failed = ls.filter((l) => l.status >= 400).length;
    const rate = ls.length ? (failed / ls.length) * 100 : 0;
    const result = i.status === "paused" ? "Paused" : !ls.length ? "No runs" : rate > 5 ? "Failed" : rate > 1 ? "Warning" : "OK";
    const note = result === "Paused" ? "Integration paused" : result === "No runs" ? "No calls in the last 24 hours" : failed ? `${failed} of ${ls.length} calls failed in 24 h` : "All calls succeeded";
    return { id: j.id, name: j.name, endpoint: j.endpoint, integrationId: j.integrationId, integration: i.name, type: i.type, schedule: j.schedule, lastRun: j.lastRunAt, lastBy: j.lastRunBy ? person.get(j.lastRunBy) ?? "—" : null, lastNote: j.lastNote, result, note, failed };
  });

  const outageRows = outages.filter((o) => ids.includes(o.integrationId)).map((o) => ({
    id: o.id, ref: incRef(o.id), integration: name.get(o.integrationId)?.name ?? "", type: name.get(o.integrationId)?.type ?? "", started: o.startedAt, ended: o.endedAt,
    minutes: mins(o.startedAt, o.endedAt ?? now), calls: o.callsFailed, cause: o.cause, error: o.apiErrorId ? errRef(o.apiErrorId) : null,
  }));

  return {
    anchor, isToday: anchor === now, rows, jobs: jobRows, outages: outageRows,
    kpi: {
      problems: rows.filter((r) => r.health === "down" || r.health === "degraded" || r.problems.length).length, downtime: rows.reduce((m, r) => m + r.down, 0),
      jobs: jobRows.filter((j) => j.result === "Failed" || j.result === "Warning").length, postbacks: hooks.filter((h) => ids.includes(h.integrationId)).length,
    },
  };
}
