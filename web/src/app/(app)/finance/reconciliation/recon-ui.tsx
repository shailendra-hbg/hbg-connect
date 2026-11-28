"use client";
import { createContext, useContext, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import { RowMenu } from "@/components/row-menu";
import { recAction, type RecAct } from "./actions";
import type { ReconAdjustment, ReconRecord } from "@/lib/reconciliation";

type Tone = "danger" | "warning" | "info" | "success" | "neutral";
export const RECON: Record<string, Tone> = { Discrepancy: "danger", Open: "warning", "In Progress": "info", Reconciled: "success", "In Field": "neutral" };
const DIFF: Record<string, Tone> = { "Awaiting File": "neutral", Rejected: "danger", Unmatched: "danger", Disputed: "warning" };
const ADJ: Record<string, Tone> = { Approved: "success", "Pending Approval": "warning", Rejected: "danger" };
const REASONS = ["Speeding", "Straightlining", "Open-end quality", "Duplicate respondent", "Failed attention check", "Over quota", "Client link error"];
const PAID = ["Over quota", "Out of quota", "Client link error", "Duplicate in client data"];
const money = (v: number) => `${v < 0 ? "−" : ""}$${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const n0 = (v: number) => v.toLocaleString("en-US");
const sg = (v: number) => (v > 0 ? `+${n0(v)}` : v < 0 ? `−${n0(-v)}` : "0");
const day = (d: string, yr = true) => (d ? new Date(`${d.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(yr ? { year: "numeric" } : {}), timeZone: "UTC" }) : "");
const mLong = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const PAGE = 10;
const TITLE: Record<RecAct, string> = { file: "Enter Client File", adjust: "Add Adjustment", reconcile: "Mark Reconciled", assign: "Change Owner", approve: "Approve Adjustment", reject: "Reject Adjustment" };

type Perms = { edit: boolean; approve: boolean; userId: number };
type Ctx = { view: (id: number) => void; act: (kind: RecAct, id: number, adjId?: number) => void; perms: Perms; byId: (id: number) => ReconRecord | undefined };
const C = createContext<Ctx>({ view: () => {}, act: () => {}, perms: { edit: false, approve: false, userId: 0 }, byId: () => undefined });

export function ReconProvider({ records, owners, perms, initial, children }: { records: ReconRecord[]; owners: { id: number; name: string }[]; perms: Perms; initial?: number; children: React.ReactNode }) {
  const [view, setView] = useState<number | null>(null), [act, setAct] = useState<{ kind: RecAct; id: number; adjId?: number } | null>(null);
  const byId = (id: number) => records.find((r) => r.id === id);
  useEffect(() => { if (initial) setView(initial); }, [initial]);
  const v = view != null ? byId(view) : undefined, a = act ? byId(act.id) : undefined;
  return (
    <C.Provider value={{ view: setView, act: (kind, id, adjId) => setAct({ kind, id, adjId }), perms, byId }}>
      {children}
      {v && <RecordView r={v} onClose={() => setView(null)} onAdjust={perms.edit && v.status !== "Reconciled" ? () => { setView(null); setAct({ kind: "adjust", id: v.id }); } : undefined} />}
      {act && a && <ActDialog kind={act.kind} r={a} adjId={act.adjId} owners={owners} onClose={() => setAct(null)} />}
    </C.Provider>
  );
}

export function RecTable({ rows, empty }: { rows: ReconRecord[]; empty: string }) {
  const { view, act, perms } = useContext(C);
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE)), pg = Math.min(page, pages), shown = rows.slice((pg - 1) * PAGE, pg * PAGE);
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px]">
          <thead><tr className="bg-[#f7f9fc]">{["Record", "Client and Period", "Client Approved", "Supplier Claimed", "Differences", "Revenue and Cost", "Status", "Actions"].map((c) => <th key={c} className={`${th} ${["Client Approved", "Supplier Claimed", "Revenue and Cost"].includes(c) ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
          <tbody>
            {shown.map((r) => {
              const x = r.t, diff = x.claimed - x.hbg, open = r.status !== "Reconciled";
              return (
                <tr key={r.id} className="text-xs">
                  <td className={td}><button type="button" onClick={() => view(r.id)} className="font-mono text-[11px] font-semibold text-primary hover:text-gold">{r.code}</button><div className={sub}>{r.survey} • {r.name}</div></td>
                  <td className={td}><div className="font-semibold text-primary">{r.client}</div><div className={sub}>{mLong(r.month)} • CPI {money(r.cpi)}</div></td>
                  <td className={`${td} text-right`}>{!x.hasFile ? <><span className="text-[#8d95a7]">no file</span><div className={sub}>of {n0(x.hbg)} HBG</div></> : <><b>{n0(x.appr)}</b><div className={sub}>of {n0(x.hbg)} HBG</div>{x.rej ? <div className="text-[11px] text-[#d9534f]">{n0(x.rej)} rejected</div> : <div className={sub}>none rejected</div>}</>}</td>
                  <td className={`${td} text-right`}><b>{n0(x.claimed)}</b><div className={diff ? "text-[11px] text-[#d9534f]" : sub}>{diff ? `${sg(diff)} vs HBG` : "matches HBG"}</div></td>
                  <td className={td}>{r.differences.length ? <div className="flex flex-wrap gap-1">{r.differences.map((d) => <Badge key={d} tone={DIFF[d]}>{d}</Badge>)}</div> : <span className={sub}>none</span>}</td>
                  <td className={`${td} text-right`}><b>{money(x.rev)}</b><div className={sub}>{x.hasFile ? "cost " : "expected, cost "}{money(x.cost)}</div></td>
                  <td className={td}><Badge tone={RECON[r.status]}>{r.status}</Badge><div className={sub}>{r.owner}{r.closed ? ` • ${day(r.closed, false)}` : ` • opened ${day(r.opened, false)}`}</div></td>
                  <td className={td}><RowMenu viewHref=""
                    items={[...(r.status === "Reconciled" ? [{ label: "Open in Client Billing", href: `/finance/client-billing?client=${r.clientId}&period=${r.month}&status=all`, icon: "fas fa-file-invoice-dollar" }] : []),
                      { label: "View Transactions", href: `/finance/transactions?month=${r.month}&client=${r.clientId}`, icon: "fas fa-exchange-alt" }]}
                    actions={[
                      { label: "View Record", icon: "fas fa-eye", onClick: () => view(r.id) },
                      ...(open && perms.edit && !x.hasFile ? [{ label: "Enter Client File", icon: "fas fa-file-upload", onClick: () => act("file", r.id) }] : []),
                      ...(open && perms.edit ? [{ label: "Add Adjustment", icon: "fas fa-plus", onClick: () => act("adjust", r.id) }] : []),
                      ...(open && perms.approve && !r.blockers.length ? [{ label: "Mark Reconciled", icon: "fas fa-check", onClick: () => act("reconcile", r.id) }] : []),
                      ...(open && perms.edit ? [{ label: "Change Owner", icon: "fas fa-user-edit", onClick: () => act("assign", r.id) }] : []),
                    ]} /></td>
                </tr>
              );
            })}
            {!rows.length && <tr><td colSpan={8} className="py-12 text-center text-xs text-muted">{empty}</td></tr>}
          </tbody>
        </table>
      </div>
      {rows.length > 0 && <div className="flex items-center justify-between border-t border-[#eef1f5] px-4 py-3 text-xs text-[#8d95a7]">
        <span>Showing {(pg - 1) * PAGE + 1} to {Math.min(pg * PAGE, rows.length)} of {rows.length} records</span>
        {pages > 1 && <div className="flex flex-wrap gap-1">{Array.from({ length: pages }, (_, i) => i + 1).map((n) => <button key={n} type="button" onClick={() => setPage(n)} className={`size-7 rounded ${n === pg ? "bg-primary text-white" : "border border-[#dce3eb] text-primary"}`}>{n}</button>)}</div>}
      </div>}
    </>
  );
}

export function AdjTable({ rows }: { rows: ReconAdjustment[] }) {
  const { view, act, perms } = useContext(C);
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[950px] text-xs">
        <thead><tr className="bg-[#f7f9fc]">{["Adjustment", "Record", "Applies To", "Amount", "Reason", "Approval", "Actions"].map((c) => <th key={c} className={`${th} ${c === "Amount" ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
        <tbody>
          {rows.map((a) => {
            const pending = a.status === "Pending Approval", mine = a.byId === perms.userId;
            return (
              <tr key={a.id}>
                <td className={td}><div className="font-mono text-[11px] font-semibold text-primary">{a.code}</div><div className={sub}>{a.by} • {day(a.on, false)}</div></td>
                <td className={td}><button type="button" onClick={() => view(a.recordId)} className="font-mono text-[11px] font-semibold text-primary hover:text-gold">{a.record}</button><div className={sub}>{a.survey} • {mLong(a.month)}</div></td>
                <td className={td}>{a.side === "rev" ? <>Client revenue<div className={sub}>{a.client}</div></> : <>Supplier cost<div className={sub}>{a.supplier || "—"}</div></>}</td>
                <td className={`${td} text-right font-semibold ${a.amount < 0 ? "text-[#d9534f]" : ""}`}>{a.amount > 0 ? "+" : ""}{money(a.amount)}</td>
                <td className={`${td} max-w-[280px]`}>{a.dispute && <Badge tone="warning">Dispute</Badge>} {a.reason}</td>
                <td className={td}><Badge tone={ADJ[a.status] ?? "neutral"}>{a.status}</Badge>{a.decidedBy && <div className={sub}>{a.decidedBy} • {day(a.decidedOn, false)}</div>}{a.decision && <div className={sub}>{a.decision}</div>}</td>
                <td className={td}><RowMenu items={[]} actions={[
                  ...(pending && perms.approve && !mine ? [{ label: "Approve", icon: "fas fa-check", onClick: () => act("approve", a.recordId, a.id) }, { label: "Reject", icon: "fas fa-times", danger: true, onClick: () => act("reject", a.recordId, a.id) }] : []),
                  { label: pending && mine ? "View Record (you raised this, so someone else approves it)" : "View Record", icon: "fas fa-eye", onClick: () => view(a.recordId) },
                ]} /></td>
              </tr>
            );
          })}
          {!rows.length && <tr><td colSpan={7} className="py-10 text-center text-muted">No adjustments for the selected client and period.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function RecordView({ r, onClose, onAdjust }: { r: ReconRecord; onClose: () => void; onAdjust?: () => void }) {
  const x = r.t;
  const info: [string, string][] = [["Owner", r.owner], ["Opened", day(r.opened)], ["Client File", r.file ? day(r.file) : "Not received"], ["Reconciled", r.closed ? day(r.closed) : "Not yet"],
    ["Difference Type", r.differences.length ? r.differences.join(", ") : "None"], ["Client CPI", money(r.cpi)], ["Approved Revenue", `${money(x.rev)}${x.hasFile ? "" : " expected"}`], ["Supplier Cost", money(x.cost)]];
  return (
    <Modal open onClose={onClose} size="xl" icon={<Icon name="fas fa-balance-scale" />} title={<span><span className="font-mono">{r.code}</span> • {r.name}</span>}
      footer={<><Link href={`/finance/transactions?month=${r.month}&client=${r.clientId}`} className="mr-auto inline-flex items-center text-xs font-semibold text-primary hover:text-gold"><Icon name="fas fa-exchange-alt" className="mr-1" />View Transactions</Link>
        <Button type="button" variant="light" onClick={onClose}>Close</Button>{onAdjust && <Button type="button" variant="light" onClick={onAdjust}><Icon name="fas fa-plus" className="mr-1" />Add Adjustment</Button>}</>}>
      <div className="flex flex-wrap items-center gap-2 text-xs"><span className={sub}>{r.survey} • {r.client} • {mLong(r.month)}</span><Badge tone={RECON[r.status]}>{r.status}</Badge></div>
      <dl className="mt-3 grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">{info.map(([k, v]) => <div key={k} className="grid grid-cols-[120px_1fr]"><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></div>)}
        {r.note && <div className="grid grid-cols-[120px_1fr] sm:col-span-2"><dt className="text-[#8d95a7]">Note</dt><dd className="font-semibold text-primary">{r.note}</dd></div>}</dl>
      {r.blockers.length > 0 && r.status !== "Reconciled" && <div className="mt-3 rounded-md bg-[#fff6e0] px-3 py-2 text-xs text-[#8a6100]"><Icon name="fas fa-info-circle" className="mr-1" />Cannot be reconciled yet: {r.blockers.join(" and ")}.</div>}
      <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[820px] text-xs">
        <thead><tr className="bg-[#f7f9fc]">{["Supplier", "HBG Completes", "Client Approved", "Rejected, Supplier Fault", "Rejected, Other", "Supplier Claimed", "Difference", "Payable", "Revenue", "Cost"].map((c, i) => <th key={c} className={`${th} ${i ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
        <tbody>{r.lines.map((l) => <tr key={l.id}><td className={td}>{l.supplier}</td><td className={`${td} text-right`}>{n0(l.hbg)}</td><td className={`${td} text-right`}>{l.hasFile ? n0(l.appr) : <span className="text-[#8d95a7]">no file</span>}</td>
          <td className={`${td} text-right`}>{n0(l.fault)}</td><td className={`${td} text-right`}>{n0(l.other)}</td><td className={`${td} text-right`}>{n0(l.claimed)}</td><td className={`${td} text-right ${l.diff ? "text-[#d9534f]" : ""}`}>{sg(l.diff)}</td>
          <td className={`${td} text-right`}>{n0(l.payable)}</td><td className={`${td} text-right`}>{money((l.hasFile ? l.appr : l.hbg) * l.cpi)}</td><td className={`${td} text-right`}>{money(l.payable * l.scpi)}</td></tr>)}</tbody>
        <tfoot className="font-semibold">
          {(x.adjRev !== 0 || x.adjCost !== 0) && <tr className="font-normal"><td className={td} colSpan={8}>Approved adjustments</td><td className={`${td} text-right`}>{money(x.adjRev)}</td><td className={`${td} text-right`}>{money(x.adjCost)}</td></tr>}
          <tr><td className={td}>Total</td><td className={`${td} text-right`}>{n0(x.hbg)}</td><td className={`${td} text-right`}>{x.hasFile ? n0(x.appr) : ""}</td><td className={`${td} text-right`}>{n0(x.fault)}</td><td className={`${td} text-right`}>{n0(x.other)}</td>
            <td className={`${td} text-right`}>{n0(x.claimed)}</td><td className={`${td} text-right`}>{sg(x.claimed - x.hbg)}</td><td className={`${td} text-right`}>{n0(x.payable)}</td><td className={`${td} text-right`}>{money(x.rev)}</td><td className={`${td} text-right`}>{money(x.cost)}</td></tr>
        </tfoot></table></div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div><div className="text-xs font-semibold text-primary">Rejection Reasons</div>
          <table className="mt-1 w-full text-xs"><tbody>{r.reasons.length ? r.reasons.map(([k, v]) => <tr key={k}><td className="py-1">{k}<div className={sub}>{PAID.includes(k) ? "HBG absorbs, supplier still paid" : "supplier fault, not paid"}</div></td><td className="py-1 text-right">{n0(v)}</td></tr>)
            : <tr><td className={`py-1 ${sub}`}>{x.hasFile ? "No completes rejected." : "Waiting for the client file."}</td></tr>}</tbody></table></div>
        <div><div className="text-xs font-semibold text-primary">History</div>
          <ol className="mt-1 space-y-1 text-xs">{r.history.map((h, i) => <li key={i} className="grid grid-cols-[90px_1fr] gap-2"><span className={sub}>{day(h.at)}</span><span className="text-[#4b5468]">{h.text}{h.by && <span className={sub}> • {h.by}</span>}</span></li>)}</ol></div>
      </div>
    </Modal>
  );
}

function ActDialog({ kind, r, adjId, owners, onClose }: { kind: RecAct; r: ReconRecord; adjId?: number; owners: { id: number; name: string }[]; onClose: () => void }) {
  const a = r.adjustments.find((x) => x.id === adjId), x = r.t;
  const [counts, setCounts] = useState(r.lines.map((l) => String(l.hbg))), [reason, setReason] = useState(REASONS[0]);
  const [side, setSide] = useState("rev"), [amount, setAmount] = useState(""), [owner, setOwner] = useState(String(r.ownerId)), [note, setNote] = useState("");
  const [tried, setTried] = useState(false), [pending, start] = useTransition();
  const router = useRouter();
  const nums = counts.map((c) => Number(c)), amt = parseFloat(amount);
  const bad = {
    counts: kind === "file" && nums.some((n, i) => !Number.isInteger(n) || n < 0 || n > r.lines[i].hbg),
    amount: kind === "adjust" && (!Number.isFinite(amt) || amt === 0), note: (kind === "adjust" || kind === "reject") && !note.trim(),
  };
  const err = (b: boolean) => (tried && b ? "border-[#dc3545]" : "");
  const go = () => {
    setTried(true);
    if (Object.values(bad).some(Boolean)) return;
    start(async () => {
      const res = await recAction(kind, r.id, { counts: nums, reason, side, amount: amt, owner: Number(owner), note, adjId });
      if (res.error) toast.error(res.error); else { toast.success(res.message); onClose(); router.refresh(); }
    });
  };
  return (
    <Modal open onClose={onClose} title={TITLE[kind]} footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" variant={kind === "reject" ? "danger" : "primary"} disabled={pending} onClick={go}>{TITLE[kind]}</Button></>}>
      <div className={sub}>{r.code} • {r.client} • {mLong(r.month)}</div>
      <p className="mt-2 text-xs text-[#4b5468]">
        {kind === "file" && <>Enter the counts from {r.client}&apos;s file. The rest count as rejected for the reason below.</>}
        {kind === "adjust" && <>Revenue is {money(x.rev)} and cost is {money(x.cost)}. The adjustment counts once someone other than you approves it.</>}
        {kind === "reconcile" && <>Closes {r.code} at <b>{money(x.rev)}</b> revenue for {n0(x.appr)} approved completes and <b>{money(x.cost)}</b> cost for {n0(x.payable)} payable completes.{x.unmatched.length ? ` Supplier claims that do not match HBG (${x.unmatched.map((u) => `${u.supplier} ${sg(u.diff)}`).join(", ")}) are not paid.` : ""}</>}
        {kind === "assign" && "The owner works the record with the client and suppliers."}
        {(kind === "approve" || kind === "reject") && a && <>{a.amount > 0 ? "+" : ""}{money(a.amount)} to {a.side === "rev" ? `${r.client} revenue` : `${a.supplier} cost`}, raised by {a.by}: {a.reason}{kind === "approve" ? ". It is applied to the record's totals." : "."}</>}
      </p>
      {kind === "file" && <>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">{r.lines.map((l, i) => <div key={l.id}><Label htmlFor={`fileAppr${i}`}>{l.supplier}: approved of {n0(l.hbg)}</Label>
          <Input id={`fileAppr${i}`} type="number" min={0} max={l.hbg} value={counts[i]} onChange={(e) => setCounts((c) => c.map((v, j) => (j === i ? e.target.value : v)))} className={err(bad.counts && (!Number.isInteger(nums[i]) || nums[i] < 0 || nums[i] > l.hbg))} /></div>)}</div>
        <div className="mt-3"><Label htmlFor="fileReason">Main rejection reason</Label><Select id="fileReason" value={reason} onChange={(e) => setReason(e.target.value)}>{REASONS.map((k) => <option key={k}>{k}</option>)}</Select>
          <p className={`mt-1 ${sub}`}>{PAID.includes(reason) ? "HBG absorbs these; suppliers are still paid." : "Supplier fault; suppliers are not paid for these."}</p></div>
      </>}
      {kind === "adjust" && <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div><Label htmlFor="adjSide">Applies to *</Label><Select id="adjSide" value={side} onChange={(e) => setSide(e.target.value)}><option value="rev">Client revenue: {r.client}</option>{r.lines.map((l) => <option key={l.id} value={l.supplierId}>Supplier cost: {l.supplier}</option>)}</Select></div>
        <div><Label htmlFor="adjAmount">Amount * ($)</Label><Input id="adjAmount" type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={err(bad.amount)} /><p className={`mt-1 ${sub}`}>Use a minus sign to reduce.</p></div>
      </div>}
      {kind === "assign" && <div className="mt-3"><Label htmlFor="ownerSel">Owner</Label><Select id="ownerSel" value={owner} onChange={(e) => setOwner(e.target.value)}>{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</Select></div>}
      <div className="mt-3"><Label htmlFor="actNote">{kind === "adjust" || kind === "reject" ? "Reason *" : "Note"}</Label><Textarea id="actNote" rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} className={err(bad.note)} /></div>
    </Modal>
  );
}
