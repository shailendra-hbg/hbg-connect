"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Textarea } from "@/components/ui/form";
import { RowMenu } from "@/components/row-menu";
import { billingAction, type BillAct } from "./actions";
import type { BillingPeriod } from "@/lib/client-billing";

type Tone = "danger" | "warning" | "info" | "success" | "neutral";
const TONE: Record<string, Tone> = { Accruing: "neutral", Draft: "neutral", "Ready to Invoice": "warning", Sent: "info", "Part Paid": "info", Overdue: "danger", Paid: "success" };
const RECON: Record<string, Tone> = { Discrepancy: "danger", Open: "warning", "In Progress": "info", Reconciled: "success", "In Field": "neutral" };
const money = (v: number) => `${v < 0 ? "−" : ""}$${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const n0 = (v: number) => v.toLocaleString("en-US");
const day = (d: string, yr = true) => new Date(`${d.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(yr ? { year: "numeric" } : {}), timeZone: "UTC" });
const mLong = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const lastOf = (m: string) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).toISOString().slice(0, 10);
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const PAGE = 10;
const TITLE: Record<BillAct, string> = { issue: "Issue Invoice", pay: "Record Payment", remind: "Send Reminder" };

export function BillingTable({ rows, today, canIssue, canPay, empty }: { rows: BillingPeriod[]; today: string; canIssue: boolean; canPay: boolean; empty: string }) {
  const [page, setPage] = useState(1), [view, setView] = useState<BillingPeriod | null>(null), [act, setAct] = useState<{ kind: BillAct; p: BillingPeriod } | null>(null);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE)), pg = Math.min(page, pages), shown = rows.slice((pg - 1) * PAGE, pg * PAGE);
  const days = (d: string) => Math.round((Date.parse(d) - Date.parse(today)) / 864e5);
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px]">
          <thead><tr className="bg-[#f7f9fc]">{["Period", "Client", "Approved Completes", "Amount", "Reconciliation", "Invoice", "Due", "Balance", "Actions"].map((c) => <th key={c} className={`${th} ${["Approved Completes", "Amount", "Balance"].includes(c) ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
          <tbody>
            {shown.map((p) => {
              const inv = p.invoice, left = inv ? days(inv.due) : 0, lastPay = inv?.payments[inv.payments.length - 1];
              return (
                <tr key={p.key} className="text-xs">
                  <td className={td}><button type="button" onClick={() => setView(p)} className="font-semibold text-primary hover:text-gold">{inv ? inv.ref : mLong(p.month)}</button>
                    <div className={sub}>{inv ? `${mLong(p.month)}${inv.po ? ` • PO ${inv.po}` : ""}` : p.status === "Accruing" ? `to ${day(today, false)}` : "no invoice yet"}</div></td>
                  <td className={td}><div className="font-semibold text-primary">{p.client}{p.poRequired && <span className="ml-1 rounded bg-[#eef1f5] px-1 text-[10px] text-[#657087]">PO</span>}</div><div className={sub}>Net {p.terms}</div></td>
                  <td className={`${td} text-right`}>{n0(p.approved)}<div className={sub}>of {n0(p.hbg)}{p.rejected ? ` • ${n0(p.rejected)} rejected` : ""}</div></td>
                  <td className={`${td} text-right font-semibold`}>{money(p.amount)}{p.status === "Accruing" && <div className={`${sub} font-normal`}>to date</div>}</td>
                  <td className={td}><Badge tone={RECON[p.recon] ?? "neutral"}>{p.recon}</Badge></td>
                  <td className={td}><Badge tone={TONE[p.status]}>{p.status}</Badge><div className={sub}>{inv ? `sent ${day(inv.issued, false)}` : p.status === "Draft" ? "waits for reconciliation" : p.status === "Accruing" ? "invoiced after month end" : "reconciled, not invoiced"}</div></td>
                  <td className={`${td} whitespace-nowrap`}>{!inv ? <span className={sub}>not set</span> : <>{day(inv.due)}
                    <div className={left < 0 && p.status !== "Paid" ? "text-[11px] text-[#d9534f]" : sub}>{p.status === "Paid" ? `paid ${day(lastPay?.on ?? inv.due, false)}` : left < 0 ? `${-left} days late${inv.reminders ? ` • ${inv.reminders} reminder${inv.reminders === 1 ? "" : "s"}` : ""}` : `in ${left} days`}</div></>}</td>
                  <td className={`${td} text-right`}>{!inv ? <span className="text-[#8d95a7]">{money(0)}</span> : <>{p.balance > 0 ? <b>{money(p.balance)}</b> : money(0)}<div className={sub}>{money(p.paid)} received</div></>}</td>
                  <td className={td}><RowMenu items={p.status === "Draft" ? [{ label: "Open Reconciliation", href: `/finance/reconciliation?client=${p.clientId}&period=${p.month}`, icon: "fas fa-balance-scale" }] : []} viewHref=""
                    actions={[
                      { label: inv ? "View Invoice" : "Preview Invoice", icon: "fas fa-eye", onClick: () => setView(p) },
                      ...(canIssue && p.status === "Ready to Invoice" ? [{ label: "Issue Invoice", icon: "fas fa-paper-plane", onClick: () => setAct({ kind: "issue", p }) }] : []),
                      ...(canPay && inv && p.balance > 0 ? [{ label: "Record Payment", icon: "fas fa-money-check-alt", onClick: () => setAct({ kind: "pay", p }) }] : []),
                      ...(canIssue && ["Overdue", "Sent", "Part Paid"].includes(p.status) ? [{ label: "Send Reminder", icon: "fas fa-bell", onClick: () => setAct({ kind: "remind", p }) }] : []),
                    ]} /></td>
                </tr>
              );
            })}
            {!rows.length && <tr><td colSpan={9} className="py-12 text-center text-xs text-muted">{empty}</td></tr>}
          </tbody>
        </table>
      </div>
      {rows.length > 0 && <div className="flex items-center justify-between border-t border-[#eef1f5] px-4 py-3 text-xs text-[#8d95a7]">
        <span>Showing {(pg - 1) * PAGE + 1} to {Math.min(pg * PAGE, rows.length)} of {rows.length} billing periods</span>
        {pages > 1 && <div className="flex gap-1">{Array.from({ length: pages }, (_, i) => i + 1).map((n) => <button key={n} type="button" onClick={() => setPage(n)} className={`size-7 rounded ${n === pg ? "bg-primary text-white" : "border border-[#dce3eb] text-primary"}`}>{n}</button>)}</div>}
      </div>}
      {view && <InvoiceView p={view} onClose={() => setView(null)} />}
      {act && <ActDialog kind={act.kind} p={act.p} today={today} onClose={() => setAct(null)} />}
    </>
  );
}

function InvoiceView({ p, onClose }: { p: BillingPeriod; onClose: () => void }) {
  const inv = p.invoice, unit = p.approved ? p.amount / p.approved : 0;
  const lines: [string, number, number, number][] = [[`Approved completes, ${mLong(p.month)}`, p.approved, unit, p.amount], ...(p.rejected ? [[`Completes rejected by ${p.client} (not billed)`, p.rejected, 0, 0] as [string, number, number, number]] : [])];
  const download = () => {
    const rows = [["Invoice", inv ? inv.ref : "Preview"], ["Client", p.client, p.contact], ["Period", mLong(p.month)], ["Invoice Date", inv?.issued ?? ""], ["Due", inv?.due ?? ""], ["PO", inv?.po ?? ""], [], ["Line", "Quantity", "Unit", "Amount"], ...lines.map((l) => [l[0], l[1], l[2].toFixed(4), l[3].toFixed(2)]), ["Total (USD)", "", "", p.amount.toFixed(2)], ...(inv?.payments.map((x) => [`Payment ${x.ref}, ${x.on}`, "", "", (-x.amount).toFixed(2)]) ?? []), ...(inv ? [["Balance due", "", "", p.balance.toFixed(2)]] : [])];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n")], { type: "text/csv" }));
    a.download = `${inv ? inv.ref : `preview-${p.client}-${p.month}`}.csv`; a.click();
  };
  const info: [string, string][] = [["Bill To", p.contact], ["Terms", `Net ${p.terms}`], ["Invoice Date", inv ? day(inv.issued) : "Not issued"], ["Due", inv ? day(inv.due) : "Not set"], ["PO Number", inv?.po || (p.poRequired ? "Required" : "Not required")], ["Reconciliation Period", mLong(p.month)], ["Received", money(p.paid)], ["Balance", money(p.balance)]];
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-file-invoice-dollar" />} title={<span>{inv ? `Invoice ${inv.ref}` : "Invoice Preview"} • {p.client}</span>}
      footer={<><Button type="button" variant="light" className="mr-auto" onClick={download}><Icon name="fas fa-file-download" className="mr-1" />Download</Button><Button type="button" variant="light" onClick={onClose}>Close</Button></>}>
      <div className="flex flex-wrap gap-2 text-xs"><Badge tone={TONE[p.status]}>{p.status}</Badge><span className={sub}>{mLong(p.month)}</span><Badge tone={RECON[p.recon] ?? "neutral"}>{p.recon}</Badge></div>
      <dl className="mt-3 grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">{info.map(([k, v]) => <div key={k} className="grid grid-cols-[130px_1fr]"><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></div>)}</dl>
      <table className="mt-4 w-full text-xs">
        <thead><tr className="bg-[#f7f9fc]">{["Line", "Quantity", "Unit", "Amount"].map((c, i) => <th key={c} className={`${th} ${i ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
        <tbody>{lines.map((l) => <tr key={l[0]}><td className={td}>{l[0]}</td><td className={`${td} text-right`}>{n0(l[1])}</td><td className={`${td} text-right`}>{money(l[2])}</td><td className={`${td} text-right`}>{money(l[3])}</td></tr>)}</tbody>
        <tfoot className="font-semibold">
          <tr><td className={td} colSpan={3}>Total (USD){p.status === "Accruing" ? ", to date" : ""}</td><td className={`${td} text-right`}>{money(p.amount)}</td></tr>
          {inv?.payments.map((x, i) => <tr key={i} className="font-normal"><td className={td} colSpan={3}>Payment {x.ref}, {day(x.on, false)}</td><td className={`${td} text-right`}>−{money(x.amount)}</td></tr>)}
          {inv && <tr><td className={td} colSpan={3}>Balance due</td><td className={`${td} text-right`}>{money(p.balance)}</td></tr>}
        </tfoot>
      </table>
      <div className="mt-4 text-xs font-semibold text-primary">History</div>
      <ol className="mt-1 space-y-1 text-xs">{p.history.length ? [...p.history].reverse().map((h, i) => <li key={i} className="grid grid-cols-[100px_1fr] gap-2"><span className={sub}>{day(h.at)}</span><span className="text-[#4b5468]">{h.text}{h.by && <span className={sub}> • {h.by}</span>}</span></li>)
        : <li className={sub}>{p.status === "Accruing" ? "Accruing. The month is invoiced after month end and reconciliation." : "No invoice yet."}</li>}</ol>
    </Modal>
  );
}

function ActDialog({ kind, p, today, onClose }: { kind: BillAct; p: BillingPeriod; today: string; onClose: () => void }) {
  const inv = p.invoice;
  const [date, setDate] = useState(today), [po, setPo] = useState(""), [amount, setAmount] = useState(p.balance.toFixed(2)), [ref, setRef] = useState(""), [note, setNote] = useState("");
  const [tried, setTried] = useState(false), [pending, start] = useTransition();
  const router = useRouter();
  const amt = Math.round(parseFloat(amount) * 100) / 100, late = inv ? -Math.round((Date.parse(inv.due) - Date.parse(today)) / 864e5) : 0;
  const bad = {
    date: kind === "issue" ? !date || date <= lastOf(p.month) || date > today : kind === "pay" ? !date || date < (inv?.issued ?? "") || date > today : false,
    po: kind === "issue" && p.poRequired && !po.trim(), amount: kind === "pay" && (!(amt > 0) || amt > p.balance + 0.005), ref: kind === "pay" && !ref.trim(),
  };
  const err = (b: boolean) => (tried && b ? "border-[#dc3545]" : "");
  const go = () => {
    setTried(true);
    if (Object.values(bad).some(Boolean)) return;
    start(async () => { const r = await billingAction(kind, p.key, { date, po, amount: amt, ref, note }); if (r.error) toast.error(r.error); else { toast.success(r.message); onClose(); router.refresh(); } });
  };
  return (
    <Modal open onClose={onClose} title={TITLE[kind]} footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={pending} onClick={go}>{TITLE[kind]}</Button></>}>
      <div className={sub}>{inv ? inv.ref : mLong(p.month)} • {p.client}</div>
      <p className="mt-2 text-xs text-[#4b5468]">
        {kind === "issue" && <>Bills <b>{money(p.amount)}</b> for {n0(p.approved)} approved completes, due in {p.terms} days. It goes to {p.contact}.</>}
        {kind === "pay" && <>Balance due <b>{money(p.balance)}</b> on {inv?.ref}. A smaller amount is recorded as a part payment.</>}
        {kind === "remind" && inv && <>Records a reminder to {p.contact} for <b>{money(p.balance)}</b> on {inv.ref}{late > 0 ? `, ${late} days past due.` : `, due ${day(inv.due)}.`}{inv.reminders ? ` ${inv.reminders} reminder${inv.reminders === 1 ? " has" : "s have"} already gone out.` : ""}</>}
      </p>
      {kind === "issue" && <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div><Label htmlFor="issueDate">Invoice date *</Label><Input id="issueDate" type="date" value={date} max={today} onChange={(e) => setDate(e.target.value)} className={err(bad.date)} /></div>
        <div><Label htmlFor="issuePo">Client PO number{p.poRequired ? " *" : ""}</Label><Input id="issuePo" value={po} maxLength={40} onChange={(e) => setPo(e.target.value)} className={err(bad.po)} /></div>
      </div>}
      {kind === "pay" && <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div><Label htmlFor="payAmount">Amount received * ($)</Label><Input id="payAmount" type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={err(bad.amount)} /></div>
        <div><Label htmlFor="payDate">Received on *</Label><Input id="payDate" type="date" value={date} max={today} onChange={(e) => setDate(e.target.value)} className={err(bad.date)} /></div>
        <div><Label htmlFor="payRef">Bank reference *</Label><Input id="payRef" value={ref} maxLength={60} onChange={(e) => setRef(e.target.value)} className={err(bad.ref)} /></div>
      </div>}
      <div className="mt-3"><Label htmlFor="actNote">Note</Label><Textarea id="actNote" rows={2} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} /></div>
    </Modal>
  );
}
