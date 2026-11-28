import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { MIN_MARGIN, PERIODS, monthLabel } from "@/lib/finance-dashboard";

/* finance-reports.php: revenue, supplier cost and gross margin by client, supplier or month, from the reconciliation
   records (client-approved completes at the client CPI; payable completes at the supplier CPI; approved adjustments
   added). Completes the client rejected for other reasons are still paid: that cost is absorbed by HBG. */

type Sp = Record<string, string | undefined>;
type Row = Record<string, string | number | null>;
export { MIN_MARGIN, PERIODS };
export const VIEWS: [string, string][] = [["client", "Client"], ["supplier", "Supplier"], ["month", "Month"]];
export const RECON_ORDER = ["Discrepancy", "Open", "In Progress", "In Field", "Reconciled"];
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const monthAdd = (m: string, n: number) => { const d = new Date(`${m}-01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
export type FAgg = { rec: number; appr: number; rej: number; pay: number; rev: number; cost: number; absorbed: number; margin: number; mPct: number; recRev: number; status: Record<string, number>; worst: string };

export async function loadFinanceReports(sp: Sp = {}) {
  const today = ymd(new Date()), cur = today.slice(0, 7), dayN = +today.slice(8);
  const period = PERIODS.some(([p]) => p === sp.period) ? sp.period! : "month";
  const view = VIEWS.some(([v]) => v === sp.view) ? sp.view! : "client";
  /* whole months: the period and the one before (the current month is to date) */
  const span: Record<string, [string, string, string, string]> = {
    month: [cur, cur, monthAdd(cur, -1), monthAdd(cur, -1)], last: [monthAdd(cur, -1), monthAdd(cur, -1), monthAdd(cur, -2), monthAdd(cur, -2)],
    "3m": [monthAdd(cur, -2), cur, monthAdd(cur, -5), monthAdd(cur, -3)], ytd: [`${cur.slice(0, 4)}-01`, cur, `${+cur.slice(0, 4) - 1}-01`, `${+cur.slice(0, 4) - 1}-${cur.slice(5)}`],
  };
  const [from, to, pFrom, pTo] = span[period];
  const label = ({ month: `${monthLabel(cur)} 1 to ${dayN}`, last: monthLabel(monthAdd(cur, -1), true), "3m": `${monthLabel(monthAdd(cur, -2))} to ${monthLabel(cur)} ${dayN}`, ytd: `1 Jan to ${dayN} ${monthLabel(cur)}` } as Record<string, string>)[period];
  const prevLabel = ({ month: `the same share of ${monthLabel(monthAdd(cur, -1), true)}`, last: monthLabel(monthAdd(cur, -2), true), "3m": "previous 3 months", ytd: "same months last year" } as Record<string, string>)[period];

  const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];
  const [lines, adjs, cls, sups] = await Promise.all([
    run(sql`SELECT r.id AS record_id, r.month, r.client_id, r.status, l.supplier_id, SUM(l.hbg_completes) AS rec,
      SUM(COALESCE(l.client_approved, l.hbg_completes)) AS appr, SUM(l.hbg_completes - IF(l.client_approved IS NULL, 0, l.rejected_supplier)) AS pay,
      SUM(COALESCE(l.client_approved, l.hbg_completes) * l.client_cpi) AS rev, SUM((l.hbg_completes - IF(l.client_approved IS NULL, 0, l.rejected_supplier)) * l.supplier_cpi) AS cost,
      SUM(IF(l.client_approved IS NULL, 0, l.hbg_completes - l.rejected_supplier - l.client_approved) * l.supplier_cpi) AS absorbed
      FROM recon_records r JOIN recon_lines l ON l.record_id = r.id GROUP BY r.id, r.month, r.client_id, r.status, l.supplier_id`),
    run(sql`SELECT a.record_id, a.target, a.supplier_id, a.amount FROM finance_adjustments a WHERE a.status = 'Approved'`),
    run(sql`SELECT id, name FROM clients ORDER BY name`),
    run(sql`SELECT id, name, code FROM suppliers ORDER BY id`),
  ]);
  /* approved adjustments: revenue ones on the record's largest line, cost ones on their supplier's line */
  type L = { record: number; month: string; client: number; supplier: number; status: string; rec: number; appr: number; pay: number; rev: number; cost: number; absorbed: number };
  const L: L[] = lines.map((l) => ({ record: Number(l.record_id), month: String(l.month), client: Number(l.client_id), supplier: Number(l.supplier_id), status: String(l.status), rec: Number(l.rec), appr: Number(l.appr), pay: Number(l.pay), rev: Number(l.rev), cost: Number(l.cost), absorbed: Number(l.absorbed) }));
  for (const a of adjs) {
    const ls = L.filter((l) => l.record === Number(a.record_id));
    if (!ls.length) continue;
    const target = a.target === "cost" ? ls.find((l) => l.supplier === Number(a.supplier_id)) ?? ls[0] : ls.reduce((m, l) => (l.rec > m.rec ? l : m), ls[0]);
    if (a.target === "cost") target.cost += Number(a.amount); else target.rev += Number(a.amount);
  }
  const clientId = sp.client ? Number(sp.client) : null, supId = sp.supplier ? Number(sp.supplier) : null;
  const scoped = L.filter((l) => (!clientId || l.client === clientId) && (!supId || l.supplier === supId));
  const agg = (xs: L[]): FAgg => {
    const t = xs.reduce((s, l) => ({ rec: s.rec + l.rec, appr: s.appr + l.appr, pay: s.pay + l.pay, rev: s.rev + l.rev, cost: s.cost + l.cost, absorbed: s.absorbed + l.absorbed }), { rec: 0, appr: 0, pay: 0, rev: 0, cost: 0, absorbed: 0 });
    const status: Record<string, number> = {};
    for (const l of xs) { const s = l.month === cur ? "In Field" : l.status; status[s] = (status[s] ?? 0) + l.rev; }
    const worst = RECON_ORDER.find((s) => status[s] != null) ?? "In Field";
    return { ...t, rej: t.rec - t.appr, margin: t.rev - t.cost, mPct: t.rev ? ((t.rev - t.cost) / t.rev) * 100 : 0, recRev: status.Reconciled ?? 0, status, worst };
  };
  const inP = (l: L) => l.month >= from && l.month <= to, inPrev = (l: L) => l.month >= pFrom && l.month <= pTo;
  const now = scoped.filter(inP), prev = scoped.filter(inPrev);
  /* this month is to date: the month before counts for the same share of its days */
  const f = period === "month" ? Math.min(1, dayN / +new Date(Date.UTC(+cur.slice(0, 4), +cur.slice(5, 7) - 1, 0)).getUTCDate()) : 1;
  const scale = (x: FAgg): FAgg => (f === 1 ? x : { ...x, rec: x.rec * f, appr: x.appr * f, rej: x.rej * f, pay: x.pay * f, rev: x.rev * f, cost: x.cost * f, absorbed: x.absorbed * f, margin: x.margin * f, recRev: x.recRev * f });
  const a = agg(now), b = scale(agg(prev));
  const clName = new Map(cls.map((c) => [Number(c.id), String(c.name)])), supName = new Map(sups.map((s) => [Number(s.id), String(s.name)]));
  const months12 = Array.from({ length: 12 }, (_, i) => monthAdd(cur, -11 + i));

  /* the table: one row per client, supplier or month */
  const keyOf = (l: L) => (view === "client" ? String(l.client) : view === "supplier" ? String(l.supplier) : l.month);
  const nameOf = (k: string) => (view === "client" ? clName.get(+k) ?? k : view === "supplier" ? supName.get(+k) ?? k : `${new Date(`${k}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })}${k === cur ? " (to date)" : ""}`);
  const keys = view === "month" ? months12.slice().reverse().filter((m) => scoped.some((l) => l.month === m)) : [...new Set(now.map(keyOf))];
  const detailMonths = (xs: L[]) => months12.slice().reverse().map((m) => ({ month: m, ...agg(xs.filter((l) => l.month === m)) })).filter((m) => m.rec > 0);
  const breakdown = (xs: L[], by: "client" | "supplier") => [...new Set(xs.map((l) => (by === "client" ? l.client : l.supplier)))].map((id) => ({ id, name: (by === "client" ? clName : supName).get(id) ?? String(id), ...agg(xs.filter((l) => (by === "client" ? l.client : l.supplier) === id)) })).sort((p, q) => q.rev - p.rev);
  const rows = keys.map((k) => {
    const mine = (view === "month" ? scoped : now).filter((l) => keyOf(l) === k), cur0 = view === "month" ? mine : mine;
    const x = agg(cur0), y = view === "month" ? null : scale(agg(prev.filter((l) => keyOf(l) === k)));
    const all = scoped.filter((l) => keyOf(l) === k);
    return {
      key: k, name: nameOf(k), ...x, prevRev: y?.rev ?? null, prevMPct: y?.mPct ?? null, share: a.rev ? (x.rev / (view === "month" ? agg(scoped.filter((l) => months12.includes(l.month))).rev || 1 : a.rev)) * 100 : 0,
      months: view === "month" ? [] : detailMonths(all),
      by: view === "client" ? breakdown(cur0, "supplier") : view === "supplier" ? breakdown(cur0, "client") : breakdown(cur0, "client"),
      byKind: view === "client" ? "Supplier" : "Client",
    };
  }).sort((p, q) => (view === "month" ? q.key.localeCompare(p.key) : q.rev - p.rev));

  const trend = months12.map((m) => { const x = agg(scoped.filter((l) => l.month === m)); return { label: monthLabel(m), month: m, rev: Math.round(x.rev), cost: Math.round(x.cost), margin: x.rev ? +x.mPct.toFixed(1) : null }; });
  const bySup = view === "supplier";
  const marginBars = (bySup ? breakdown(now, "supplier") : breakdown(now, "client")).filter((x) => x.rev > 0).map((x) => ({ name: x.name, pct: +x.mPct.toFixed(1) }));
  const recon = Array.from({ length: 6 }, (_, i) => monthAdd(cur, -i)).map((m) => {
    const xs = scoped.filter((l) => l.month === m), x = agg(xs);
    const open = [...new Set(xs.filter((l) => l.status !== "Reconciled").map((l) => l.client))].map((c) => { const st = agg(xs.filter((l) => l.client === c)).worst; return `${clName.get(c)} ${st.toLowerCase()}`; });
    return { month: m, ...x, note: m === cur ? "month in field" : open.length ? open.join(", ") : "all clients closed" };
  });
  return {
    period, view, label, prevLabel, cur, from, to, a, b, rows, trend, marginBars, byLabel: bySup ? "Supplier" : "Client", recon,
    opts: { clients: cls.map((c) => ({ value: String(c.id), label: String(c.name) })), suppliers: sups.map((s) => ({ value: String(s.id), label: String(s.name) })) },
  };
}
export type FinanceReportRow = Awaited<ReturnType<typeof loadFinanceReports>>["rows"][number];
