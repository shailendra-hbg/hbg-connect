import "server-only";
import { and, desc, eq, gte, inArray, lt, max } from "drizzle-orm";
import { db, alerts, apiErrors, apiLogs, auditLogs, integrations, users, webhooks } from "@/db";
import { ERROR_CATEGORY, HTTP, LOG_CATEGORY, RETRY_POLICY, needsReplay } from "@/config/api-exceptions";

/* api-exceptions.php: exceptions (api_errors grouped by integration + error) with occurrences, retries and the failed calls of one day */

type Sp = Record<string, string | undefined>;
const DAY = 86_400_000;
const ymd = (d: Date) => d.toISOString().slice(0, 10);
export const errRef = (id: number) => `ERR-${String(id).padStart(6, "0")}`;
export const logRef = (id: number) => `LOG-${String(id).padStart(6, "0")}`;

export async function loadApiExceptions(sp: Sp) {
  /* the failed-calls day: ?day, else today, else the latest day with logged traffic */
  const [[{ last }], ints, people] = await Promise.all([
    db.select({ last: max(apiLogs.createdAt) }).from(apiLogs),
    db.select({ id: integrations.id, code: integrations.code, name: integrations.name }).from(integrations).orderBy(integrations.name),
    db.select({ id: users.id, name: users.name, status: users.status }).from(users).orderBy(users.name),
  ]);
  const today = ymd(new Date());
  const day = /^\d{4}-\d{2}-\d{2}$/.test(sp.day ?? "") ? sp.day! : last && ymd(last) < today ? ymd(last) : today;
  const dayStart = new Date(`${day}T00:00:00Z`), dayEnd = new Date(dayStart.getTime() + DAY);
  const since = new Date(dayEnd.getTime() - 30 * DAY);
  const names = new Map(ints.map((i) => [i.id, i]));
  const person = new Map(people.map((p) => [p.id, p.name]));

  const records = await db.select().from(apiErrors).where(gte(apiErrors.lastAt, since)).orderBy(desc(apiErrors.lastAt));
  const intIds = [...new Set(records.map((r) => r.integrationId))];
  const [logs, hooks, openAlerts] = await Promise.all([
    intIds.length ? db.select({ id: apiLogs.id, integrationId: apiLogs.integrationId, endpoint: apiLogs.endpoint, method: apiLogs.method, status: apiLogs.statusCode, errorType: apiLogs.errorType, latency: apiLogs.latencyMs,
      retries: apiLogs.retryCount, outcome: apiLogs.retryOutcome, cor: apiLogs.correlationId, at: apiLogs.createdAt })
      .from(apiLogs).where(and(inArray(apiLogs.integrationId, intIds), gte(apiLogs.createdAt, since), lt(apiLogs.createdAt, dayEnd))) : [],
    intIds.length ? db.select({ integrationId: webhooks.integrationId, at: webhooks.createdAt }).from(webhooks).where(and(inArray(webhooks.integrationId, intIds), eq(webhooks.status, "failed"), gte(webhooks.createdAt, since), lt(webhooks.createdAt, dayEnd))) : [],
    db.select({ id: alerts.id, entityId: alerts.entityId }).from(alerts).where(and(eq(alerts.entityType, "integration"), inArray(alerts.category, ["api_exception", "integration_failure", "system"]), inArray(alerts.status, ["open", "acknowledged"]))),
  ]);
  const onDay = (d: Date) => d >= dayStart && d < dayEnd;
  const byKey = new Map(records.map((r) => [`${r.integrationId}|${r.logErrorType}`, r.id]));

  const status = sp.estatus || "active";
  const exceptions = records.filter((r) => (status === "active" ? r.status !== "resolved" : status === "all" || r.status === status)).map((r) => {
    const cat = ERROR_CATEGORY[r.category] ?? r.category;
    const mine = r.logErrorType ? logs.filter((l) => l.integrationId === r.integrationId && l.errorType === r.logErrorType) : [];
    const hookHits = r.category === "Webhook" ? hooks.filter((h) => h.integrationId === r.integrationId) : [];
    const times = [...mine.map((l) => l.at), ...hookHits.map((h) => h.at)].sort((a, b) => a.getTime() - b.getTime());
    const todays = mine.filter((l) => onDay(l.at));
    const policy = RETRY_POLICY[cat] ?? [0, "", ""];
    const eps = [...new Set(mine.map((l) => l.endpoint))];
    /* By Day: calls on the affected endpoints vs failures of this exception, last 14 days */
    const byDay = Array.from({ length: 14 }, (_, i) => {
      const s = dayEnd.getTime() - (14 - i) * DAY, e = s + DAY;
      const calls = logs.filter((l) => l.integrationId === r.integrationId && (!eps.length || eps.includes(l.endpoint)) && l.at.getTime() >= s && l.at.getTime() < e).length;
      const fails = mine.filter((l) => l.at.getTime() >= s && l.at.getTime() < e).length + hookHits.filter((h) => h.at.getTime() >= s && h.at.getTime() < e).length;
      return { day: ymd(new Date(s)), calls, fails, rate: calls ? (fails / calls) * 100 : 0 };
    }).filter((d) => d.calls || d.fails).reverse();
    const held = todays.filter((l) => needsReplay(l.outcome)).length, recovered = todays.filter((l) => l.outcome === "recovered").length;
    const retryText = !todays.length ? (r.status === "resolved" ? "failed calls replayed after the fix" : "no failures on this day") : !policy[0] ? (held ? `${held} held for the fix` : "all replayed") : `${recovered} of ${todays.length} recovered`;
    return {
      id: r.id, ref: errRef(r.id), severity: r.severity, title: r.message, sample: `${r.errorCode}: ${r.message}`, category: cat, http: HTTP[cat] ?? "—", integrationId: r.integrationId,
      integration: names.get(r.integrationId)?.name ?? "", code: names.get(r.integrationId)?.code ?? "", endpoints: eps.length ? eps.join(", ") : r.category === "Webhook" ? "/postback" : "All endpoints",
      count: times.length, today: todays.length + hookHits.filter((h) => onDay(h.at)).length, first: times[0] ?? r.firstAt, latest: times.at(-1) ?? r.lastAt,
      attempts: policy[0], policy: policy[0] ? `${policy[0]} attempts, ${policy[1]}` : policy[1], retryText, waiting: held, status: r.status, ownerId: r.ownerId,
      owner: r.ownerId ? person.get(r.ownerId) ?? "—" : "Unassigned", notes: r.notes, alertId: openAlerts.find((a) => a.entityId === r.integrationId)?.id ?? null, byDay,
      replayable: !!policy[0] || r.status === "resolved",
    };
  });

  const activityRows = exceptions.length ? await db.select().from(auditLogs).where(and(eq(auditLogs.entityType, "api_error"), inArray(auditLogs.entityId, exceptions.map((x) => x.id)))).orderBy(auditLogs.createdAt) : [];
  const withActivity = exceptions.map((x) => ({
    ...x, activity: [{ at: x.first, by: "System", note: `Raised: recurring ${x.category.toLowerCase()} on ${x.integration}.` }, ...activityRows.filter((a) => a.entityId === x.id).map((a) => ({ at: a.createdAt, by: a.userId ? person.get(a.userId) ?? "—" : "System", note: a.summary }))],
  }));

  const q = sp.q?.trim().toLowerCase();
  const calls = logs.filter((l) => l.errorType && onDay(l.at) && (!sp.id || String(l.integrationId) === sp.id) && (!sp.category || LOG_CATEGORY[l.errorType] === sp.category) && (!sp.outcome || l.outcome === sp.outcome)
    && (!sp.exc || String(byKey.get(`${l.integrationId}|${l.errorType}`)) === sp.exc) && (!q || [l.cor ?? "", l.endpoint, names.get(l.integrationId)?.name ?? ""].some((s) => s.toLowerCase().includes(q))))
    .sort((a, b) => b.at.getTime() - a.at.getTime()).map((l) => {
      const cat = LOG_CATEGORY[l.errorType!] ?? l.errorType!, exc = byKey.get(`${l.integrationId}|${l.errorType}`), excRow = records.find((r) => r.id === exc);
      return {
        id: l.id, ref: logRef(l.id), at: l.at, integration: names.get(l.integrationId)?.name ?? "", code: names.get(l.integrationId)?.code ?? "", method: l.method, endpoint: l.endpoint, category: cat, http: l.status,
        latency: l.latency, retries: l.retries, attempts: RETRY_POLICY[cat]?.[0] ?? 0, outcome: l.outcome, correlation: l.cor ?? "—", exception: exc ? errRef(exc) : null, error: l.errorType!,
        blocked: !RETRY_POLICY[cat]?.[0] && !!excRow && excRow.status !== "resolved",
      };
    });
  const dayCalls = logs.filter((l) => l.errorType && onDay(l.at));
  return {
    day, isToday: day === today, integrations: ints.map((i) => ({ id: i.id, name: i.name })), owners: people.filter((p) => p.status === "active").map((p) => ({ id: p.id, name: p.name })),
    exceptions: withActivity, calls,
    kpi: { open: records.filter((r) => r.status !== "resolved").length, failed: dayCalls.length, recovered: dayCalls.filter((l) => l.outcome === "recovered").length, replay: dayCalls.filter((l) => needsReplay(l.outcome)).length },
  };
}
