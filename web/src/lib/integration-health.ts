import "server-only";
import { and, desc, eq, gte, inArray, lt } from "drizzle-orm";
import { db, alerts, apiLogs, clients, integrations, settings, suppliers, webhooks } from "@/db";
import { percentile } from "@/lib/metrics";
import { routeOf } from "@/lib/utils";
import { CUSTOM, customRange } from "@/lib/date-range";

/* integration-health.php: API Integration Health for the selected integration / type / environment / health and
   period. Everything is computed from api_logs, webhooks, integrations and open alerts. */

export const HEALTH_RANGES = [{ value: "1", label: "Last 24 Hours" }, { value: "7", label: "Last 7 Days" }, { value: "30", label: "Last 30 Days" }, { value: "90", label: "Last 90 Days" }];
/** api_logs.error_type → the original Error Categories (webhook failures come from the webhooks table) */
const ERROR_CATEGORY: Record<string, string> = { "Timeout (504)": "Timeout", "Unauthorized (401)": "Authentication", "Mapping Error": "Mapping", "Rate Limited (429)": "Rate Limit" };
export const UPTIME_TARGET = 99.9, P95_WARNING_MS = 1000;

const DAY = 86_400_000;
type Sp = Record<string, string | undefined>;

export function healthWindow(sp: Sp) {
  if (sp.range === CUSTOM) {
    const r = customRange(sp.from, sp.to);
    if (r) return { start: r.start, end: r.end, hourly: r.end.getTime() - r.start.getTime() <= DAY };
  }
  const days = Number(sp.range) || 30;
  return { start: new Date(Date.now() - days * DAY), end: new Date(Date.now() + 60_000), hourly: days === 1 };
}

const endpointStatus = (success: number | null) => (success == null ? "—" : success < 90 ? "Down" : success < 98 ? "Degraded" : "Healthy");

export async function loadIntegrationHealth(sp: Sp) {
  const { start, end, hourly } = healthWindow(sp);
  const all = await db.select({ i: integrations, client: clients.name, supplier: suppliers.name }).from(integrations)
    .leftJoin(clients, eq(integrations.clientId, clients.id)).leftJoin(suppliers, eq(integrations.supplierId, suppliers.id)).orderBy(integrations.name);
  const list = all.filter(({ i }) => (!sp.id || String(i.id) === sp.id) && (!sp.type || i.type === sp.type) && (!sp.env || i.environment === sp.env) && (!sp.health || i.health === sp.health));
  const ids = list.map(({ i }) => i.id);
  const [logs, hooks, open, thresholds] = await Promise.all([
    ids.length ? db.select().from(apiLogs).where(and(inArray(apiLogs.integrationId, ids), gte(apiLogs.createdAt, start), lt(apiLogs.createdAt, end))) : ([] as (typeof apiLogs.$inferSelect)[]),
    ids.length ? db.select({ status: webhooks.status, integrationId: webhooks.integrationId }).from(webhooks).where(and(inArray(webhooks.integrationId, ids), gte(webhooks.createdAt, start), lt(webhooks.createdAt, end))) : ([] as { status: string; integrationId: number }[]),
    db.select().from(alerts).where(and(inArray(alerts.category, ["api_exception", "integration_failure"]), inArray(alerts.status, ["open", "acknowledged"]))).orderBy(desc(alerts.createdAt)),
    db.select().from(settings).where(inArray(settings.key, ["latency_alert_ms", "error_rate_alert_pct"])),
  ]);
  const thr = (k: string, d: number) => Number(thresholds.find((t) => t.key === k)?.value) || d;
  const latencyWarn = thr("latency_alert_ms", 500), errorWarn = thr("error_rate_alert_pct", 2);

  const fail = (l: { statusCode: number }) => l.statusCode >= 400;
  const failed = logs.filter(fail).length;
  const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

  /* trends: hourly for a day, daily otherwise */
  const bucketMs = hourly ? 3_600_000 : DAY;
  const first = hourly ? Math.floor(start.getTime() / bucketMs) * bucketMs : new Date(start).setHours(0, 0, 0, 0);
  const buckets = new Map<number, typeof logs>();
  for (const l of logs) {
    const key = hourly ? Math.floor(l.createdAt.getTime() / bucketMs) * bucketMs : new Date(l.createdAt).setHours(0, 0, 0, 0);
    const a = buckets.get(key);
    if (a) a.push(l); else buckets.set(key, [l]);
  }
  const lastKey = Math.max(first, ...buckets.keys());
  const trend: { label: string; requests: number; failed: number; avg: number; p95: number }[] = [];
  for (let t = first; t <= lastKey; t += bucketMs) {
    const b = buckets.get(t) ?? [];
    trend.push({
      label: new Date(t).toLocaleString("en-GB", hourly ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short" }),
      requests: b.length, failed: b.filter(fail).length, avg: Math.round(avg(b.map((x) => x.latencyMs)) ?? 0), p95: b.length ? Math.round(percentile(b.map((x) => x.latencyMs), 95)) : 0,
    });
  }
  /* trailing empty buckets after the last log are dropped so the chart does not fall to zero */
  while (trend.length > 1 && !trend.at(-1)!.requests) trend.pop();

  const categories = ["Timeout", "Authentication", "Mapping", "Webhook", "Rate Limit"].map((c) => ({
    name: c, errors: c === "Webhook" ? hooks.filter((h) => h.status === "failed").length : logs.filter((l) => l.errorType && ERROR_CATEGORY[l.errorType] === c).length,
  }));

  const details = list.map(({ i, client, supplier }) => {
    const mine = logs.filter((l) => l.integrationId === i.id);
    const errs = mine.filter(fail).length;
    const ok = mine.filter((l) => !fail(l)).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
    return {
      id: i.id, code: i.code, name: i.name, partner: client ?? supplier ?? "—", type: i.type, environment: i.environment, health: i.health,
      requests: mine.length, uptime: mine.length ? ((mine.length - errs) / mine.length) * 100 : null, avg: avg(mine.map((l) => l.latencyMs)),
      p95: mine.length ? percentile(mine.map((l) => l.latencyMs), 95) : null, errorRate: mine.length ? (errs / mine.length) * 100 : null, lastSuccess: ok?.createdAt ?? null,
    };
  });

  const epMap = new Map<string, { integrationId: number; code: string; endpoint: string; method: string; rows: typeof logs }>();
  for (const l of logs) {
    const route = routeOf(l.endpoint), k = `${l.integrationId}|${l.method}|${route}`;
    const e = epMap.get(k) ?? { integrationId: l.integrationId, code: list.find(({ i }) => i.id === l.integrationId)!.i.code, endpoint: route, method: l.method, rows: [] };
    e.rows.push(l);
    epMap.set(k, e);
  }
  const endpoints = [...epMap.values()].map((e) => {
    const errs = e.rows.filter(fail).length, success = (1 - errs / e.rows.length) * 100;
    return {
      key: `${e.integrationId}|${e.method}|${e.endpoint}`, endpoint: e.endpoint, integrationId: e.integrationId, code: e.code, method: e.method, requests: e.rows.length, success,
      avg: avg(e.rows.map((r) => r.latencyMs))!, p95: percentile(e.rows.map((r) => r.latencyMs), 95), httpErrors: errs,
      last: e.rows.reduce((m, r) => (r.createdAt > m ? r.createdAt : m), e.rows[0].createdAt), status: endpointStatus(success),
    };
  }).sort((a, b) => b.requests - a.requests);

  /* Active Technical Exceptions: open API / integration alerts, plus webhook deliveries waiting for a retry */
  const names = new Map(all.map(({ i }) => [i.id, i]));
  const pendingHooks = hooks.filter((h) => h.status === "pending").length;
  const exceptions = [
    ...open.filter((a) => a.entityType !== "integration" || !sp.id || String(a.entityId) === sp.id).map((a) => ({
      id: a.id, title: a.title, message: a.message, ref: `${a.entityType === "integration" && a.entityId ? `${names.get(a.entityId)?.code ?? `#${a.entityId}`} • ` : ""}ALT-${String(a.id).padStart(6, "0")} • Detected ${a.createdAt.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}`,
      severity: a.severity === "critical" ? "Critical" : "Warning", integrationId: a.entityType === "integration" ? a.entityId : null,
    })),
    ...(pendingHooks ? [{ id: 0, title: "Webhook delivery retries pending", message: `${pendingHooks} outgoing postbacks are awaiting another delivery attempt.`, ref: "Multiple integrations", severity: "Warning", integrationId: null }] : []),
  ];

  const healthCount = (h: string) => list.filter(({ i }) => i.health === h).length;
  return {
    integrations: all.map(({ i }) => ({ id: i.id, name: i.name })),
    kpi: {
      availability: logs.length ? ((logs.length - failed) / logs.length) * 100 : null, requests: logs.length, avg: avg(logs.map((l) => l.latencyMs)), errorRate: logs.length ? (failed / logs.length) * 100 : null, failed,
      healthy: healthCount("healthy"), total: list.length, degraded: healthCount("degraded"), down: healthCount("down"),
      failedHooks: hooks.filter((h) => h.status === "failed").length, pendingHooks, authFailures: logs.filter((l) => l.errorType === "Unauthorized (401)").length,
    },
    health: [["Healthy", "healthy", "#28a745"], ["Degraded", "degraded", "#f0ad4e"], ["Down", "down", "#dc3545"], ["Not Monitored", "not monitored", "#9aa3b5"]].map(([name, key, color]) => ({ name, value: healthCount(key), color })),
    trend, categories, details, endpoints, exceptions, latencyWarn, errorWarn, hourly,
  };
}
