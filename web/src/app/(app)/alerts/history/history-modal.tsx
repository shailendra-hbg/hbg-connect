"use client";
import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { spanText } from "@/config/allocation-exceptions";

/* alert-history.php: read-only alert detail; actions live on Critical Alerts */

export type HistView = {
  id: number; ref: string; title: string; type: string; rule: string; message: string; severity: string; status: string; outcome: string; entity: string; entityRef: string; link: string | null;
  owner: string; team: string; raised: string; ackBy: string | null; ackAt: string | null; toAck: number | null; resolvedBy: string | null; resolvedAt: string | null; toRes: number | null;
  channels: string[]; activity: { at: string; by: string; note: string }[];
};
const Ctx = createContext<(id: number) => void>(() => {});
const stamp = (d: string) => {
  const t = new Date(d), today = new Date().toDateString() === t.toDateString();
  return `${today ? "Today" : t.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}, ${t.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
};

export function HistProvider({ rows, initial, children }: { rows: HistView[]; initial?: number; children: React.ReactNode }) {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => { if (initial) setOpen(initial); }, [initial]);
  const a = rows.find((r) => r.id === open);
  const recent = a && (!a.resolvedAt || Date.now() - new Date(a.resolvedAt).getTime() <= 7 * 86_400_000);
  return (
    <Ctx.Provider value={setOpen}>
      {children}
      {a && (
        <Modal open onClose={() => setOpen(null)} size="lg" icon={<Icon name="fas fa-bell" />} title={a.title}
          footer={<>
            {a.link && <Link href={a.link} className="mr-auto inline-flex items-center text-xs font-semibold text-primary hover:text-gold"><Icon name="fas fa-external-link-alt" className="mr-1" />Open {a.entityRef}</Link>}
            <Button type="button" variant="light" onClick={() => setOpen(null)}>Close</Button>
            {recent && <Link href={`/alerts/critical?id=${a.id}&status=all`} className="inline-flex h-[34px] items-center rounded-[7px] bg-primary px-3 text-xs font-semibold text-white hover:opacity-90">Open in Critical Alerts</Link>}
          </>}>
          <div className="text-[11px] text-[#8d95a7]">{a.ref} • {a.type} • {a.rule}</div>
          <p className="mt-2 rounded-md bg-[#f7f9fc] p-2.5 text-xs text-[#4b5468]">{a.message}</p>
          <dl className="mt-3 grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">
            {([["Severity", a.severity[0].toUpperCase() + a.severity.slice(1)], ["Status", a.outcome === "system" ? "Cleared by the system" : a.status[0].toUpperCase() + a.status.slice(1)],
              ["Entity", `${a.entity} (${a.entityRef})`], ["Owner", `${a.owner} (${a.team})`], ["Raised", stamp(a.raised)],
              ["Acknowledged", a.ackAt ? `${a.ackBy} • ${stamp(a.ackAt)} (${spanText(a.toAck ?? 0)})` : "Not acknowledged"],
              ["Resolved", a.resolvedAt ? `${a.resolvedBy} • ${stamp(a.resolvedAt)} (${spanText(a.toRes ?? 0)})` : "Not yet"], ["Notified", a.channels.join(", ")]] as [string, string][])
              .map(([k, v]) => <div key={k} className="grid grid-cols-[110px_1fr]"><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></div>)}
          </dl>
          <div className="mt-4 text-xs font-semibold text-primary">Activity</div>
          <ul className="mt-1 max-h-48 space-y-1.5 overflow-y-auto border-l-2 border-[#eef1f5] pl-3 text-xs">{a.activity.slice().reverse().map((l, i) => <li key={i}><div className="text-[#4b5468]">{l.note}</div><span className="text-[11px] text-[#8d95a7]">{l.by} • {stamp(l.at)}</span></li>)}</ul>
        </Modal>
      )}
    </Ctx.Provider>
  );
}

export function HistOpen({ id, children }: { id: number; children: React.ReactNode }) {
  const open = useContext(Ctx);
  return <button type="button" onClick={() => open(id)} className="text-left font-semibold text-primary hover:text-gold">{children}</button>;
}
