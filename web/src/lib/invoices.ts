import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { loadBilling } from "@/lib/client-billing";
import { loadPayables } from "@/lib/supplier-payments";

/* invoices.php: the invoice register. Client invoices (sales), supplier invoices (bills, matched to HBG's payable) and
   credit notes both ways. Documents go to the accounting system in batches on the 5th and the 20th. */

type Sp = Record<string, string | undefined>;
type Row = Record<string, string | number | null>;
export type DocType = "sale" | "bill" | "credit";
export const TYPE_LABEL: Record<DocType, string> = { sale: "Client invoice", bill: "Supplier invoice", credit: "Credit note" };
const r2 = (v: number) => Math.round(v * 100) / 100;
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const dstr = (v: string | number | null) => (v == null ? "" : String(v).slice(0, 10));
const addDays = (d: string, n: number) => ymd(new Date(Date.parse(`${d}T00:00:00Z`) + n * 864e5));
export const batchRef = (on: string) => `ACC-${on.replace(/-/g, "")}`;
export function nextBatch(after: string) { for (let d = addDays(after, 1); ; d = addDays(d, 1)) if (["05", "20"].includes(d.slice(-2))) return d; }

export async function loadInvoices(sp: Sp = {}) {
  const today = ymd(new Date());
  const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];
  const [bill, pay, invs, hist] = await Promise.all([
    loadBilling({ status: "all" }), loadPayables({ status: "all" }),
    run(sql`SELECT id, number, kind, client_id, supplier_id, period, amount, status, issue_date, accounting, accounting_at, related_invoice_id, payable_id, created_at FROM invoices`),
    run(sql`SELECT h.entity, h.entity_id, h.at, h.text, u.name AS by_name FROM finance_history h LEFT JOIN users u ON u.id = h.user_id ORDER BY h.at, h.id`),
  ]);
  const histOf = (entity: string, id: number) => hist.filter((h) => h.entity === entity && Number(h.entity_id) === id).map((h) => ({ at: String(h.at), text: String(h.text), by: h.by_name ? String(h.by_name) : null }));
  const credits = invs.filter((i) => i.kind === "credit");
  const creditsOf = (id: number, states: string[]) => credits.filter((c) => Number(c.related_invoice_id) === id && states.includes(String(c.status)));
  const acc = (i: Row | undefined) => (i?.accounting === "Sent" ? { batch: batchRef(dstr(i.accounting_at) || today), on: dstr(i.accounting_at) } : null);

  const docs = [
    ...bill.rows.filter((p) => p.invoice).map((p) => {
      const inv = p.invoice!, row = invs.find((i) => Number(i.id) === inv.id), cr = creditsOf(inv.id, ["sent"]), credit = r2(-cr.reduce((t, c) => t + Number(c.amount), 0));
      const unpaid = r2(p.amount - credit - p.paid), a = acc(row);
      const payment = unpaid <= 0.005 ? "Paid" : inv.due < today ? "Overdue" : p.paid > 0 || credit > 0 ? "Part Paid" : "Sent";
      const late = Math.round((Date.parse(today) - Date.parse(inv.due)) / 864e5);
      return {
        key: `sale-${inv.id}`, dbId: inv.id, type: "sale" as DocType, ref: inv.ref, month: p.month, party: `c:${p.clientId}`, partyName: p.client, partySub: p.contact, terms: p.terms,
        date: inv.issued, due: inv.due, amount: p.amount, expected: p.amount, credit, paid: p.paid, unpaid, completes: p.approved, po: inv.po,
        match: "Matched", matchSub: "to reconciled revenue", payment,
        paymentSub: payment === "Paid" ? (inv.payments.length ? `paid ${inv.payments[inv.payments.length - 1].on}` : "settled by credit") : `${unpaid.toFixed(2)} open • ${late > 0 ? `${late} days late` : `due in ${-late} days`}`,
        acc: a ? "Sent" : row?.accounting === "Held" ? "Held" : "Waiting", batch: a?.batch ?? "", accOn: a?.on ?? "", reminders: inv.reminders,
        lines: [[`Approved completes, ${p.month}`, p.approved, p.approved ? p.amount / p.approved : 0, p.amount], ...(p.rejected ? [[`Completes rejected by ${p.client} (not billed)`, p.rejected, 0, 0]] : [])] as [string, number, number, number][],
        payableId: 0, payableCode: "", against: "", requestedOn: "", state: "", clientId: p.clientId, history: histOf("invoice", inv.id),
      };
    }),
    ...pay.rows.filter((p) => !p.accruing && !p.internal).map((p) => {
      const row = p.invoice ? invs.find((i) => i.kind === "supplier" && Number(i.payable_id) === p.id) : undefined, id = row ? Number(row.id) : 0;
      const credit = row ? r2(-creditsOf(id, ["received"]).reduce((t, c) => t + Number(c.amount), 0)) : 0;
      const amount = p.invoice?.amount ?? 0, variance = row ? r2(amount - credit - p.amount) : 0;
      const match = !row ? "Missing" : Math.abs(variance) > 0.005 ? "Variance" : "Matched", a = acc(row), diff = p.reported - p.recCompletes;
      const chased = histOf("payable", p.id).filter((h) => /invoice requested/i.test(h.text)).length;
      return {
        key: `bill-${p.id}`, dbId: id, type: "bill" as DocType, ref: p.invoice?.ref ?? "", month: p.month, party: `s:${p.supplierId}`, partyName: p.supplier, partySub: `${p.supplier} • ${p.method}`, terms: p.terms,
        date: p.invoice?.on ?? "", due: p.due, amount, expected: p.amount, credit, paid: p.paid, unpaid: r2(p.amount - p.paid), completes: p.payCompletes, po: "",
        match, matchSub: match === "Missing" ? `no invoice for ${p.code}` : match === "Variance" ? `${diff > 0 ? "+" : ""}${diff} completes • ${variance > 0 ? "+" : "−"}$${Math.abs(variance).toFixed(2)} vs payable` : `to payable ${p.code}`,
        payment: p.status, paymentSub: p.status === "Paid" ? `paid ${p.paidOn}` : p.status === "On Hold" ? "supplier suspended" : !row ? "cannot be paid without it" : `${r2(p.amount - p.paid).toFixed(2)} unpaid`,
        acc: a ? "Sent" : !row ? "None" : match === "Variance" ? "Held" : "Waiting", batch: a?.batch ?? "", accOn: a?.on ?? "", reminders: chased,
        lines: p.lines.map((l) => [`${l.client} (${l.recon})`, l.pay, l.cpi, l.amount]) as [string, number, number, number][],
        payableId: p.id, payableCode: p.code, against: "", requestedOn: "", state: "", clientId: 0, diff, variance, reported: p.reported, recCompletes: p.recCompletes,
        history: [...histOf("payable", p.id), ...(id ? histOf("invoice", id) : [])].sort((x, y) => x.at.localeCompare(y.at)),
      };
    }),
    ...credits.map((c) => {
      const id = Number(c.id), against = invs.find((i) => Number(i.id) === Number(c.related_invoice_id)), out = c.supplier_id == null, state = String(c.status);
      const amount = Number(c.amount), a = acc(c), sid = Number(c.supplier_id), cid = Number(c.client_id);
      const partyName = out ? bill.accounts.find((x) => x.id === cid)?.name ?? "" : pay.rows.find((p) => p.supplierId === sid)?.supplier ?? "";
      return {
        key: `credit-${id}`, dbId: id, type: "credit" as DocType, ref: state === "requested" ? "" : String(c.number), month: String(c.period), party: out ? `c:${cid}` : `s:${sid}`, partyName, partySub: out ? `Accounts Payable, ${partyName}` : partyName, terms: 0,
        date: state === "requested" ? "" : dstr(c.issue_date), due: "", amount, expected: amount, credit: 0, paid: 0, unpaid: 0, completes: 0, po: "",
        match: state === "requested" ? "Awaiting" : "Matched", matchSub: state === "requested" ? `from ${partyName}` : against ? `against ${against.number}` : "not linked to an invoice",
        payment: !out ? (state === "requested" ? "Requested" : "Received") : "Applied", paymentSub: !out ? (state === "requested" ? "reduces the next payment" : "taken off the payable") : "taken off the invoice",
        acc: a ? "Sent" : state === "requested" ? "None" : "Waiting", batch: a?.batch ?? "", accOn: a?.on ?? "", reminders: 0,
        lines: [[against ? `Credit against ${against.number}` : "Credit", 1, amount, amount]] as [string, number, number, number][],
        payableId: Number(c.payable_id ?? 0), payableCode: "", against: against ? String(against.number) : "", againstKey: against ? `${against.kind === "client" ? "sale" : "bill"}-${against.kind === "client" ? against.id : against.payable_id}` : "",
        requestedOn: dstr(c.created_at), state, clientId: out ? cid : 0, history: histOf("invoice", id),
      };
    }),
  ].sort((a, b) => b.month.localeCompare(a.month) || (a.date || "9999").localeCompare(b.date || "9999") * -1);
  type Doc = (typeof docs)[number] & { diff?: number; variance?: number; againstKey?: string; reported?: number; recCompletes?: number };

  const scoped = docs.filter((d) => !sp.party || d.party === sp.party) as Doc[];
  const sales = scoped.filter((d) => d.type === "sale"), bills = scoped.filter((d) => d.type === "bill" && d.ref), exc = scoped.filter((d) => d.match === "Missing" || d.match === "Variance");
  const bucket = (due: string) => { const late = Math.round((Date.parse(today) - Date.parse(due)) / 864e5); return late <= 0 ? 0 : late <= 30 ? 1 : late <= 60 ? 2 : 3; };
  const aging = { Receivables: [0, 0, 0, 0], Payables: [0, 0, 0, 0] };
  for (const d of scoped) if (d.type !== "credit" && d.unpaid > 0.005) aging[d.type === "sale" ? "Receivables" : "Payables"][bucket(d.due)] += d.unpaid;
  const first = docs.map((d) => d.month).sort()[0] ?? "";
  const kpi = {
    sales: sales.reduce((t, d) => t + d.amount - d.credit, 0), salesN: sales.length, salesOpen: sales.filter((d) => d.unpaid > 0.005).length, since: first,
    bills: bills.reduce((t, d) => t + d.amount - d.credit, 0), billsN: bills.length, missing: scoped.filter((d) => d.match === "Missing").length,
    exc: exc.map((d) => `${d.partyName} ${new Date(`${d.month}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" })} (${d.match === "Missing" ? "missing" : "variance"})`),
    waiting: scoped.filter((d) => d.acc === "Waiting").length, held: scoped.filter((d) => d.acc === "Held").length, next: nextBatch(addDays(today, -1)),
  };

  const st = sp.state ?? "", q = sp.q?.trim().toLowerCase();
  const rows = scoped.filter((d) => (!sp.type || d.type === sp.type) && (!sp.period || d.month === sp.period)
    && (st === "exception" ? d.match !== "Matched" : st === "unpaid" ? d.unpaid > 0.005 : st === "pending" ? d.acc === "Waiting" : st === "held" ? d.acc === "Held" : st === "exported" ? d.acc === "Sent" : true)
    && (!q || [d.ref, d.payableCode, d.po, d.batch, TYPE_LABEL[d.type], d.against, d.partyName].some((v) => v.toLowerCase().includes(q))));
  const parties = [...bill.accounts.map((a) => ({ value: `c:${a.id}`, label: a.name })), ...[...new Map(pay.rows.filter((p) => !p.internal).map((p) => [p.supplierId, p.supplier])).entries()].map(([id, n]) => ({ value: `s:${id}`, label: n }))];
  return { rows, kpi, aging, today, opts: { parties, months: [...new Set(docs.map((d) => d.month))].sort().reverse() } };
}
export type InvoiceDoc = Awaited<ReturnType<typeof loadInvoices>>["rows"][number];
