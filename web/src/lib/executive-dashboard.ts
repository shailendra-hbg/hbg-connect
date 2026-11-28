import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { MIN_MARGIN, PERIODS, monthLabel } from "@/lib/finance-dashboard";

/* PRD 11.4 A Executive Dashboard: revenue, cost, margin, active clients / suppliers / surveys, traffic, completes,
   conversion, quality and API health, for the Finance Dashboard's periods so the figures agree. */

type Sp = Record<string, string | undefined>;
type Row = Record<string, string | number | null>;
export { MIN_MARGIN, PERIODS };
const monthAdd = (m: string, n: number) => { const d = new Date(`${m}-01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];

export async function loadExecutive(sp: Sp = {}) {
  const period = PERIODS.some(([p]) => p === sp.period) ? sp.period! : "month";
  const cur = new Date().toISOString().slice(0, 7), first = monthAdd(cur, -11);
  const [from, to] = period === "month" ? [cur, cur] : period === "last" ? [monthAdd(cur, -1), monthAdd(cur, -1)] : period === "3m" ? [monthAdd(cur, -2), cur] : [`${cur.slice(0, 4)}-01`, cur];
  const n = period === "ytd" ? 0 : period === "3m" ? 3 : 1;
  const [pFrom, pTo] = n ? [monthAdd(from, -n), monthAdd(to, -n)] : [`${+cur.slice(0, 4) - 1}-01`, `${+cur.slice(0, 4) - 1}${cur.slice(4)}`];
  const label = ({ month: monthLabel(cur, true), last: monthLabel(monthAdd(cur, -1), true), "3m": `${monthLabel(from)} to ${monthLabel(to)}`, ytd: `${cur.slice(0, 4)} to date` } as Record<string, string>)[period];

  const [monthly, cls, sups, counts, apiNow, ints, alerts, recon] = await Promise.all([
    run(sql`SELECT DATE_FORMAT(d.day, '%Y-%m') AS m, s.client_id, d.supplier_id, SUM(d.traffic) AS traffic, SUM(d.starts) AS starts, SUM(d.completes) AS rec, SUM(d.rejected) AS rej,
      SUM(d.fraud) AS fraud, SUM(d.revenue) AS rev, SUM(d.cost) AS cost FROM supplier_performance_daily d JOIN surveys s ON s.id = d.survey_id
      WHERE d.day >= ${`${pFrom < first ? pFrom : first}-01`} GROUP BY 1, s.client_id, d.supplier_id`),
    run(sql`SELECT id, name, status FROM clients`),
    run(sql`SELECT id, name, code, status, quality_score FROM suppliers`),
    run(sql`SELECT (SELECT COUNT(*) FROM surveys WHERE status = 'live') AS live_surveys, (SELECT COUNT(*) FROM surveys) AS surveys,
      (SELECT COUNT(*) FROM projects WHERE status = 'live') AS live_projects, (SELECT COUNT(*) FROM projects) AS projects`),
    run(sql`SELECT COUNT(*) AS n, SUM(status_code >= 400) AS failed FROM api_logs WHERE created_at >= (SELECT MAX(created_at) FROM api_logs) - INTERVAL 7 DAY`),
    run(sql`SELECT health, status FROM integrations`),
    run(sql`SELECT severity, COUNT(*) AS n FROM alerts WHERE status IN ('open', 'acknowledged') GROUP BY severity`),
    run(sql`SELECT COUNT(DISTINCT CONCAT(r.client_id, r.month)) AS open_months, SUM(r.status = 'Discrepancy') AS disc FROM recon_records r WHERE r.status NOT IN ('Reconciled', 'In Field')`),
  ]);
  type A = { traffic: number; starts: number; rec: number; rej: number; fraud: number; rev: number; cost: number };
  const zero = (): A => ({ traffic: 0, starts: 0, rec: 0, rej: 0, fraud: 0, rev: 0, cost: 0 });
  const agg = (f: string, t: string, pick: (r: Row) => boolean = () => true) => monthly.filter((r) => String(r.m) >= f && String(r.m) <= t && pick(r)).reduce<A>((s, r) => ({
    traffic: s.traffic + Number(r.traffic), starts: s.starts + Number(r.starts), rec: s.rec + Number(r.rec), rej: s.rej + Number(r.rej), fraud: s.fraud + Number(r.fraud), rev: s.rev + Number(r.rev), cost: s.cost + Number(r.cost) }), zero());
  /* this month is to date: the month before counts for the same share of its days */
  const dayN = new Date().getUTCDate(), f = period === "month" ? Math.min(1, dayN / new Date(Date.UTC(+cur.slice(0, 4), +cur.slice(5, 7) - 1, 0)).getUTCDate()) : 1;
  const scale = (x: A): A => ({ traffic: x.traffic * f, starts: x.starts * f, rec: x.rec * f, rej: x.rej * f, fraud: x.fraud * f, rev: x.rev * f, cost: x.cost * f });
  const a = agg(from, to), b = scale(agg(pFrom, pTo));
  const pct = (x: number, y: number) => (y ? (x / y) * 100 : 0);

  /* supplier quality weighted by the completes each delivered in the period */
  const supQ = sups.map((s) => ({ q: Number(s.quality_score), rec: agg(from, to, (r) => Number(r.supplier_id) === Number(s.id)).rec }));
  const qW = supQ.reduce((t, s) => t + s.rec, 0), quality = qW ? supQ.reduce((t, s) => t + s.q * s.rec, 0) / qW : 0;
  const healthy = ints.filter((i) => i.health === "healthy").length, monitored = ints.filter((i) => i.health !== "not monitored" && i.status !== "disabled").length;
  const sev = (k: string) => Number(alerts.find((x) => x.severity === k)?.n ?? 0);

  const months = Array.from({ length: 12 }, (_, i) => monthAdd(first, i));
  const trend = months.map((m) => { const x = agg(m, m); return { label: monthLabel(m), month: m, rev: Math.round(x.rev), cost: Math.round(x.cost), margin: x.rev ? +pct(x.rev - x.cost, x.rev).toFixed(1) : null }; });
  const topClients = cls.map((c) => { const x = agg(from, to, (r) => Number(r.client_id) === Number(c.id)), y = scale(agg(pFrom, pTo, (r) => Number(r.client_id) === Number(c.id))); return { id: Number(c.id), name: String(c.name), rev: x.rev, prev: y.rev, margin: pct(x.rev - x.cost, x.rev), share: pct(x.rev, a.rev) }; })
    .filter((c) => c.rev > 0).sort((p, q) => q.rev - p.rev).slice(0, 6);
  const topSuppliers = sups.map((s) => { const x = agg(from, to, (r) => Number(r.supplier_id) === Number(s.id)); return { id: Number(s.id), name: String(s.name), code: String(s.code), status: String(s.status), rec: x.rec, conv: pct(x.rec, x.starts), quality: Number(s.quality_score), rejection: pct(x.rej, x.rec), margin: x.rev - x.cost }; })
    .filter((s) => s.rec > 0).sort((p, q) => q.rec - p.rec).slice(0, 6);

  return {
    period, label, prevLabel: period === "ytd" ? "same period last year" : period === "3m" ? "previous 3 months" : period === "month" ? `the same share of ${monthLabel(pFrom, true)}` : monthLabel(pFrom, true),
    kpi: {
      rev: a.rev, revPrev: b.rev, cost: a.cost, costPrev: b.cost, margin: a.rev - a.cost, marginPct: pct(a.rev - a.cost, a.rev), marginPctPrev: pct(b.rev - b.cost, b.rev),
      traffic: a.traffic, trafficPrev: b.traffic, starts: a.starts, rec: a.rec, recPrev: b.rec, conversion: pct(a.rec, a.starts), conversionPrev: pct(b.rec, b.starts),
      rejection: pct(a.rej, a.rec), fraud: pct(a.fraud, a.starts), quality,
      activeClients: cls.filter((c) => c.status === "active").length, clients: cls.length, activeSuppliers: sups.filter((s) => s.status === "active").length, suppliers: sups.length,
      liveSurveys: Number(counts[0].live_surveys), surveys: Number(counts[0].surveys), liveProjects: Number(counts[0].live_projects), projects: Number(counts[0].projects),
      apiCalls: Number(apiNow[0].n), apiError: pct(Number(apiNow[0].failed ?? 0), Number(apiNow[0].n)), healthy, monitored,
      critical: sev("critical"), high: sev("high"), reconOpen: Number(recon[0].open_months ?? 0), reconDisc: Number(recon[0].disc ?? 0),
    },
    trend, highlight: [from, to] as [string, string], topClients, topSuppliers,
  };
}
