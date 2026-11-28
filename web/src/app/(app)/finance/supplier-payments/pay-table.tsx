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
import { payableAction, type PayAct } from "./actions";
import type { Payable } from "@/lib/supplier-payments";

type Tone = "danger" | "warning" | "info" | "success" | "neutral";
const TONE: Record<string, Tone> = { Accruing: "neutral", "On Hold": "danger", Paid: "success", Scheduled: "info", "Part Paid": "info", "Part Approved": "info", Approved: "info", "Pending Reconciliation": "warning" };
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
const TITLES: Record<PayAct, [string, string]> = { invoice: ["Record Supplier Invoice", "Save Invoice"], schedule: ["Schedule Payment", "Schedule"], paid: ["Mark Paid", "Mark Paid"], hold: ["Put on Hold", "Put on Hold"], release: ["Release Hold", "Release"] };

export function PayTable({ rows, today, canAct, empty }: { rows: Payable[]; today: string; canAct: boolean; empty: string }) {
  const [page, setPage] = useState(1), [sel, setSel] = useState<number[]>([]);
  const [view, setView] = useState<Payable | null>(null), [act, setAct] = useState<{ kind: PayAct; rows: Payable[] } | null>(null);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE)), pg = Math.min(page, pages), shown = rows.slice((pg - 1) * PAGE, pg * PAGE);
  const selectable = (p: Payable) => canAct && (p.canSchedule || p.canPay);
  const vis = shown.filter(selectable), allOn = vis.length > 0 && vis.every((p) => sel.includes(p.id));
  const open = (kind: PayAct, list: Payable[]) => { const r = kind === "schedule" ? list.filter((p) => p.canSchedule) : kind === "paid" ? list.filter((p) => p.canPay) : list; if (r.length) setAct({ kind, rows: r }); };
  const days = (d: string) => Math.round((Date.parse(d) - Date.parse(today)) / 864e5);

  return (
    <>
      {sel.length > 0 && <div className="flex flex-wrap items-center gap-2 border-b border-[#eef1f5] bg-[#f7f9fc] px-4 py-2 text-xs">
        <span className="font-semibold text-primary">{sel.length} selected</span>
        <Button type="button" variant="light" size="sm" onClick={() => open("schedule", rows.filter((p) => sel.includes(p.id)))}><Icon name="fas fa-calendar-check" className="mr-1" />Schedule Payment</Button>
        <Button type="button" variant="light" size="sm" onClick={() => open("paid", rows.filter((p) => sel.includes(p.id)))}><Icon name="fas fa-check" className="mr-1" />Mark Paid</Button>
        <button type="button" className="ml-auto text-[#8d95a7] hover:text-primary" onClick={() => setSel([])}>Clear</button>
      </div>}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px]">
          <thead><tr className="bg-[#f7f9fc]">
            <th className={`${th} w-8`}>{canAct && <input type="checkbox" aria-label="Select all" checked={allOn} onChange={(e) => setSel((s) => e.target.checked ? [...new Set([...s, ...vis.map((p) => p.id)])] : s.filter((i) => !vis.some((p) => p.id === i)))} />}</th>
            {["Payable", "Supplier", "Completes", "Amount", "Supplier Invoice", "Due", "Status", "Actions"].map((c) => <th key={c} className={`${th} ${c === "Completes" || c === "Amount" ? "text-right" : ""}`}>{c}</th>)}
          </tr></thead>
          <tbody>
            {shown.map((p) => {
              const diff = p.reported - p.recCompletes, off = p.invoice ? Math.round((p.invoice.amount - p.amount) * 100) / 100 : 0, left = p.due ? days(p.due) : 0;
              const split = p.accruing ? "to date, not yet payable" : p.paid > 0 && p.paid < p.amount - 0.005 ? `${money(p.paid)} paid` : p.pending > 0 && p.approved > 0 ? `${money(p.approved)} approved • ${money(p.pending)} pending` : "";
              const note = p.accruing ? "" : p.status === "Paid" ? `paid ${day(p.paidOn, false)}` : p.scheduled ? `scheduled ${day(p.scheduled.on, false)}` : p.status !== "On Hold" ? (left < 0 ? `${-left} days late` : `in ${left} days`) : "";
              return (
                <tr key={p.id} className="text-xs">
                  <td className={td}>{selectable(p) && <input type="checkbox" aria-label={`Select ${p.code}`} checked={sel.includes(p.id)} onChange={(e) => setSel((s) => e.target.checked ? [...s, p.id] : s.filter((i) => i !== p.id))} />}</td>
                  <td className={td}><button type="button" onClick={() => setView(p)} className="font-mono text-[11px] font-semibold text-primary hover:text-gold">{p.code}</button><div className={sub}>{mLong(p.month)}</div></td>
                  <td className={td}><div className="font-semibold text-primary">{p.supplier}</div><div className={sub}>Net {p.terms} • {p.method}</div></td>
                  <td className={`${td} text-right`}>{n0(p.payCompletes)}<div className={sub}>of {n0(p.completes)} • {n0(p.completes - p.payCompletes)} not paid</div>{diff !== 0 && <div className="text-[11px] text-[#d9534f]">supplier reports {diff > 0 ? "+" : ""}{diff}</div>}</td>
                  <td className={`${td} text-right`}><b>{money(p.amount)}</b>{split && <div className={sub}>{split}</div>}</td>
                  <td className={td}>{p.internal ? <span className={sub}>Not needed (internal)</span> : p.accruing ? <span className={sub}>After month end</span> : !p.invoice ? <span className="text-[#d9534f]"><Icon name="fas fa-exclamation-circle" className="mr-1" />Not received</span>
                    : <><div>{p.invoice.ref}</div><div className={Math.abs(off) >= 0.01 ? "text-[11px] text-[#d9534f]" : sub}>{money(p.invoice.amount)}{Math.abs(off) >= 0.01 ? `, ${off > 0 ? "+" : ""}${money(off)} vs HBG` : " • matches"}</div></>}</td>
                  <td className={`${td} whitespace-nowrap`}>{p.accruing ? <span className={sub}>{day(lastOf(p.month))} month end</span> : <>{day(p.due)}{note && <div className={left < 0 && !p.scheduled && p.status !== "Paid" ? "text-[11px] text-[#d9534f]" : sub}>{note}</div>}</>}</td>
                  <td className={td}><Badge tone={TONE[p.status]}>{p.status}</Badge>{p.status === "Paid" && p.payRef && <div className={sub}>{p.payRef}</div>}{p.hold && <div className={`${sub} max-w-[160px]`}>{p.holdReason.split(/[.;]/)[0]}</div>}</td>
                  <td className={td}><RowMenu items={[]} actions={[
                    { label: "View Statement", icon: "fas fa-eye", onClick: () => setView(p) },
                    ...(canAct && p.needsInvoice && !p.accruing ? [{ label: "Record Supplier Invoice", icon: "fas fa-file-invoice", onClick: () => open("invoice", [p]) }] : []),
                    ...(canAct && p.canSchedule ? [{ label: "Schedule Payment", icon: "fas fa-calendar-check", onClick: () => open("schedule", [p]) }] : []),
                    ...(canAct && p.canPay ? [{ label: "Mark Paid", icon: "fas fa-check", onClick: () => open("paid", [p]) }] : []),
                    ...(canAct && !p.accruing && p.status !== "Paid" ? [p.hold ? { label: "Release Hold", icon: "fas fa-play-circle", onClick: () => open("release", [p]) } : { label: "Put on Hold", icon: "fas fa-pause-circle", danger: true, onClick: () => open("hold", [p]) }] : []),
                  ]} /></td>
                </tr>
              );
            })}
            {!rows.length && <tr><td colSpan={9} className="py-12 text-center text-xs text-muted">{empty}</td></tr>}
          </tbody>
        </table>
      </div>
      {rows.length > 0 && <div className="flex items-center justify-between border-t border-[#eef1f5] px-4 py-3 text-xs text-[#8d95a7]">
        <span>Showing {(pg - 1) * PAGE + 1} to {Math.min(pg * PAGE, rows.length)} of {rows.length} payables</span>
        {pages > 1 && <div className="flex gap-1">{Array.from({ length: pages }, (_, i) => i + 1).map((n) => <button key={n} type="button" onClick={() => setPage(n)} className={`size-7 rounded ${n === pg ? "bg-primary text-white" : "border border-[#dce3eb] text-primary"}`}>{n}</button>)}</div>}
      </div>}
      {view && <Statement p={view} onClose={() => setView(null)} />}
      {act && <ActDialog kind={act.kind} rows={act.rows} today={today} onClose={() => setAct(null)} onDone={() => { setSel((s) => s.filter((i) => !act.rows.some((p) => p.id === i))); setAct(null); }} />}
    </>
  );
}

function Statement({ p, onClose }: { p: Payable; onClose: () => void }) {
  const csv = () => {
    const rows = [["Client", "Reconciliation", "HBG Completes", "Rejected, Not Paid", "Payable", "Avg CPI", "Amount"], ...p.lines.map((l) => [l.client, l.recon, l.hbg, l.rej, l.pay, l.cpi, l.amount])];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n")], { type: "text/csv" }));
    a.download = `${p.code}-statement.csv`; a.click();
  };
  const tot = p.lines.reduce((t, l) => ({ hbg: t.hbg + l.hbg, rej: t.rej + l.rej, pay: t.pay + l.pay, amount: t.amount + l.amount }), { hbg: 0, rej: 0, pay: 0, amount: 0 });
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-file-invoice-dollar" />} title={<span>Payable <span className="font-mono">{p.code}</span> • {p.supplier}</span>}
      footer={<><Button type="button" variant="light" className="mr-auto" onClick={csv}><Icon name="fas fa-file-download" className="mr-1" />Download Statement</Button><Button type="button" variant="light" onClick={onClose}>Close</Button></>}>
      <div className={sub}>{mLong(p.month)} • Net {p.terms} • {p.method} • <Badge tone={TONE[p.status]}>{p.status}</Badge></div>
      <div className="mt-3 overflow-x-auto"><table className="w-full text-xs">
        <thead><tr className="bg-[#f7f9fc]">{["Client", "Reconciliation", "HBG Completes", "Rejected, Not Paid", "Payable", "Avg CPI", "Amount"].map((c, i) => <th key={c} className={`${th} ${i > 1 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
        <tbody>{p.lines.map((l) => <tr key={l.client}><td className={td}>{l.client}</td><td className={td}><Badge tone={RECON[l.recon] ?? "neutral"}>{l.recon}</Badge></td>
          <td className={`${td} text-right`}>{n0(l.hbg)}</td><td className={`${td} text-right`}>{n0(l.rej)}</td><td className={`${td} text-right`}>{n0(l.pay)}</td><td className={`${td} text-right`}>{money(l.cpi)}</td><td className={`${td} text-right`}>{money(l.amount)}</td></tr>)}
          <tr className="font-semibold"><td className={td} colSpan={2}>Total</td><td className={`${td} text-right`}>{n0(tot.hbg)}</td><td className={`${td} text-right`}>{n0(tot.rej)}</td><td className={`${td} text-right`}>{n0(tot.pay)}</td><td className={td} /><td className={`${td} text-right`}>{money(tot.amount)}</td></tr>
        </tbody></table></div>
      {p.history.length > 0 && <>
        <div className="mt-4 text-xs font-semibold text-primary">History</div>
        <ol className="mt-1 space-y-1 text-xs">{p.history.map((h, i) => <li key={i} className="grid grid-cols-[100px_1fr] gap-2"><span className={sub}>{day(h.at)}</span><span className="text-[#4b5468]">{h.text}{h.by && <span className={sub}> • {h.by}</span>}</span></li>)}</ol>
      </>}
    </Modal>
  );
}

function ActDialog({ kind, rows, today, onClose, onDone }: { kind: PayAct; rows: Payable[]; today: string; onClose: () => void; onDone: () => void }) {
  const one = rows.length === 1 ? rows[0] : null;
  const total = rows.reduce((t, p) => t + (kind === "paid" ? p.scheduled?.amount ?? 0 : kind === "schedule" ? p.payableNow : p.amount - p.paid), 0);
  const firstDue = rows.map((p) => p.due).sort()[0];
  const [invRef, setInvRef] = useState(""), [invAmount, setInvAmount] = useState(""), [payRef, setPayRef] = useState(""), [reason, setReason] = useState("");
  const [payDate, setPayDate] = useState(firstDue > today ? new Date(Date.parse(firstDue) - 864e5).toISOString().slice(0, 10) : today);
  const [method, setMethod] = useState(one?.method ?? "Wire (USD)"), [tried, setTried] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const amt = parseFloat(invAmount), off = one && Number.isFinite(amt) ? Math.round((amt - one.amount) * 100) / 100 : null;
  const bad = { invRef: kind === "invoice" && !invRef.trim(), invAmount: kind === "invoice" && !(amt > 0), payDate: kind === "schedule" && (!payDate || payDate < today), payRef: kind === "paid" && !payRef.trim(), reason: (kind === "hold" || kind === "release") && !reason.trim() };
  const err = (b: boolean) => (tried && b ? "border-[#dc3545]" : "");
  const go = () => {
    setTried(true);
    if (Object.values(bad).some(Boolean)) return;
    start(async () => {
      const r = await payableAction(kind, rows.map((p) => p.id), { invRef, invAmount: amt, payDate, method, payRef, reason });
      if (r.error) toast.error(r.error); else { toast.success(r.message); onDone(); router.refresh(); }
    });
  };
  return (
    <Modal open onClose={onClose} title={TITLES[kind][0]} footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" variant={kind === "hold" ? "danger" : "primary"} disabled={pending} onClick={go}>{TITLES[kind][1]}</Button></>}>
      <div className={sub}>{one ? `${one.code} • ${one.supplier} • ${mLong(one.month)}` : `${rows.length} payables • ${money(total)}`}</div>
      <p className="mt-2 text-xs text-[#4b5468]">
        {kind === "invoice" && <>HBG owes <b>{money(one?.amount ?? 0)}</b> for {n0(one?.payCompletes ?? 0)} payable completes. The invoice is checked against this amount.</>}
        {kind === "schedule" && <>Pays the approved amount, <b>{money(total)}</b>.{rows.some((p) => p.pending > 0) && " Completes still waiting on client reconciliation are paid later, on a second run."}</>}
        {kind === "paid" && <>Records <b>{money(total)}</b> as paid. Use the bank or ERP reference so the payment can be traced.</>}
        {kind === "hold" && "No payment goes out while the payable is on hold. Any scheduled payment is cancelled."}
        {kind === "release" && <>The payable can be scheduled again. Held since: {one?.holdReason}</>}
      </p>
      {kind === "invoice" && <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div><Label htmlFor="invRef">Supplier invoice number *</Label><Input id="invRef" value={invRef} maxLength={40} onChange={(e) => setInvRef(e.target.value)} className={err(bad.invRef)} /></div>
        <div><Label htmlFor="invAmount">Invoice amount * ($)</Label><Input id="invAmount" type="number" step="0.01" value={invAmount} onChange={(e) => setInvAmount(e.target.value)} className={err(bad.invAmount)} /></div>
        {off != null && <div className={`rounded-md px-3 py-2 text-xs sm:col-span-2 ${Math.abs(off) < 0.01 ? "border border-[#dce3eb]" : "bg-[#fff6e0] text-[#8a6100]"}`}>
          {Math.abs(off) < 0.01 ? <><Icon name="fas fa-check-circle text-[#2a9d88]" className="mr-1" />Matches HBG&apos;s amount.</> : <><Icon name="fas fa-exclamation-triangle" className="mr-1" />{off > 0 ? "+" : ""}{money(off)} against HBG&apos;s {money(one!.amount)}. HBG pays its own reconciled amount; raise the difference with the supplier.</>}</div>}
      </div>}
      {kind === "schedule" && <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div><Label htmlFor="payDate">Payment date *</Label><Input id="payDate" type="date" min={today} value={payDate} onChange={(e) => setPayDate(e.target.value)} className={err(bad.payDate)} /></div>
        <div><Label htmlFor="payMethod">Method</Label><Select id="payMethod" value={method} onChange={(e) => setMethod(e.target.value)}>{["Wire (USD)", "ACH", "Internal transfer"].map((m) => <option key={m}>{m}</option>)}</Select></div>
      </div>}
      {kind === "paid" && <div className="mt-3"><Label htmlFor="payRef">Payment reference *</Label><Input id="payRef" placeholder="Bank or ERP reference" maxLength={60} value={payRef} onChange={(e) => setPayRef(e.target.value)} className={err(bad.payRef)} /></div>}
      {(kind === "hold" || kind === "release") && <div className="mt-3"><Label htmlFor="actReason">Reason *</Label><Textarea id="actReason" rows={2} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} className={err(bad.reason)} /></div>}
    </Modal>
  );
}
