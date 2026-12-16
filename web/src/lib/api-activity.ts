import "server-only";
import { and, count, eq, gte, inArray, lt, type SQL } from "drizzle-orm";
import { db, apiLogs, integrations } from "@/db";
import { percentile } from "@/lib/metrics";
import { routeOf } from "@/lib/utils";
import { healthWindow } from "@/lib/integration-health";

/* api-activity.php: API request / response activity for the selected integration, type, method, status class and period */

type Sp = Record<string, string | undefined>;
export const STATUS_CLASS = [{ value: "2xx", label: "Success (2xx)" }, { value: "4xx", label: "Client Error (4xx)" }, { value: "5xx", label: "Server Error (5xx)" }];
export const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"];
export const LOG_PAGE = 15;
const DAY = 86_400_000;

export async function loadApiActivity(sp: Sp) {
  const { start, end, hourly } = healthWindow(sp);
  const all = await db.select({ id: integrations.id, code: integrations.code, name: integrations.name, type: integrations.type }).from(integrations).orderBy(integrations.name);
  const list = all.filter((i) => (!sp.id || String(i.id) === sp.id) && (!sp.type || i.type === sp.type));
  const ids = list.map((i) => i.id);
  const cls = STATUS_CLASS.some((s) => s.value === sp.status) ? Number(sp.status![0]) * 100 : null;
  const where = (from: Date, to: Date): SQL | undefined => and(inArray(apiLogs.integrationId, ids.length ? ids : [0]), gte(apiLogs.createdAt, from), lt(apiLogs.createdAt, to),
    METHODS.includes(sp.method ?? "") ? eq(apiLogs.method, sp.method!) : undefined,
    cls ? and(gte(apiLogs.statusCode, cls), lt(apiLogs.statusCode, cls + 100)) : undefined);
  const span = end.getTime() - start.getTime();
  const [logs, [prev]] = await Promise.all([
    db.select().from(apiLogs).where(where(start, end)),
    db.select({ n: count() }).from(apiLogs).where(where(new Date(start.getTime() - span), start)),
  ]);
  logs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
  const ok = (l: { statusCode: number }) => l.statusCode < 400;
  const success = logs.filter(ok).length, failed = logs.length - success;
  const lat = logs.map((l) => l.latencyMs);
  const avg = lat.length ? lat.reduce((a, b) => a + b, 0) / lat.length : null;

  /* volume trend: hourly for a day, daily otherwise; trailing empty buckets dropped */
  const bucketMs = hourly ? 3_600_000 : DAY;
  const keyOf = (d: Date) => (hourly ? Math.floor(d.getTime() / bucketMs) * bucketMs : new Date(d).setHours(0, 0, 0, 0));
  const buckets = new Map<number, { ok: number; failed: number }>();
  for (const l of logs) { const b = buckets.get(keyOf(l.createdAt)) ?? { ok: 0, failed: 0 }; b[ok(l) ? "ok" : "failed"]++; buckets.set(keyOf(l.createdAt), b); }
  const first = keyOf(start), last = Math.max(first, ...buckets.keys());
  const trend: { label: string; success: number; failed: number }[] = [];
  for (let t = first; t <= last; t += bucketMs) {
    const b = buckets.get(t) ?? { ok: 0, failed: 0 };
    trend.push({ label: new Date(t).toLocaleString("en-GB", hourly ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short" }), success: b.ok, failed: b.failed });
  }
  while (trend.length > 1 && !trend.at(-1)!.success && !trend.at(-1)!.failed) trend.pop();

  const byClass = (c: number) => logs.filter((l) => l.statusCode >= c && l.statusCode < c + 100).length;
  const distribution = [{ name: "2xx Success", value: byClass(200), color: "#28a745" }, { name: "4xx Client Errors", value: byClass(400), color: "#f0ad4e" }, { name: "5xx Server Errors", value: byClass(500), color: "#dc3545" }];

  const names = new Map(all.map((i) => [i.id, i]));
  const { page: p } = { page: Math.max(1, Number(sp.page) || 1) };
  const rows = logs.slice((p - 1) * LOG_PAGE, p * LOG_PAGE).map((l) => {
    const i = names.get(l.integrationId);
    return {
      id: l.id, logId: `LOG-${String(l.id).padStart(6, "0")}`, at: l.createdAt, integration: i?.name ?? `#${l.integrationId}`, code: i?.code ?? "", type: i?.type ?? "",
      endpoint: l.endpoint, method: l.method, status: l.statusCode, latency: l.latencyMs, ok: ok(l), retry: l.retryCount, correlation: l.correlationId ?? "—", error: l.errorType,
    };
  });

  const ep = new Map<string, { endpoint: string; integration: string; method: string; requests: number; success: number; lat: number; last: Date }>();
  for (const l of logs) {
    const route = routeOf(l.endpoint), k = `${l.integrationId}|${l.method}|${route}`;
    const e = ep.get(k) ?? { endpoint: route, integration: names.get(l.integrationId)?.code ?? "", method: l.method, requests: 0, success: 0, lat: 0, last: l.createdAt };
    e.requests++; e.lat += l.latencyMs; if (ok(l)) e.success++; if (l.createdAt > e.last) e.last = l.createdAt;
    ep.set(k, e);
  }
  const endpoints = [...ep.entries()].map(([key, e]) => ({ key, ...e, errorRate: ((e.requests - e.success) / e.requests) * 100, avg: e.lat / e.requests })).sort((a, b) => b.requests - a.requests);

  return {
    integrations: all.map((i) => ({ id: i.id, name: i.name })), page: p, total: logs.length, rows, trend, distribution, endpoints, all: logs, names,
    kpi: {
      total: logs.length, change: prev.n ? ((logs.length - prev.n) / prev.n) * 100 : null, success, failed,
      successRate: logs.length ? (success / logs.length) * 100 : null, errorRate: logs.length ? (failed / logs.length) * 100 : null, avg, p95: lat.length ? percentile(lat, 95) : null,
    },
  };
}
