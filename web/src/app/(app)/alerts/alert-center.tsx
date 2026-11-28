"use client";
import { Fragment, createContext, useContext, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Label, Select, Textarea } from "@/components/ui/form";
import { StatusBadge } from "@/components/ui/badge";
import { SEV_LABEL, STATUS_LABEL } from "@/config/alerts";
import { acknowledgeAlert, escalateAlert, resolveAlert, saveAlert } from "./actions";

export type AlertView = {
  id: number; ref: string; severity: string; type: string; rule: string; channels: string[]; title: string; message: string; entity: string; entityRef: string; link: string | null;
  raised: string; ownerId: number | null; owner: string; team: string; status: string; ackBy: string | null; ackAt: string | null; resolvedBy: string | null; resolvedAt: string | null;
  activity: { at: string; by: string; note: string }[];
};
type Owner = { id: number; name: string; team: string };
const Ctx = createContext<{ open: (id: number, resolve?: boolean) => void; canEdit: boolean }>({ open: () => {}, canEdit: false });
const stamp = (d: string) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const span = (ms: number) => { const m = Math.max(0, Math.round(ms / 60000)); return m < 60 ? `${m} min` : m < 1440 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${Math.floor(m / 1440)}d ${Math.floor((m % 1440) / 60)}h`; };
export const SEV_TONE: Record<string, "danger" | "warning" | "info" | "neutral"> = { critical: "danger", high: "warning", medium: "info", low: "neutral" };
export const STATE_TONE: Record<string, "danger" | "info" | "success"> = { open: "danger", acknowledged: "info", resolved: "success" };

export function AlertProvider({ alerts, owners, canEdit, initialId, children }: { alerts: AlertView[]; owners: Owner[]; canEdit: boolean; initialId?: number; children: React.ReactNode }) {
  const [sel, setSel] = useState<{ id: number; resolve: boolean } | null>(initialId && alerts.some((a) => a.id === initialId) ? { id: initialId, resolve: false } : null);
  const a = sel ? alerts.find((x) => x.id === sel.id) : undefined;
  return (
    <Ctx.Provider value={{ open: (id, resolve = false) => setSel({ id, resolve }), canEdit }}>
      {children}
      {a && <AlertDialog key={`${a.id}-${a.activity.length}-${a.status}-${a.severity}`} a={a} owners={owners} canEdit={canEdit} focusResolve={sel!.resolve} onClose={() => setSel(null)} />}
    </Ctx.Provider>
  );
}

export function AlertActions({ a }: { a: { id: number; status: string; link: string | null; entityRef: string } }) {
  const { open, canEdit } = useContext(Ctx);
  const router = useRouter();
  const [pending, start] = useTransition();
  const btn = "inline-grid size-[29px] place-items-center rounded-[5px] border border-[#e1e3e7] text-primary hover:bg-[#f8f9fa] disabled:opacity-40";
  return (
    <span className="inline-flex gap-1">
      <button type="button" title="View" className={btn} onClick={() => open(a.id)}><Icon name="far fa-eye" /></button>
      {canEdit && a.status === "open" && <button type="button" title="Acknowledge" disabled={pending} className={btn} onClick={() => start(async () => { const r = await acknowledgeAlert(a.id); if (r.error) toast.error(r.error); else { toast.success(r.message); router.refresh(); } })}><Icon name="fas fa-check" /></button>}
      {canEdit && a.status !== "resolved" && <button type="button" title="Resolve" className={btn} onClick={() => open(a.id, true)}><Icon name="fas fa-check-double" /></button>}
      {a.link && <Link href={a.link} title={`Open ${a.entityRef}`} className={btn}><Icon name="fas fa-external-link-alt" /></Link>}
    </span>
  );
}

function AlertDialog({ a, owners, canEdit, focusResolve, onClose }: { a: AlertView; owners: Owner[]; canEdit: boolean; focusResolve: boolean; onClose: () => void }) {
  const router = useRouter();
  const [owner, setOwner] = useState(String(a.ownerId ?? ""));
  const [note, setNote] = useState("");
  const [needNote, setNeedNote] = useState(false);
  const [pending, start] = useTransition();
  useEffect(() => { if (focusResolve) document.getElementById("aNote")?.focus(); }, [focusResolve]);
  const run = (fn: () => Promise<{ ok?: boolean; error?: string; message?: string }>, close = false) => start(async () => {
    const r = await fn();
    if (r.error) { toast.error(r.error); return; }
    toast.success(r.message); setNote(""); router.refresh(); if (close) onClose();
  });
  const active = a.status !== "resolved";
  const facts: [string, React.ReactNode][] = [
    ["Rule", a.rule], ["Entity", a.link ? <Link href={a.link} className="text-primary hover:text-gold">{a.entity} • {a.entityRef}</Link> : `${a.entity} • ${a.entityRef}`], ["Raised", stamp(a.raised)],
    ["Notified", `${a.channels.join(" and ")} to ${a.team !== "—" ? a.team : a.owner}`], ["Acknowledged", a.ackAt ? `${a.ackBy}, ${stamp(a.ackAt)}` : "Not yet"],
    ["Resolved", a.resolvedAt ? `${a.resolvedBy}, ${stamp(a.resolvedAt)}` : "Not yet"], ["Time Open", span((a.resolvedAt ? new Date(a.resolvedAt) : new Date()).getTime() - new Date(a.raised).getTime())],
  ];
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-bell" />} title={<span className="flex flex-wrap items-center gap-2">{a.title}<StatusBadge value={a.severity} label={SEV_LABEL[a.severity]} tone={SEV_TONE[a.severity]} /><StatusBadge value={a.status} label={STATUS_LABEL[a.status]} tone={STATE_TONE[a.status]} /></span>}
      footer={<>
        {a.link && <Link href={a.link} className="mr-auto text-xs font-semibold text-primary hover:text-gold">Open {a.entityRef}</Link>}
        {canEdit && active && <>
          <Button type="button" variant="light" disabled={pending} onClick={() => run(() => saveAlert(a.id, owner ? Number(owner) : null, note))}>Save</Button>
          <Button type="button" variant="danger-outline" disabled={pending} onClick={() => run(() => escalateAlert(a.id, note))}>Escalate</Button>
          {a.status === "open" && <Button type="button" variant="secondary" disabled={pending} onClick={() => run(() => acknowledgeAlert(a.id))}>Acknowledge</Button>}
          <Button type="button" disabled={pending} onClick={() => { if (!note.trim()) { setNeedNote(true); document.getElementById("aNote")?.focus(); return; } run(() => resolveAlert(a.id, note), true); }}>Resolve</Button>
        </>}
        {!active && <Button type="button" variant="light" onClick={onClose}>Close</Button>}
      </>}>
      <div className="text-[11px] text-[#8d95a7]">{a.ref} • {a.type}</div>
      <p className="mt-1 text-xs text-[#4b5468]">{a.message}</p>
      <dl className="mt-3 grid grid-cols-[110px_1fr] gap-y-1.5 text-xs">{facts.map(([k, v]) => <Fragment key={k}><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></Fragment>)}</dl>
      {canEdit && active && (
        <div className="mt-4 grid gap-3 sm:grid-cols-[220px_1fr]">
          <div><Label htmlFor="aOwner">Owner</Label><Select id="aOwner" value={owner} onChange={(e) => setOwner(e.target.value)}><option value="">Unassigned</option>{owners.map((o) => <option key={o.id} value={o.id}>{o.name} ({o.team})</option>)}</Select></div>
          <div><Label htmlFor="aNote">{needNote ? "How it was resolved" : "Note"}</Label><Textarea id="aNote" rows={2} value={note} maxLength={500} onChange={(e) => { setNote(e.target.value); setNeedNote(false); }} className={needNote ? "border-[#dc3545]" : ""} />
            {needNote && <p className="mt-1 text-[11px] text-[#dc3545]">Say how it was resolved.</p>}</div>
        </div>
      )}
      <div className="mt-4 text-xs font-semibold text-primary">Activity</div>
      <ul className="mt-1 max-h-48 space-y-1.5 overflow-y-auto border-l-2 border-[#eef1f5] pl-3 text-xs">
        {a.activity.map((x, i) => <li key={i}><span className="text-[11px] text-[#8d95a7]">{stamp(x.at)} • {x.by}</span><div className="text-[#4b5468]">{x.note}</div></li>)}
      </ul>
    </Modal>
  );
}
