"use client";
import { createContext, useContext, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/form";
import { RowMenu } from "@/components/row-menu";
import { applyQualityAction, type QualityAct } from "./actions";

type Sup = { id: number; name: string; code: string; quality: number | null; state: { action: string; cap: number | null } };
const Ctx = createContext<{ open: (s: Sup, a: QualityAct) => void; canEdit: boolean }>({ open: () => {}, canEdit: false });
const OPTIONS: [QualityAct, string, string][] = [
  ["Warning", "Send warning", "Notifies the supplier. Traffic is not changed."],
  ["Capped", "Cap traffic", "Limits entries per hour across all surveys."],
  ["Suspended", "Suspend supplier", "Stops all traffic. Active allocations are paused."],
  ["Escalated", "Escalate for manual review", "Sends the supplier's recent events to the review queue."],
  ["Normal", "Clear action", "Returns the supplier to normal traffic."],
];

export function QualityActionProvider({ canEdit, children }: { canEdit: boolean; children: React.ReactNode }) {
  const [cur, setCur] = useState<{ s: Sup; a: QualityAct } | null>(null);
  return (
    <Ctx.Provider value={{ open: (s, a) => setCur({ s, a }), canEdit }}>
      {children}
      {cur && <ActionDialog key={`${cur.s.id}-${cur.a}`} s={cur.s} initial={cur.a} onClose={() => setCur(null)} />}
    </Ctx.Provider>
  );
}

export function QualityMenu({ s }: { s: Sup }) {
  const { open, canEdit } = useContext(Ctx);
  const router = useRouter();
  const suspended = s.state.action === "Suspended";
  return <RowMenu items={[]} viewHref="" actions={[
    ...(canEdit ? [
      { label: "Send Warning", icon: "fas fa-exclamation-triangle", onClick: () => open(s, "Warning") },
      { label: "Cap Traffic", icon: "fas fa-tachometer-alt", onClick: () => open(s, "Capped") },
      suspended ? { label: "Reinstate Supplier", icon: "fas fa-play", onClick: () => open(s, "Normal") } : { label: "Suspend Supplier", icon: "fas fa-ban", danger: true, onClick: () => open(s, "Suspended") },
      { label: "Escalate for Review", icon: "fas fa-user-shield", onClick: () => open(s, "Escalated") },
    ] : []),
    { label: "Quality Events", icon: "fas fa-list", onClick: () => router.push(`/quality/suspicious?supplier=${s.id}`) },
    { label: "Supplier Details", icon: "far fa-eye", onClick: () => router.push(`/suppliers/${s.id}`) },
  ]} />;
}

function ActionDialog({ s, initial, onClose }: { s: Sup; initial: QualityAct; onClose: () => void }) {
  const [act, setAct] = useState<QualityAct>(initial);
  const [cap, setCap] = useState(String(s.state.cap ?? 100));
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const badCap = act === "Capped" && !(Number(cap) >= 1);
  const warn = act === "Suspended" ? `${s.name} stops receiving traffic on every survey straight away.`
    : act === "Normal" && s.state.action === "Suspended" ? "Reinstating does not resume allocations. Resume them in Supplier Allocation."
    : act === "Capped" && (s.quality ?? 0) >= 80 ? "This supplier is in a good quality class. Check the reason before capping." : "";
  const go = () => {
    setTried(true);
    if (!reason.trim() || badCap) return;
    start(async () => { const r = await applyQualityAction(s.id, act, act === "Capped" ? Number(cap) : null, reason); if (r.error) toast.error(r.error); else { toast.success(r.message); onClose(); router.refresh(); } });
  };
  return (
    <Modal open onClose={onClose} icon={<Icon name="fas fa-shield-alt" />} title="Quality Action"
      footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" variant={act === "Suspended" ? "danger" : "primary"} disabled={pending} onClick={go}>Apply</Button></>}>
      <div className="text-[11px] text-[#8d95a7]">{s.name} • {s.code} • now {s.state.action}</div>
      <div className="mt-3 space-y-2">{OPTIONS.map(([v, l, h]) => (
        <label key={v} className={`flex cursor-pointer gap-2 rounded-md border p-2 text-xs ${act === v ? "border-primary bg-[#f4f6fb]" : "border-[#e3e8f0]"}`}>
          <input type="radio" name="qAction" value={v} checked={act === v} onChange={() => setAct(v)} className="mt-0.5" />
          <span><span className="font-semibold text-primary">{l}</span><span className="block text-[11px] text-[#8d95a7]">{h}</span>
            {v === "Capped" && act === "Capped" && <span className="mt-1 flex items-center gap-1"><Input aria-label="Entries per hour" type="number" min={1} value={cap} onChange={(e) => setCap(e.target.value)} className={`h-7 w-24 ${tried && badCap ? "border-[#dc3545]" : ""}`} /> per hour</span>}
            {v === "Capped" && act === "Capped" && tried && badCap && <span className="mt-1 block text-[11px] text-[#dc3545]">Enter a cap of at least 1.</span>}</span>
        </label>))}</div>
      {warn && <p className="mt-2 rounded-md bg-[#fff4e5] p-2 text-xs text-[#8a5a00]">{warn}</p>}
      <div className="mt-3"><Label htmlFor="qReason">Reason *</Label><Textarea id="qReason" rows={2} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} className={tried && !reason.trim() ? "border-[#dc3545]" : ""} />
        {tried && !reason.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Add a reason.</p>}</div>
    </Modal>
  );
}
