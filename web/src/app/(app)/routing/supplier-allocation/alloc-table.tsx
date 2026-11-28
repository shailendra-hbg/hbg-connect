"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { RowMenu } from "@/components/row-menu";
import { PagedTable } from "@/components/client-pagination";
import { supColor } from "@/config/allocation-policies";
import { bulkAllocations, updateAllocation } from "./actions";

export type AllocView = {
  id: number; ref: string; surveyId: number; supplierId: number; status: string; cpi: number; pct: number; cap: number | null; daily: number; priority: number; quality: number; start: string | null; end: string | null;
  starts: number; completes: number; code: string; survey: string; country: string; clientCpi: number; surveyStatus: string; required: number; client: string; supplier: string; supCode: string;
  margin: number; floor: number; policy: string; capPct: number | null; split: number; history: { at: string; field: string; from: string | null; to: string | null; by: string; reason: string | null }[];
};
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const money = (v: number, dp = 2) => `$${v.toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const STATUS_TONE: Record<string, "success" | "warning" | "neutral"> = { active: "success", paused: "warning", restricted: "neutral", pending: "neutral" };
type Bulk = { act: "pause" | "resume" | "cpi"; rows: AllocView[] };

export function AllocTable({ rows, all, canEdit, empty }: { rows: AllocView[]; all: AllocView[]; canEdit: boolean; empty: string }) {
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [edit, setEdit] = useState<AllocView | null>(null);
  const [bulk, setBulk] = useState<Bulk | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = (fn: () => Promise<{ error?: string; message?: string }>, after: () => void) => start(async () => { const r = await fn(); if (r.error) toast.error(r.error); else { toast.success(r.message); after(); router.refresh(); } });
  const toggle = (id: number, on: boolean) => { const s = new Set(sel); if (on) s.add(id); else s.delete(id); setSel(s); };
  const allOn = rows.length > 0 && rows.every((r) => sel.has(r.id));
  const picked = all.filter((a) => sel.has(a.id));
  return (
    <>
      {canEdit && sel.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-y border-[#e3e8f0] bg-[#f4f6fb] px-4 py-2 text-xs">
          <span className="font-semibold text-primary">{sel.size} selected</span>
          <Button type="button" size="sm" variant="light" onClick={() => setBulk({ act: "pause", rows: picked })}><Icon name="fas fa-pause" className="mr-1" />Pause</Button>
          <Button type="button" size="sm" variant="light" onClick={() => setBulk({ act: "resume", rows: picked })}><Icon name="fas fa-play" className="mr-1" />Resume</Button>
          <Button type="button" size="sm" variant="light" onClick={() => setBulk({ act: "cpi", rows: picked })}><Icon name="fas fa-dollar-sign" className="mr-1" />Change CPI</Button>
          <button type="button" className="ml-auto text-[#657087] hover:text-primary" onClick={() => setSel(new Set())}>Clear</button>
        </div>
      )}
      <PagedTable colSpan={9} entity="allocations" empty={empty}
        head={<thead><tr className="bg-[#f7f9fc]">
          <th className={`${th} w-8`}>{canEdit && <input type="checkbox" aria-label="Select all filtered allocations" checked={allOn} onChange={(e) => setSel(e.target.checked ? new Set([...sel, ...rows.map((r) => r.id)]) : new Set([...sel].filter((id) => !rows.some((r) => r.id === id))))} />}</th>
          {["Survey", "Supplier", "Status", "Supplier CPI", "Share", "Traffic Cap", "Completes", "Actions"].map((c, i) => <th key={c} className={`${th} ${i === 3 || i === 4 || i === 6 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>}
        rows={rows.map((a) => (
          <tr key={a.id} className="text-xs">
            <td className={td}>{canEdit && <input type="checkbox" aria-label={`Select ${a.ref}`} checked={sel.has(a.id)} onChange={(e) => toggle(a.id, e.target.checked)} />}</td>
            <td className={`${td} min-w-[220px] whitespace-normal`}><Link href={`/surveys/${a.surveyId}`} className="font-semibold text-primary hover:text-gold">{a.survey}</Link>
              <div className={sub}>{a.code} • {a.client} • {a.country} • {cap(a.surveyStatus)}</div>
              {a.split !== 100 && a.split > 0 && <Badge tone="warning" className="mt-0.5">Active split {a.split}%</Badge>}</td>
            <td className={td}><div className="flex items-center gap-1.5 font-semibold"><span className="size-2 rounded-full" style={{ background: supColor(a.supplierId) }} />{a.supplier}</div><div className={sub}>{a.ref} • priority {a.priority} • min Q {a.quality}</div></td>
            <td className={td}><StatusBadge value={a.status} label={cap(a.status)} tone={STATUS_TONE[a.status]} /></td>
            <td className={`${td} text-right`}>{money(a.cpi)}<div className={`text-[11px] ${a.margin < a.floor ? "font-semibold text-[#d9534f]" : "text-[#8d95a7]"}`}>{a.margin.toFixed(1)}% margin</div><div className={sub}>client {money(a.clientCpi)}</div></td>
            <td className={`${td} text-right`}>{a.pct}%<div className={sub}>{n0((a.required * a.pct) / 100)} completes</div></td>
            <td className={`${td} min-w-[140px]`}>{a.capPct == null ? <span className={sub}>No cap</span> : <>
              <div>{n0(a.starts)} / {n0(a.cap!)}</div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#eef1f5]"><div className={`h-full ${a.capPct >= 100 ? "bg-[#d9534f]" : a.capPct >= 90 ? "bg-[#e07b39]" : "bg-primary"}`} style={{ width: `${Math.min(100, a.capPct)}%` }} /></div></>}
              <div className={sub}>daily {a.daily ? n0(a.daily) : "no cap"}</div></td>
            <td className={`${td} text-right`}>{n0(a.completes)}<div className={sub}>cost {money(a.completes * a.cpi, 0)}</div></td>
            <td className={td}><RowMenu items={[]} viewHref="" actions={[
              ...(canEdit ? [{ label: "Edit Allocation", icon: "fas fa-pen", onClick: () => setEdit(a) },
                a.status === "active" ? { label: "Pause Traffic", icon: "fas fa-pause", onClick: () => setBulk({ act: "pause", rows: [a] }) } : { label: "Resume Traffic", icon: "fas fa-play", onClick: () => setBulk({ act: "resume", rows: [a] }) }] : []),
              { label: "Survey Supplier Eligibility", icon: "fas fa-user-check", onClick: () => router.push(`/surveys/${a.surveyId}/suppliers`) },
              { label: "Supplier Details", icon: "fas fa-truck", onClick: () => router.push(`/suppliers/${a.supplierId}`) },
            ]} /></td>
          </tr>
        ))} />
      {edit && <EditDialog key={edit.id} a={edit} all={all} pending={pending} onClose={() => setEdit(null)} onSave={(v) => run(() => updateAllocation(edit.id, v), () => setEdit(null))} />}
      {bulk && <BulkDialog key={`${bulk.act}-${bulk.rows.length}`} b={bulk} all={all} pending={pending} onClose={() => setBulk(null)} onOk={(pct, reason) => run(() => bulkAllocations(bulk.rows.map((r) => r.id), bulk.act, pct, reason), () => { setBulk(null); setSel(new Set()); })} />}
    </>
  );
}

function Reason({ v, set, tried }: { v: string; set: (s: string) => void; tried: boolean }) {
  return <div className="mt-3"><Label htmlFor="aReason">Reason *</Label><Textarea id="aReason" rows={2} maxLength={300} value={v} onChange={(e) => set(e.target.value)} className={tried && !v.trim() ? "border-[#dc3545]" : ""} />
    {tried && !v.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Add a reason.</p>}</div>;
}

function BulkDialog({ b, all, pending, onClose, onOk }: { b: Bulk; all: AllocView[]; pending: boolean; onClose: () => void; onOk: (pct: number, reason: string) => void }) {
  const [pct, setPct] = useState("5"), [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const warn: string[] = [];
  if (b.act === "pause") {
    for (const a of b.rows.filter((r) => r.surveyStatus === "live" && r.status === "active"))
      if (!all.some((r) => r.surveyId === a.surveyId && r.status === "active" && !b.rows.includes(r))) warn.push(`${a.code} would have no active supplier.`);
  }
  if (b.act === "cpi") {
    const f = 1 + (Number(pct) || 0) / 100;
    const low = b.rows.filter((a) => { const c = Math.round(a.cpi * f * 100) / 100; return a.clientCpi && Math.round(((a.clientCpi - c) / a.clientCpi) * 10000) / 100 < a.floor; }).length;
    if (low) warn.push(`${low} allocation${low > 1 ? "s" : ""} would be under the margin floor.`);
  }
  const title = { pause: "Pause Traffic", resume: "Resume Traffic", cpi: "Change Supplier CPI" }[b.act];
  return (
    <Modal open onClose={onClose} title={title} footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button>
      <Button type="button" disabled={pending} onClick={() => { setTried(true); if (reason.trim()) onOk(Number(pct) || 0, reason); }}>Apply</Button></>}>
      <div className="text-[11px] text-[#8d95a7]">{b.rows.length === 1 ? `${b.rows[0].survey} • ${b.rows[0].supplier}` : `${b.rows.length} allocations`}</div>
      {b.act === "cpi" && <div className="mt-3"><Label htmlFor="bCpi">Change supplier CPI by</Label><div className="flex items-center gap-1"><Input id="bCpi" type="number" step="0.5" value={pct} onChange={(e) => setPct(e.target.value)} className="max-w-[120px]" />%</div>
        <p className="mt-1 text-[11px] text-[#8d95a7]">Use a negative number to lower CPI. Results round to the cent.</p></div>}
      {[...new Set(warn)].map((w) => <p key={w} className="mt-2 rounded-md bg-[#fff4e5] p-2 text-xs text-[#8a5a00]">{w}</p>)}
      <Reason v={reason} set={setReason} tried={tried} />
    </Modal>
  );
}

function EditDialog({ a, all, pending, onClose, onSave }: { a: AllocView; all: AllocView[]; pending: boolean; onClose: () => void; onSave: (v: Parameters<typeof updateAllocation>[1]) => void }) {
  const [status, setStatus] = useState(a.status === "paused" ? "paused" : "active");
  const [cpi, setCpi] = useState(a.cpi.toFixed(2)), [pct, setPct] = useState(String(a.pct));
  const [capV, setCap] = useState(a.cap == null ? "" : String(a.cap)), [daily, setDaily] = useState(a.daily ? String(a.daily) : "");
  const [priority, setPriority] = useState(String(a.priority)), [quality, setQuality] = useState(String(a.quality));
  const [startD, setStart] = useState(a.start ?? ""), [endD, setEnd] = useState(a.end ?? "");
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const c = Number(cpi), m = c && a.clientCpi ? Math.round(((a.clientCpi - c) / a.clientCpi) * 10000) / 100 : null;
  const siblings = all.filter((r) => r.surveyId === a.surveyId);
  const total = siblings.filter((r) => r.id !== a.id && r.status === "active").reduce((t, r) => t + r.pct, 0) + (status === "active" ? Number(pct) || 0 : 0);
  const badDates = !!startD && !!endD && endD < startD, badCpi = !(c > 0);
  const save = () => {
    setTried(true);
    if (!reason.trim() || badDates || badCpi) return;
    onSave({ status: status as "active" | "paused", cpi: c, pct: Number(pct) || 0, cap: capV === "" ? null : Number(capV), daily: daily === "" ? null : Number(daily), priority: Number(priority), quality: Number(quality) || 0, start: startD || null, end: endD || null, reason });
  };
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-pen" />} title={`${a.supplier} on ${a.code}`}
      footer={<><Link href={`/surveys/${a.surveyId}/suppliers`} className="mr-auto text-xs font-semibold text-primary hover:text-gold">All suppliers on this survey</Link>
        <Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={pending} onClick={save}>Save</Button></>}>
      <div className="text-[11px] text-[#8d95a7]">{a.ref} • {a.survey} • {cap(a.surveyStatus)} • margin floor {a.floor}% ({a.policy})</div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div><Label htmlFor="eStatus">Allocation Status</Label><Select id="eStatus" value={status} onChange={(e) => setStatus(e.target.value)}><option value="active">Active</option><option value="paused">Paused</option></Select></div>
        <div><Label htmlFor="eCpi">Supplier CPI ($)</Label><Input id="eCpi" type="number" step="0.01" min="0.01" value={cpi} onChange={(e) => setCpi(e.target.value)} className={tried && badCpi ? "border-[#dc3545]" : ""} />
          {tried && badCpi ? <p className="mt-1 text-[11px] text-[#dc3545]">Enter a CPI above 0.</p> : m != null && <p className={`mt-1 text-[11px] ${m < a.floor ? "text-[#d9534f]" : "text-[#8d95a7]"}`}>{m.toFixed(1)}% margin on {money(a.clientCpi)}{m < a.floor ? ` (under ${a.floor}%)` : ""}</p>}</div>
        <div><Label htmlFor="ePct">Allocation %</Label><Input id="ePct" type="number" min={0} max={100} value={pct} onChange={(e) => setPct(e.target.value)} />
          <p className={`mt-1 text-[11px] ${total !== 100 ? "text-[#d9534f]" : "text-[#8d95a7]"}`}>Survey active split: {total}%{total !== 100 ? " (should be 100%)" : ""}</p></div>
        <div><Label htmlFor="eCap">Traffic Cap</Label><Input id="eCap" type="number" min={0} placeholder="No cap" value={capV} onChange={(e) => setCap(e.target.value)} /></div>
        <div><Label htmlFor="eDaily">Daily Cap</Label><Input id="eDaily" type="number" min={0} placeholder="No cap" value={daily} onChange={(e) => setDaily(e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-2"><div><Label htmlFor="ePriority">Priority</Label><Select id="ePriority" value={priority} onChange={(e) => setPriority(e.target.value)}><option value="1">1</option><option value="2">2</option><option value="3">3</option></Select></div>
          <div><Label htmlFor="eQuality">Min Quality</Label><Input id="eQuality" type="number" min={0} max={100} value={quality} onChange={(e) => setQuality(e.target.value)} /></div></div>
        <div><Label htmlFor="eStart">Start Date</Label><Input id="eStart" type="date" value={startD} onChange={(e) => setStart(e.target.value)} /></div>
        <div><Label htmlFor="eEnd">End Date</Label><Input id="eEnd" type="date" value={endD} onChange={(e) => setEnd(e.target.value)} className={badDates ? "border-[#dc3545]" : ""} />
          {badDates && <p className="mt-1 text-[11px] text-[#dc3545]">End date must be on or after the start date.</p>}</div>
      </div>
      <Reason v={reason} set={setReason} tried={tried} />
      <div className="mt-4 text-xs font-semibold text-primary">All suppliers on this survey</div>
      <table className="mt-1 w-full text-xs"><tbody>{siblings.map((r) => <tr key={r.id} className="border-t border-[#eef1f5]"><td className="px-2 py-1"><span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: supColor(r.supplierId) }} />{r.supplier}{r.id === a.id && <span className="ml-1 text-[11px] text-[#8d95a7]">(this)</span>}</td>
        <td className="px-2 py-1">{cap(r.status)}</td><td className="px-2 py-1 text-right">{r.pct}%</td><td className="px-2 py-1 text-right">{money(r.cpi)}</td><td className="px-2 py-1 text-right">{n0(r.completes)} completes</td></tr>)}</tbody></table>
      {a.history.length > 0 && <>
        <div className="mt-4 text-xs font-semibold text-primary">Recent Changes</div>
        <ul className="mt-1 space-y-1 border-l-2 border-[#eef1f5] pl-3 text-xs">{a.history.map((h, i) => <li key={i}><span className="text-[#4b5468]">{h.field}: {h.from ?? "—"} → {h.to ?? "—"}</span>{h.reason && <span className="italic text-[#657087]"> — {h.reason}</span>}
          <div className="text-[11px] text-[#8d95a7]">{h.by} • {new Date(h.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div></li>)}</ul>
      </>}
    </Modal>
  );
}
