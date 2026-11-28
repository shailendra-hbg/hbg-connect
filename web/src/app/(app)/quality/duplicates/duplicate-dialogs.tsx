"use client";
import { createContext, useContext, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { RowMenu } from "@/components/row-menu";
import { supColor } from "@/config/allocation-policies";
import { saveDuplicateRules, setClusterStatus } from "./actions";

export type ClusterView = {
  id: number; code: string; type: string; typeName: string; noun: string; key: string; status: string; first: string | null; last: string | null; cross: boolean; supplierCount: number;
  attempts: { at: string; supplierId: number; supplier: string; pid: string; survey: string; ip: string; device: string; result: string }[];
};
type RuleCfg = { device: number; ip: number; cross: boolean; ipAction: string };
const Ctx = createContext<{ view: (c: ClusterView) => void; act: (c: ClusterView, s: "Reviewed" | "Blocklisted") => void; rules: () => void; canEdit: boolean }>({ view: () => {}, act: () => {}, rules: () => {}, canEdit: false });
const when = (d: string) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const maskIp = (s: string) => { const p = s.split("."); return p.length === 4 ? `${p[0]}.${p[1]}.x.${p[3]}` : s; };
const STATUS_TONE: Record<string, "warning" | "neutral" | "danger"> = { Open: "warning", Reviewed: "neutral", Blocklisted: "danger" };

export function DuplicateProvider({ cfg, canEdit, children }: { cfg: RuleCfg; canEdit: boolean; children: React.ReactNode }) {
  const [view, setView] = useState<ClusterView | null>(null);
  const [act, setAct] = useState<{ c: ClusterView; s: "Reviewed" | "Blocklisted" } | null>(null);
  const [rules, setRules] = useState(false);
  return (
    <Ctx.Provider value={{ view: setView, act: (c, s) => { setView(null); setAct({ c, s }); }, rules: () => setRules(true), canEdit }}>
      {children}
      {view && <ClusterDialog c={view} canEdit={canEdit} onClose={() => setView(null)} onAct={(s) => { const c = view; setView(null); setAct({ c, s }); }} />}
      {act && <StatusDialog key={`${act.c.id}-${act.s}`} {...act} onClose={() => setAct(null)} />}
      {rules && <RulesDialog cfg={cfg} onClose={() => setRules(false)} />}
    </Ctx.Provider>
  );
}

export function RulesButton() {
  const x = useContext(Ctx);
  return <Button type="button" variant="light" size="sm" onClick={x.rules}><Icon name="fas fa-sliders-h" className="mr-1" />Duplicate Rules</Button>;
}
export function ClusterLink({ c }: { c: ClusterView }) {
  const x = useContext(Ctx);
  return <button type="button" onClick={() => x.view(c)} className="font-mono text-[11px] font-semibold text-primary hover:text-gold">{c.code}</button>;
}
export function ClusterMenu({ c }: { c: ClusterView }) {
  const x = useContext(Ctx);
  const router = useRouter();
  return <RowMenu items={[]} viewHref="" actions={[
    { label: "View Attempts", icon: "far fa-eye", onClick: () => x.view(c) },
    ...(x.canEdit && c.status === "Open" ? [{ label: "Mark Reviewed", icon: "fas fa-check", onClick: () => x.act(c, "Reviewed") }] : []),
    ...(c.status !== "Blocklisted" ? (x.canEdit ? [{ label: "Add Key to Blocklist", icon: "fas fa-ban", danger: true, onClick: () => x.act(c, "Blocklisted") }] : [])
      : [{ label: "Open Blocklist", icon: "fas fa-external-link-alt", onClick: () => router.push(`/quality/blocklist?q=${encodeURIComponent(c.key)}`) }]),
  ]} />;
}

function ClusterDialog({ c, canEdit, onClose, onAct }: { c: ClusterView; canEdit: boolean; onClose: () => void; onAct: (s: "Reviewed" | "Blocklisted") => void }) {
  return (
    <Modal open onClose={onClose} size="xl" icon={<Icon name="fas fa-clone" />} title={<span className="flex flex-wrap items-center gap-2">Duplicate Cluster {c.code} <Badge tone="info">{c.typeName}</Badge> <Badge tone={STATUS_TONE[c.status]}>{c.status}</Badge></span>}
      footer={<>
        {canEdit && c.status === "Open" && <Button type="button" variant="light" onClick={() => onAct("Reviewed")}><Icon name="fas fa-check" className="mr-1" />Mark Reviewed</Button>}
        {canEdit && c.status !== "Blocklisted" && <Button type="button" variant="danger" onClick={() => onAct("Blocklisted")}><Icon name="fas fa-ban" className="mr-1" />Add to Blocklist</Button>}
        <Button type="button" variant="light" onClick={onClose}>Close</Button>
      </>}>
      <p className="text-xs text-[#4b5468]">Matched on {c.noun} <span className="font-mono font-semibold text-primary">{c.key}</span>. {c.attempts.length} entries between {c.first ? when(c.first) : "-"} and {c.last ? when(c.last) : "-"}{c.cross ? `, through ${c.supplierCount} suppliers.` : "."}</p>
      <div className="mt-3 overflow-x-auto"><table className="w-full text-xs"><thead><tr className="bg-[#f7f9fc] text-[11px] text-[#7b8497]">{["Time", "Supplier", "Supplier PID", "Survey", "IP", "Device", "Result"].map((h) => <th key={h} className="px-2 py-1 text-left">{h}</th>)}</tr></thead>
        <tbody>{c.attempts.map((a, i) => (
          <tr key={i} className="border-t border-[#eef1f5]"><td className="whitespace-nowrap px-2 py-1">{when(a.at)}</td><td className="whitespace-nowrap px-2 py-1"><span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: supColor(a.supplierId) }} />{a.supplier}</td>
            <td className="px-2 py-1 font-mono text-[11px]">{a.pid}</td><td className="px-2 py-1">{a.survey}</td><td className="px-2 py-1 font-mono text-[11px]">{maskIp(a.ip)}</td><td className="whitespace-nowrap px-2 py-1">{a.device}</td>
            <td className="px-2 py-1"><Badge tone={a.result === "Allowed" ? "success" : a.result === "Flagged" ? "warning" : "danger"}>{a.result}</Badge>{i === 0 && <span className="ml-1 text-[11px] text-[#8d95a7]">first entry</span>}</td></tr>))}</tbody></table></div>
    </Modal>
  );
}

function StatusDialog({ c, s, onClose }: { c: ClusterView; s: "Reviewed" | "Blocklisted"; onClose: () => void }) {
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const go = () => { setTried(true); if (!reason.trim()) return; start(async () => { const r = await setClusterStatus(c.id, s, reason); if (r.error) toast.error(r.error); else { toast.success(r.message); onClose(); router.refresh(); } }); };
  return (
    <Modal open onClose={onClose} title={s === "Reviewed" ? "Mark Cluster Reviewed" : "Add to Blocklist"} footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" variant={s === "Blocklisted" ? "danger" : "primary"} disabled={pending} onClick={go}>Confirm</Button></>}>
      <div className="text-[11px] text-[#8d95a7]">{c.code} • {c.typeName} {c.key}</div>
      <p className="mt-2 text-xs text-[#4b5468]">{s === "Reviewed" ? "The cluster leaves the open list. Its entries keep their current results." : `Any future entry with this ${c.noun} is blocked at security, for every supplier and survey.`}</p>
      <div className="mt-3"><Label htmlFor="cReason">Reason *</Label><Textarea id="cReason" rows={2} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} className={tried && !reason.trim() ? "border-[#dc3545]" : ""} />
        {tried && !reason.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Add a reason.</p>}</div>
    </Modal>
  );
}

function RulesDialog({ cfg, onClose }: { cfg: RuleCfg; onClose: () => void }) {
  const x = useContext(Ctx);
  const [device, setDevice] = useState(String(cfg.device)), [ip, setIp] = useState(String(cfg.ip));
  const [cross, setCross] = useState(cfg.cross ? "on" : "off"), [ipAction, setIpAction] = useState(cfg.ipAction);
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const dBad = !(Number(device) >= 1 && Number(device) <= 365 && Number.isInteger(Number(device))), iBad = !(Number(ip) >= 1 && Number(ip) <= 720 && Number.isInteger(Number(ip)));
  const go = () => { setTried(true); if (dBad || iBad || !reason.trim()) return; start(async () => { const r = await saveDuplicateRules({ device: Number(device), ip: Number(ip), cross: cross === "on", ipAction }, reason); if (r.error) toast.error(r.error); else { toast.success(r.message); onClose(); router.refresh(); } }); };
  const row = (label: string, help: string, field: React.ReactNode) => <div className="grid items-center gap-2 border-b border-[#eef1f5] py-2 sm:grid-cols-[1fr_200px]"><div><div className="text-xs font-semibold text-primary">{label}</div><div className="text-[11px] text-[#8d95a7]">{help}</div></div>{field}</div>;
  return (
    <Modal open onClose={onClose} icon={<Icon name="fas fa-sliders-h" />} title="Duplicate Rules"
      footer={x.canEdit ? <><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={pending} onClick={go}>Save Rules</Button></> : <Button type="button" variant="light" onClick={onClose}>Close</Button>}>
      <p className="text-[11px] text-[#8d95a7]">Applies to every survey. The same rules show as FR-0001 and FR-0002 in Fraud Rules.</p>
      {row("Device fingerprint window", "Same device on the same survey within this many days", <div><div className="flex items-center gap-1"><Input aria-label="Device window days" type="number" min={1} max={365} value={device} disabled={!x.canEdit} onChange={(e) => setDevice(e.target.value)} className={tried && dBad ? "border-[#dc3545]" : ""} /><span className="text-[11px] text-[#8d95a7]">days</span></div>{tried && dBad && <p className="text-[11px] text-[#dc3545]">1 to 365 days.</p>}</div>)}
      {row("IP address window", "Same IP and browser on the same survey within this many hours", <div><div className="flex items-center gap-1"><Input aria-label="IP window hours" type="number" min={1} max={720} value={ip} disabled={!x.canEdit} onChange={(e) => setIp(e.target.value)} className={tried && iBad ? "border-[#dc3545]" : ""} /><span className="text-[11px] text-[#8d95a7]">hours</span></div>{tried && iBad && <p className="text-[11px] text-[#dc3545]">1 to 720 hours.</p>}</div>)}
      {row("Match across suppliers", "Catch the same person arriving through a different supplier", <Select aria-label="Match across suppliers" value={cross} disabled={!x.canEdit} onChange={(e) => setCross(e.target.value)}><option value="on">On</option><option value="off">Off</option></Select>)}
      {row("IP match action", "Shared networks such as offices can look like duplicates", <Select aria-label="IP match action" value={ipAction} disabled={!x.canEdit} onChange={(e) => setIpAction(e.target.value)}><option>Flag</option><option>Block</option></Select>)}
      {x.canEdit && <div className="mt-3"><Label htmlFor="rReason">Reason *</Label><Textarea id="rReason" rows={2} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} className={tried && !reason.trim() ? "border-[#dc3545]" : ""} />
        {tried && !reason.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Add a reason.</p>}</div>}
    </Modal>
  );
}
