import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { binPercentile, binTotal, groupBy } from "@/lib/histogram";
import { endpointName } from "@/lib/api-latency";

/* api-reports.php: calls, failures, latency and health per demand and supply integration for today, 7 or 30 days,
   against the period before. Computed from api_logs; the window ends at the latest logged call. */

type Sp = Record<string, string | undefined>;
type Row = Record<string, string | number | null>;
export const API_PERIODS: [string, string][] = [["1", "Today"], ["7", "7 Days"], ["30", "30 Days"]];
const DAY = 864e5;
const FAILURE_TYPE: Record<string, string> = { "Timeout (504)": "Timeout", "Unauthorized (401)": "Authentication", "Mapping Error": "Mapping", "Rate Limited (429)": "Rate Limit" };
const failType = (code: number, t: string | null) => (t ? FAILURE_TYPE[t] ?? t : code >= 500 ? "Server Error" : "Client Error");
export type Calls = { calls: number; fail: number; rate: number; p50: number; p95: number };

export async function loadApiReports(sp: Sp = {}) {
  const period = API_PERIODS.some(([p]) => p === sp.period) ? sp.period! : "7";
  const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];
  const [[{ last }], ints, eps] = await Promise.all([
    run(sql`SELECT MAX(created_at) AS last FROM api_logs`),
    run(sql`SELECT i.id, i.code, i.name, i.type, i.health, i.environment, i.api_version, i.auth_type, i.base_url, i.status, c.name AS client, s.name AS supplier, u.name AS owner FROM integrations i
      LEFT JOIN clients c ON c.id = i.client_id LEFT JOIN suppliers s ON s.id = i.supplier_id LEFT JOIN users u ON u.id = i.owner_id ORDER BY i.name`),
    run(sql`SELECT integration_id, name, method, path, timeout_sec, rate_limit_per_min FROM integration_endpoints`),
  ]);
  /* the window ends now, or at the latest logged call when logging has stopped */
  const lastAt = last ? new Date(String(last).replace(" ", "T") + "Z") : new Date();
  const end = new Date(Math.min(Date.now(), lastAt.getTime() + 60_000)), stale = Date.now() - lastAt.getTime() > DAY;
  const n = Number(period), start = new Date(end.getTime() - n * DAY), pStart = new Date(start.getTime() - n * DAY);
  const when = (v: unknown) => new Date(String(v).replace(" ", "T") + "Z");
  /* created_at is UTC, and a raw Date parameter would be sent as server-local time */
  const utc = (d: Date) => d.toISOString().slice(0, 19).replace("T", " ");
  /* counted in SQL so a busy log table never has to be loaded row by row */
  const inCur = sql`created_at >= ${utc(start)} AND created_at < ${utc(end)}`;
  const n1 = n === 1;
  const [curRows, prevRows, okRows, failRows, dayRows] = await Promise.all([
    run(sql`SELECT integration_id, method, endpoint, latency_ms AS ms, COUNT(*) AS n, SUM(status_code >= 400) AS fail FROM api_logs WHERE ${inCur} GROUP BY integration_id, method, endpoint, latency_ms`),
    run(sql`SELECT integration_id, latency_ms AS ms, COUNT(*) AS n, SUM(status_code >= 400) AS fail FROM api_logs WHERE created_at >= ${utc(pStart)} AND created_at < ${utc(start)} GROUP BY integration_id, latency_ms`),
    run(sql`SELECT integration_id, MAX(created_at) AS at FROM api_logs WHERE ${inCur} AND status_code < 400 GROUP BY integration_id`),
    run(sql`SELECT integration_id, method, endpoint, status_code, error_type, COUNT(*) AS n, MAX(created_at) AS last FROM api_logs WHERE ${inCur} AND status_code >= 400 GROUP BY integration_id, method, endpoint, status_code, error_type`),
    run(sql`SELECT integration_id, DATE_FORMAT(created_at, '%Y-%m-%d') AS d, latency_ms AS ms, COUNT(*) AS n, SUM(status_code >= 400) AS fail FROM api_logs
      WHERE created_at >= ${utc(n1 ? new Date(end.getTime() - 7 * DAY) : start)} AND created_at < ${utc(end)} GROUP BY integration_id, d, latency_ms`),
  ]);
  const toBin = (r: Row) => ({ id: Number(r.integration_id), ms: Number(r.ms), n: Number(r.n), fail: Number(r.fail ?? 0), endpoint: String(r.endpoint), method: String(r.method), day: String(r.d) });
  const cur = curRows.map(toBin), prev = prevRows.map(toBin), perDay = dayRows.map(toBin);
  type Bin = (typeof cur)[number];
  const failed = failRows.map((r) => ({ id: Number(r.integration_id), endpoint: String(r.endpoint), method: String(r.method), type: failType(Number(r.status_code), r.error_type ? String(r.error_type) : null), n: Number(r.n), last: when(r.last) }));
  const stats = (xs: Bin[]): Calls => { const calls = binTotal(xs), fail = xs.reduce((s, x) => s + x.fail, 0); return { calls, fail, rate: calls ? (fail / calls) * 100 : 0, p50: binPercentile(xs, 50), p95: binPercentile(xs, 95) }; };
  const curBy = groupBy(cur, (l) => String(l.id)), prevBy = groupBy(prev, (l) => String(l.id));
  const recentFails = new Map(await Promise.all(ints.map(async (i) => [Number(i.id), await run(sql`SELECT endpoint, method, status_code, latency_ms, error_type, retry_count, correlation_id, created_at FROM api_logs
    WHERE integration_id = ${Number(i.id)} AND ${inCur} AND status_code >= 400 ORDER BY created_at DESC LIMIT 15`)] as const)));
  const dir = (t: unknown) => (String(t) === "supply" ? "Supply" : "Demand");
  const healthOf = (h: unknown, status: unknown) => (String(status) === "disabled" || String(h) === "not monitored" ? "Disabled" : String(h).charAt(0).toUpperCase() + String(h).slice(1));

  const all = ints.map((i) => {
    const id = Number(i.id), mine = curBy.get(String(id)) ?? [], before = prevBy.get(String(id)) ?? [];
    const okAt = okRows.find((l) => Number(l.integration_id) === id)?.at;
    const endpoints = [...groupBy(mine, (l) => `${l.method} ${l.endpoint}`)].map(([k, xs]) => {
      const cfg = eps.find((e) => Number(e.integration_id) === id && `${e.method} ${e.path}` === k);
      return { key: k, name: cfg ? String(cfg.name) : endpointName(xs[0].endpoint), method: xs[0].method, path: xs[0].endpoint, ...stats(xs), timeout: cfg ? Number(cfg.timeout_sec) : null, rateLimit: cfg ? Number(cfg.rate_limit_per_min) : null };
    }).sort((a, b) => b.calls - a.calls);
    const a = stats(mine);
    return {
      id, code: String(i.code), name: String(i.name), dir: dir(i.type), partner: String(i.client ?? i.supplier ?? "—"), env: String(i.environment ?? ""), version: String(i.api_version ?? ""), auth: String(i.auth_type ?? ""),
      owner: String(i.owner ?? "—"), baseUrl: String(i.base_url ?? ""), health: healthOf(i.health, i.status), a, b: stats(before), uptime: a.calls ? ((a.calls - a.fail) / a.calls) * 100 : null,
      lastOk: okAt ? when(okAt).toISOString() : "", endpoints,
      failures: (recentFails.get(id) ?? []).map((l) => ({ at: when(l.created_at).toISOString(), endpoint: String(l.endpoint), method: String(l.method), type: failType(Number(l.status_code), l.error_type ? String(l.error_type) : null), code: Number(l.status_code), ms: Number(l.latency_ms), retries: Number(l.retry_count ?? 0), corr: String(l.correlation_id ?? "") })),
    };
  });
  const rows = all.filter((i) => (!sp.dir || i.dir === sp.dir) && (!sp.integration || i.id === Number(sp.integration)));
  const ids = new Set(rows.map((i) => i.id));
  const mineCur = cur.filter((l) => ids.has(l.id)), minePrev = prev.filter((l) => ids.has(l.id));

  /* by day: calls and failure rate; median and 95th percentile latency (the last 7 days when the period is today) */
  const dayN = n === 1 ? 7 : n, dEnd = new Date(end), days: string[] = [];
  for (let k = dayN - 1; k >= 0; k--) days.push(new Date(dEnd.getTime() - k * DAY).toISOString().slice(0, 10));
  const dayBy = groupBy(perDay.filter((l) => ids.has(l.id)), (l) => l.day);
  const byDay = days.map((d) => {
    const x = stats(dayBy.get(d) ?? []);
    return { label: new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }), calls: x.calls, rate: +x.rate.toFixed(2), p50: Math.round(x.p50), p95: Math.round(x.p95) };
  });

  /* failures by type */
  const fails = failed.filter((l) => ids.has(l.id)), failTotal = binTotal(fails);
  const top = (xs: typeof fails, key: (x: (typeof fails)[number]) => string) => [...groupBy(xs, key)].map(([k, g]) => [k, binTotal(g)] as const).sort((a, b) => b[1] - a[1])[0];
  const byType = [...groupBy(fails, (l) => l.type)].map(([type, xs]) => {
    const ti = top(xs, (l) => String(l.id)), te = top(xs, (l) => `${l.method} ${l.endpoint}`), integ = all.find((i) => i.id === Number(ti[0])), count = binTotal(xs);
    return { type, count, share: failTotal ? (count / failTotal) * 100 : 0, integration: integ?.name ?? "—", integrationCount: ti[1], endpoint: te[0], last: xs.reduce((m, l) => (l.last > m ? l.last : m), xs[0].last).toISOString() };
  }).sort((a, b) => b.count - a.count);

  const label = n === 1 ? "Last 24 hours" : `Last ${n} days`;
  return {
    period, label, prevLabel: n === 1 ? "the 24 hours before" : `the ${n} days before`, stale, lastAt: lastAt.toISOString(), rows, a: stats(mineCur), b: stats(minePrev), byDay, byType,
    opts: { integrations: all.filter((i) => !sp.dir || i.dir === sp.dir).map((i) => ({ value: String(i.id), label: i.name })) },
  };
}
export type ApiReportRow = Awaited<ReturnType<typeof loadApiReports>>["rows"][number];
