"use client";
import { Fragment, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/form";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { RowMenu } from "@/components/row-menu";
import { PagedTable } from "@/components/client-pagination";
import { supColor } from "@/config/allocation-policies";
import { bulkAllocations, rebalanceSplit } from "../supplier-allocation/actions";

type Tot = { entries: number; starts: number; completes: number; rejects: number; terms: number; qf: number; drop: number; today?: number };
export type DistRow = { id: number; ref: string; supplierId: number; supplier: string; status: string; pct: number; daily: number; t: Tot; target: number; actual: number | null; drift: number | null };
export type DistSurvey = { surveyId: number; code: string; survey: string; client: string; country: string; status: string; rows: DistRow[]; tot: Tot; drift: number | null };
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const n0 = (v: number) => v.toLocaleString("en-US");
const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const DRIFT: Record<string, [string, "danger" | "warning" | "success" | "neutral"]> = { bad: ["", "danger"], warn: ["", "warning"], ok: ["", "success"], na: ["", "neutral"] };
const dClass = (d: number | null) => (d == null ? "na" : d > 10 ? "bad" : d >= 5 ? "warn" : "ok");
const dText = (d: number | null) => (d == null ? "Too little traffic" : d < 0.5 ? "On target" : `${d.toFixed(1)} pts`);

function Bar({ parts }: { parts: [number, number][] }) {
  return <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#eef1f5]">{parts.filter((p) => p[1] > 0).map(([id, v]) => <span key={id} style={{ width: `${v}%`, background: supColor(id) }} />)}</div>;
}

export function DistTable({ list, supplierFilter, canEdit, rangeText, empty }: { list: DistSurvey[]; supplierFilter?: string; canEdit: boolean; rangeText: string; empty: string }) {
  const [open, setOpen] = useState<Set<number>>(new Set());
  const [rebal, setRebal] = useState<DistSurvey | null>(null);
  const [toggle, setToggle] = useState<{ s: DistSurvey; r: DistRow } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = (fn: () => Promise<{ error?: string; message?: string }>, after: () => void) => start(async () => { const r = await fn(); if (r.error) toast.error(r.error); else { toast.success(r.message); after(); router.refresh(); } });
  const flip = (id: number) => { const s = new Set(open); if (s.has(id)) s.delete(id); else s.add(id); setOpen(s); };
  return (
    <>
      <PagedTable colSpan={9} entity="surveys" empty={empty}
        head={<thead><tr className="bg-[#f7f9fc]"><th className={`${th} w-8`} />{["Survey", "Target vs Actual Split", "Drift", "Entries", "Starts", "Completes", "Outcomes", "Actions"].map((c, i) => <th key={c} className={`${th} ${i >= 3 && i <= 5 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>}
        rows={list.map((s) => {
          const shown = open.has(s.surveyId), dc = dClass(s.drift);
          return (
            <Fragment key={s.surveyId}>
              <tr className="text-xs">
                <td className={td}><button type="button" aria-label={shown ? "Hide supplier funnel" : "Show supplier funnel"} aria-expanded={shown} onClick={() => flip(s.surveyId)} className="text-primary"><Icon name={shown ? "fas fa-minus-circle" : "fas fa-plus-circle"} /></button></td>
                <td className={`${td} min-w-[200px] whitespace-normal`}><Link href={`/surveys/${s.surveyId}`} className="font-semibold text-primary hover:text-gold">{s.survey}</Link><div className={sub}>{s.code} • {s.client} • {s.country} • {cap(s.status)}</div></td>
                <td className={`${td} min-w-[220px]`}>
                  <div className="grid grid-cols-[46px_1fr] items-center gap-x-2 gap-y-1"><span className={sub}>Target</span><Bar parts={s.rows.map((r) => [r.supplierId, r.target])} />
                    <span className={sub}>Actual</span>{s.drift == null ? <span className={sub}>No traffic in this range</span> : <Bar parts={s.rows.map((r) => [r.supplierId, r.actual ?? 0])} />}</div>
                  <div className="mt-1 flex flex-wrap gap-x-2 text-[11px] text-[#657087]">{s.rows.map((r) => <span key={r.id} className="inline-flex items-center gap-1"><span className="size-2 rounded-full" style={{ background: supColor(r.supplierId) }} />{r.supplier} {Math.round(r.target)}%{r.actual != null ? ` / ${Math.round(r.actual)}%` : ""}</span>)}</div></td>
                <td className={td}><Badge tone={DRIFT[dc][1]}>{dText(s.drift)}</Badge></td>
                <td className={`${td} text-right`}>{n0(s.tot.entries)}<div className={sub}>{n0(s.tot.rejects)} rejected</div></td>
                <td className={`${td} text-right`}>{n0(s.tot.starts)}</td>
                <td className={`${td} text-right`}>{n0(s.tot.completes)}<div className={sub}>{pc(s.tot.completes, s.tot.starts).toFixed(1)}% conversion</div></td>
                <td className={td}><div>{n0(s.tot.terms)} terms • {n0(s.tot.qf)} quota full</div><div className={sub}>{n0(s.tot.drop)} dropouts</div></td>
                <td className={td}><RowMenu items={[]} viewHref="" actions={[
                  ...(canEdit ? [{ label: "Rebalance Split", icon: "fas fa-balance-scale", onClick: () => setRebal(s) }] : []),
                  { label: "Supplier Funnel", icon: "fas fa-filter", onClick: () => flip(s.surveyId) },
                  { label: "Supplier Eligibility", icon: "fas fa-user-check", onClick: () => router.push(`/surveys/${s.surveyId}/suppliers`) },
                  { label: "Survey Performance", icon: "fas fa-chart-line", onClick: () => router.push(`/surveys/${s.surveyId}/performance`) },
                ]} /></td>
              </tr>
              {shown && (
                <tr><td colSpan={9} className="border-t border-[#eef1f5] bg-[#fafbfd] px-3 py-2">
                  <div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr className="text-[11px] text-[#7b8497]">
                    {["Supplier", "Status", "Target", "Actual", "Drift", "Entries", "Rejected", "Starts", "Completes", "Conv.", "Terms", "Quota Full", "Dropouts", "Today / Daily Cap", ""].map((h, i) => <th key={i} className={`px-2 py-1 ${i >= 2 && i <= 13 ? "text-right" : "text-left"}`}>{h}</th>)}</tr></thead>
                    <tbody>{s.rows.map((r) => {
                      const can = canEdit && (s.status === "live" || s.status === "paused") && (r.status === "active" || r.status === "paused");
                      return (
                        <tr key={r.id} className="border-t border-[#eef1f5]" style={supplierFilter === String(r.supplierId) ? { background: "rgba(245,197,24,.12)" } : undefined}>
                          <td className="px-2 py-1"><span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: supColor(r.supplierId) }} />{r.supplier}<div className={sub}>{r.ref}</div></td>
                          <td className="px-2 py-1"><StatusBadge value={r.status} label={cap(r.status)} /></td>
                          <td className="px-2 py-1 text-right">{Math.round(r.target)}%</td><td className="px-2 py-1 text-right">{r.actual == null ? "-" : `${r.actual.toFixed(1)}%`}</td>
                          <td className={`px-2 py-1 text-right ${r.drift != null && Math.abs(r.drift) > 10 ? "font-semibold text-[#d9534f]" : r.drift != null && Math.abs(r.drift) >= 5 ? "text-[#c26a00]" : ""}`}>{r.drift == null ? "-" : `${r.drift > 0 ? "+" : ""}${r.drift.toFixed(1)}`}</td>
                          {[r.t.entries, r.t.rejects, r.t.starts, r.t.completes].map((v, i) => <td key={i} className="px-2 py-1 text-right">{n0(v)}</td>)}
                          <td className="px-2 py-1 text-right">{pc(r.t.completes, r.t.starts).toFixed(1)}%</td>
                          {[r.t.terms, r.t.qf, r.t.drop].map((v, i) => <td key={i} className="px-2 py-1 text-right">{n0(v)}</td>)}
                          <td className="px-2 py-1 text-right">{r.daily ? `${n0(r.t.today ?? 0)} / ${n0(r.daily)}` : n0(r.t.today ?? 0)}</td>
                          <td className="px-2 py-1">{can && <button type="button" className="text-[11px] font-semibold text-primary hover:text-gold" onClick={() => setToggle({ s, r })}><Icon name={r.status === "active" ? "fas fa-pause" : "fas fa-play"} className="mr-1" />{r.status === "active" ? "Pause" : "Resume"}</button>}</td>
                        </tr>
                      );
                    })}</tbody></table></div>
                </td></tr>
              )}
            </Fragment>
          );
        })} />
      {rebal && <RebalDialog key={rebal.surveyId} s={rebal} rangeText={rangeText} pending={pending} onClose={() => setRebal(null)} onOk={(sh, reason) => run(() => rebalanceSplit(rebal.surveyId, sh, reason), () => setRebal(null))} />}
      {toggle && <ToggleDialog key={toggle.r.id} {...toggle} pending={pending} onClose={() => setToggle(null)} onOk={(reason) => run(() => bulkAllocations([toggle.r.id], toggle.r.status === "active" ? "pause" : "resume", 0, reason), () => setToggle(null))} />}
    </>
  );
}

function Reason({ v, set, tried }: { v: string; set: (s: string) => void; tried: boolean }) {
  return <div className="mt-3"><Label htmlFor="tReason">Reason *</Label><Textarea id="tReason" rows={2} maxLength={300} value={v} onChange={(e) => set(e.target.value)} className={tried && !v.trim() ? "border-[#dc3545]" : ""} />
    {tried && !v.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Add a reason.</p>}</div>;
}

function ToggleDialog({ s, r, pending, onClose, onOk }: { s: DistSurvey; r: DistRow; pending: boolean; onClose: () => void; onOk: (reason: string) => void }) {
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const pause = r.status === "active";
  const last = pause && s.status === "live" && !s.rows.some((x) => x.id !== r.id && x.status === "active");
  return (
    <Modal open onClose={onClose} title={pause ? "Pause Traffic" : "Resume Traffic"} footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button>
      <Button type="button" disabled={pending} onClick={() => { setTried(true); if (reason.trim()) onOk(reason); }}>Confirm</Button></>}>
      <div className="text-[11px] text-[#8d95a7]">{r.supplier} on {s.code} • {s.survey}</div>
      {last && <p className="mt-2 rounded-md bg-[#fff4e5] p-2 text-xs text-[#8a5a00]">{s.code} would have no active supplier.</p>}
      <Reason v={reason} set={setReason} tried={tried} />
    </Modal>
  );
}

/** whole-number shares that add up to 100 */
function toHundred(raw: number[]) {
  const tot = raw.reduce((t, v) => t + v, 0) || 1, base = raw.map((v) => Math.floor((v / tot) * 100));
  const left = 100 - base.reduce((t, v) => t + v, 0);
  raw.map((v, i) => [(v / tot) * 100 - base[i], i]).sort((x, y) => y[0] - x[0]).slice(0, left).forEach((x) => base[x[1]]++);
  return base;
}

function RebalDialog({ s, rangeText, pending, onClose, onOk }: { s: DistSurvey; rangeText: string; pending: boolean; onClose: () => void; onOk: (sh: { id: number; pct: number }[], reason: string) => void }) {
  const act = s.rows.filter((r) => r.status === "active");
  const [vals, setVals] = useState<string[]>(act.map((r) => String(r.pct)));
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const nums = vals.map((v) => Number(v) || 0), sum = nums.reduce((t, v) => t + v, 0);
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-balance-scale" />} title="Rebalance Traffic Split"
      footer={<><Link href={`/surveys/${s.surveyId}/suppliers`} className="mr-auto text-xs font-semibold text-primary hover:text-gold">Supplier Eligibility</Link>
        <Button type="button" variant="light" onClick={onClose}>Cancel</Button>
        <Button type="button" disabled={pending || !act.length} onClick={() => { setTried(true); if (reason.trim() && sum === 100) onOk(act.map((r, i) => ({ id: r.id, pct: nums[i] })), reason); }}>Save Split</Button></>}>
      <div className="text-[11px] text-[#8d95a7]">{s.code} • {s.survey} • actual split from {rangeText}</div>
      <p className="mt-2 text-xs text-[#657087]">Set a new target share for each active supplier. Shares must add up to 100%. Paused suppliers get no traffic and are not listed.</p>
      {act.length ? <>
        <table className="mt-3 w-full text-xs"><thead><tr className="bg-[#f7f9fc] text-[11px] text-[#7b8497]"><th className="px-2 py-1 text-left">Supplier</th><th className="px-2 py-1 text-right">Target now</th><th className="px-2 py-1 text-right">Actual</th><th className="px-2 py-1 text-left">New target</th></tr></thead>
          <tbody>{act.map((r, i) => <tr key={r.id} className="border-t border-[#eef1f5]"><td className="px-2 py-1"><span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: supColor(r.supplierId) }} />{r.supplier}</td>
            <td className="px-2 py-1 text-right">{r.pct}%</td><td className="px-2 py-1 text-right">{r.actual == null ? "-" : `${r.actual.toFixed(1)}%`}</td>
            <td className="px-2 py-1"><div className="flex items-center gap-1"><Input aria-label={`New target for ${r.supplier}`} type="number" min={0} max={100} value={vals[i]} onChange={(e) => setVals(vals.map((v, j) => (j === i ? e.target.value : v)))} className="h-7 w-20" />%</div></td></tr>)}</tbody></table>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" variant="light" disabled={act.length < 2} onClick={() => setVals(toHundred(act.map(() => 1)).map(String))}>Even split</Button>
          <Button type="button" size="sm" variant="light" disabled={act.length < 2 || s.drift == null} onClick={() => setVals(toHundred(act.map((r) => r.t.starts)).map(String))}>Match actual</Button>
          <span className={`ml-auto text-[11px] font-semibold ${sum === 100 ? "text-[#1e7b34]" : "text-[#d9534f]"}`}>Total {sum}%{sum !== 100 ? " (must be 100%)" : ""}</span>
        </div>
        <div className="mt-2 text-[11px] text-[#8d95a7]">New split</div><Bar parts={act.map((r, i) => [r.supplierId, sum ? (nums[i] / sum) * 100 : 0])} />
      </> : <p className="mt-3 text-center text-xs text-[#8d95a7]">No active suppliers on this survey. Resume one first.</p>}
      <Reason v={reason} set={setReason} tried={tried} />
    </Modal>
  );
}
