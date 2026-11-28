"use client";
import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Label, Textarea } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { PagedTable } from "@/components/client-pagination";
import { supColor } from "@/config/allocation-policies";
import { EVENT_STATUS_TONE, LEVEL_TONE, isOpen } from "@/config/quality-events";
import { bulkEvents, decideEvent } from "./actions";

export type EventView = {
  id: number; code: string; type: string; typeName: string; rule: string; action: string; at: string; sessionRef: string; surveyCode: string; surveyName: string; supplierId: number; supplier: string;
  respondentRef: string; device: string; ip: string; score: number; level: string; status: string; assignee: string; note: string; profile: boolean;
  related: { code: string; at: string; typeName: string; supplier: string; status: string; link: string }[];
};
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const when = (d: string) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const maskIp = (s: string) => { const p = s.split("."); return p.length === 4 ? `${p[0]}.${p[1]}.x.${p[3]}` : s; };

export function EventsTable({ rows, canReview, empty, initial }: { rows: EventView[]; canReview: boolean; empty: string; initial?: number }) {
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [rev, setRev] = useState<EventView | null>(null);
  const [bulk, setBulk] = useState<"assign" | "confirm" | "clear" | null>(null);
  useEffect(() => { if (initial) setRev(rows.find((r) => r.id === initial) ?? null); }, [initial, rows]);
  const openRows = rows.filter((r) => isOpen(r.status));
  const allOn = openRows.length > 0 && openRows.every((r) => sel.has(r.id));
  const toggle = (id: number, on: boolean) => { const s = new Set(sel); if (on) s.add(id); else s.delete(id); setSel(s); };
  return (
    <>
      {canReview && sel.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-y border-[#e3e8f0] bg-[#f4f6fb] px-4 py-2 text-xs">
          <span className="font-semibold text-primary">{sel.size} selected</span>
          <Button type="button" size="sm" variant="light" onClick={() => setBulk("assign")}><Icon name="fas fa-user-check" className="mr-1" />Assign to Me</Button>
          <Button type="button" size="sm" variant="light" onClick={() => setBulk("confirm")}><Icon name="fas fa-ban" className="mr-1" />Confirm Fraud</Button>
          <Button type="button" size="sm" variant="light" onClick={() => setBulk("clear")}><Icon name="fas fa-check" className="mr-1" />Clear</Button>
          <button type="button" className="ml-auto text-[#657087] hover:text-primary" onClick={() => setSel(new Set())}>Clear selection</button>
        </div>
      )}
      <PagedTable colSpan={9} entity="events" empty={empty}
        head={<thead><tr className="bg-[#f7f9fc]"><th className={`${th} w-8`}>{canReview && openRows.length > 0 && <input type="checkbox" aria-label="Select all open events" checked={allOn} onChange={(e) => setSel(e.target.checked ? new Set(openRows.map((r) => r.id)) : new Set())} />}</th>
          {["Event", "Type", "Session", "Supplier", "Risk", "Status", "Assignee", "Actions"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>}
        rows={rows.map((e) => (
          <tr key={e.id} className="text-xs">
            <td className={td}>{canReview && isOpen(e.status) && <input type="checkbox" aria-label={`Select ${e.code}`} checked={sel.has(e.id)} onChange={(x) => toggle(e.id, x.target.checked)} />}</td>
            <td className={td}><button type="button" onClick={() => setRev(e)} className="font-mono text-[11px] font-semibold text-primary hover:text-gold">{e.code}</button><div className={sub}>{when(e.at)}</div></td>
            <td className={`${td} min-w-[170px] whitespace-normal`}><div className="font-semibold">{e.typeName}</div><div className={sub}>{e.rule.startsWith("FR-") ? e.rule.split(" ")[0] : e.rule} • {e.action} at entry</div></td>
            <td className={td}><div className="font-mono text-[11px]">{e.sessionRef}</div><div className={sub}>{e.respondentRef} • {e.surveyCode}</div></td>
            <td className={`${td} whitespace-nowrap`}><span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: supColor(e.supplierId) }} />{e.supplier}</td>
            <td className={td}><span className="font-semibold">{e.score}</span> <Badge tone={LEVEL_TONE[e.level]}>{e.level}</Badge></td>
            <td className={`${td} min-w-[150px] whitespace-normal`}><Badge tone={EVENT_STATUS_TONE[e.status]}>{e.status}</Badge>{e.note && <div className={sub}>{e.note}</div>}</td>
            <td className={td}>{e.assignee || <span className={sub}>Unassigned</span>}</td>
            <td className={td}><button type="button" onClick={() => setRev(e)} className="inline-flex h-[29px] items-center rounded-[5px] border border-[#e1e3e7] px-2.5 text-xs font-semibold text-primary hover:bg-[#f8f9fa]">{isOpen(e.status) && canReview ? "Review" : "View"}</button></td>
          </tr>
        ))} />
      {rev && <ReviewDialog key={rev.id} e={rev} canReview={canReview} onClose={() => setRev(null)} />}
      {bulk && <BulkDialog act={bulk} ids={[...sel]} onClose={() => setBulk(null)} onDone={() => { setBulk(null); setSel(new Set()); }} />}
    </>
  );
}

function Reason({ v, set, tried }: { v: string; set: (s: string) => void; tried: boolean }) {
  return <div className="mt-3"><Label htmlFor="eReason">Reason *</Label><Textarea id="eReason" rows={2} maxLength={300} value={v} onChange={(x) => set(x.target.value)} className={tried && !v.trim() ? "border-[#dc3545]" : ""} />
    {tried && !v.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Add a reason.</p>}</div>;
}

function ReviewDialog({ e, canReview, onClose }: { e: EventView; canReview: boolean; onClose: () => void }) {
  const [decision, setDecision] = useState<"" | "confirm" | "clear" | "keep">("");
  const [follow, setFollow] = useState({ reject: true, exclude: false, device: false });
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const canDecide = canReview && isOpen(e.status);
  const save = () => { setTried(true); if (!decision || !reason.trim()) return; start(async () => { const r = await decideEvent(e.id, decision, follow, reason); if (r.error) toast.error(r.error); else { toast.success(r.message); onClose(); router.refresh(); } }); };
  const opt = (v: "confirm" | "clear" | "keep", label: string, help: string, extra?: React.ReactNode) => (
    <label className={`flex cursor-pointer gap-2 rounded-md border p-2 text-xs ${decision === v ? "border-primary bg-[#f4f6fb]" : "border-[#e3e8f0]"}`}>
      <input type="radio" name="decision" checked={decision === v} onChange={() => setDecision(v)} className="mt-0.5" />
      <span className="flex-1"><span className="font-semibold text-primary">{label}</span><span className="block text-[11px] text-[#8d95a7]">{help}</span>{decision === v && extra}</span>
    </label>
  );
  const check = (k: keyof typeof follow, label: string) => <label className="mt-1 flex items-center gap-1.5 text-[11px] text-[#4b5468]"><input type="checkbox" checked={follow[k]} onChange={(x) => setFollow({ ...follow, [k]: x.target.checked })} />{label}</label>;
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-user-shield" />} title={<span className="flex flex-wrap items-center gap-2">Review Event {e.code} <Badge tone={LEVEL_TONE[e.level]}>{e.level} • {e.score}</Badge> <Badge tone={EVENT_STATUS_TONE[e.status]}>{e.status}</Badge></span>}
      footer={<>{e.profile && <Link href={`/quality/respondents?q=${e.respondentRef}`} className="mr-auto inline-flex items-center text-xs font-semibold text-primary hover:text-gold"><Icon name="far fa-eye" className="mr-1" />Respondent Profile</Link>}
        <Button type="button" variant="light" onClick={onClose}>Close</Button>{canDecide && <Button type="button" disabled={pending} onClick={save}>Save Decision</Button>}</>}>
      <div className="text-xs font-semibold text-primary">Evidence</div>
      <dl className="mt-1 grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">{([["Event", `${e.typeName} • ${e.action} at entry`], ["Rule", e.rule], ["Time", when(e.at)], ["Session", e.sessionRef], ["Survey", `${e.surveyCode} • ${e.surveyName}`], ["Supplier", e.supplier], ["Respondent", e.respondentRef], ["Device", e.device], ["IP", maskIp(e.ip)], ["Assignee", e.assignee || "Unassigned"]] as [string, string][])
        .map(([k, v]) => <div key={k} className="grid grid-cols-[90px_1fr]"><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></div>)}</dl>
      {e.note && <p className="mt-2 text-[11px] text-[#657087]">{e.note}</p>}
      <div className="mt-4 text-xs font-semibold text-primary">Related events</div>
      {e.related.length ? <ul className="mt-1 space-y-1 text-xs">{e.related.map((r) => <li key={r.code} className="flex flex-wrap items-center gap-2"><span className="font-mono text-[11px]">{r.code}</span><span>{r.typeName}</span><span className={sub}>{r.supplier} • {when(r.at)} • {r.link}</span><Badge tone={EVENT_STATUS_TONE[r.status]}>{r.status}</Badge></li>)}</ul>
        : <p className="mt-1 text-[11px] text-[#8d95a7]">No other events share this device, IP or respondent.</p>}
      {canDecide && <>
        <div className="mt-4 text-xs font-semibold text-primary">Decision</div>
        <div className="mt-1 space-y-2">
          {opt("confirm", "Confirm fraud", "The event stands. Choose any follow-up actions.", <div className="mt-1">{check("reject", "Reject the complete, if there is one, and do not pay the supplier")}{check("exclude", "Exclude the respondent for 90 days")}{check("device", "Add the device to the Blocklist")}</div>)}
          {opt("clear", "Clear as false positive", "Counts toward the rule's false positive rate on the Fraud Dashboard.")}
          {opt("keep", "Keep in review", "Assigns it to you and keeps it in the queue.")}
        </div>
        {tried && !decision && <p className="mt-1 text-[11px] text-[#dc3545]">Choose a decision.</p>}
        <Reason v={reason} set={setReason} tried={tried} />
      </>}
    </Modal>
  );
}

function BulkDialog({ act, ids, onClose, onDone }: { act: "assign" | "confirm" | "clear"; ids: number[]; onClose: () => void; onDone: () => void }) {
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const title = { assign: "Assign to Me", confirm: "Confirm Fraud", clear: "Clear as False Positive" }[act];
  const go = () => { setTried(true); if (!reason.trim()) return; start(async () => { const r = await bulkEvents(ids, act, reason); if (r.error) toast.error(r.error); else { toast.success(r.message); onDone(); router.refresh(); } }); };
  return (
    <Modal open onClose={onClose} title={`Update Events: ${title}`} footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" variant={act === "confirm" ? "danger" : "primary"} disabled={pending} onClick={go}>Apply</Button></>}>
      <div className="text-[11px] text-[#8d95a7]">{ids.length} events</div>
      {act === "confirm" && <p className="mt-2 text-xs text-[#4b5468]">The events stand. Follow-up actions are not applied in bulk; open an event to exclude the respondent or blocklist the device.</p>}
      {act === "clear" && <p className="mt-2 text-xs text-[#4b5468]">Each cleared event counts toward its rule&apos;s false positive rate on the Fraud Dashboard.</p>}
      <Reason v={reason} set={setReason} tried={tried} />
    </Modal>
  );
}
