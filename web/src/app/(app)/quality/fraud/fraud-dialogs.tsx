"use client";
import { createContext, useContext, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Switch, Textarea } from "@/components/ui/form";
import { blockSource, saveFraudRule, toggleFraudRule } from "./actions";

export type RuleView = { id: number; code: string; name: string; text: string; param: number | null; unit: string | null; minValue: number | null; maxValue: number | null; action: string; severity: string; active: boolean };
type Confirm = { kind: "on" | "off"; r: RuleView } | { kind: "block"; id: number; value: string; type: string };
const Ctx = createContext<{ edit: (r: RuleView) => void; confirm: (c: Confirm) => void; canEdit: boolean; pending: boolean }>({ edit: () => {}, confirm: () => {}, canEdit: false, pending: false });

export function FraudProvider({ canEdit, children }: { canEdit: boolean; children: React.ReactNode }) {
  const [edit, setEdit] = useState<RuleView | null>(null);
  const [conf, setConf] = useState<Confirm | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = (fn: () => Promise<{ error?: string; message?: string }>, after: () => void) => start(async () => { const r = await fn(); if (r.error) toast.error(r.error); else { toast.success(r.message); after(); router.refresh(); } });
  return (
    <Ctx.Provider value={{ edit: setEdit, confirm: setConf, canEdit, pending }}>
      {children}
      {edit && <EditDialog key={edit.id} r={edit} pending={pending} onClose={() => setEdit(null)} onSave={(p, a, s, reason) => run(() => saveFraudRule(edit.id, p, a, s, reason), () => setEdit(null))} />}
      {conf && <ConfirmDialog key={conf.kind === "block" ? `b${conf.id}` : `${conf.kind}${conf.r.id}`} c={conf} pending={pending} onClose={() => setConf(null)}
        onOk={(reason) => run(() => (conf.kind === "block" ? blockSource(conf.id, reason) : toggleFraudRule(conf.r.id, conf.kind === "on", reason)), () => setConf(null))} />}
    </Ctx.Provider>
  );
}

export function RuleToggle({ r }: { r: RuleView }) {
  const x = useContext(Ctx);
  return <Switch label={<span className="sr-only">Rule on</span>} checked={r.active} disabled={!x.canEdit || x.pending} onChange={(e) => x.confirm({ kind: e.target.checked ? "on" : "off", r })} />;
}
export function RuleEdit({ r }: { r: RuleView }) {
  const x = useContext(Ctx);
  if (!x.canEdit) return null;
  return <button type="button" title="Edit rule" aria-label={`Edit ${r.name}`} onClick={() => x.edit(r)} className="inline-grid size-[29px] place-items-center rounded-[5px] border border-[#e1e3e7] text-primary hover:bg-[#f8f9fa]"><Icon name="fas fa-pen" /></button>;
}
export function SourceAction({ id, value, type, blocklistId }: { id: number; value: string; type: string; blocklistId: number | null }) {
  const x = useContext(Ctx);
  if (blocklistId) return <Link href={`/quality/blocklist?q=${encodeURIComponent(value)}`} className="text-[11px] font-semibold text-primary hover:text-gold">View</Link>;
  if (!x.canEdit) return null;
  return <button type="button" onClick={() => x.confirm({ kind: "block", id, value, type })} className="text-[11px] font-semibold text-[#d9534f] hover:underline"><Icon name="fas fa-ban" className="mr-1" />Block</button>;
}

function Reason({ v, set, tried }: { v: string; set: (s: string) => void; tried: boolean }) {
  return <div className="mt-3"><Label htmlFor="fReason">Reason *</Label><Textarea id="fReason" rows={2} maxLength={300} value={v} onChange={(e) => set(e.target.value)} className={tried && !v.trim() ? "border-[#dc3545]" : ""} />
    {tried && !v.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Add a reason.</p>}</div>;
}

function EditDialog({ r, pending, onClose, onSave }: { r: RuleView; pending: boolean; onClose: () => void; onSave: (p: number | null, a: string, s: string, reason: string) => void }) {
  const [p, setP] = useState(r.param == null ? "" : String(r.param));
  const [action, setAction] = useState(r.action), [sev, setSev] = useState(r.severity);
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const n = Number(p), bad = r.param != null && (p === "" || !Number.isFinite(n) || n < (r.minValue ?? 0) || n > (r.maxValue ?? 1e9));
  return (
    <Modal open onClose={onClose} icon={<Icon name="fas fa-sliders-h" />} title="Edit Fraud Rule"
      footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={pending} onClick={() => { setTried(true); if (!bad && reason.trim()) onSave(r.param == null ? null : n, action, sev, reason); }}>Save Rule</Button></>}>
      <div className="text-[11px] text-[#8d95a7]">{r.code} • {r.name}</div>
      <p className="mt-2 rounded-md bg-[#f7f9fc] p-2 text-xs text-[#4b5468]">{r.text.replace("{p}", p || "…")}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {r.param != null && <div><Label htmlFor="fParam">Threshold</Label><div className="flex items-center gap-1"><Input id="fParam" type="number" min={r.minValue ?? 0} max={r.maxValue ?? undefined} value={p} onChange={(e) => setP(e.target.value)} className={tried && bad ? "border-[#dc3545]" : ""} /><span className="whitespace-nowrap text-[11px] text-[#8d95a7]">{r.unit}</span></div>
          {tried && bad && <p className="mt-1 text-[11px] text-[#dc3545]">Enter a value from {r.minValue} to {r.maxValue}.</p>}</div>}
        <div><Label htmlFor="fAction">Action</Label><Select id="fAction" value={action} onChange={(e) => setAction(e.target.value)}>{["Block", "Flag", "Score"].map((v) => <option key={v}>{v}</option>)}</Select></div>
        <div><Label htmlFor="fSev">Severity</Label><Select id="fSev" value={sev} onChange={(e) => setSev(e.target.value)}>{["Low", "Medium", "High", "Critical"].map((v) => <option key={v}>{v}</option>)}</Select></div>
      </div>
      <Reason v={reason} set={setReason} tried={tried} />
    </Modal>
  );
}

function ConfirmDialog({ c, pending, onClose, onOk }: { c: Confirm; pending: boolean; onClose: () => void; onOk: (reason: string) => void }) {
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const title = c.kind === "block" ? `Block ${c.value}` : `${c.kind === "on" ? "Turn on" : "Turn off"} ${c.r.name}`;
  const warn = c.kind === "block" ? "Every entry from this source is stopped at the security check on all surveys." : c.kind === "off" && c.r.action === "Block" ? "Turning this off lets through traffic this rule currently blocks." : "";
  return (
    <Modal open onClose={onClose} title={title} footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button>
      <Button type="button" variant={c.kind === "block" ? "danger" : "primary"} disabled={pending} onClick={() => { setTried(true); if (reason.trim()) onOk(reason); }}>Confirm</Button></>}>
      <div className="text-[11px] text-[#8d95a7]">{c.kind === "block" ? `${c.type} • added to the Blocklist` : `${c.r.code} • ${c.r.action} • ${c.r.severity}`}</div>
      {warn && <p className="mt-2 rounded-md bg-[#fff4e5] p-2 text-xs text-[#8a5a00]">{warn}</p>}
      <Reason v={reason} set={setReason} tried={tried} />
    </Modal>
  );
}
