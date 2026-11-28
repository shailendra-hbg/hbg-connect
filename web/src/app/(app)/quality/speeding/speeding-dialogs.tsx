"use client";
import { createContext, useContext, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/form";
import { RowMenu } from "@/components/row-menu";
import { clearSpeedingOverride, reviewSpeeder, saveSpeedingRules } from "./actions";

type Def = { flag: number; reject: number; min: number };
type SurveyRule = { id: number; code: string; name: string; median: number; flag: number; reject: number; override: boolean };
type Rev = { id: number; ref: string; survey: string; loi: number; median: number; review: string };
const Ctx = createContext<{ rules: (s: SurveyRule | null) => void; review: (r: Rev, a: "Upheld" | "Overturned") => void; canEdit: boolean; canReview: boolean }>({ rules: () => {}, review: () => {}, canEdit: false, canReview: false });

export function SpeedingProvider({ def, canEdit, canReview, children }: { def: Def; canEdit: boolean; canReview: boolean; children: React.ReactNode }) {
  const [rules, setRules] = useState<{ s: SurveyRule | null } | null>(null);
  const [rev, setRev] = useState<{ r: Rev; a: "Upheld" | "Overturned" } | null>(null);
  return (
    <Ctx.Provider value={{ rules: (s) => setRules({ s }), review: (r, a) => setRev({ r, a }), canEdit, canReview }}>
      {children}
      {rules && <RulesDialog key={rules.s?.id ?? "def"} def={def} s={rules.s} canEdit={canEdit} onClose={() => setRules(null)} />}
      {rev && <ReviewDialog key={`${rev.r.id}-${rev.a}`} {...rev} onClose={() => setRev(null)} />}
    </Ctx.Provider>
  );
}

export function DefaultRulesButton() {
  const x = useContext(Ctx);
  return <Button type="button" variant="light" size="sm" onClick={() => x.rules(null)}><Icon name="fas fa-sliders-h" className="mr-1" />Speeding Rules</Button>;
}
export function SurveyRulesButton({ s }: { s: SurveyRule }) {
  const x = useContext(Ctx);
  return <button type="button" title="Edit survey thresholds" aria-label={`Edit thresholds for ${s.code}`} onClick={() => x.rules(s)} className="inline-grid size-[29px] place-items-center rounded-[5px] border border-[#e1e3e7] text-primary hover:bg-[#f8f9fa]"><Icon name="fas fa-pen" /></button>;
}
export function ReviewMenu({ r }: { r: Rev & { action: string } }) {
  const x = useContext(Ctx);
  if (r.action === "Rejected" || !x.canReview) return <span className="text-[11px] text-[#8d95a7]">—</span>;
  return <RowMenu items={[]} viewHref="" actions={[
    ...(r.review !== "Upheld" ? [{ label: "Uphold and Reject", icon: "fas fa-times", danger: true, onClick: () => x.review(r, "Upheld") }] : []),
    ...(r.review !== "Overturned" ? [{ label: "Overturn and Accept", icon: "fas fa-check", onClick: () => x.review(r, "Overturned") }] : []),
  ]} />;
}

function Reason({ v, set, tried }: { v: string; set: (s: string) => void; tried: boolean }) {
  return <div className="mt-3"><Label htmlFor="sReason">Reason *</Label><Textarea id="sReason" rows={2} maxLength={300} value={v} onChange={(e) => set(e.target.value)} className={tried && !v.trim() ? "border-[#dc3545]" : ""} />
    {tried && !v.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Add a reason.</p>}</div>;
}

function RulesDialog({ def, s, canEdit, onClose }: { def: Def; s: SurveyRule | null; canEdit: boolean; onClose: () => void }) {
  const [flag, setFlag] = useState(String(s?.flag ?? def.flag)), [reject, setReject] = useState(String(s?.reject ?? def.reject)), [min, setMin] = useState(String(def.min));
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const f = Number(flag), r = Number(reject), m = Number(min);
  const bad = !Number.isInteger(f) || !Number.isInteger(r) || f < 5 || f > 95 || r < 1 || r >= f || (!s && (!Number.isInteger(m) || m < 1 || m > 1000));
  const run = (fn: () => Promise<{ error?: string; message?: string }>) => start(async () => { const res = await fn(); if (res.error) toast.error(res.error); else { toast.success(res.message); onClose(); router.refresh(); } });
  const save = () => { setTried(true); if (bad || !reason.trim()) return; run(() => saveSpeedingRules(s?.id ?? null, f, r, m, reason)); };
  const useDefault = () => { setTried(true); if (!reason.trim()) return; run(() => clearSpeedingOverride(s!.id, reason)); };
  const row = (label: string, help: string, v: string, set: (x: string) => void, unit: string, aria: string) => (
    <div className="grid items-center gap-2 border-b border-[#eef1f5] py-2 sm:grid-cols-[1fr_260px]"><div><div className="text-xs font-semibold text-primary">{label}</div><div className="text-[11px] text-[#8d95a7]">{help}</div></div>
      <div className="flex items-center gap-1"><Input aria-label={aria} type="number" value={v} disabled={!canEdit} onChange={(e) => set(e.target.value)} className={`w-20 shrink-0 ${tried && bad ? "border-[#dc3545]" : ""}`} /><span className="whitespace-nowrap text-[11px] text-[#8d95a7]">{unit}</span></div></div>
  );
  return (
    <Modal open onClose={onClose} icon={<Icon name="fas fa-tachometer-alt" />} title={s ? `Speeding Rules: ${s.code}` : "Speeding Rules"}
      footer={canEdit ? <>{s?.override && <Button type="button" variant="light" className="mr-auto" disabled={pending} onClick={useDefault}>Use Default</Button>}
        <Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={pending} onClick={save}>Save</Button></> : <Button type="button" variant="light" onClick={onClose}>Close</Button>}>
      <p className="text-[11px] text-[#8d95a7]">{s ? `${s.name} • median LOI ${s.median.toFixed(1)} min. Saving sets an override for this survey.` : "Default for every survey without its own override."}</p>
      {row("Flag below", "Complete goes to review", flag, setFlag, s ? `% of median (${((s.median * f) / 100 || 0).toFixed(1)} min)` : "% of median", "Flag below percent")}
      {row("Reject below", "Complete is rejected straight away", reject, setReject, s ? `% of median (${((s.median * r) / 100 || 0).toFixed(1)} min)` : "% of median", "Reject below percent")}
      {!s && row("Minimum completes", "Median is trusted after this many completes; before that the target LOI is used", min, setMin, "completes", "Minimum completes")}
      {tried && bad && <p className="mt-1 text-[11px] text-[#dc3545]">Reject must be below flag, and flag between 5% and 95%.</p>}
      {canEdit && <Reason v={reason} set={setReason} tried={tried} />}
    </Modal>
  );
}

function ReviewDialog({ r, a, onClose }: { r: Rev; a: "Upheld" | "Overturned"; onClose: () => void }) {
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const go = () => { setTried(true); if (!reason.trim()) return; start(async () => { const res = await reviewSpeeder(r.id, a, reason); if (res.error) toast.error(res.error); else { toast.success(res.message); onClose(); router.refresh(); } }); };
  return (
    <Modal open onClose={onClose} title={a === "Upheld" ? "Uphold and Reject" : "Overturn and Accept"} footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" variant={a === "Upheld" ? "danger" : "primary"} disabled={pending} onClick={go}>Confirm</Button></>}>
      <div className="text-[11px] text-[#8d95a7]">{r.ref} • {r.survey} • {r.loi} min against a median of {r.median} min</div>
      <p className="mt-2 text-xs text-[#4b5468]">{a === "Upheld" ? "The complete is rejected and not paid to the supplier." : "The complete is accepted and paid as normal."}</p>
      <Reason v={reason} set={setReason} tried={tried} />
    </Modal>
  );
}
