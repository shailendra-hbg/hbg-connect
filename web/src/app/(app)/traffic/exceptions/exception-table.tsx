"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { Label, Select, Textarea } from "@/components/ui/form";
import { RowMenu } from "@/components/row-menu";
import { exceptionAction, type ExcAct } from "./actions";
import { MANUAL_STATUSES } from "@/config/traffic";
import type { ExceptionRow } from "@/lib/traffic";

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const when = (d: string) => (d ? new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) : "—");
const age = (d: string) => { const h = (Date.now() - Date.parse(d)) / 3600_000; return h < 1 ? `${Math.max(1, Math.round(h * 60))} min` : h < 48 ? `${Math.round(h)} h` : `${Math.round(h / 24)} days`; };
const TITLE: Record<ExcAct, string> = { status: "Set Status", redirect: "Resend Redirect", postback: "Replay Postback", resolve: "Mark Resolved" };
const TONE: Record<string, "danger" | "warning" | "info"> = { "Stuck session": "warning", "Missing status": "danger", "Invalid redirect": "danger", "Unresolved transaction": "info" };

export function ExceptionTable({ rows, canAct, empty }: { rows: ExceptionRow[]; canAct: boolean; empty: string }) {
  const [act, setAct] = useState<{ kind: ExcAct; r: ExceptionRow } | null>(null);
  const actions = (r: ExceptionRow) => !canAct || !r.open ? [] : [
    ...(r.type === "Stuck session" || r.type === "Missing status" ? [{ label: "Set Status", icon: "fas fa-pen", onClick: () => setAct({ kind: "status", r }) }] : []),
    ...(r.type === "Invalid redirect" ? [{ label: "Resend Redirect", icon: "fas fa-redo", onClick: () => setAct({ kind: "redirect", r }) }] : []),
    ...(r.type === "Unresolved transaction" ? [{ label: "Replay Postback", icon: "fas fa-paper-plane", onClick: () => setAct({ kind: "postback", r }) }] : []),
    { label: "Mark Resolved", icon: "fas fa-check", onClick: () => setAct({ kind: "resolve", r }) },
  ];
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Exception", "Transaction", "Survey and Supplier", "What Went Wrong", "Statuses", "Raised", "State", "Actions"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td className={td}><Badge tone={TONE[r.type] ?? "neutral"}>{r.type}</Badge></td>
                <td className={td}><Link href={`/traffic/transactions/${r.code}`} className="font-mono text-[11px] font-semibold text-primary hover:text-gold">{r.code}</Link><div className={sub}>{r.session}</div></td>
                <td className={td}>{r.survey || <span className={sub}>none</span>}{r.client && <div className={sub}>{r.client}</div>}<div className={sub}>{r.supplier}</div></td>
                <td className={`${td} max-w-[300px]`}>{r.problem || <span className={sub}>—</span>}
                  {r.type === "Missing status" && r.integrationId && <div className="mt-1"><Link href={`/integrations/mapping?id=${r.integrationId}&mtype=Status`} className="text-[11px] font-semibold text-primary hover:text-gold"><Icon name="fas fa-project-diagram" className="mr-1" />Status mapping for {r.integration}</Link></div>}</td>
                <td className={td}><span className="font-mono">{r.clientStatus ? `status=${r.clientStatus}` : "no client status"}</span><div className={sub}>HBG {r.hbg}</div><div className={sub}>redirect {r.redirect.toLowerCase()} • postback {r.postback.toLowerCase()}</div></td>
                <td className={`${td} whitespace-nowrap`}>{when(r.at)}{r.open && <div className={sub}>open {age(r.at)}</div>}</td>
                <td className={`${td} max-w-[220px]`}>{r.open ? <Badge tone="danger">Open</Badge> : <><Badge tone="success">Resolved</Badge><div className={sub}>{when(r.resolvedAt)} • {r.resolvedBy}</div>{r.resolution && <div className={sub}>{r.resolution}</div>}</>}</td>
                <td className={td}><RowMenu viewHref="" items={[{ label: "Respondent Journey", href: `/traffic/transactions/${r.code}`, icon: "fas fa-stream" }]} actions={actions(r)} /></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={8} className="py-12 text-center text-muted">{empty}</td></tr>}
          </tbody>
        </table>
      </div>
      {act && <ActDialog kind={act.kind} r={act.r} onClose={() => setAct(null)} />}
    </>
  );
}

function ActDialog({ kind, r, onClose }: { kind: ExcAct; r: ExceptionRow; onClose: () => void }) {
  const [status, setStatus] = useState(r.clientStatus === "10" ? "Complete" : r.type === "Stuck session" ? "Dropout" : ""), [note, setNote] = useState(""), [tried, setTried] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const bad = { status: kind === "status" && !status, note: note.trim().length < 5 };
  const go = () => {
    setTried(true);
    if (bad.status || bad.note) return;
    start(async () => { const res = await exceptionAction(r.id, kind, { status, note }); if (res.error) toast.error(res.error); else { toast.success(res.message); onClose(); router.refresh(); } });
  };
  return (
    <Modal open onClose={onClose} title={TITLE[kind]} footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={pending} onClick={go}>{TITLE[kind]}</Button></>}>
      <div className={sub}>{r.code} • {r.type} • {r.supplier}</div>
      <p className="mt-2 text-xs text-[#4b5468]">
        {kind === "status" && <>Sets the HBG status by hand and queues the matching status for {r.supplier}. {r.type === "Missing status" ? "Add the missing status mapping too, or the next respondent will be held the same way." : "Use Dropout when the client never sent anything."}</>}
        {kind === "redirect" && <>Queues the redirect to {r.supplier} again with the status already decided, then the postback.</>}
        {kind === "postback" && <>Queues the status postback to {r.supplier} again.</>}
        {kind === "resolve" && "Closes the exception without changing the transaction. Say why nothing needs to change."}
      </p>
      {kind === "status" && <div className="mt-3"><Label htmlFor="xStatus">HBG status *</Label><Select id="xStatus" value={status} onChange={(e) => setStatus(e.target.value)} className={tried && bad.status ? "border-[#dc3545]" : ""}>
        <option value="">Choose a status</option>{MANUAL_STATUSES.map((s) => <option key={s}>{s}</option>)}</Select>
        {r.clientStatus && <p className={`mt-1 ${sub}`}>The client returned status={r.clientStatus}.</p>}</div>}
      <div className="mt-3"><Label htmlFor="xNote">Note *</Label><Textarea id="xNote" rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} className={tried && bad.note ? "border-[#dc3545]" : ""} />
        {tried && bad.note && <p className="mt-1 text-[11px] text-[#dc3545]">Add a note of at least 5 characters.</p>}</div>
    </Modal>
  );
}
