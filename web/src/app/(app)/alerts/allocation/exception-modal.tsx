"use client";
import { createContext, useContext, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Label, Select, Textarea } from "@/components/ui/form";
import { StatusBadge } from "@/components/ui/badge";
import { AEX_SEV_TONE, AEX_STATE_TONE, decisionsOf, linkOf } from "@/config/allocation-exceptions";
import { applyDecision } from "./actions";

export type AexView = {
  id: number; code: string; category: string; severity: string; title: string; message: string; status: string; owner: string; finalStatus: string | null;
  surveyId: number | null; survey: string | null; client: string | null; clientRef: string | null; loi: number | null; cpi: number | null; supplier: string | null; supplierCode: string | null;
  session: string | null; txn: string | null; respondent: string | null; device: string | null; enteredAt: string | null; raisedAt: string;
  trace: { at: string; text: string }[]; activity: { at: string; by: string; note: string }[];
};
const Ctx = createContext<(id: number) => void>(() => {});
const stamp = (d: string) => {
  const t = new Date(d), today = new Date().toDateString() === t.toDateString();
  return `${today ? "Today" : t.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}, ${t.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
};

export function AexProvider({ rows, canEdit, initial, children }: { rows: AexView[]; canEdit: boolean; initial?: number; children: React.ReactNode }) {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => { if (initial) setOpen(initial); }, [initial]);
  const x = rows.find((r) => r.id === open);
  return (
    <Ctx.Provider value={setOpen}>
      {children}
      {x && <AexDialog key={`${x.id}-${x.activity.length}`} x={x} canEdit={canEdit} onClose={() => setOpen(null)} />}
    </Ctx.Provider>
  );
}

export function AexOpen({ id, active }: { id: number; active: boolean }) {
  const open = useContext(Ctx);
  return <button type="button" onClick={() => open(id)} className="inline-flex h-[29px] items-center rounded-[5px] border border-[#e1e3e7] px-2.5 text-xs font-semibold text-primary hover:bg-[#f8f9fa]">{active ? "Review and Decide" : "View"}</button>;
}

function AexDialog({ x, canEdit, onClose }: { x: AexView; canEdit: boolean; onClose: () => void }) {
  const acts = decisionsOf(x.category, x.status);
  const [key, setKey] = useState(acts[0]?.[0] ?? "");
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const a = acts.find((v) => v[0] === key);
  const active = x.status !== "Resolved";
  const missing = !!a?.[3] && !note.trim();
  const link = linkOf(x);
  const info: [string, string][] = [["Survey", x.survey ?? "All surveys"], ["Client", x.client ? `${x.client} • ${x.clientRef ?? "-"}` : "-"], ["Supplier", x.supplier ? `${x.supplier} • ${x.supplierCode}` : "All suppliers"], ["Owner", x.owner]];
  if (x.session) info.push(["Session", x.session], ["Transaction", x.txn ?? "-"], ["Supplier Respondent ID", x.respondent ?? "-"], ["Entered", `${x.enteredAt ? stamp(x.enteredAt) : "-"} • ${x.device ?? ""}`],
    ["Client CPI", x.cpi != null ? `$${x.cpi.toFixed(2)}` : "-"], ["Survey LOI", `${x.loi} min`], ["Raised", stamp(x.raisedAt)], ["Final Status", x.finalStatus ?? "Pending"]);
  else info.push(["Raised", stamp(x.raisedAt)]);
  const apply = () => {
    setTried(true);
    if (missing) return;
    start(async () => { const r = await applyDecision(x.id, key, note); if (r.error) toast.error(r.error); else { toast.success(r.message); router.refresh(); } });
  };
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-random" />} title={x.title}
      footer={<>
        <Link href={link.href} className="mr-auto inline-flex items-center text-xs font-semibold text-primary hover:text-gold"><Icon name="fas fa-external-link-alt" className="mr-1" />{link.label}</Link>
        <Button type="button" variant="light" onClick={onClose}>Close</Button>
        {active && canEdit && <Button type="button" disabled={pending || !a} onClick={apply}>Apply Decision</Button>}
      </>}>
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#8d95a7]">
        <StatusBadge value={x.severity} label={x.severity} tone={AEX_SEV_TONE[x.severity]} /><StatusBadge value={x.status} label={x.status} tone={AEX_STATE_TONE[x.status]} />{x.code} • {x.category}
      </div>
      <p className="mt-2 rounded-md bg-[#f7f9fc] p-2.5 text-xs text-[#4b5468]">{x.message}</p>
      <dl className="mt-3 grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">{info.map(([k, v]) => <div key={k} className="grid grid-cols-[130px_1fr]"><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></div>)}</dl>
      {x.session && <>
        <div className="mt-4 text-xs font-semibold text-primary">Session Trace</div>
        <ul className="mt-1 space-y-1.5 border-l-2 border-[#eef1f5] pl-3 text-xs">{x.trace.slice().reverse().map((l, i) => <li key={i}><div className="text-[#4b5468]">{l.text}</div><span className="text-[11px] text-[#8d95a7]">{stamp(l.at)}</span></li>)}</ul>
      </>}
      {active && canEdit && (
        <div className="mt-4 grid gap-3">
          <div><Label htmlFor="aexDecision">Decision</Label>
            <Select id="aexDecision" value={key} onChange={(e) => { setKey(e.target.value); setTried(false); }}>{acts.map((v) => <option key={v[0]} value={v[0]}>{v[1]}</option>)}</Select>
            {a && <p className="mt-1 text-[11px] text-[#8d95a7]">{a[2]}{a[3] ? "" : " Note optional."}</p>}</div>
          <div><Label htmlFor="aexNote">Note</Label><Textarea id="aexNote" rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} className={tried && missing ? "border-[#dc3545]" : ""} />
            {tried && missing && <p className="mt-1 text-[11px] text-[#dc3545]">A note is needed for this decision.</p>}</div>
        </div>
      )}
      <div className="mt-4 text-xs font-semibold text-primary">Activity</div>
      <ul className="mt-1 max-h-40 space-y-1.5 overflow-y-auto border-l-2 border-[#eef1f5] pl-3 text-xs">{x.activity.map((l, i) => <li key={i}><div className="text-[#4b5468]">{l.note}</div><span className="text-[11px] text-[#8d95a7]">{l.by} • {stamp(l.at)}</span></li>)}</ul>
    </Modal>
  );
}
