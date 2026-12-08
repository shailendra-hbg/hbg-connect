import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { closeFinishedMonths } from "@/lib/month-close";

/* client-billing.php: one billing period per client per month. A month is invoiced once every record for that client is
   reconciled; the invoice bills the client-approved completes. Payments come in against the invoice (part payments allowed). */

type Sp = Record<string, string | undefined>;
type Row = Record<string, string | number | null>;
export const BILL_STATUSES = ["Accruing", "Draft", "Ready to Invoice", "Sent", "Part Paid", "Overdue", "Paid"] as const;
const r2 = (v: number) => Math.round(v * 100) / 100;
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const dstr = (v: string | number | null) => (v == null ? "" : String(v).slice(0, 10));
const addDays = (d: string, n: number) => ymd(new Date(Date.parse(`${d}T00:00:00Z`) + n * 864e5));
const RANK = ["Discrepancy", "Open", "In Progress", "In Field", "Reconciled"];

export async function loadBilling(sp: Sp = {}) {
  await closeFinishedMonths();
  const today = ymd(new Date()), cur = today.slice(0, 7), year = cur.slice(0, 4);
  const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];
  const [cls, per, accr, invs, pays, hist] = await Promise.all([
    run(sql`SELECT id, name, payment_terms, po_required FROM clients ORDER BY name`),
    run(sql`SELECT r.client_id, r.month, GROUP_CONCAT(DISTINCT r.status) AS st, SUM(l.hbg_completes) AS hbg,
      SUM(COALESCE(l.client_approved, l.hbg_completes - l.rejected_supplier - l.rejected_other)) AS appr,
      SUM(COALESCE(l.client_approved, l.hbg_completes - l.rejected_supplier - l.rejected_other) * l.client_cpi) AS rev
      FROM recon_records r JOIN recon_lines l ON l.record_id = r.id WHERE r.month < ${cur} GROUP BY r.client_id, r.month`),
    run(sql`SELECT client_id, COUNT(*) AS hbg, SUM(review <> 'Rejected') AS appr, SUM(IF(review <> 'Rejected', client_cpi, 0)) AS rev FROM finance_transactions WHERE month = ${cur} GROUP BY client_id`),
    run(sql`SELECT id, number, client_id, period, amount, status, issue_date, due_date, po_number, completes, (SELECT -COALESCE(SUM(c.amount), 0) FROM invoices c WHERE c.kind = 'credit' AND c.status = 'sent' AND c.related_invoice_id = invoices.id) AS credited FROM invoices WHERE kind = 'client'`),
    run(sql`SELECT invoice_id, amount, paid_on, reference FROM invoice_payments ORDER BY paid_on, id`),
    run(sql`SELECT h.entity_id, h.at, h.text, u.name AS by_name FROM finance_history h LEFT JOIN users u ON u.id = h.user_id WHERE h.entity = 'invoice' ORDER BY h.at, h.id`),
  ]);
  const client = new Map(cls.map((c) => [Number(c.id), { name: String(c.name), terms: Number((String(c.payment_terms ?? "").match(/\d+/) ?? ["30"])[0]), po: Number(c.po_required) === 1 }]));

  const mk = (clientId: number, month: string, recon: string, hbg: number, appr: number, rev: number) => {
    const c = client.get(clientId)!, i = invs.find((x) => Number(x.client_id) === clientId && x.period === month);
    const invoice = i ? {
      id: Number(i.id), ref: String(i.number), po: i.po_number ? String(i.po_number) : "", issued: dstr(i.issue_date), due: dstr(i.due_date),
      credited: Number(i.credited ?? 0), payments: pays.filter((p) => Number(p.invoice_id) === Number(i.id)).map((p) => ({ amount: Number(p.amount), on: dstr(p.paid_on), ref: String(p.reference) })),
      reminders: hist.filter((h) => Number(h.entity_id) === Number(i.id) && /reminder/i.test(String(h.text))).length,
    } : null;
    const amount = invoice ? Number(i!.amount) : r2(rev), approved = invoice && i!.completes != null ? Number(i!.completes) : appr;
    const paid = invoice ? r2(invoice.payments.reduce((t, p) => t + p.amount, 0)) : 0, balance = invoice ? r2(amount - invoice.credited - paid) : 0;
    const status = month === cur ? "Accruing" : !invoice ? (recon === "Reconciled" ? "Ready to Invoice" : "Draft") : balance <= 0.005 ? "Paid" : invoice.due < today ? "Overdue" : paid > 0 ? "Part Paid" : "Sent";
    return {
      key: `${clientId}-${month}`, clientId, client: c.name, terms: c.terms, poRequired: c.po, contact: `Accounts Payable, ${c.name}`, month, recon, hbg, approved, rejected: hbg - approved,
      amount, paid, balance, status, invoice,
      history: invoice ? hist.filter((h) => Number(h.entity_id) === invoice.id).map((h) => ({ at: String(h.at), text: String(h.text), by: h.by_name ? String(h.by_name) : null })) : [],
    };
  };
  const all = [
    ...per.map((p) => mk(Number(p.client_id), String(p.month), String(p.st).split(",").sort((a, b) => RANK.indexOf(a) - RANK.indexOf(b))[0], Number(p.hbg), Number(p.appr), Number(p.rev))),
    ...accr.map((a) => mk(Number(a.client_id), cur, "In Field", Number(a.hbg), Number(a.appr), Number(a.rev))),
  ].sort((a, b) => b.month.localeCompare(a.month) || a.client.localeCompare(b.client));

  /* client accounts, whatever the filters */
  const accounts = cls.map((c) => {
    const id = Number(c.id), mine = all.filter((p) => p.clientId === id);
    const done = invs.filter((i) => Number(i.client_id) === id).map((i) => ({ i, ps: pays.filter((p) => Number(p.invoice_id) === Number(i.id)) }));
    const days = done.filter((x) => x.ps.length && Number(x.i.amount) - x.ps.reduce((t, p) => t + Number(p.amount), 0) <= 0.005)
      .map((x) => (Date.parse(dstr(x.ps[x.ps.length - 1].paid_on)) - Date.parse(dstr(x.i.issue_date))) / 864e5);
    const last = done.flatMap((x) => x.ps).sort((a, b) => dstr(b.paid_on).localeCompare(dstr(a.paid_on)))[0];
    const cl = client.get(id)!;
    return {
      id, name: cl.name, terms: cl.terms, po: cl.po, contact: `Accounts Payable, ${cl.name}`,
      billed: done.filter((x) => String(x.i.period ?? "").startsWith(year)).reduce((t, x) => t + Number(x.i.amount), 0),
      open: mine.reduce((t, p) => t + p.balance, 0), over: mine.filter((p) => p.status === "Overdue").reduce((t, p) => t + p.balance, 0),
      days: days.length ? Math.round(days.reduce((t, d) => t + d, 0) / days.length) : null, last: last ? { on: dstr(last.paid_on), amount: Number(last.amount) } : null, periods: mine.length,
    };
  }).filter((a) => a.periods > 0);

  const list = all.filter((p) => !sp.client || p.clientId === Number(sp.client));
  const sum = (xs: typeof all, f: (p: (typeof all)[number]) => number) => xs.reduce((t, p) => t + f(p), 0);
  const draft = list.filter((p) => p.status === "Draft"), ready = list.filter((p) => p.status === "Ready to Invoice"), open = list.filter((p) => p.invoice && p.balance > 0);
  const since = addDays(today, -90), got = list.flatMap((p) => p.invoice?.payments ?? []).filter((x) => x.on >= since);
  const kpi = {
    accruing: sum(list.filter((p) => p.status === "Accruing"), (p) => p.amount), draft: sum(draft, (p) => p.amount), ready: sum(ready, (p) => p.amount),
    draftText: draft.map((p) => `${p.client} ${new Date(`${p.month}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" })}`), open: sum(open, (p) => p.balance), openN: open.length, over: sum(open.filter((p) => p.status === "Overdue"), (p) => p.balance),
    got: got.reduce((t, x) => t + x.amount, 0), gotN: got.length, since, cur,
  };

  const st = sp.status ?? "", q = sp.q?.trim().toLowerCase();
  const rows = list.filter((p) => (!sp.period || p.month === sp.period)
    && (st === "all" ? true : st ? p.status === st : p.status !== "Paid" && p.status !== "Accruing")
    && (!q || [p.client, p.invoice?.ref ?? "", p.invoice?.po ?? "", ...(p.invoice?.payments.map((x) => x.ref) ?? [])].some((v) => v.toLowerCase().includes(q))));
  return { rows, accounts, kpi, today, opts: { months: [...new Set(all.map((p) => p.month))].sort().reverse(), clients: accounts.map((a) => ({ value: String(a.id), label: a.name })) } };
}
export type BillingPeriod = Awaited<ReturnType<typeof loadBilling>>["rows"][number];
