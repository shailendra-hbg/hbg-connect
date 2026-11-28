import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { PERIODS, monthLabel } from "@/lib/finance-dashboard";

/* supplier-reports.php: traffic sent, completes, quality, client rejections, cost and margin contribution per supplier
   for the Finance Dashboard's periods, against the previous period. Quality score and fraud rate are the supplier's
   current figures; their 90-day change comes from Survey Performance. */

type Sp = Record<string, string | undefined>;
type Row = Record<string, string | number | null>;
export { PERIODS };
export const QUALITY_MIN = 70, FRAUD_MAX = 5;
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const monthAdd = (m: string, n: number) => { const d = new Date(`${m}-01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
const lastDay = (m: string) => ymd(new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)));
const sameDay = (m: string, d: number) => `${m}-${String(Math.min(d, +lastDay(m).slice(8))).padStart(2, "0")}`;
export type SAgg = { starts: number; rec: number; rej: number; pay: number; rev: number; cost: number };
const zero = (): SAgg => ({ starts: 0, rec: 0, rej: 0, pay: 0, rev: 0, cost: 0 });

export async function loadSupplierReports(sp: Sp = {}) {
  const today = ymd(new Date()), cur = today.slice(0, 7), dayN = +today.slice(8);
  const period = PERIODS.some(([p]) => p === sp.period) ? sp.period! : "month";
  const span: Record<string, [string, string, string, string]> = {
    month: [`${cur}-01`, today, `${monthAdd(cur, -1)}-01`, sameDay(monthAdd(cur, -1), dayN)],
    last: [`${monthAdd(cur, -1)}-01`, lastDay(monthAdd(cur, -1)), `${monthAdd(cur, -2)}-01`, lastDay(monthAdd(cur, -2))],
    "3m": [`${monthAdd(cur, -2)}-01`, today, `${monthAdd(cur, -5)}-01`, sameDay(monthAdd(cur, -3), dayN)],
    ytd: [`${cur.slice(0, 4)}-01-01`, today, `${+cur.slice(0, 4) - 1}-01-01`, `${+cur.slice(0, 4) - 1}${today.slice(4)}`],
  };
  const [from, to, pFrom, pTo] = span[period];
  const label = ({ month: `${monthLabel(cur)} 1 to ${dayN}`, last: monthLabel(monthAdd(cur, -1), true), "3m": `${monthLabel(monthAdd(cur, -2))} to ${monthLabel(cur)} ${dayN}`, ytd: `1 Jan to ${dayN} ${monthLabel(cur)}` } as Record<string, string>)[period];
  const prevLabel = ({ month: "same days last month", last: monthLabel(monthAdd(cur, -2), true), "3m": "previous 3 months", ytd: "same period last year" } as Record<string, string>)[period];
  const first = monthAdd(cur, -11), d90 = ymd(new Date(Date.now() - 90 * 864e5)), d180 = ymd(new Date(Date.now() - 180 * 864e5));

  const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];
  const sel = (a: string, b: string, byMonth = false) => run(sql`SELECT ${byMonth ? sql`DATE_FORMAT(d.day, '%Y-%m')` : sql`''`} AS month, d.supplier_id, s.client_id, SUM(d.starts) AS starts, SUM(d.completes) AS rec, SUM(d.rejected) AS rej,
    SUM(d.revenue) AS rev, SUM(d.cost) AS cost FROM supplier_performance_daily d JOIN surveys s ON s.id = d.survey_id WHERE d.day BETWEEN ${a} AND ${b} GROUP BY 1, d.supplier_id, s.client_id`);
  const [now, prev, monthly, sups, cls, qual, svs, meth] = await Promise.all([
    sel(from, to), sel(pFrom, pTo), sel(`${first}-01`, today, true),
    run(sql`SELECT s.id, s.code, s.name, s.status, s.quality_score, s.fraud_rate, s.payment_terms, s.type, u.name AS owner FROM suppliers s LEFT JOIN users u ON u.id = s.supply_manager_id ORDER BY s.id`),
    run(sql`SELECT id, name FROM clients ORDER BY name`),
    run(sql`SELECT supplier_id, day >= ${d90} AS recent, SUM(starts) AS starts, SUM(fraud) AS fraud, SUM(security_terms + duplicates + speeders + straightliners) AS bad FROM supplier_performance_daily WHERE day >= ${d180} GROUP BY supplier_id, recent`),
    run(sql`SELECT client_id, excluded_suppliers FROM surveys WHERE excluded_suppliers IS NOT NULL`),
    run(sql`SELECT supplier_id, method FROM supplier_payables WHERE method IS NOT NULL ORDER BY month DESC`),
  ]);
  const agg = (rows: Row[], f: (r: Row) => boolean = () => true) => rows.filter(f).reduce<SAgg>((t, r) => {
    const rec = Number(r.rec), rej = Number(r.rej);
    return { starts: t.starts + Number(r.starts), rec: t.rec + rec, rej: t.rej + rej, pay: t.pay + rec - rej, rev: t.rev + Number(r.rev), cost: t.cost + Number(r.cost) };
  }, zero());
  const tot = agg(now);
  const months = Array.from({ length: 12 }, (_, i) => monthAdd(first, i));
  const clName = new Map(cls.map((c) => [Number(c.id), String(c.name)]));
  /* clients whose surveys exclude the supplier */
  const blockedBy = (code: string, id: number) => [...new Set(svs.filter((s) => { const v = String(s.excluded_suppliers ?? ""); return v.includes(code) || v.split(/[^0-9]+/).includes(String(id)); }).map((s) => clName.get(Number(s.client_id)) ?? ""))].filter(Boolean);

  const suppliers = sups.map((s) => {
    const id = Number(s.id), mine = (r: Row) => Number(r.supplier_id) === id;
    const q = (recent: number) => qual.find((x) => Number(x.supplier_id) === id && Number(x.recent) === recent);
    const rate = (x: Row | undefined, k: string) => (x && Number(x.starts) ? (Number(x[k]) / Number(x.starts)) * 100 : 0);
    const quality = Number(s.quality_score ?? 0), fraud = Number(s.fraud_rate ?? 0);
    const st = String(s.status);
    return {
      id, code: String(s.code), name: String(s.name), status: st === "active" ? "Active" : st === "suspended" ? "Suspended" : st.charAt(0).toUpperCase() + st.slice(1), owner: s.owner ? String(s.owner) : "—",
      terms: Number((String(s.payment_terms ?? "").match(/\d+/) ?? ["30"])[0]), method: String(meth.find((m) => Number(m.supplier_id) === id)?.method ?? (s.type === "HBG-Owned Panel" ? "Internal transfer" : "Wire (USD)")),
      quality, q0: +(quality + (rate(q(0), "bad") - rate(q(1), "bad"))).toFixed(1), fraud, f0: +Math.max(0, fraud - (rate(q(1), "fraud") - rate(q(0), "fraud"))).toFixed(1),
      a: agg(now, mine), b: agg(prev, mine), blocked: blockedBy(String(s.code), id),
      months: months.slice().reverse().map((m) => ({ month: m, ...agg(monthly, (r) => mine(r) && r.month === m) })),
      clients: cls.map((c) => ({ id: Number(c.id), name: String(c.name), ...agg(now, (r) => mine(r) && Number(r.client_id) === Number(c.id)) })).filter((c) => c.rec > 0).sort((x, y) => y.rec - x.rec),
    };
  }).filter((s) => s.a.rec > 0 || s.b.rec > 0 || s.status === "Active");
  const supId = sp.supplier ? Number(sp.supplier) : null;
  const rows = suppliers.filter((s) => !supId || s.id === supId);
  const kpi = { a: rows.reduce((t, s) => add(t, s.a), zero()), b: rows.reduce((t, s) => add(t, s.b), zero()) };
  const trend = months.map((m) => ({ label: `${monthLabel(m)}${m === cur ? " (to date)" : ""}`, ...Object.fromEntries(rows.map((s) => { const x = agg(monthly, (r) => r.month === m && Number(r.supplier_id) === s.id); return [s.name, Math.round(x.rev - x.cost)]; })) }));
  const one = supId ? rows[0] : null;
  const oneTrend = one ? one.months.slice().reverse().map((m) => ({ label: `${monthLabel(m.month)}${m.month === cur ? " (to date)" : ""}`, cost: Math.round(m.cost), margin: Math.round(m.rev - m.cost), rate: m.rec ? +((m.rej / m.rec) * 100).toFixed(2) : 0 })) : [];
  return { period, label, prevLabel, rows, tot, kpi, trend, oneTrend, opts: { suppliers: suppliers.map((s) => ({ value: String(s.id), label: s.name })) } };
}
function add(t: SAgg, x: SAgg): SAgg { return { starts: t.starts + x.starts, rec: t.rec + x.rec, rej: t.rej + x.rej, pay: t.pay + x.pay, rev: t.rev + x.rev, cost: t.cost + x.cost }; }
export type SupplierReportRow = Awaited<ReturnType<typeof loadSupplierReports>>["rows"][number];
