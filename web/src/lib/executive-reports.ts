import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { monthLabel } from "@/lib/finance-dashboard";

/* PRD 11.15 Executive Reports: revenue, margin, growth, volume and quality month by month, against the same span
   before it. From Survey Performance, like the Executive Dashboard. */

type Sp = Record<string, string | undefined>;
type Row = Record<string, string | number | null>;
export const EXEC_RANGES: [string, string][] = [["6m", "Last 6 Months"], ["12m", "Last 12 Months"], ["ytd", "Year to Date"]];
const monthAdd = (m: string, n: number) => { const d = new Date(`${m}-01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];
export type ExecMonth = { month: string; label: string; traffic: number; starts: number; rec: number; rej: number; fraud: number; rev: number; cost: number; clients: number; suppliers: number };

export async function loadExecutiveReport(sp: Sp = {}) {
  const range = EXEC_RANGES.some(([r]) => r === sp.range) ? sp.range! : "12m";
  const cur = new Date().toISOString().slice(0, 7);
  const n = range === "6m" ? 6 : range === "12m" ? 12 : +cur.slice(5, 7);
  const first = monthAdd(cur, -(n - 1)), pFirst = monthAdd(first, -n);
  const rows = await run(sql`SELECT DATE_FORMAT(d.day, '%Y-%m') AS m, SUM(d.traffic) AS traffic, SUM(d.starts) AS starts, SUM(d.completes) AS rec, SUM(d.rejected) AS rej, SUM(d.fraud) AS fraud,
    SUM(d.revenue) AS rev, SUM(d.cost) AS cost, COUNT(DISTINCT IF(d.completes > 0, s.client_id, NULL)) AS clients, COUNT(DISTINCT IF(d.completes > 0, d.supplier_id, NULL)) AS suppliers
    FROM supplier_performance_daily d JOIN surveys s ON s.id = d.survey_id WHERE d.day >= ${`${pFirst}-01`} GROUP BY 1`);
  const byClient = await run(sql`SELECT c.name, SUM(d.revenue) AS rev FROM supplier_performance_daily d JOIN surveys s ON s.id = d.survey_id JOIN clients c ON c.id = s.client_id
    WHERE d.day >= ${`${first}-01`} GROUP BY c.id, c.name ORDER BY rev DESC`);
  const month = (m: string): ExecMonth => { const r = rows.find((x) => x.m === m); return { month: m, label: `${monthLabel(m)}${m === cur ? " (to date)" : ""}`, traffic: Number(r?.traffic ?? 0), starts: Number(r?.starts ?? 0), rec: Number(r?.rec ?? 0), rej: Number(r?.rej ?? 0), fraud: Number(r?.fraud ?? 0), rev: Number(r?.rev ?? 0), cost: Number(r?.cost ?? 0), clients: Number(r?.clients ?? 0), suppliers: Number(r?.suppliers ?? 0) }; };
  const months = Array.from({ length: n }, (_, i) => month(monthAdd(first, i)));
  const prevMonths = Array.from({ length: n }, (_, i) => month(monthAdd(pFirst, i)));
  const sum = (xs: ExecMonth[]) => xs.reduce((a, m) => ({ traffic: a.traffic + m.traffic, starts: a.starts + m.starts, rec: a.rec + m.rec, rej: a.rej + m.rej, fraud: a.fraud + m.fraud, rev: a.rev + m.rev, cost: a.cost + m.cost }), { traffic: 0, starts: 0, rec: 0, rej: 0, fraud: 0, rev: 0, cost: 0 });
  const a = sum(months), b = sum(prevMonths);
  /* growth: the last full month against the one before it */
  const full = months.filter((m) => m.month !== cur), last = full.at(-1), before = full.at(-2);
  const totalRev = byClient.reduce((t, c) => t + Number(c.rev), 0);
  const top = byClient.slice(0, 5).map((c) => ({ name: String(c.name), rev: Number(c.rev), share: totalRev ? (Number(c.rev) / totalRev) * 100 : 0 }));
  return {
    range, label: `${monthLabel(first, true)} to ${monthLabel(cur, true)} (to date)`, prevLabel: `${monthLabel(pFirst)} to ${monthLabel(monthAdd(first, -1))}`,
    months: months.slice().reverse(), chart: months.map((m) => ({ label: monthLabel(m.month), month: m.month, rev: Math.round(m.rev), cost: Math.round(m.cost), margin: m.rev ? +(((m.rev - m.cost) / m.rev) * 100).toFixed(1) : null, completes: m.rec, traffic: m.starts })),
    a, b, hasPrev: b.rev > 0, mom: last && before && before.rev ? ((last.rev - before.rev) / before.rev) * 100 : null, lastFull: last?.month ?? "",
    top, topShare: top.reduce((t, c) => t + c.share, 0), highlight: [first, cur] as [string, string],
  };
}
