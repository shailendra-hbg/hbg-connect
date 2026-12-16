import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { percentile } from "@/lib/metrics";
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
  const logs = (await run(sql`SELECT integration_id, endpoint, method, status_code, latency_ms, error_type, retry_count, correlation_id, created_at FROM api_logs WHERE created_at >= ${pStart} AND created_at < ${end}`))
    .map((l) => ({ id: Number(l.integration_id), endpoint: String(l.endpoint), method: String(l.method), code: Number(l.status_code), ms: Number(l.latency_ms), type: l.error_type ? String(l.error_type) : null, retries: Number(l.retry_count ?? 0), corr: String(l.correlation_id ?? ""), at: new Date(String(l.created_at).replace(" ", "T") + "Z") }));
  type Log = (typeof logs)[number];
  const cur = logs.filter((l) => l.at >= start), prev = logs.filter((l) => l.at < start);
  const stats = (xs: Log[]): Calls => { const fail = xs.filter((l) => l.code >= 400).length, ms = xs.map((l) => l.ms); return { calls: xs.length, fail, rate: xs.length ? (fail / xs.length) * 100 : 0, p50: ms.length ? percentile(ms, 50) : 0, p95: ms.length ? percentile(ms, 95) : 0 }; };
  const dir = (t: unknown) => (String(t) === "supply" ? "Supply" : "Demand");
  const healthOf = (h: unknown, status: unknown) => (String(status) === "disabled" || String(h) === "not monitored" ? "Disabled" : String(h).charAt(0).toUpperCase() + String(h).slice(1));

  const all = ints.map((i) => {
    const id = Number(i.id), mine = cur.filter((l) => l.id === id), before = prev.filter((l) => l.id === id);
    const ok = mine.filter((l) => l.code < 400).sort((a, b) => b.at.getTime() - a.at.getTime())[0];
    const endpoints = [...new Set(mine.map((l) => `${l.method} ${l.endpoint}`))].map((k) => {
      const xs = mine.filter((l) => `${l.method} ${l.endpoint}` === k), cfg = eps.find((e) => Number(e.integration_id) === id && `${e.method} ${e.path}` === k);
      return { key: k, name: cfg ? String(cfg.name) : endpointName(xs[0].endpoint), method: xs[0].method, path: xs[0].endpoint, ...stats(xs), timeout: cfg ? Number(cfg.timeout_sec) : null, rateLimit: cfg ? Number(cfg.rate_limit_per_min) : null };
    }).sort((a, b) => b.calls - a.calls);
    return {
      id, code: String(i.code), name: String(i.name), dir: dir(i.type), partner: String(i.client ?? i.supplier ?? "—"), env: String(i.environment ?? ""), version: String(i.api_version ?? ""), auth: String(i.auth_type ?? ""),
      owner: String(i.owner ?? "—"), baseUrl: String(i.base_url ?? ""), health: healthOf(i.health, i.status), a: stats(mine), b: stats(before), uptime: mine.length ? ((mine.length - mine.filter((l) => l.code >= 400).length) / mine.length) * 100 : null,
      lastOk: ok ? ok.at.toISOString() : "", endpoints,
      failures: mine.filter((l) => l.code >= 400).sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, 15).map((l) => ({ at: l.at.toISOString(), endpoint: l.endpoint, method: l.method, type: failType(l.code, l.type), code: l.code, ms: l.ms, retries: l.retries, corr: l.corr })),
    };
  });
  const rows = all.filter((i) => (!sp.dir || i.dir === sp.dir) && (!sp.integration || i.id === Number(sp.integration)));
  const ids = new Set(rows.map((i) => i.id));
  const mineCur = cur.filter((l) => ids.has(l.id)), minePrev = prev.filter((l) => ids.has(l.id));

  /* by day: calls and failure rate; median and 95th percentile latency (the last 7 days when the period is today) */
  const dayN = n === 1 ? 7 : n, dEnd = new Date(end), days: string[] = [];
  for (let k = dayN - 1; k >= 0; k--) days.push(new Date(dEnd.getTime() - k * DAY).toISOString().slice(0, 10));
  const daySrc = n === 1 ? logs.concat() : mineCur;
  const extra = n === 1 ? (await run(sql`SELECT integration_id, status_code, latency_ms, created_at FROM api_logs WHERE created_at >= ${new Date(end.getTime() - 7 * DAY)} AND created_at < ${end}`)).map((l) => ({ id: Number(l.integration_id), code: Number(l.status_code), ms: Number(l.latency_ms), day: new Date(String(l.created_at).replace(" ", "T") + "Z").toISOString().slice(0, 10) })).filter((l) => ids.has(l.id)) : null;
  const byDay = days.map((d) => {
    const xs = extra ? extra.filter((l) => l.day === d) : daySrc.filter((l) => l.at.toISOString().slice(0, 10) === d), ms = xs.map((l) => l.ms), fail = xs.filter((l) => l.code >= 400).length;
    return { label: new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }), calls: xs.length, rate: xs.length ? +((fail / xs.length) * 100).toFixed(2) : 0, p50: ms.length ? Math.round(percentile(ms, 50)) : 0, p95: ms.length ? Math.round(percentile(ms, 95)) : 0 };
  });

  /* failures by type */
  const fails = mineCur.filter((l) => l.code >= 400), types = new Map<string, Log[]>();
  for (const l of fails) { const t = failType(l.code, l.type), a = types.get(t); if (a) a.push(l); else types.set(t, [l]); }
  const top = <T,>(xs: T[], key: (x: T) => string) => { const m = new Map<string, number>(); xs.forEach((x) => m.set(key(x), (m.get(key(x)) ?? 0) + 1)); return [...m.entries()].sort((a, b) => b[1] - a[1])[0]; };
  const byType = [...types.entries()].map(([type, xs]) => {
    const ti = top(xs, (l) => String(l.id)), te = top(xs, (l) => `${l.method} ${l.endpoint}`), integ = all.find((i) => i.id === Number(ti[0]));
    return { type, count: xs.length, share: fails.length ? (xs.length / fails.length) * 100 : 0, integration: integ?.name ?? "—", integrationCount: ti[1], endpoint: te[0], last: xs.reduce((m, l) => (l.at > m ? l.at : m), xs[0].at).toISOString() };
  }).sort((a, b) => b.count - a.count);

  const label = n === 1 ? "Last 24 hours" : `Last ${n} days`;
  return {
    period, label, prevLabel: n === 1 ? "the 24 hours before" : `the ${n} days before`, stale, lastAt: lastAt.toISOString(), rows, a: stats(mineCur), b: stats(minePrev), byDay, byType,
    opts: { integrations: all.filter((i) => !sp.dir || i.dir === sp.dir).map((i) => ({ value: String(i.id), label: i.name })) },
  };
}
export type ApiReportRow = Awaited<ReturnType<typeof loadApiReports>>["rows"][number];
