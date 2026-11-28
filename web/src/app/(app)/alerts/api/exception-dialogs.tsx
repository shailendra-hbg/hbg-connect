"use client";
import { Fragment, createContext, useContext, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Label, Select, Textarea } from "@/components/ui/form";
import { StatusBadge } from "@/components/ui/badge";
import { EXC_STATUSES, outcomeLabel } from "@/config/api-exceptions";
import { replayCall, replayException, saveException } from "./actions";

export type ExcView = {
  id: number; ref: string; severity: string; title: string; sample: string; category: string; http: string; integration: string; code: string; endpoints: string; count: number; today: number;
  first: string; latest: string; policy: string; waiting: number; status: string; ownerId: number | null; owner: string; alertId: number | null; replayable: boolean;
  byDay: { day: string; calls: number; fails: number; rate: number }[]; activity: { at: string; by: string; note: string }[];
};
export type CallView = { id: number; ref: string; at: string; integration: string; method: string; endpoint: string; category: string; http: number; latency: number; retries: number; attempts: number; outcome: string | null; correlation: string; exception: string | null; error: string; blocked: boolean };
type Perms = { edit: boolean; replay: boolean };
const Ctx = createContext<{ openExc: (id: number) => void; openCall: (id: number) => void; replay: (id: number) => void; perms: Perms; pending: boolean }>({ openExc: () => {}, openCall: () => {}, replay: () => {}, perms: { edit: false, replay: false }, pending: false });
const stamp = (d: string) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const btn = "inline-grid size-[29px] place-items-center rounded-[5px] border border-[#e1e3e7] text-primary hover:bg-[#f8f9fa] disabled:opacity-40";
export const SEV_TONE: Record<string, "danger" | "warning" | "info" | "neutral"> = { critical: "danger", high: "warning", medium: "info", low: "neutral" };

export function ExceptionProvider({ exceptions, calls, owners, perms, children }: { exceptions: ExcView[]; calls: CallView[]; owners: { id: number; name: string }[]; perms: Perms; children: React.ReactNode }) {
  const [exc, setExc] = useState<number | null>(null);
  const [call, setCall] = useState<number | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = (fn: () => Promise<{ error?: string; message?: string }>, after?: () => void) => start(async () => { const r = await fn(); if (r.error) toast.error(r.error); else { toast.success(r.message); after?.(); router.refresh(); } });
  const x = exceptions.find((e) => e.id === exc), c = calls.find((e) => e.id === call);
  return (
    <Ctx.Provider value={{ openExc: setExc, openCall: setCall, replay: (id) => run(() => replayCall(id)), perms, pending }}>
      {children}
      {x && <ExceptionDialog key={`${x.id}-${x.activity.length}-${x.status}`} x={x} owners={owners} perms={perms} pending={pending} onClose={() => setExc(null)}
        onSave={(s, o, n) => run(() => saveException(x.id, s, o, n))} onReplay={() => run(() => replayException(x.id))} />}
      {c && (
        <Modal open onClose={() => setCall(null)} icon={<Icon name="fas fa-exchange-alt" />} title={<>Failed Call <span className="ml-1 text-xs text-[#8d95a7]">{c.ref}</span></>}
          footer={<>
            <Button type="button" variant="light" onClick={() => { navigator.clipboard?.writeText(c.correlation); toast.success("Correlation ID copied"); }}><Icon name="far fa-copy" className="mr-1" />Copy Correlation ID</Button>
            <Button type="button" variant="light" onClick={() => setCall(null)}>Close</Button>
            {perms.replay && (c.outcome === "failed" || c.outcome === "not_retried") && <Button type="button" disabled={pending || c.blocked} title={c.blocked ? "Held until the exception is resolved" : undefined} onClick={() => run(() => replayCall(c.id), () => setCall(null))}>Replay</Button>}
          </>}>
          <dl className="grid grid-cols-[120px_1fr] gap-y-1.5 text-xs">
            {[["Time", stamp(c.at)], ["Integration", c.integration], ["Request", `${c.method} ${c.endpoint}`], ["Category", c.category], ["HTTP", c.http], ["Latency", `${c.latency.toLocaleString("en-US")} ms`],
              ["Retries", `${c.retries} of ${c.attempts} • ${outcomeLabel(c.outcome)}`], ["Correlation ID", c.correlation], ["Exception", c.exception ?? "—"]].map(([k, v]) => <Fragment key={k}><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></Fragment>)}
          </dl>
          <div className="mt-3 text-[11px] text-[#8d95a7]">Response</div>
          <pre className="mt-1 overflow-x-auto rounded-md bg-[#1f2537] p-3 text-[11px] text-[#d5dbea]">{JSON.stringify({ status: c.http, error: c.error, correlation_id: c.correlation, request: { method: c.method, path: c.endpoint, headers: { authorization: "••••••••" }, body: "[masked]" } }, null, 2)}</pre>
          {c.blocked && <p className="mt-2 text-[11px] text-[#b7791f]"><Icon name="fas fa-pause-circle" className="mr-1" />Held: {c.category.toLowerCase()} calls are replayed once the exception is resolved.</p>}
        </Modal>
      )}
    </Ctx.Provider>
  );
}

export function ExcActions({ id, code, excRef }: { id: number; code: string; excRef: string }) {
  const { openExc } = useContext(Ctx);
  return (
    <span className="inline-flex gap-1">
      <button type="button" title="View" className={btn} onClick={() => openExc(id)}><Icon name="far fa-eye" /></button>
      <Link href={`/alerts/api?exc=${id}#failed-calls`} title="Show Failed Calls" className={btn}><Icon name="fas fa-list" /></Link>
      <Link href={`/alerts/integrations?q=${code}`} title={`Integration Failures for ${excRef}`} className={btn}><Icon name="fas fa-plug" /></Link>
    </span>
  );
}

export function CallActions({ c }: { c: { id: number; outcome: string | null; blocked: boolean } }) {
  const { openCall, replay, perms, pending } = useContext(Ctx);
  return (
    <span className="inline-flex gap-1">
      <button type="button" title="View" className={btn} onClick={() => openCall(c.id)}><Icon name="far fa-eye" /></button>
      {perms.replay && (c.outcome === "failed" || c.outcome === "not_retried") && <button type="button" title={c.blocked ? "Held until the exception is resolved" : "Replay"} disabled={pending || c.blocked} className={btn} onClick={() => replay(c.id)}><Icon name="fas fa-redo" /></button>}
    </span>
  );
}

function ExceptionDialog({ x, owners, perms, pending, onClose, onSave, onReplay }: { x: ExcView; owners: { id: number; name: string }[]; perms: Perms; pending: boolean; onClose: () => void; onSave: (s: string, o: number | null, n: string) => void; onReplay: () => void }) {
  const [status, setStatus] = useState(x.status);
  const [owner, setOwner] = useState(String(x.ownerId ?? ""));
  const [note, setNote] = useState("");
  const needNote = status === "resolved" && x.status !== "resolved" && !note.trim();
  const info: [string, React.ReactNode][] = [["Integration", `${x.integration} • ${x.code}`], ["Endpoint", x.endpoints], ["Occurrences", `${x.count.toLocaleString("en-US")} in the last 30 days, ${x.today} on the selected day`],
    ["First and Latest", `${stamp(x.first)} to ${stamp(x.latest)}`], ["Retry Policy", x.policy], ["Waiting for Replay", `${x.waiting} calls`], ["Sample Error", <span key="s" className="font-mono text-[11px]">{x.sample}</span>]];
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-bug" />} title={<span className="flex flex-wrap items-center gap-2">{x.title}<StatusBadge value={x.severity} label={x.severity[0].toUpperCase() + x.severity.slice(1)} tone={SEV_TONE[x.severity]} /></span>}
      footer={<>
        {x.alertId && <Link href={`/alerts/critical?id=${x.alertId}&status=all`} className="mr-auto text-xs font-semibold text-primary hover:text-gold">Alert ALT-{String(x.alertId).padStart(6, "0")}</Link>}
        <Link href={`/alerts/api?exc=${x.id}#failed-calls`} onClick={onClose} className="inline-flex items-center rounded-[7px] border border-[#dce3eb] px-3 text-xs text-[#657087] hover:text-primary">Show Failed Calls</Link>
        {perms.replay && <Button type="button" variant="secondary" disabled={pending || !x.waiting || !x.replayable} title={!x.replayable ? "Held until the exception is resolved" : undefined} onClick={onReplay}>Replay Failed Calls</Button>}
        {perms.edit && <Button type="button" disabled={pending || needNote} onClick={() => onSave(status, owner ? Number(owner) : null, note)}>Save</Button>}
      </>}>
      <div className="text-[11px] text-[#8d95a7]">{x.ref} • {x.category} • HTTP {x.http}</div>
      <dl className="mt-2 grid grid-cols-[130px_1fr] gap-y-1.5 text-xs">{info.map(([k, v]) => <Fragment key={k}><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></Fragment>)}</dl>
      <div className="mt-4 text-xs font-semibold text-primary">By Day</div>
      <table className="mt-1 w-full text-xs"><thead><tr className="bg-[#f7f9fc] text-[11px] text-[#7b8497]"><th className="px-2 py-1 text-left">Day</th><th className="px-2 py-1 text-right">Calls</th><th className="px-2 py-1 text-right">Failures</th><th className="px-2 py-1 text-right">Rate</th></tr></thead>
        <tbody>{x.byDay.slice(0, 7).map((d) => <tr key={d.day} className="border-t border-[#eef1f5]"><td className="px-2 py-1">{new Date(`${d.day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</td><td className="px-2 py-1 text-right">{d.calls.toLocaleString("en-US")}</td><td className="px-2 py-1 text-right">{d.fails}</td><td className={`px-2 py-1 text-right ${d.rate > 5 ? "font-semibold text-[#d9534f]" : ""}`}>{d.rate.toFixed(1)}%</td></tr>)}
          {!x.byDay.length && <tr><td colSpan={4} className="px-2 py-2 text-center text-muted">No calls in the last 14 days.</td></tr>}</tbody></table>
      {perms.edit && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div><Label htmlFor="xOwner">Owner</Label><Select id="xOwner" value={owner} onChange={(e) => setOwner(e.target.value)}><option value="">Unassigned</option>{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</Select></div>
          <div><Label htmlFor="xStatus">Status</Label><Select id="xStatus" value={status} onChange={(e) => setStatus(e.target.value)}>{EXC_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</Select></div>
          <div className="sm:col-span-2"><Label htmlFor="xNote">Note</Label><Textarea id="xNote" rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} className={needNote ? "border-[#dc3545]" : ""} />
            {needNote && <p className="mt-1 text-[11px] text-[#dc3545]">Say what fixed it.</p>}</div>
        </div>
      )}
      <div className="mt-4 text-xs font-semibold text-primary">Activity</div>
      <ul className="mt-1 max-h-40 space-y-1.5 overflow-y-auto border-l-2 border-[#eef1f5] pl-3 text-xs">{x.activity.map((a, i) => <li key={i}><span className="text-[11px] text-[#8d95a7]">{stamp(a.at)} • {a.by}</span><div className="text-[#4b5468]">{a.note}</div></li>)}</ul>
    </Modal>
  );
}
