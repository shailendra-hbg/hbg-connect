import "server-only";
import { and, avg, gte, inArray, lt } from "drizzle-orm";
import { db, apiLogs, integrations, settings } from "@/db";
import { percentile } from "@/lib/metrics";
import { routeOf } from "@/lib/utils";
import { healthWindow } from "@/lib/integration-health";

/* api-latency.php: API response-time monitoring for the selected integration / type / environment / latency status and period */

type Sp = Record<string, string | undefined>;
export const LATENCY_STATUSES = [{ value: "Healthy", label: "Healthy" }, { value: "Warning", label: "Warning" }, { value: "Critical", label: "Critical" }];
const DAY = 86_400_000;
const ENDPOINT_NAMES: Record<string, string> = {
  "/entry": "Respondent Entry", "/surveys": "Survey List", "/quotas": "Quota Availability", "/feasibility": "Feasibility Check", "/opportunities": "Survey Opportunities", "/postback": "Postback Delivery",
};
export const endpointName = (p: string) => ENDPOINT_NAMES[p] ?? p.replace(/\/\{id\}/g, "").replace(/^\/+/, "").split(/[/_-]/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");

export async function loadApiLatency(sp: Sp) {
  const { start, end, hourly } = healthWindow(sp);
  const [all, thr] = await Promise.all([
    db.select({ id: integrations.id, code: integrations.code, name: integrations.name, type: integrations.type, environment: integrations.environment }).from(integrations).orderBy(integrations.name),
    db.select().from(settings).where(inArray(settings.key, ["latency_alert_ms"])),
  ]);
  const warn = Number(thr[0]?.value) || 500, crit = warn * 2, slow = 1000;
  const list = all.filter((i) => (!sp.id || String(i.id) === sp.id) && (!sp.type || i.type === sp.type) && (!sp.env || i.environment === sp.env));
  const ids = list.length ? list.map((i) => i.id) : [0];
  const span = end.getTime() - start.getTime();
  const [logs, [prev]] = await Promise.all([
    db.select({ id: apiLogs.id, integrationId: apiLogs.integrationId, endpoint: apiLogs.endpoint, method: apiLogs.method, status: apiLogs.statusCode, ms: apiLogs.latencyMs, at: apiLogs.createdAt, cor: apiLogs.correlationId })
      .from(apiLogs).where(and(inArray(apiLogs.integrationId, ids), gte(apiLogs.createdAt, start), lt(apiLogs.createdAt, end))),
    db.select({ v: avg(apiLogs.latencyMs) }).from(apiLogs).where(and(inArray(apiLogs.integrationId, ids), gte(apiLogs.createdAt, new Date(start.getTime() - span)), lt(apiLogs.createdAt, start))),
  ]);
  const names = new Map(all.map((i) => [i.id, i]));
  const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
  const pct = (xs: number[], p: number) => (xs.length ? percentile(xs, p) : null);
  const statusOf = (a: number) => (a > crit ? "Critical" : a >= warn ? "Warning" : "Healthy");
  const lat = logs.map((l) => l.ms);
  const average = mean(lat), prior = prev?.v == null ? null : Number(prev.v);

  /* trend: avg / P95 / P99 by hour (24h) or day */
  const bucketMs = hourly ? 3_600_000 : DAY;
  const keyOf = (d: Date) => (hourly ? Math.floor(d.getTime() / bucketMs) * bucketMs : new Date(d).setHours(0, 0, 0, 0));
  const buckets = new Map<number, number[]>();
  for (const l of logs) { const k = keyOf(l.at), a = buckets.get(k); if (a) a.push(l.ms); else buckets.set(k, [l.ms]); }
  const first = keyOf(start), last = Math.max(first, ...buckets.keys());
  const trend: { label: string; avg: number; p95: number; p99: number }[] = [];
  for (let t = first; t <= last; t += bucketMs) {
    const b = buckets.get(t) ?? [];
    trend.push({ label: new Date(t).toLocaleString("en-GB", hourly ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short" }), avg: Math.round(mean(b) ?? 0), p95: Math.round(pct(b, 95) ?? 0), p99: Math.round(pct(b, 99) ?? 0) });
  }
  while (trend.length > 1 && !trend.at(-1)!.avg) trend.pop();

  const bands: [string, (v: number) => boolean, string][] = [["Under 250 ms", (v) => v < 250, "#28a745"], ["250–500 ms", (v) => v >= 250 && v < 500, "#3f4bb0"], ["500–1,000 ms", (v) => v >= 500 && v <= 1000, "#f0ad4e"], ["Over 1,000 ms", (v) => v > 1000, "#dc3545"]];
  const distribution = bands.map(([name, f, color]) => { const n = lat.filter(f).length; return { name, value: n, pct: lat.length ? (n / lat.length) * 100 : 0, color }; });

  const comparison = list.map((i) => { const xs = logs.filter((l) => l.integrationId === i.id).map((l) => l.ms); return { name: i.name, avg: Math.round(mean(xs) ?? 0), p95: Math.round(pct(xs, 95) ?? 0), n: xs.length }; })
    .filter((c) => c.n).sort((a, b) => b.p95 - a.p95);

  const ep = new Map<string, { integrationId: number; endpoint: string; xs: number[] }>();
  for (const l of logs) { const route = routeOf(l.endpoint), k = `${l.integrationId}|${route}`; const e = ep.get(k) ?? { integrationId: l.integrationId, endpoint: route, xs: [] }; e.xs.push(l.ms); ep.set(k, e); }
  const allEndpoints = [...ep.entries()].map(([key, e]) => {
    const i = names.get(e.integrationId)!, a = mean(e.xs)!;
    return { key, integrationId: e.integrationId, name: endpointName(e.endpoint), endpoint: e.endpoint, code: i.code, integration: i.name, type: i.type, environment: i.environment, requests: e.xs.length,
      avg: a, p50: percentile(e.xs, 50), p95: percentile(e.xs, 95), p99: percentile(e.xs, 99), slow: e.xs.filter((v) => v > slow).length, status: statusOf(a) };
  }).sort((a, b) => b.p95 - a.p95);
  const q = sp.q?.trim().toLowerCase();
  const endpoints = allEndpoints.filter((e) => (!sp.lstatus || e.status === sp.lstatus) && (!q || [e.name, e.endpoint, e.code, e.integration].some((s) => s.toLowerCase().includes(q))));

  const slowest = logs.filter((l) => l.ms > slow).sort((a, b) => b.ms - a.ms).slice(0, 100).map((l) => ({
    id: l.id, ref: `LOG-${String(l.id).padStart(6, "0")}`, integration: names.get(l.integrationId)?.name ?? "", endpoint: l.endpoint, ms: l.ms, status: l.status, at: l.at, cor: l.cor ?? "—",
  }));

  const alerts = allEndpoints.filter((e) => e.status !== "Healthy").sort((a, b) => (a.status === b.status ? b.avg - a.avg : a.status === "Critical" ? -1 : 1)).map((e) => ({
    key: e.key, title: `${e.integration} ${e.name.toLowerCase()} latency`, severity: e.status, ref: `${e.code} • ${e.status}`,
    message: e.status === "Critical" ? `P95 latency reached ${Math.round(e.p95).toLocaleString("en-US")} ms.` : `Average response time exceeded ${warn.toLocaleString("en-US")} ms.`,
  }));

  return {
    integrations: all.map((i) => ({ id: i.id, name: i.name })), warn, crit, slow, trend, distribution, comparison, endpoints, slowest, alerts,
    kpi: {
      avg: average, change: average != null && prior ? ((average - prior) / prior) * 100 : null, p50: pct(lat, 50), p95: pct(lat, 95), p99: pct(lat, 99), requests: lat.length, slow: lat.filter((v) => v > slow).length,
      critical: alerts.filter((a) => a.severity === "Critical").length, warning: alerts.filter((a) => a.severity === "Warning").length,
      healthyPct: allEndpoints.length ? (allEndpoints.filter((e) => e.status === "Healthy").length / allEndpoints.length) * 100 : null,
    },
  };
}
