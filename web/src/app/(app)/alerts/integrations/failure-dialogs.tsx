"use client";
import { Fragment, createContext, useContext, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { runSyncJob, testIntegration, togglePause } from "./actions";
import { minsText } from "@/config/api-exceptions";

export type IntView = {
  id: number; code: string; name: string; type: string; environment: string; status: string; health: string; apiVersion: string; liveSince: string; owner: string;
  uptime: number; down: number; calls30: number; rate30: number; lastSuccess: string | null; lastTest: string | null; problems: { ref: string; severity: string; message: string }[];
  last14: { day: string; calls: number; rate: number; down: number; main: string }[]; changes: { at: string; by: string; note: string }[];
};
type Perms = { pause: boolean; edit: boolean };
const Ctx = createContext<{ open: (id: number) => void; act: (fn: () => Promise<{ error?: string; message?: string }>) => void; perms: Perms; pending: boolean }>({ open: () => {}, act: () => {}, perms: { pause: false, edit: false }, pending: false });
const stamp = (d: string) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

const btn = "inline-grid size-[29px] place-items-center rounded-[5px] border border-[#e1e3e7] text-primary hover:bg-[#f8f9fa] disabled:opacity-40";

export function FailureProvider({ rows, perms, children }: { rows: IntView[]; perms: Perms; children: React.ReactNode }) {
  const [sel, setSel] = useState<number | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const act = (fn: () => Promise<{ error?: string; message?: string }>) => start(async () => { const r = await fn(); if (r.error) toast.error(r.error); else { toast.success(r.message); router.refresh(); } });
  const i = rows.find((r) => r.id === sel);
  return (
    <Ctx.Provider value={{ open: setSel, act, perms, pending }}>
      {children}
      {i && (
        <Modal open onClose={() => setSel(null)} size="lg" icon={<Icon name="fas fa-plug" />} title={<>{i.name} <span className="ml-1 text-xs text-[#8d95a7]">{i.code}</span></>}
          footer={<>
            <Link href={`/alerts/api?id=${i.id}`} className="mr-auto text-xs font-semibold text-primary hover:text-gold">API Exceptions</Link>
            {perms.pause && ["active", "paused"].includes(i.status) && <Button type="button" variant={i.status === "active" ? "danger-outline" : "secondary"} disabled={pending} onClick={() => act(() => togglePause(i.id))}>{i.status === "active" ? "Pause" : "Resume"}</Button>}
            {perms.edit && <Button type="button" disabled={pending} onClick={() => act(() => testIntegration(i.id))}>{pending ? "Working…" : "Test Connection"}</Button>}
          </>}>
          <dl className="grid grid-cols-[150px_1fr] gap-y-1.5 text-xs">
            {[["Type", `${i.type === "demand" ? "Demand" : "Supply"} • ${i.environment}`], ["Status", `${i.status} • health ${i.health}`], ["Owner", i.owner], ["API Version", i.apiVersion], ["Live Since", new Date(i.liveSince).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })],
              ["Uptime, 30 Days", `${i.uptime.toFixed(2)}% (${i.down ? `${minsText(i.down)} down` : "no downtime"})`], ["Failure Rate, 30 Days", `${i.rate30.toFixed(2)}% of ${i.calls30.toLocaleString("en-US")} calls`],
              ["Last Successful Call", i.lastSuccess ? stamp(i.lastSuccess) : "None in 30 days"], ["Last Connection Test", i.lastTest ?? "Not tested"],
              ["Open Problems", i.problems.length ? i.problems.map((p) => `${p.ref} (${p.severity})`).join(", ") : "None"]].map(([k, v]) => <Fragment key={k}><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></Fragment>)}
          </dl>
          <div className="mt-4 text-xs font-semibold text-primary">Last 14 Days</div>
          <table className="mt-1 w-full text-xs"><thead><tr className="bg-[#f7f9fc] text-[11px] text-[#7b8497]"><th className="px-2 py-1 text-left">Day</th><th className="px-2 py-1 text-right">Calls</th><th className="px-2 py-1 text-right">Failure Rate</th><th className="px-2 py-1 text-right">Downtime</th><th className="px-2 py-1 text-left">Main Failure</th></tr></thead>
            <tbody>{i.last14.map((d) => <tr key={d.day} className="border-t border-[#eef1f5]"><td className="px-2 py-1">{new Date(`${d.day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</td><td className="px-2 py-1 text-right">{d.calls.toLocaleString("en-US")}</td>
              <td className={`px-2 py-1 text-right ${d.rate > 2 ? "font-semibold text-[#d9534f]" : ""}`}>{d.calls ? `${d.rate.toFixed(2)}%` : "—"}</td><td className="px-2 py-1 text-right">{d.down ? minsText(d.down) : "—"}</td><td className="px-2 py-1">{d.main}</td></tr>)}</tbody></table>
          <div className="mt-4 text-xs font-semibold text-primary">Change Log</div>
          <ul className="mt-1 max-h-40 space-y-1.5 overflow-y-auto border-l-2 border-[#eef1f5] pl-3 text-xs">
            {!i.changes.length && <li className="text-muted">No changes recorded.</li>}
            {i.changes.map((c, k) => <li key={k}><span className="text-[11px] text-[#8d95a7]">{stamp(c.at)} • {c.by}</span><div className="text-[#4b5468]">{c.note}</div></li>)}
          </ul>
        </Modal>
      )}
    </Ctx.Provider>
  );
}

export function IntActions({ id, status }: { id: number; status: string }) {
  const { open, act, perms, pending } = useContext(Ctx);
  return (
    <span className="inline-flex gap-1">
      <button type="button" title="View" className={btn} onClick={() => open(id)}><Icon name="far fa-eye" /></button>
      {perms.pause && ["active", "paused"].includes(status) && <button type="button" title={status === "active" ? "Pause" : "Resume"} disabled={pending} className={btn} onClick={() => act(() => togglePause(id))}><Icon name={status === "active" ? "fas fa-pause" : "fas fa-play"} /></button>}
      <Link href={`/alerts/api?id=${id}`} title="API Exceptions" className={btn}><Icon name="fas fa-bug" /></Link>
      <Link href={`/integrations/activity?id=${id}`} title="API Reports" className={btn}><Icon name="fas fa-chart-line" /></Link>
    </span>
  );
}

export function JobActions({ id, integrationId, canRun }: { id: number; integrationId: number; canRun: boolean }) {
  const { act, perms, pending } = useContext(Ctx);
  return (
    <span className="inline-flex gap-1">
      {perms.edit && <button type="button" title={canRun ? "Run Now" : "Resume the integration first"} disabled={pending || !canRun} className={btn} onClick={() => act(() => runSyncJob(id))}><Icon name="fas fa-play-circle" /></button>}
      <Link href={`/alerts/api?id=${integrationId}#failed-calls`} title="Failed Calls" className={btn}><Icon name="fas fa-list" /></Link>
    </span>
  );
}
