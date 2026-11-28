import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { PERIODS, monthLabel } from "@/lib/finance-dashboard";
import { loadProjectReports } from "@/lib/project-reports";

/* client-reports.php: traffic, completes, client rejections, revenue and margin per client for the Finance Dashboard's
   periods (so the totals agree), against the previous period. The current month is to date and not reconciled. */

type Sp = Record<string, string | undefined>;
type Row = Record<string, string | number | null>;
export { PERIODS };
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const monthAdd = (m: string, n: number) => { const d = new Date(`${m}-01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
const lastDay = (m: string) => ymd(new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)));
const RANK = ["Discrepancy", "Open", "In Progress", "In Field", "Reconciled"];
export type Agg = { starts: number; rec: number; rej: number; appr: number; rev: number; cost: number };
const zero = (): Agg => ({ starts: 0, rec: 0, rej: 0, appr: 0, rev: 0, cost: 0 });

export async function loadClientReports(sp: Sp = {}) {
  const today = ymd(new Date()), cur = today.slice(0, 7), dayN = +today.slice(8);
  const period = PERIODS.some(([p]) => p === sp.period) ? sp.period! : "month";
  /* [from, to] days of the period and of the one it is compared with */
  const span: Record<string, [string, string, string, string]> = {
    month: [`${cur}-01`, today, `${monthAdd(cur, -1)}-01`, `${monthAdd(cur, -1)}-${String(Math.min(dayN, +lastDay(monthAdd(cur, -1)).slice(8))).padStart(2, "0")}`],
    last: [`${monthAdd(cur, -1)}-01`, lastDay(monthAdd(cur, -1)), `${monthAdd(cur, -2)}-01`, lastDay(monthAdd(cur, -2))],
    "3m": [`${monthAdd(cur, -2)}-01`, today, `${monthAdd(cur, -5)}-01`, `${monthAdd(cur, -3)}-${String(Math.min(dayN, +lastDay(monthAdd(cur, -3)).slice(8))).padStart(2, "0")}`],
    ytd: [`${cur.slice(0, 4)}-01-01`, today, `${+cur.slice(0, 4) - 1}-01-01`, `${+cur.slice(0, 4) - 1}${today.slice(4)}`],
  };
  const [from, to, pFrom, pTo] = span[period];
  const label = ({ month: `${monthLabel(cur)} 1 to ${dayN}`, last: monthLabel(monthAdd(cur, -1), true), "3m": `${monthLabel(monthAdd(cur, -2))} to ${monthLabel(cur)} ${dayN}`, ytd: `1 Jan to ${dayN} ${monthLabel(cur)}` } as Record<string, string>)[period];
  const prevLabel = ({ month: "same days last month", last: monthLabel(monthAdd(cur, -2), true), "3m": "previous 3 months", ytd: "same period last year" } as Record<string, string>)[period];
  const first = monthAdd(cur, -11);

  const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];
  const sel = (a: string, b: string, byMonth = false) => run(sql`SELECT ${byMonth ? sql`DATE_FORMAT(d.day, '%Y-%m')` : sql`''`} AS month, s.client_id, d.supplier_id, SUM(d.starts) AS starts, SUM(d.completes) AS rec, SUM(d.rejected) AS rej,
    SUM(d.revenue) AS rev, SUM(d.cost) AS cost FROM supplier_performance_daily d JOIN surveys s ON s.id = d.survey_id WHERE d.day BETWEEN ${a} AND ${b} GROUP BY 1, s.client_id, d.supplier_id`);
  const [now, prev, monthly, cls, sups, recs, projs] = await Promise.all([
    sel(from, to), sel(pFrom, pTo), sel(`${first}-01`, today, true),
    run(sql`SELECT c.id, c.name, c.payment_terms, c.billing_email, c.contact_name, c.created_at, u.name AS owner FROM clients c LEFT JOIN users u ON u.id = c.account_owner_id ORDER BY c.name`),
    run(sql`SELECT id, code, name FROM suppliers ORDER BY id`),
    run(sql`SELECT client_id, month, GROUP_CONCAT(DISTINCT status) AS st FROM recon_records GROUP BY client_id, month`),
    loadProjectReports({}),
  ]);
  const agg = (rows: Row[], f: (r: Row) => boolean = () => true) => rows.filter(f).reduce<Agg>((t, r) => {
    const rec = Number(r.rec), rej = Number(r.rej);
    return { starts: t.starts + Number(r.starts), rec: t.rec + rec, rej: t.rej + rej, appr: t.appr + rec - rej, rev: t.rev + Number(r.rev), cost: t.cost + Number(r.cost) };
  }, zero());
  const tot = agg(now), totPrev = agg(prev);
  const months = Array.from({ length: 12 }, (_, i) => monthAdd(first, i));

  const clients = cls.map((c) => {
    const id = Number(c.id), mine = (r: Row) => Number(r.client_id) === id;
    const ps = projs.rows.filter((p) => p.clientId === id);
    return {
      id, name: String(c.name), owner: c.owner ? String(c.owner) : "—", terms: Number((String(c.payment_terms ?? "").match(/\d+/) ?? ["30"])[0]),
      contact: c.billing_email ? String(c.billing_email) : c.contact_name ? String(c.contact_name) : `Accounts Payable, ${c.name}`, since: String(c.created_at ?? "").slice(0, 7),
      a: agg(now, mine), b: agg(prev, mine), projects: ps.length, live: ps.filter((p) => p.status === "Live").length,
      months: months.slice().reverse().map((m) => {
        const x = agg(monthly, (r) => mine(r) && r.month === m), st = recs.find((r) => Number(r.client_id) === id && r.month === m);
        return { month: m, ...x, recon: m === cur ? "In Field" : st ? String(st.st).split(",").sort((p, q) => RANK.indexOf(p) - RANK.indexOf(q))[0] : "—" };
      }),
      suppliers: sups.map((s) => ({ id: Number(s.id), code: String(s.code), name: String(s.name), ...agg(now, (r) => mine(r) && Number(r.supplier_id) === Number(s.id)) })).filter((s) => s.rec > 0).sort((p, q) => q.rec - p.rec),
    };
  }).filter((c) => c.a.rec > 0 || c.b.rec > 0 || c.projects > 0);
  const clientId = sp.client ? Number(sp.client) : null;
  const rows = clients.filter((c) => !clientId || c.id === clientId);
  const scope = clientId ? rows : clients;
  const kpi = { a: scope.reduce((t, c) => sumAgg(t, c.a), zero()), b: scope.reduce((t, c) => sumAgg(t, c.b), zero()) };
  const trend = months.map((m) => ({ month: m, label: `${monthLabel(m)}${m === cur ? " (to date)" : ""}`, ...Object.fromEntries(rows.map((c) => [c.name, Math.round(agg(monthly, (r) => r.month === m && Number(r.client_id) === c.id).rev)])) }));
  const one = clientId ? rows[0] : null;
  const oneTrend = one ? one.months.slice().reverse().map((m) => ({ label: `${monthLabel(m.month)}${m.month === cur ? " (to date)" : ""}`, rev: Math.round(m.rev), rate: m.rec ? +((m.rej / m.rec) * 100).toFixed(2) : 0 })) : [];
  return {
    period, label, prevLabel, rows, tot, totPrev, kpi, trend, oneTrend, cur,
    projects: projs.rows.filter((p) => !clientId || p.clientId === clientId).sort((a, b) => b.revenue - a.revenue),
    opts: { clients: clients.map((c) => ({ value: String(c.id), label: c.name })) },
  };
}
function sumAgg(t: Agg, x: Agg): Agg { return { starts: t.starts + x.starts, rec: t.rec + x.rec, rej: t.rej + x.rej, appr: t.appr + x.appr, rev: t.rev + x.rev, cost: t.cost + x.cost }; }
export type ClientReportRow = Awaited<ReturnType<typeof loadClientReports>>["rows"][number];
