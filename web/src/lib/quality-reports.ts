import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { ymd } from "@/lib/db-time";

/* PRD 11.15 / 11.14 Quality Reports: fraud, security terminations, client rejections and supplier quality, by
   supplier, project, client or country, plus hits by fraud rule. From Survey Performance and the fraud rule log. */

type Sp = Record<string, string | undefined>;
type Row = Record<string, string | number | null>;
export const QUALITY_RANGES: [string, string][] = [["7", "Last 7 Days"], ["30", "Last 30 Days"], ["90", "Last 90 Days"]];
export const QUALITY_VIEWS: [string, string][] = [["supplier", "Supplier"], ["project", "Project"], ["client", "Client"], ["country", "Country"]];
const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];
export type QAgg = { starts: number; rec: number; sec: number; fraud: number; dup: number; speed: number; straight: number; geo: number; rej: number };

export async function loadQualityReport(sp: Sp = {}) {
  const range = QUALITY_RANGES.some(([r]) => r === sp.range) ? sp.range! : "30";
  const view = QUALITY_VIEWS.some(([v]) => v === sp.view) ? sp.view! : "supplier";
  const n = Number(range);
  const [[{ last }]] = await Promise.all([run(sql`SELECT MAX(day) AS last FROM supplier_performance_daily`)]);
  /* no performance data yet: the window ends today */
  const lastDay = ymd(last) ?? new Date().toISOString().slice(0, 10), from = new Date(Date.parse(`${lastDay}T00:00:00Z`) - (n - 1) * 864e5).toISOString().slice(0, 10), pFrom = new Date(Date.parse(`${from}T00:00:00Z`) - n * 864e5).toISOString().slice(0, 10);
  const KEY = view === "supplier" ? sql`d.supplier_id` : view === "project" ? sql`s.project_id` : view === "client" ? sql`s.client_id` : sql`s.country`;
  const COLS = sql`SUM(d.starts) AS starts, SUM(d.completes) AS rec, SUM(d.security_terms) AS sec, SUM(d.fraud) AS fraud, SUM(d.duplicates) AS dup, SUM(d.speeders) AS speed, SUM(d.straightliners) AS straight, SUM(d.geo_mismatch) AS geo, SUM(d.rejected) AS rej`;
  const sup = sp.supplier ? sql`AND d.supplier_id = ${Number(sp.supplier)}` : sql``;
  const [groups, prevGroups, daily, names, rules, sups] = await Promise.all([
    run(sql`SELECT ${KEY} AS k, ${COLS} FROM supplier_performance_daily d JOIN surveys s ON s.id = d.survey_id WHERE d.day BETWEEN ${from} AND ${lastDay} ${sup} GROUP BY ${KEY}`),
    run(sql`SELECT ${KEY} AS k, ${COLS} FROM supplier_performance_daily d JOIN surveys s ON s.id = d.survey_id WHERE d.day >= ${pFrom} AND d.day < ${from} ${sup} GROUP BY ${KEY}`),
    run(sql`SELECT d.day, ${COLS} FROM supplier_performance_daily d JOIN surveys s ON s.id = d.survey_id WHERE d.day BETWEEN ${from} AND ${lastDay} ${sup} GROUP BY d.day ORDER BY d.day`),
    view === "supplier" ? run(sql`SELECT id AS k, name, code AS sub, quality_score AS q, status FROM suppliers`) : view === "project" ? run(sql`SELECT p.id AS k, p.name, p.code AS sub, NULL AS q, p.status FROM projects p`)
      : view === "client" ? run(sql`SELECT id AS k, name, code AS sub, NULL AS q, status FROM clients`) : run(sql`SELECT DISTINCT country AS k, country AS name, '' AS sub, NULL AS q, '' AS status FROM surveys`),
    run(sql`SELECT r.id, r.code, r.name, r.layer, r.severity, r.action, r.active, SUM(f.hits) AS hits, SUM(f.cleared) AS cleared FROM fraud_rules r LEFT JOIN fraud_rule_daily f ON f.rule_id = r.id AND f.day BETWEEN ${from} AND ${lastDay}
      ${sp.supplier ? sql`AND f.supplier_id = ${Number(sp.supplier)}` : sql``} GROUP BY r.id, r.code, r.name, r.layer, r.severity, r.action, r.active ORDER BY hits DESC`),
    run(sql`SELECT id, name FROM suppliers ORDER BY name`),
  ]);
  const agg = (r: Row | undefined): QAgg => ({ starts: Number(r?.starts ?? 0), rec: Number(r?.rec ?? 0), sec: Number(r?.sec ?? 0), fraud: Number(r?.fraud ?? 0), dup: Number(r?.dup ?? 0), speed: Number(r?.speed ?? 0), straight: Number(r?.straight ?? 0), geo: Number(r?.geo ?? 0), rej: Number(r?.rej ?? 0) });
  const sum = (xs: Row[]) => xs.reduce<QAgg>((a, r) => { const x = agg(r); return { starts: a.starts + x.starts, rec: a.rec + x.rec, sec: a.sec + x.sec, fraud: a.fraud + x.fraud, dup: a.dup + x.dup, speed: a.speed + x.speed, straight: a.straight + x.straight, geo: a.geo + x.geo, rej: a.rej + x.rej }; }, agg(undefined));
  const rows = groups.map((g) => {
    const nm = names.find((x) => String(x.k) === String(g.k)), a = agg(g), b = agg(prevGroups.find((x) => String(x.k) === String(g.k)));
    return { key: String(g.k), name: String(nm?.name ?? g.k), sub: String(nm?.sub ?? ""), status: String(nm?.status ?? ""), quality: nm?.q == null ? null : Number(nm.q), a, b };
  }).filter((r) => r.a.starts > 0).sort((x, y) => (y.a.fraud + y.a.sec) / Math.max(1, y.a.starts) - (x.a.fraud + x.a.sec) / Math.max(1, x.a.starts));
  const total = sum(groups), prev = sum(prevGroups);
  const weighted = view === "supplier" ? rows.reduce((t, r) => t + (r.quality ?? 0) * r.a.rec, 0) / Math.max(1, rows.reduce((t, r) => t + r.a.rec, 0)) : null;
  return {
    range, view, from, to: lastDay, total, prev, hasPrev: prev.starts > 0, weighted, rows,
    trend: daily.map((r) => { const x = agg(r); return { label: new Date(`${String(r.day).slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }),
      fraud: x.starts ? +((x.fraud / x.starts) * 100).toFixed(2) : 0, security: x.starts ? +((x.sec / x.starts) * 100).toFixed(2) : 0, rejection: x.rec ? +((x.rej / x.rec) * 100).toFixed(2) : 0 }; }),
    rules: rules.map((r) => ({ id: Number(r.id), code: String(r.code ?? ""), name: String(r.name), layer: String(r.layer ?? ""), severity: String(r.severity ?? ""), action: String(r.action ?? ""), active: Number(r.active) === 1, hits: Number(r.hits ?? 0), cleared: Number(r.cleared ?? 0) })),
    opts: { suppliers: sups.map((s) => ({ value: String(s.id), label: String(s.name) })) },
  };
}
