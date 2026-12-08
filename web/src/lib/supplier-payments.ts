import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { closeFinishedMonths } from "@/lib/month-close";

/* supplier-payments.php: one payable per supplier per month. The approved part (completes on reconciled client
   records) can be scheduled once the supplier's invoice is in (HBG's own panel needs none); the rest waits on client
   reconciliation. The current month is accruing and not payable yet. */

type Sp = Record<string, string | undefined>;
type Row = Record<string, string | number | null>;
export const PAY_STATUSES = ["Accruing", "On Hold", "Paid", "Scheduled", "Part Paid", "Part Approved", "Approved", "Pending Reconciliation"] as const;
export const PAY_METHODS = ["Wire (USD)", "ACH", "Internal transfer"];
const r2 = (v: number) => Math.round(v * 100) / 100;
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const monthAdd = (m: string, n: number) => { const d = new Date(`${m}-01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
const lastDay = (m: string) => ymd(new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)));
const addDays = (d: string, n: number) => ymd(new Date(Date.parse(`${d}T00:00:00Z`) + n * 864e5));
export const isInternal = (type: string | null) => type === "HBG-Owned Panel";

export async function loadPayables(sp: Sp = {}) {
  await closeFinishedMonths();
  const today = ymd(new Date()), cur = today.slice(0, 7);
  const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];
  const [pays, sups, lines, accr, hist] = await Promise.all([
    run(sql`SELECT p.*, i.number AS inv_no, i.amount AS inv_amount, i.issue_date AS inv_on FROM supplier_payables p LEFT JOIN invoices i ON i.id = p.supplier_invoice_id ORDER BY p.month DESC, p.supplier_id`),
    run(sql`SELECT id, code, name, type, payment_terms FROM suppliers`),
    run(sql`SELECT l.supplier_id, r.month, r.client_id, c.name AS client, GROUP_CONCAT(DISTINCT r.status) AS st, SUM(l.hbg_completes) AS hbg, SUM(l.rejected_supplier) AS rej,
      SUM(COALESCE(l.supplier_claimed, l.hbg_completes)) AS claimed, SUM((l.hbg_completes - l.rejected_supplier) * l.supplier_cpi) AS amt,
      SUM(IF(r.status = 'Reconciled', (l.hbg_completes - l.rejected_supplier) * l.supplier_cpi, 0)) AS appr
      FROM recon_lines l JOIN recon_records r ON r.id = l.record_id LEFT JOIN clients c ON c.id = r.client_id WHERE r.month < ${cur} GROUP BY l.supplier_id, r.month, r.client_id, c.name`),
    run(sql`SELECT t.supplier_id, t.client_id, c.name AS client, COUNT(*) AS hbg, SUM(t.review = 'Rejected' AND t.fault = 'supplier') AS rej,
      SUM(IF(t.review = 'Rejected' AND t.fault = 'supplier', 0, t.supplier_cpi)) AS amt FROM finance_transactions t LEFT JOIN clients c ON c.id = t.client_id WHERE t.month = ${cur} GROUP BY t.supplier_id, t.client_id, c.name`),
    run(sql`SELECT h.entity_id, h.at, h.text, u.name AS by_name FROM finance_history h LEFT JOIN users u ON u.id = h.user_id WHERE h.entity = 'payable' ORDER BY h.at, h.id`),
  ]);
  const sup = new Map(sups.map((s) => [Number(s.id), s]));
  const termsOf = (id: number) => Number((String(sup.get(id)?.payment_terms ?? "").match(/\d+/) ?? ["30"])[0]);
  const lastMethod = new Map<number, string>();
  for (const p of [...pays].reverse()) if (p.method) lastMethod.set(Number(p.supplier_id), String(p.method));

  type Line = { client: string; recon: string; hbg: number; rej: number; pay: number; cpi: number; amount: number };
  const mkLine = (x: Row, recon: string): Line => {
    const hbg = Number(x.hbg), rej = Number(x.rej ?? 0), amount = r2(Number(x.amt));
    return { client: String(x.client ?? "—"), recon, hbg, rej, pay: hbg - rej, cpi: hbg - rej ? r2(amount / (hbg - rej)) : 0, amount };
  };
  const base = (supplierId: number) => {
    const s = sup.get(supplierId);
    return { supplierId, supplier: String(s?.name ?? ""), terms: termsOf(supplierId), method: lastMethod.get(supplierId) ?? (isInternal(String(s?.type)) ? "Internal transfer" : "Wire (USD)"), internal: isInternal(String(s?.type)) };
  };

  const all = pays.map((p) => {
    const id = Number(p.id), month = String(p.month), supplierId = Number(p.supplier_id), amount = Number(p.amount);
    const ls = lines.filter((l) => Number(l.supplier_id) === supplierId && l.month === month);
    const lineAmt = ls.reduce((t, l) => t + Number(l.amt), 0), apprAmt = ls.reduce((t, l) => t + Number(l.appr), 0);
    const approved = r2(lineAmt ? (amount * apprAmt) / lineAmt : amount), pending = r2(amount - approved);
    const paid = Number(p.paid_amount), hold = p.status === "On Hold", scheduled = p.status === "Scheduled" && p.scheduled_for ? { on: String(p.scheduled_for), amount: Number(p.scheduled_amount ?? amount - paid) } : null;
    const b = base(supplierId);
    const status = hold ? "On Hold" : paid >= amount - 0.005 ? "Paid" : scheduled ? "Scheduled" : paid > 0 ? "Part Paid" : approved > 0 && pending > 0 ? "Part Approved" : pending > 0 ? "Pending Reconciliation" : "Approved";
    const payableNow = hold ? 0 : r2(approved - paid);
    const invoice = p.inv_no ? { ref: String(p.inv_no), amount: Number(p.inv_amount), on: String(p.inv_on ?? "") } : null;
    return {
      id, code: String(p.code), month, ...b, completes: Number(p.completes), payCompletes: Number(p.completes) - Number(p.rejected),
      reported: ls.reduce((t, l) => t + Number(l.claimed), 0), recCompletes: ls.reduce((t, l) => t + Number(l.hbg), 0),
      amount, approved, pending, paid, status, hold, holdReason: p.hold_reason ? String(p.hold_reason) : "", scheduled,
      paidOn: p.paid_at ? ymd(new Date(String(p.paid_at).replace(" ", "T") + "Z")) : "", payRef: p.reference ? String(p.reference) : "",
      due: p.due_date ? String(p.due_date) : addDays(lastDay(month), b.terms), invoice, payableNow,
      canSchedule: payableNow > 0 && !scheduled && (!!invoice || b.internal), canPay: !!scheduled, needsInvoice: !invoice && !b.internal, accruing: false,
      lines: ls.map((l) => mkLine(l, String(l.st).split(",").find((s) => s !== "Reconciled") ?? "Reconciled")),
      history: hist.filter((h) => Number(h.entity_id) === id).map((h) => ({ at: String(h.at), text: String(h.text), by: h.by_name ? String(h.by_name) : null })),
    };
  });
  /* the current month, from completes so far */
  const supIds = [...new Set(accr.map((a) => Number(a.supplier_id)))].sort((a, b) => a - b);
  for (const sid of supIds) {
    const ls = accr.filter((a) => Number(a.supplier_id) === sid).map((a) => mkLine(a, "In Field"));
    const amount = r2(ls.reduce((t, l) => t + l.amount, 0)), hbg = ls.reduce((t, l) => t + l.hbg, 0), pay = ls.reduce((t, l) => t + l.pay, 0);
    all.unshift({
      id: -sid, code: `PAY-${cur.replace("-", "")}-S${String(sid).padStart(2, "0")}`, month: cur, ...base(sid), completes: hbg, payCompletes: pay, reported: hbg, recCompletes: hbg,
      amount, approved: 0, pending: amount, paid: 0, status: "Accruing", hold: false, holdReason: "", scheduled: null, paidOn: "", payRef: "", due: "", invoice: null, payableNow: 0,
      canSchedule: false, canPay: false, needsInvoice: false, accruing: true, lines: ls, history: [],
    });
  }
  all.sort((a, b) => b.month.localeCompare(a.month) || a.supplierId - b.supplierId);

  /* summary: what is owed now, whatever the filters, except the supplier filter */
  const list = all.filter((p) => !sp.supplier || p.supplierId === Number(sp.supplier));
  const appr = list.filter((p) => p.payableNow > 0), since = addDays(today, -90), prev = monthAdd(cur, -1);
  const pend = list.filter((p) => p.pending > 0 && !p.accruing && !p.hold);
  const waits = [...new Set(pend.flatMap((p) => p.lines.filter((l) => l.recon !== "Reconciled").map((l) => l.client)))];
  const hold = list.filter((p) => p.hold), paid = list.filter((p) => p.paid > 0 && p.paidOn >= since);
  const kpi = {
    approved: appr.reduce((t, p) => t + p.payableNow, 0), approvedN: appr.length, scheduled: list.reduce((t, p) => t + (p.scheduled?.amount ?? 0), 0),
    nextDue: appr.filter((p) => !p.scheduled).map((p) => p.due).sort()[0] ?? "",
    pending: pend.reduce((t, p) => t + p.pending, 0), waits, prev,
    hold: hold.reduce((t, p) => t + p.amount - p.paid, 0), holdText: hold.map((p) => `${p.supplier} ${p.month}`),
    paid: paid.reduce((t, p) => t + p.paid, 0), paidN: paid.length, since,
    accruing: list.filter((p) => p.accruing).reduce((t, p) => t + p.amount, 0), cur,
  };

  const st = sp.status ?? "", q = sp.q?.trim().toLowerCase();
  const rows = all.filter((p) => (!sp.period || p.month === sp.period) && (!sp.supplier || p.supplierId === Number(sp.supplier))
    && (st === "all" ? true : st ? p.status === st : p.status !== "Paid" && p.status !== "Accruing")
    && (!q || [p.code, p.supplier, p.invoice?.ref ?? "", p.payRef].some((v) => v.toLowerCase().includes(q))));
  const months = [...new Set(all.map((p) => p.month))].sort().reverse();
  return { rows, kpi, today, opts: { months, suppliers: sups.map((s) => ({ value: String(s.id), label: String(s.name) })) } };
}
export type Payable = Awaited<ReturnType<typeof loadPayables>>["rows"][number];
