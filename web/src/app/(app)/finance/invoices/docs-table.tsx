"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import { RowMenu } from "@/components/row-menu";
import { docAction, type DocAct } from "./actions";
import type { InvoiceDoc } from "@/lib/invoices";

type Tone = "danger" | "warning" | "info" | "success" | "neutral";
const MATCH: Record<string, Tone> = { Matched: "success", Variance: "danger", Missing: "danger", Awaiting: "warning" };
const PAY: Record<string, Tone> = { Paid: "success", Sent: "info", "Part Paid": "info", Overdue: "danger", "On Hold": "danger", Approved: "info", Scheduled: "info", "Part Approved": "info", "Pending Reconciliation": "warning", Requested: "warning", Received: "success", Applied: "success" };
const ACC: Record<string, Tone> = { Sent: "success", Held: "danger", Waiting: "warning" };
const TYPE: Record<string, string> = { sale: "Client invoice", bill: "Supplier invoice", credit: "Credit note" };
const money = (v: number) => `${v < 0 ? "−" : ""}$${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const n0 = (v: number) => v.toLocaleString("en-US");
const day = (d: string, yr = true) => new Date(`${d.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(yr ? { year: "numeric" } : {}), timeZone: "UTC" });
const mLong = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const PAGE = 10;
const TITLE: Record<DocAct, string> = { credit: "Issue Credit Note", receive: "Record Supplier Invoice", chase: "Chase Supplier", request: "Request Credit Note", recordcn: "Record Credit Note", export: "Send to Accounting" };
const subText = (s: string) => s.replace(/(\d+\.\d{2}) (open|unpaid)/, (_, v, w) => `${money(Number(v))} ${w}`).replace(/paid (\d{4}-\d{2}-\d{2})/, (_, v) => `paid ${day(v, false)}`);

export function DocsTable({ rows, today, next, perms, empty }: { rows: InvoiceDoc[]; today: string; next: string; perms: Record<"credit" | "payable" | "chase" | "export", boolean>; empty: string }) {
  const [page, setPage] = useState(1), [sel, setSel] = useState<string[]>([]);
  const [view, setView] = useState<InvoiceDoc | null>(null), [act, setAct] = useState<{ kind: DocAct; docs: InvoiceDoc[] } | null>(null);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE)), pg = Math.min(page, pages), shown = rows.slice((pg - 1) * PAGE, pg * PAGE);
  const can = (x: InvoiceDoc) => ({
    credit: perms.credit && x.type === "sale" && x.unpaid > 0.005, receive: perms.payable && x.type === "bill" && !x.ref, chase: perms.chase && x.type === "bill" && !x.ref,
    request: perms.payable && x.type === "bill" && x.match === "Variance" && !rows.some((c) => c.type === "credit" && c.state === "requested" && c.against === x.ref),
    recordcn: perms.payable && x.type === "credit" && x.state === "requested", export: perms.export && x.acc === "Waiting",
  });
  const vis = shown.filter((x) => can(x).export), allOn = vis.length > 0 && vis.every((x) => sel.includes(x.key));
  const accSub = (x: InvoiceDoc) => (x.acc === "Sent" ? x.batch : x.acc === "Held" ? (x.type === "bill" ? "until the variance clears" : "held from accounting") : `next batch ${day(next, false)}`);

  return (
    <>
      {sel.length > 0 && <div className="flex flex-wrap items-center gap-2 border-b border-[#eef1f5] bg-[#f7f9fc] px-4 py-2 text-xs">
        <span className="font-semibold text-primary">{sel.length} selected</span>
        <button type="button" className="text-[#8d95a7] hover:text-primary" onClick={() => setSel([])}>Clear</button>
        <Button type="button" size="sm" className="ml-auto" onClick={() => setAct({ kind: "export", docs: rows.filter((x) => sel.includes(x.key)) })}><Icon name="fas fa-cloud-upload-alt" className="mr-1" />Send to Accounting</Button>
      </div>}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1080px]">
          <thead><tr className="bg-[#f7f9fc]">
            <th className={`${th} w-8`}>{perms.export && <input type="checkbox" aria-label="Select all" checked={allOn} onChange={(e) => setSel((s) => e.target.checked ? [...new Set([...s, ...vis.map((x) => x.key)])] : s.filter((k) => !vis.some((x) => x.key === k)))} />}</th>
            {["Document", "Client or Supplier", "Dated", "Amount", "Match", "Payment", "Accounting", "Actions"].map((c) => <th key={c} className={`${th} ${c === "Amount" ? "text-right" : ""}`}>{c}</th>)}
          </tr></thead>
          <tbody>
            {shown.map((x) => {
              const c = can(x);
              return (
                <tr key={x.key} className="text-xs">
                  <td className={td}>{c.export && <input type="checkbox" aria-label={`Select ${x.ref}`} checked={sel.includes(x.key)} onChange={(e) => setSel((s) => e.target.checked ? [...s, x.key] : s.filter((k) => k !== x.key))} />}</td>
                  <td className={td}><button type="button" onClick={() => setView(x)} className="text-left font-semibold text-primary hover:text-gold">
                    <Icon name={x.type === "sale" ? "fas fa-arrow-up text-[#2a9d88]" : x.type === "bill" ? "fas fa-arrow-down text-[#d9a800]" : "fas fa-undo text-[#8d95a7]"} className="mr-1 text-[10px]" />{x.ref || (x.type === "bill" ? "Not received" : "Requested")}</button>
                    <div className={sub}>{TYPE[x.type]} • {mLong(x.month)}{x.po ? ` • PO ${x.po}` : ""}</div></td>
                  <td className={td}><div className="font-semibold text-primary">{x.partyName}</div><div className={sub}>{x.partySub}</div></td>
                  <td className={`${td} whitespace-nowrap`}>{x.date ? <>{day(x.date)}{x.due && x.type !== "credit" && <div className={sub}>due {day(x.due, false)}</div>}</>
                    : <><span className={sub}>{x.type === "credit" ? `asked ${day(x.requestedOn, false)}` : `expected by ${day(x.due, false)}`}</span>{x.reminders > 0 && <div className={sub}>{x.reminders} reminder{x.reminders === 1 ? "" : "s"} sent</div>}</>}</td>
                  <td className={`${td} text-right`}>{x.type === "bill" && !x.ref ? <><span className="text-[#8d95a7]">{money(x.expected)}</span><div className={sub}>HBG payable</div></>
                    : <><b>{money(x.amount)}</b><div className={sub}>{x.credit ? `less ${money(x.credit)} credit` : x.type === "credit" ? "credit" : `${n0(x.completes)} completes`}</div></>}</td>
                  <td className={td}><Badge tone={MATCH[x.match]}>{x.match}</Badge><div className={x.match === "Variance" ? "text-[11px] text-[#d9534f]" : sub}>{x.matchSub}</div></td>
                  <td className={td}><Badge tone={PAY[x.payment] ?? "neutral"}>{x.payment}</Badge><div className={sub}>{subText(x.paymentSub)}</div></td>
                  <td className={td}>{x.acc === "None" ? <span className={sub}>nothing to send</span> : <><Badge tone={ACC[x.acc]}>{x.acc}</Badge><div className={sub}>{accSub(x)}</div></>}</td>
                  <td className={td}><RowMenu viewHref=""
                    items={x.type === "sale" ? [{ label: "Open in Client Billing", href: `/finance/client-billing?client=${x.clientId}&period=${x.month}&status=all`, icon: "fas fa-file-invoice-dollar" }] : x.type === "bill" ? [{ label: "Open Payable", href: `/finance/supplier-payments?q=${x.payableCode}&status=all`, icon: "fas fa-hand-holding-usd" }] : []}
                    actions={[
                      { label: "View Document", icon: "fas fa-eye", onClick: () => setView(x) },
                      ...(c.credit ? [{ label: "Issue Credit Note", icon: "fas fa-minus-circle", onClick: () => setAct({ kind: "credit", docs: [x] }) }] : []),
                      ...(c.receive ? [{ label: "Record Invoice Received", icon: "fas fa-file-import", onClick: () => setAct({ kind: "receive", docs: [x] }) }] : []),
                      ...(c.chase ? [{ label: "Chase Supplier", icon: "fas fa-bell", onClick: () => setAct({ kind: "chase", docs: [x] }) }] : []),
                      ...(c.request ? [{ label: "Request Credit Note", icon: "fas fa-undo", onClick: () => setAct({ kind: "request", docs: [x] }) }] : []),
                      ...(c.recordcn ? [{ label: "Record Credit Note", icon: "fas fa-file-import", onClick: () => setAct({ kind: "recordcn", docs: [x] }) }] : []),
                      ...(c.export ? [{ label: "Send to Accounting", icon: "fas fa-cloud-upload-alt", onClick: () => setAct({ kind: "export", docs: [x] }) }] : []),
                    ]} /></td>
                </tr>
              );
            })}
            {!rows.length && <tr><td colSpan={9} className="py-12 text-center text-xs text-muted">{empty}</td></tr>}
          </tbody>
        </table>
      </div>
      {rows.length > 0 && <div className="flex items-center justify-between border-t border-[#eef1f5] px-4 py-3 text-xs text-[#8d95a7]">
        <span>Showing {(pg - 1) * PAGE + 1} to {Math.min(pg * PAGE, rows.length)} of {rows.length} documents</span>
        {pages > 1 && <div className="flex flex-wrap gap-1">{Array.from({ length: pages }, (_, i) => i + 1).map((n) => <button key={n} type="button" onClick={() => setPage(n)} className={`size-7 rounded ${n === pg ? "bg-primary text-white" : "border border-[#dce3eb] text-primary"}`}>{n}</button>)}</div>}
      </div>}
      {view && <DocView x={view} next={next} onClose={() => setView(null)} onAct={(k) => { const v = view; setView(null); setAct({ kind: k, docs: [v] }); }} canNext={can(view)} />}
      {act && <ActDialog kind={act.kind} docs={act.docs} today={today} next={next} onClose={() => setAct(null)} onDone={() => { setSel((s) => s.filter((k) => !act.docs.some((x) => x.key === k))); setAct(null); }} />}
    </>
  );
}

function DocView({ x, next, onClose, onAct, canNext }: { x: InvoiceDoc; next: string; onClose: () => void; onAct: (k: DocAct) => void; canNext: Record<DocAct, boolean> }) {
  const nextAct = (["receive", "recordcn", "export"] as DocAct[]).find((k) => canNext[k]);
  const accText = x.acc === "Sent" ? `${x.batch}, ${day(x.accOn, false)}` : x.acc === "Held" ? "Held" : x.acc === "Waiting" ? `Next batch ${day(next, false)}` : "Nothing to send";
  const info: [string, string][] = x.type === "sale"
    ? [["Bill To", x.partySub], ["Terms", `Net ${x.terms}`], ["Invoice Date", day(x.date)], ["Due", day(x.due)], ["PO Number", x.po || "Not required"], ["Credit Notes", money(x.credit)], ["Received", money(x.paid)], ["Balance", money(x.unpaid)]]
    : x.type === "bill"
      ? [["Supplier", x.partyName], ["HBG Payable", x.payableCode], ["Received", x.date ? day(x.date) : "Not yet"], ["Due", day(x.due)], ["Supplier Billed", x.ref ? money(x.amount) : "Nothing yet"], ["HBG Payable Amount", money(x.expected)], ["Credit Notes", money(x.credit)], ["Paid", money(x.paid)]]
      : [["Supplier or Client", x.partyName], ["Against", x.against || "—"], ["Requested", x.requestedOn ? day(x.requestedOn) : "—"], ["Received", x.date ? day(x.date) : "Not yet"], ["Amount", money(x.amount)], ["Reference", x.ref || "Not yet"]];
  info.push(["Accounting", accText]);
  const bill = x.type === "bill";
  const download = () => {
    const rows = [[TYPE[x.type], x.ref || "Not received"], [bill ? "Supplier" : "Party", x.partyName], ["Period", mLong(x.month)], ...info.map((i) => [i[0], i[1]]), [], [bill ? "Client (reconciliation)" : "Line", bill ? "Payable Completes" : "Quantity", "Unit", "Amount"], ...x.lines.map((l) => [l[0], l[1], l[2].toFixed(4), l[3].toFixed(2)])];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n")], { type: "text/csv" }));
    a.download = `${x.ref || x.payableCode || "document"}.csv`; a.click();
  };
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-file-invoice" />} title={<span>{x.ref || (bill ? "Supplier invoice not received" : "Credit note requested")} • {x.partyName}</span>}
      footer={<><Button type="button" variant="light" className="mr-auto" onClick={download}><Icon name="fas fa-file-download" className="mr-1" />Download</Button><Button type="button" variant="light" onClick={onClose}>Close</Button>
        {nextAct && <Button type="button" onClick={() => onAct(nextAct)}>{nextAct === "receive" ? "Record Invoice Received" : nextAct === "recordcn" ? "Record Credit Note" : "Send to Accounting"}</Button>}</>}>
      <div className="flex flex-wrap items-center gap-2 text-xs"><span className={sub}>{TYPE[x.type]} • {mLong(x.month)}</span><Badge tone={MATCH[x.match]}>{x.match}</Badge><Badge tone={PAY[x.payment] ?? "neutral"}>{x.payment}</Badge></div>
      <dl className="mt-3 grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">{info.map(([k, v]) => <div key={k} className="grid grid-cols-[130px_1fr]"><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></div>)}</dl>
      <table className="mt-4 w-full text-xs">
        <thead><tr className="bg-[#f7f9fc]">{[bill ? "Client (reconciliation)" : "Line", bill ? "Payable Completes" : "Quantity", "Unit", "Amount"].map((c, i) => <th key={c} className={`${th} ${i ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
        <tbody>{x.lines.map((l, i) => <tr key={i}><td className={td}>{l[0]}</td><td className={`${td} text-right`}>{n0(l[1])}</td><td className={`${td} text-right`}>{money(l[2])}</td><td className={`${td} text-right`}>{money(l[3])}</td></tr>)}</tbody>
        <tfoot className="font-semibold"><tr><td className={td} colSpan={3}>{bill ? "HBG payable" : "Total (USD)"}</td><td className={`${td} text-right`}>{money(bill ? x.expected : x.amount)}</td></tr>
          {bill && x.ref && <tr><td className={td} colSpan={3}>Supplier billed{x.credit ? `, less ${money(x.credit)} credit` : ""}</td><td className={`${td} text-right ${x.match === "Variance" ? "text-[#d9534f]" : ""}`}>{money(x.amount - x.credit)}</td></tr>}</tfoot>
      </table>
      <div className="mt-4 text-xs font-semibold text-primary">History</div>
      <ol className="mt-1 space-y-1 text-xs">{x.history.length ? [...x.history].reverse().map((h, i) => <li key={i} className="grid grid-cols-[100px_1fr] gap-2"><span className={sub}>{day(h.at)}</span><span className="text-[#4b5468]">{h.text}{h.by && <span className={sub}> • {h.by}</span>}</span></li>) : <li className={sub}>No history yet.</li>}</ol>
    </Modal>
  );
}

function ActDialog({ kind, docs, today, next, onClose, onDone }: { kind: DocAct; docs: InvoiceDoc[]; today: string; next: string; onClose: () => void; onDone: () => void }) {
  const x = docs[0], list = kind === "export" ? docs.filter((d) => d.acc === "Waiting") : docs;
  const init = kind === "receive" ? x.expected.toFixed(2) : kind === "request" ? (x.amount - x.credit - x.expected).toFixed(2) : kind === "recordcn" ? (-x.amount).toFixed(2) : "";
  const [ref, setRef] = useState(kind === "receive" ? `INV-${x.partyName.replace(/[^A-Za-z]/g, "").slice(0, 4).toUpperCase()}-${x.month.replace("-", "")}` : "");
  const [date, setDate] = useState(today), [amount, setAmount] = useState(init), [reason, setReason] = useState(""), [note, setNote] = useState("");
  const [tried, setTried] = useState(false), [pending, start] = useTransition();
  const router = useRouter();
  const amt = parseFloat(amount), lastOf = new Date(Date.UTC(+x.month.slice(0, 4), +x.month.slice(5, 7), 0)).toISOString().slice(0, 10);
  const money_ = ["credit", "receive", "request", "recordcn"].includes(kind), refd = kind === "receive" || kind === "recordcn";
  const bad = {
    amount: money_ && (!(amt > 0) || (kind === "credit" && amt > x.unpaid + 0.005) || (kind === "recordcn" && amt > -x.amount + 0.005)),
    ref: refd && !ref.trim(), date: refd && (!date || date > today || (kind === "receive" && date <= lastOf)), reason: kind === "credit" && !reason,
  };
  const err = (b: boolean) => (tried && b ? "border-[#dc3545]" : "");
  const go = () => {
    setTried(true);
    if (Object.values(bad).some(Boolean)) return;
    start(async () => { const r = await docAction(kind, list.map((d) => d.key), { ref, date, amount: amt, reason, note }); if (r.error) toast.error(r.error); else { toast.success(r.message); onDone(); router.refresh(); } });
  };
  const net = list.reduce((t, d) => t + d.amount, 0);
  return (
    <Modal open onClose={onClose} title={TITLE[kind]} footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={pending} onClick={go}>{TITLE[kind]}</Button></>}>
      <div className={sub}>{kind === "export" ? `${list.length} document${list.length === 1 ? "" : "s"}` : `${x.ref || x.payableCode} • ${x.partyName} • ${mLong(x.month)}`}</div>
      <p className="mt-2 text-xs text-[#4b5468]">
        {kind === "credit" && <>Reduces {x.ref} for {x.partyName}. The open balance is <b>{money(x.unpaid)}</b>; the credit note goes to {x.partySub}.</>}
        {kind === "receive" && <>HBG&apos;s payable {x.payableCode} is <b>{money(x.expected)}</b> for {n0(x.completes)} completes. A different amount is flagged as a variance and held from accounting.</>}
        {kind === "chase" && <>Records a request to {x.partyName} for its {mLong(x.month)} invoice. HBG&apos;s payable is {money(x.expected)} and cannot be paid until the invoice arrives.{x.reminders ? ` ${x.reminders} reminder${x.reminders === 1 ? " has" : "s have"} already gone out.` : ""}</>}
        {kind === "request" && <>{x.partyName} billed <b>{money(x.amount)}</b> against HBG&apos;s payable of {money(x.expected)}. The invoice stays held from accounting until the credit note is recorded.</>}
        {kind === "recordcn" && <>Records {x.partyName}&apos;s credit note against {x.against}. If it covers the difference, the invoice matches and can go to accounting.</>}
        {kind === "export" && <>Sends <b>{list.length} document{list.length === 1 ? "" : "s"}</b> ({money(net)} net) to the accounting system now as batch <b>ACC-{today.replace(/-/g, "")}</b>, instead of waiting for the batch on {day(next)}.</>}
      </p>
      {money_ && <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {refd && <div><Label htmlFor="fRef">Supplier&apos;s reference *</Label><Input id="fRef" value={ref} maxLength={40} onChange={(e) => setRef(e.target.value)} className={err(bad.ref)} /></div>}
        {refd && <div><Label htmlFor="fDate">Dated *</Label><Input id="fDate" type="date" max={today} value={date} onChange={(e) => setDate(e.target.value)} className={err(bad.date)} /></div>}
        <div><Label htmlFor="fAmount">{kind === "receive" ? "Invoice amount" : kind === "request" ? "Credit to ask for" : "Credit amount"} * ($)</Label><Input id="fAmount" type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={err(bad.amount)} /></div>
        {kind === "credit" && <div><Label htmlFor="fReason">Reason *</Label><Select id="fReason" value={reason} onChange={(e) => setReason(e.target.value)} className={err(bad.reason)}><option value="">Choose a reason</option>{["Completes rejected after invoicing", "Price correction", "Duplicate completes", "Goodwill"].map((r) => <option key={r}>{r}</option>)}</Select></div>}
      </div>}
      {kind !== "export" && <div className="mt-3"><Label htmlFor="actNote">Note</Label><Textarea id="actNote" rows={2} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} /></div>}
    </Modal>
  );
}
