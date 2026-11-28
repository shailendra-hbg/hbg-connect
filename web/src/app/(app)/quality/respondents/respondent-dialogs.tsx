"use client";
import { createContext, useContext, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Label, Select, Textarea } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { RowMenu } from "@/components/row-menu";
import { BAND_TONE, RSTATUS_TONE, SIGNALS, band } from "@/config/respondent-quality";
import { setRespondentStatus } from "./actions";

export type RespView = {
  id: number; code: string; pid: string; supplierId: number; supplier: string; country: string; device: string; firstSeen: string; lastSeen: string | null; sessions: number; completes: number;
  sig: Record<string, number>; score: number; status: string; note: string; clients: string[];
  hist: { day: string; code: string; client: string; outcome: string; loi: number | null; median: number; flags: string[] }[]; older: number;
};
type Act = "Watch" | "Excluded" | "Active";
const Ctx = createContext<{ profile: (r: RespView) => void; status: (r: RespView, a: Act) => void; canEdit: boolean }>({ profile: () => {}, status: () => {}, canEdit: false });
const fmt = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const OUT_COLOR: Record<string, string> = { Complete: "text-[#1e7b6a]", Rejected: "text-[#a33b3b]", "Security term": "text-[#a33b3b]", Terminate: "text-[#8a6a00]", "Quota Full": "text-[#8a6a00]", Dropout: "text-[#6c6d6d]" };

export function RespondentProvider({ canEdit, children }: { canEdit: boolean; children: React.ReactNode }) {
  const [prof, setProf] = useState<RespView | null>(null);
  const [st, setSt] = useState<{ r: RespView; a: Act } | null>(null);
  return (
    <Ctx.Provider value={{ profile: setProf, status: (r, a) => setSt({ r, a }), canEdit }}>
      {children}
      {prof && <ProfileDialog r={prof} onClose={() => setProf(null)} />}
      {st && <StatusDialog key={`${st.r.id}-${st.a}`} {...st} onClose={() => setSt(null)} />}
    </Ctx.Provider>
  );
}

export function RespondentMenu({ r }: { r: RespView }) {
  const x = useContext(Ctx);
  return <RowMenu items={[]} viewHref="" actions={[
    { label: "View Profile", icon: "far fa-eye", onClick: () => x.profile(r) },
    ...(x.canEdit ? [
      ...(r.status === "Active" ? [{ label: "Add to Watch List", icon: "fas fa-binoculars", onClick: () => x.status(r, "Watch") }] : []),
      ...(r.status !== "Excluded" ? [{ label: "Exclude Respondent", icon: "fas fa-ban", danger: true, onClick: () => x.status(r, "Excluded") }] : []),
      ...(r.status === "Watch" ? [{ label: "Remove from Watch List", icon: "fas fa-times", onClick: () => x.status(r, "Active") }] : []),
      ...(r.status === "Excluded" ? [{ label: "Lift Exclusion", icon: "fas fa-undo", onClick: () => x.status(r, "Active") }] : []),
    ] : []),
  ]} />;
}
export function RespondentLink({ r }: { r: RespView }) {
  const x = useContext(Ctx);
  return <button type="button" onClick={() => x.profile(r)} className="font-mono text-[11px] font-semibold text-primary hover:text-gold">{r.code}</button>;
}

function ProfileDialog({ r, onClose }: { r: RespView; onClose: () => void }) {
  const b = band(r.score);
  const rows = Object.keys(SIGNALS).filter((k) => r.sig[k]);
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-user" />} title={<span className="flex flex-wrap items-center gap-2">{r.code} <Badge tone={BAND_TONE[b]}>{b} • {r.score}</Badge> <Badge tone={RSTATUS_TONE[r.status]}>{r.status}</Badge></span>}
      footer={<><Link href={`/suppliers/${r.supplierId}`} className="mr-auto inline-flex items-center text-xs font-semibold text-primary hover:text-gold"><Icon name="far fa-eye" className="mr-1" />Supplier Details</Link><Button type="button" variant="light" onClick={onClose}>Close</Button></>}>
      <dl className="grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">{([["Supplier", r.supplier], ["Supplier PID", r.pid], ["Market", r.country], ["Device", r.device], ["First Seen", fmt(r.firstSeen)], ["Last Seen", r.lastSeen ? fmt(r.lastSeen) : "-"], ["Sessions", String(r.sessions)], ["Completes", String(r.completes)]] as [string, string][])
        .map(([k, v]) => <div key={k} className="grid grid-cols-[110px_1fr]"><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></div>)}</dl>
      {r.note && <p className="mt-2 text-[11px] text-[#657087]">{r.note}</p>}
      <div className="mt-4 text-xs font-semibold text-primary">Score breakdown</div>
      <table className="mt-1 w-full max-w-sm text-xs"><tbody>
        <tr><td className="py-0.5">Starting score</td><td className="py-0.5 text-right">100</td></tr>
        {rows.map((k) => <tr key={k}><td className="py-0.5">{SIGNALS[k].name} ×{r.sig[k]}</td><td className="py-0.5 text-right text-[#d9534f]">−{r.sig[k] * SIGNALS[k].pts}</td></tr>)}
        <tr className="border-t border-[#dce3eb] font-semibold"><td className="py-0.5">Quality score{r.score === 0 ? " (floor 0)" : ""}</td><td className="py-0.5 text-right">{r.score}</td></tr>
      </tbody></table>
      <div className="mt-4 text-xs font-semibold text-primary">Recent sessions</div>
      <table className="mt-1 w-full text-xs"><thead><tr className="bg-[#f7f9fc] text-[11px] text-[#7b8497]"><th className="px-2 py-1 text-left">Date</th><th className="px-2 py-1 text-left">Survey</th><th className="px-2 py-1 text-left">Outcome</th><th className="px-2 py-1 text-right">LOI</th><th className="px-2 py-1 text-left">Signals</th></tr></thead>
        <tbody>{r.hist.map((h, i) => (
          <tr key={i} className="border-t border-[#eef1f5]"><td className="px-2 py-1 whitespace-nowrap">{fmt(h.day)}</td><td className="px-2 py-1">{h.code}<div className="text-[11px] text-[#8d95a7]">{h.client}</div></td>
            <td className={`px-2 py-1 font-semibold ${OUT_COLOR[h.outcome] ?? ""}`}>{h.outcome}</td>
            <td className={`px-2 py-1 text-right ${h.flags.includes("speeding") ? "font-semibold text-[#d9534f]" : ""}`}>{h.loi != null ? <>{h.loi} min<div className="text-[11px] font-normal text-[#8d95a7]">median {h.median}</div></> : "-"}</td>
            <td className="px-2 py-1">{h.flags.length ? <div className="flex flex-wrap gap-1">{h.flags.map((f) => <Badge key={f} tone="warning">{SIGNALS[f]?.name ?? f}</Badge>)}</div> : <span className="text-[#8d95a7]">None</span>}</td></tr>))}
          {r.older > 0 && <tr><td colSpan={5} className="px-2 py-1 text-center text-[11px] text-[#8d95a7]">{r.older} older sessions not shown</td></tr>}</tbody></table>
    </Modal>
  );
}

function StatusDialog({ r, a, onClose }: { r: RespView; a: Act; onClose: () => void }) {
  const [scope, setScope] = useState("All clients"), [days, setDays] = useState("90");
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const title = a === "Watch" ? "Add to Watch List" : a === "Excluded" ? "Exclude Respondent" : r.status === "Excluded" ? "Lift Exclusion" : "Remove from Watch List";
  const text = a === "Watch" ? "The respondent keeps taking surveys. New sessions are flagged in the review queue."
    : a === "Excluded" ? "The respondent is blocked at security for the scope and time you choose, and is added to the Blocklist."
    : r.status === "Excluded" ? "The respondent can enter surveys again straight away." : "New sessions are no longer flagged.";
  const go = () => { setTried(true); if (!reason.trim()) return; start(async () => { const res = await setRespondentStatus(r.id, a, scope, Number(days), reason); if (res.error) toast.error(res.error); else { toast.success(res.message); onClose(); router.refresh(); } }); };
  return (
    <Modal open onClose={onClose} title={title} footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" variant={a === "Excluded" ? "danger" : "primary"} disabled={pending} onClick={go}>Confirm</Button></>}>
      <div className="text-[11px] text-[#8d95a7]">{r.code} • {r.supplier} • score {r.score}</div>
      <p className="mt-2 text-xs text-[#4b5468]">{text}</p>
      {a === "Excluded" && <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div><Label htmlFor="exScope">Scope</Label><Select id="exScope" value={scope} onChange={(e) => setScope(e.target.value)}><option>All clients</option>{r.clients.map((c) => <option key={c}>{c}</option>)}</Select></div>
        <div><Label htmlFor="exDays">Duration</Label><Select id="exDays" value={days} onChange={(e) => setDays(e.target.value)}><option value="30">30 days</option><option value="90">90 days</option><option value="0">Permanent</option></Select></div>
      </div>}
      <div className="mt-3"><Label htmlFor="stReason">Reason *</Label><Textarea id="stReason" rows={2} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} className={tried && !reason.trim() ? "border-[#dc3545]" : ""} />
        {tried && !reason.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Add a reason.</p>}</div>
    </Modal>
  );
}
