"use client";

/* quota-management.php: Total Quota, summary cards, tabs (Quotas · Interlocked · Supplier Quotas · Daily Pacing ·
   Sync & Alerts · History), Unsaved Changes, and the Add / Edit Quota and Save Quotas modals. */

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Switch, Textarea } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { RowMenu } from "@/components/row-menu";
import { StatCard } from "@/components/stat-card";
import { DetailTabs } from "../details-view";
import {
  PACING_MODES, QUOTA_GROUP_TYPES, quotaChanges, quotaStatus,
  type PacingMode, type QuotaChange, type QuotaRow, type QuotaSettings, type QuotaStatusKey, type SupplierCap,
} from "@/config/quotas";
import { useFormSubmit } from "@/lib/use-form-submit";
import { cn } from "@/lib/utils";
import { saveQuotas, syncQuotas } from "./actions";

type Survey = { id: number; code: string; name: string; status: string; required: number; completes: number; end: string | null; api: boolean; integration: string | null; version: number; daysLeft: number };
type State = { quotas: QuotaRow[]; settings: QuotaSettings; caps: SupplierCap[] };
type HistoryItem = { id: number; action: string; title: string; by: string; at: string; previous: string | null; next: string | null };
type SaveResult = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; version?: number };

const num = (v: number | "") => Number(v || 0).toLocaleString();
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const STATUS_TONE: Record<QuotaStatusKey, "success" | "warning" | "danger" | "neutral" | "info"> = { open: "success", near: "warning", full: "danger", over: "info", closed: "neutral" };
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";

function Bar({ achieved, target }: { achieved: number; target: number | "" }) {
  const p = Number(target) ? Math.round((achieved / Number(target)) * 100) : 0;
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 rounded-full bg-[#eef1f5]"><div className={cn("h-full rounded-full", p >= 100 ? "bg-[#dc3545]" : p >= 90 ? "bg-[#f0ad4e]" : "bg-[#2a9d88]")} style={{ width: `${Math.min(100, p)}%` }} /></div>
      <span className="w-9 text-right text-[11px]">{p}%</span>
    </div>
  );
}

export function QuotaView({ survey, initial, syncedAt, days, syncErrors, history, canEdit }: {
  survey: Survey; initial: State; syncedAt: string | null; days: { label: string; completes: number }[];
  syncErrors: { at: string; text: string }[]; history: HistoryItem[]; canEdit: boolean;
}) {
  const router = useRouter();
  const [base, setBase] = useState(initial);
  const [d, setD] = useState(initial);
  const [version, setVersion] = useState(survey.version);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState("");
  const [editing, setEditing] = useState<QuotaRow | "new" | null>(null);
  const [confirmSave, setConfirmSave] = useState(false);
  const [lastSync, setLastSync] = useState(syncedAt);
  const [syncing, setSyncing] = useState(false);
  const [ilRow, setIlRow] = useState("");
  const [ilCol, setIlCol] = useState("");

  const changes = quotaChanges(base, d);
  const setQuota = (id: string, patch: Partial<QuotaRow>) => setD((x) => ({ ...x, quotas: x.quotas.map((q) => q.id === id ? { ...q, ...patch } : q) }));
  const setSettings = (patch: Partial<QuotaSettings>) => setD((x) => ({ ...x, settings: { ...x.settings, ...patch } }));
  const groups = d.quotas.reduce<Record<string, QuotaRow[]>>((g, q) => ({ ...g, [q.type]: [...(g[q.type] ?? []), q] }), {});
  const statuses = d.quotas.map(quotaStatus);
  const { required: total, completes } = survey;
  const totalPct = total ? Math.round((completes / total) * 100) : 0;
  const il = d.settings.interlock && groups[d.settings.interlock.rowType] && groups[d.settings.interlock.colType] ? d.settings.interlock : null;

  /* pacing */
  const left = survey.daysLeft;
  const remain = Math.max(0, total - completes), needed = Math.ceil(remain / left);
  const p = d.settings.pacing;
  const endLabel = survey.end ? new Date(survey.end).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "the end date";

  /* alerts */
  type Alert = ["warn" | "err", string, string, string];
  const alertList: Alert[] = [
    ...d.quotas.flatMap((q): Alert[] => {
      const st = quotaStatus(q);
      if (st.key === "near") return [["warn", "fas fa-hourglass-half", `${q.name} quota nearing full`, `${num(q.achieved)} of ${num(q.target)} (${Math.round((q.achieved / Number(q.target)) * 100)}%)`]];
      return st.key === "full" ? [["err", "fas fa-lock", `${q.name} quota full`, "Hard cap reached. Matching respondents get Quota Full."]] : [];
    }),
    ...(il ? Object.entries(il.cells).filter(([, c]) => c[0] && c[1] / c[0] >= d.settings.alerts.near / 100 && c[1] < c[0])
      .map(([k, c]): Alert => ["warn", "fas fa-th", `${k.replace("|", " × ")} nearing full`, `${num(c[1])} of ${num(c[0])}`]) : []),
    ...(survey.api && d.settings.alerts.sync ? syncErrors.map((e): Alert => ["err", "fas fa-plug", "Sync failure", `${when(e.at)}: ${e.text}`]) : []),
  ];

  const onOk = useCallback((s: SaveResult) => {
    toast.success(`Quotas v${s.version} saved.`);
    setBase(d); setVersion(s.version!); setNote(""); setConfirmSave(false);
    router.refresh();
  }, [d, router]);
  const { onSubmit, pending } = useFormSubmit<SaveResult>(saveQuotas.bind(null, survey.id), onOk, () => setConfirmSave(false));
  const review = () => {
    if (!note.trim()) { setNoteError("Add a short note for the quota history."); document.getElementById("qm-note")?.focus(); return; }
    setNoteError(""); setConfirmSave(true);
  };
  const discard = () => { if (!changes.length || confirm("Discard all unsaved quota changes?")) { setD(base); setNote(""); setNoteError(""); } };
  const sync = async () => {
    setSyncing(true);
    const r = await syncQuotas(survey.id);
    setSyncing(false);
    if (r.error) toast.error(r.error); else { setLastSync(r.at!); toast.success("Quota sync complete. No partner changes."); }
  };
  const buildInterlock = () => {
    const types = Object.keys(groups).filter((t) => groups[t].length > 1);
    const rt = ilRow || types[0], ct = ilCol || types[1];
    if (rt === ct) { toast.error("Choose two different quota types."); return; }
    /* cell targets start proportional to each quota's share of the total */
    const rows = groups[rt], cols = groups[ct], colSum = cols.reduce((t, c) => t + Number(c.target), 0) || 1;
    const cells: Record<string, [number, number]> = {};
    for (const r of rows) for (const c of cols) cells[`${r.name}|${c.name}`] = [Math.round(Number(r.target) * Number(c.target) / colSum), 0];
    setSettings({ interlock: { rowType: rt, colType: ct, cells } });
  };

  const quotasTab = (
    <div className="space-y-4 p-4">
      {!d.quotas.length && <p className="text-xs text-muted">No quotas. The total quota is the only cap.</p>}
      {Object.entries(groups).map(([type, list]) => {
        const sumT = list.reduce((t, q) => t + Number(q.target || 0), 0), diff = sumT - total;
        return (
          <div key={type} className="overflow-hidden rounded-lg border border-[#e3e7ee]">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#f7f9fc] px-3 py-2">
              <span className="text-xs font-semibold text-primary">{type}</span>
              <span className="text-[11px] text-[#657087]">Targets {num(sumT)} of {num(total)} total{" "}
                {diff === 0 ? <Icon name="fas fa-check" className="text-[#28a745]" /> : <span className="text-[#dc3545]">({diff > 0 ? `${num(diff)} over` : `${num(-diff)} short`})</span>}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-t border-[#eef1f5]">{["Quota", "Target", "Achieved", "Fill", "Hard / Soft", "Warn at", "Status", ""].map((h, i) => <th key={i} className={cn(th, h === "Fill" && "w-[16%]")}>{h}</th>)}</tr></thead>
                <tbody>
                  {list.map((q) => {
                    const st = quotaStatus(q);
                    return (
                      <tr key={q.id} className="border-t border-[#eef1f5]">
                        <td className="px-3 py-2"><div className="font-semibold text-primary">{q.name}</div><div className="text-[11px] text-[#8d95a7]">{q.cond}</div>
                          <Badge tone={q.source === "API" ? "info" : "neutral"}>{q.source}{q.extId ? ` · ${q.extId}` : ""}</Badge></td>
                        <td className="px-3 py-2"><Input type="number" min={1} aria-label={`${q.name} target`} className="h-8 w-20" value={q.target} disabled={!canEdit} onChange={(e) => setQuota(q.id, { target: e.target.value === "" ? "" : Number(e.target.value) })} /></td>
                        <td className="px-3 py-2">{num(q.achieved)}<div className="text-[11px] text-[#8d95a7]">{num(Math.max(0, Number(q.target) - q.achieved))} left</div></td>
                        <td className="px-3 py-2"><Bar achieved={q.achieved} target={q.target} /></td>
                        <td className="px-3 py-2"><Select aria-label={`${q.name} hard or soft`} className="h-8 w-20 text-xs" value={q.flag} disabled={!canEdit} onChange={(e) => setQuota(q.id, { flag: e.target.value as QuotaRow["flag"] })}><option>Hard</option><option>Soft</option></Select></td>
                        <td className="px-3 py-2"><div className="flex items-center gap-1"><Input type="number" min={50} max={99} aria-label={`${q.name} warn at`} className="h-8 w-16" value={q.warn} disabled={!canEdit} onChange={(e) => setQuota(q.id, { warn: e.target.value === "" ? "" : Number(e.target.value) })} />%</div></td>
                        <td className="px-3 py-2"><Badge tone={STATUS_TONE[st.key]}>{st.label}</Badge></td>
                        <td className="px-3 py-2 text-right">
                          {canEdit && <RowMenu items={[]} actions={[
                            { label: "Edit Quota", icon: "fas fa-pen", onClick: () => setEditing(q) },
                            { label: q.closed ? "Reopen Quota" : "Close Quota", icon: q.closed ? "fas fa-lock-open" : "fas fa-lock", onClick: () => setQuota(q.id, { closed: !q.closed }) },
                            { label: "Delete Quota", icon: "fas fa-trash-alt", danger: true, onClick: () => setD((x) => ({ ...x, quotas: x.quotas.filter((y) => y.id !== q.id) })) },
                          ]} />}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );

  const ilTypes = Object.keys(groups).filter((t) => groups[t].length > 1);
  const interlockTab = (
    <div className="p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div><div className="text-[14px] font-semibold text-primary">Interlocked Quotas</div>
          <p className="text-[11px] text-[#969daf]">{il ? `${il.rowType} × ${il.colType}. Row and column totals should match the single quotas.` : "Targets for combinations of two quota types, such as Age × Gender"}</p></div>
        {il && canEdit && <Button type="button" variant="danger-outline" size="sm" onClick={() => confirm("Remove the interlocked quota? Single quotas stay as they are.") && setSettings({ interlock: null })}><Icon name="fas fa-unlink" className="mr-1" />Remove Interlock</Button>}
      </div>
      {!il && (ilTypes.length < 2 ? <p className="text-xs text-muted">Add at least two quota types with two or more quotas each to build an interlock.</p> : (
        <>
          <div className="grid items-end gap-3 md:grid-cols-3">
            <label className="text-[12px] font-semibold text-heading">Rows<Select className="mt-1 h-8 text-xs" value={ilRow || ilTypes[0]} onChange={(e) => setIlRow(e.target.value)}>{ilTypes.map((t) => <option key={t}>{t}</option>)}</Select></label>
            <label className="text-[12px] font-semibold text-heading">Columns<Select className="mt-1 h-8 text-xs" value={ilCol || ilTypes[1]} onChange={(e) => setIlCol(e.target.value)}>{ilTypes.map((t) => <option key={t}>{t}</option>)}</Select></label>
            <Button type="button" size="sm" onClick={buildInterlock} disabled={!canEdit}><Icon name="fas fa-th" className="mr-1" />Build Interlock</Button>
          </div>
          <p className="mt-2 text-[11px] text-muted">Cell targets start proportional to each quota&apos;s share of the total. Adjust them after building.</p>
        </>
      ))}
      {il && (() => {
        const rows = groups[il.rowType], cols = groups[il.colType];
        const colT = (c: QuotaRow) => rows.reduce((t, r) => t + (il.cells[`${r.name}|${c.name}`]?.[0] ?? 0), 0);
        let mismatches = 0;
        const flag = (a: number, b: number | "") => { const bad = a !== Number(b); if (bad) mismatches++; return bad; };
        const table = (
          <div className="overflow-x-auto">
            <table className="w-full border border-[#e3e7ee] text-xs">
              <thead className="bg-[#f7f9fc]"><tr><th className={th}>{il.rowType} \ {il.colType}</th>{cols.map((c) => <th key={c.id} className={th}>{c.name}</th>)}<th className={th}>Total</th></tr></thead>
              <tbody>
                {rows.map((r) => {
                  const rt = cols.reduce((t, c) => t + (il.cells[`${r.name}|${c.name}`]?.[0] ?? 0), 0);
                  return (
                    <tr key={r.id} className="border-t border-[#eef1f5]">
                      <th className="px-3 py-2 text-left font-semibold text-primary">{r.name}</th>
                      {cols.map((c) => {
                        const k = `${r.name}|${c.name}`, cell = il.cells[k] ?? [0, 0];
                        return <td key={c.id} className="px-3 py-2"><Input type="number" min={0} aria-label={`${r.name} × ${c.name} target`} className="h-8 w-20" value={cell[0]} disabled={!canEdit}
                          onChange={(e) => setSettings({ interlock: { ...il, cells: { ...il.cells, [k]: [Number(e.target.value) || 0, cell[1]] } } })} /><div className="mt-0.5 text-[10px] text-[#8d95a7]">{num(cell[1])} achieved</div></td>;
                      })}
                      <td className="bg-[#f7f9fc] px-3 py-2"><span className={cn(flag(rt, r.target) && "font-semibold text-[#dc3545]")}>{num(rt)}</span><div className="text-[10px] text-[#8d95a7]">quota {num(r.target)}</div></td>
                    </tr>
                  );
                })}
                <tr className="border-t border-[#e3e7ee] bg-[#f7f9fc]"><th className="px-3 py-2 text-left">Total</th>
                  {cols.map((c) => <td key={c.id} className="px-3 py-2"><span className={cn(flag(colT(c), c.target) && "font-semibold text-[#dc3545]")}>{num(colT(c))}</span><div className="text-[10px] text-[#8d95a7]">quota {num(c.target)}</div></td>)}<td /></tr>
              </tbody>
            </table>
          </div>
        );
        return <>{table}<p className="mt-2 text-[11px]">{mismatches ? <span className="text-[#dc3545]"><Icon name="fas fa-exclamation-circle" className="mr-1" />{mismatches} total{mismatches > 1 ? "s do" : " does"} not match the single quota targets.</span> : <span className="text-[#17815b]"><Icon name="fas fa-check-circle" className="mr-1" />Row and column totals match the single quotas.</span>}</p></>;
      })()}
    </div>
  );

  const capSum = d.caps.reduce((t, c) => t + Number(c.cap || 0), 0), capDiff = capSum - total;
  const suppliersTab = (
    <div className="p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div><div className="text-[14px] font-semibold text-primary">Supplier Quotas</div><p className="text-[11px] text-[#969daf]">Maximum completes each allocated supplier can deliver to this survey</p></div>
        <Link href={`/surveys/${survey.id}/suppliers`} className="rounded-md border border-[#dce3eb] px-2.5 py-1 text-[11px] text-[#657087] hover:text-primary"><Icon name="fas fa-user-check" className="mr-1" />Supplier Eligibility</Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-[#f7f9fc]"><tr>{["Supplier", "Allocation", "Completes Cap", "Achieved", "Remaining", "Fill", "Status"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {!d.caps.length && <tr><td colSpan={7} className="px-3 py-4 text-center text-muted">No suppliers allocated.</td></tr>}
            {d.caps.map((c) => {
              const cap = Number(c.cap), full = cap > 0 && c.achieved >= cap, near = cap > 0 && c.achieved / cap >= 0.9;
              return (
                <tr key={c.id} className="border-t border-[#eef1f5]">
                  <td className="px-3 py-2"><b className="text-primary">{c.name}</b><div className="text-[11px] text-[#8d95a7]">{c.code}</div></td>
                  <td className="px-3 py-2">{c.pct}%</td>
                  <td className="px-3 py-2"><Input type="number" min={0} aria-label={`${c.name} completes cap`} className="h-8 w-24" value={c.cap} disabled={!canEdit}
                    onChange={(e) => setD((x) => ({ ...x, caps: x.caps.map((y) => y.id === c.id ? { ...y, cap: e.target.value === "" ? "" : Number(e.target.value) } : y) }))} /></td>
                  <td className="px-3 py-2">{num(c.achieved)}</td>
                  <td className="px-3 py-2">{num(Math.max(0, cap - c.achieved))}</td>
                  <td className="w-[16%] px-3 py-2"><Bar achieved={c.achieved} target={cap} /></td>
                  <td className="px-3 py-2"><Badge tone={full ? "danger" : near ? "warning" : "success"}>{full ? "Full" : near ? "Nearing full" : "Open"}</Badge></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[11px]">{capDiff < 0
        ? <span className="text-[#dc3545]"><Icon name="fas fa-exclamation-circle" className="mr-1" />Supplier caps add up to {num(capSum)}, which is {num(-capDiff)} short of the {num(total)} total. The survey cannot reach its target unless caps are raised.</span>
        : <span className="text-muted">Supplier caps add up to {num(capSum)} for a total quota of {num(total)}{capDiff > 0 ? ` (${num(capDiff)} headroom for routing)` : ""}.</span>}</p>
    </div>
  );

  const maxDay = Math.max(1, Number(p.daily) || 0, ...days.map((x) => x.completes));
  const pacingTab = (
    <div className="p-4">
      <div className="mb-3 text-[14px] font-semibold text-primary">Daily / Pacing Quotas<p className="text-[11px] font-normal text-[#969daf]">Spread completes across the field window</p></div>
      <div className="grid gap-3 md:grid-cols-4">
        <label className="text-[12px] font-semibold text-heading">Pacing<Select className="mt-1 h-8 text-xs" value={p.mode} disabled={!canEdit} onChange={(e) => setSettings({ pacing: { ...p, mode: e.target.value as PacingMode } })}>{PACING_MODES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></label>
        <label className="text-[12px] font-semibold text-heading">Daily Target<div className="mt-1 flex items-center gap-1.5"><Input type="number" min={1} className="h-8" value={p.daily ?? ""} disabled={!canEdit || p.mode === "asap"} onChange={(e) => setSettings({ pacing: { ...p, daily: e.target.value === "" ? null : Number(e.target.value) } })} /><span className="text-[11px] font-normal text-muted">completes</span></div></label>
        <label className="text-[12px] font-semibold text-heading">Hourly Limit<div className="mt-1 flex items-center gap-1.5"><Input type="number" min={1} className="h-8" value={p.hourly ?? ""} disabled={!canEdit} onChange={(e) => setSettings({ pacing: { ...p, hourly: e.target.value === "" ? null : Number(e.target.value) } })} /><span className="text-[11px] font-normal text-muted">completes</span></div></label>
        <div className="text-[12px] font-semibold text-heading">Needed per Day<div className="mt-2 text-sm text-primary">{remain ? `${num(needed)} / day (${left} days left)` : "Target reached"}</div></div>
      </div>
      <p className="mt-2 text-[11px] text-muted">
        {p.mode === "asap" ? "No daily target. Routing sends as much traffic as quotas allow." : p.mode === "even" ? `Daily target follows the even pace. Set it to at least ${num(needed)} to finish by ${endLabel}.` : "Routing stops sending traffic once the daily target is reached."}
        {p.mode !== "asap" && p.daily != null && p.daily < needed && <span className="text-[#dc3545]"> <Icon name="fas fa-exclamation-circle" /> At {num(p.daily)} a day the survey will not finish in time.</span>}
      </p>
      <ul className="mt-4 space-y-1.5">
        {!days.length && <li className="text-xs text-muted">No completes yet.</li>}
        {days.map((x) => {
          const over = p.daily != null && p.mode !== "asap" && x.completes > p.daily;
          return (
            <li key={x.label} className="grid grid-cols-[56px_1fr_48px] items-center gap-2 text-[11px]">
              <span className="text-[#657087]">{x.label}</span>
              <span className="relative h-3 rounded bg-[#eef1f5]" title={`${x.completes} completes`}>
                <span className={cn("block h-full rounded", over ? "bg-[#f0ad4e]" : "bg-[#2a9d88]")} style={{ width: `${(x.completes / maxDay) * 100}%` }} />
                {p.daily != null && p.mode !== "asap" && <span className="absolute -top-0.5 h-4 w-0.5 bg-primary" style={{ left: `${(p.daily / maxDay) * 100}%` }} />}
              </span>
              <span className="text-right">{num(x.completes)}</span>
            </li>
          );
        })}
      </ul>
      <div className="mt-2 flex flex-wrap gap-4 text-[10px] text-[#8d95a7]">
        <span><i className="mr-1 inline-block size-2 rounded-sm bg-[#2a9d88]" />Completes at or under target</span><span><i className="mr-1 inline-block size-2 rounded-sm bg-[#f0ad4e]" />Over target</span><span><i className="mr-1 inline-block h-2 w-0.5 bg-primary" />Daily target</span>
      </div>
    </div>
  );

  const item = (lvl: "ok" | "warn" | "err", icon: string, title: React.ReactNode, desc?: React.ReactNode) => (
    <div className="flex gap-3 py-2">
      <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-[11px]", { ok: "bg-[#e9f8f1] text-[#17815b]", warn: "bg-[#fff4df] text-[#b7791f]", err: "bg-[#fdecec] text-[#c44242]" }[lvl])}><Icon name={icon} /></span>
      <div className="min-w-0 text-[11px] text-[#657087]"><div className="text-xs font-semibold text-primary">{title}</div>{desc}</div>
    </div>
  );
  const apiQuotas = d.quotas.filter((q) => q.source === "API").length;
  const syncTab = (
    <div className="grid gap-6 p-4 lg:grid-cols-2">
      <div>
        <div className="mb-2 text-[14px] font-semibold text-primary">Quota Synchronization</div>
        {!survey.api ? item("ok", "fas fa-info", "Manual survey", "Quotas are managed in HBG only. Nothing is synced from a client API.") : <>
          {item("ok", "fas fa-sync-alt", lastSync ? `Last sync ${when(lastSync)}` : "Not synced yet", <>
            <div>{apiQuotas} of {d.quotas.length} quotas come from {survey.integration}. HBG-owned quotas are not changed by sync.</div>
            <Button type="button" variant="light" size="sm" className="mt-2" onClick={sync} disabled={syncing || !canEdit}><Icon name={cn("fas fa-sync-alt", syncing && "fa-spin")} className="mr-1" />{syncing ? "Syncing" : "Sync Now"}</Button>
          </>)}
          {syncErrors.length ? syncErrors.map((e, i) => <div key={i}>{item("err", "fas fa-times", "Sync error", <><div className="text-[10px]">{when(e.at)}</div>{e.text}</>)}</div>) : item("ok", "fas fa-check", "No sync errors in the last 7 days.")}
        </>}
      </div>
      <div>
        <div className="mb-2 text-[14px] font-semibold text-primary">Quota Alerts</div>
        {alertList.length ? alertList.map(([lvl, icon, t, desc], i) => <div key={i}>{item(lvl, icon, t, desc)}</div>) : item("ok", "fas fa-check", "No active quota alerts.")}
        <div className="mt-3 space-y-3 border-t border-[#eef1f5] pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><div className="text-xs font-semibold text-heading">Nearing full threshold</div><p className="text-[11px] text-muted">Default warning level for new quotas. Each quota can override it.</p></div>
            <div className="flex items-center gap-1.5 text-[11px]"><Input type="number" min={50} max={99} aria-label="Nearing full threshold" className="h-8 w-16" value={d.settings.alerts.near} disabled={!canEdit}
              onChange={(e) => setSettings({ alerts: { ...d.settings.alerts, near: Number(e.target.value) || 90 } })} />% of target</div>
          </div>
          <div><Switch label="Alert when a quota closes unexpectedly" checked={d.settings.alerts.close} disabled={!canEdit} onChange={(e) => setSettings({ alerts: { ...d.settings.alerts, close: e.target.checked } })} />
            <p className="mt-1 pl-[42px] text-[11px] text-muted">For example when the client API closes a quota that HBG still shows as open.</p></div>
          <div><Switch label="Alert on sync failure" checked={d.settings.alerts.sync} disabled={!canEdit} onChange={(e) => setSettings({ alerts: { ...d.settings.alerts, sync: e.target.checked } })} />
            <p className="mt-1 pl-[42px] text-[11px] text-muted">Raises an alert after two failed quota syncs in a row.</p></div>
        </div>
      </div>
    </div>
  );

  const historyTab = (
    <div className="p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div><div className="text-[14px] font-semibold text-primary">Quota History</div><p className="text-[11px] text-[#969daf]">Target changes, status changes and count corrections</p></div>
        <Link href={`/surveys/${survey.id}/activity`} className="rounded-md border border-[#dce3eb] px-2.5 py-1 text-[11px] text-[#657087] hover:text-primary">All Survey Activity</Link>
      </div>
      <ul className="space-y-3">
        {!history.length && <li className="text-xs text-muted">No quota changes recorded yet.</li>}
        {history.map((h) => (
          <li key={h.id} className="flex gap-3">
            <span className={cn("grid size-8 shrink-0 place-items-center rounded-full text-xs", h.action === "synced" ? "bg-purple-soft text-purple" : "bg-[#edf5ff] text-[#1677ff]")}><Icon name={h.action === "synced" ? "fas fa-sync-alt" : "fas fa-chart-pie"} /></span>
            <div className="min-w-0 text-[11px]">
              <div className="text-xs font-semibold text-primary">{h.title}</div>
              <div className="text-[#8d95a7]">{h.by} · {when(h.at)}</div>
              {(h.previous || h.next) && <div className="mt-0.5 break-words"><del className="text-[#c44242]">{h.previous ?? "—"}</del> → <ins className="text-[#17815b] no-underline">{h.next ?? "—"}</ins></div>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <>
      {canEdit && (
        <div className="mb-4 flex flex-wrap justify-end gap-2">
          <Button type="button" variant="light" size="sm" onClick={discard} disabled={!changes.length}><Icon name="fas fa-undo" className="mr-1" />Discard Changes</Button>
          <Button type="button" size="sm" onClick={review} disabled={!changes.length}><Icon name="fas fa-save" className="mr-1" />Save Quotas</Button>
        </div>
      )}
      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Quota" value={`${num(completes)} / ${num(total)}`} hint={`${totalPct}% achieved · ${num(remain)} remaining`} hintTone="plain" tone="primary" icon={<Icon name="fas fa-bullseye" />} />
        <StatCard label="Open Quotas" value={`${statuses.filter((s) => s.open).length} / ${d.quotas.length}`} hint="accepting respondents" hintTone="success" tone="success" icon={<Icon name="fas fa-door-open" />} />
        <StatCard label="Nearing Full" value={statuses.filter((s) => s.key === "near").length} tone="warning" icon={<Icon name="fas fa-hourglass-half" />}
          hint={statuses.some((s) => s.key === "near") ? "at or above their warning level" : "none above warning level"} hintTone={statuses.some((s) => s.key === "near") ? "yellow" : "plain"} />
        <StatCard label="Full / Closed" value={statuses.filter((s) => s.key === "full" || s.key === "closed").length} tone="danger" icon={<Icon name="fas fa-lock" />}
          hint={statuses.some((s) => s.key === "full" || s.key === "closed") ? "not accepting respondents" : "all quotas open"} hintTone={statuses.some((s) => s.key === "full" || s.key === "closed") ? "danger" : "plain"} />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <Card>
            <div className="flex flex-wrap items-center gap-4 p-4">
              <div className="min-w-48 flex-1">
                <div className="text-[11px] font-semibold uppercase text-[#7b8497]">Total Quota</div>
                <div className="text-lg font-semibold text-primary">{num(completes)} / {num(total)} <span className="text-xs font-normal text-muted">{num(remain)} remaining</span></div>
                <div className="mt-1.5 h-2 rounded-full bg-[#eef1f5]"><div className="h-full rounded-full bg-[#2a9d88]" style={{ width: `${Math.min(100, totalPct)}%` }} /></div>
              </div>
              <span className="text-xl font-semibold text-primary">{totalPct}%</span>
              <Link href={`/surveys/${survey.id}/edit`} className="text-[11px] font-semibold text-primary hover:text-gold"><Icon name="fas fa-cog" className="mr-1" />Change in Survey Configuration</Link>
            </div>
          </Card>
          <Card>
            <DetailTabs tabs={[
              { key: "quotas", label: "Quotas", count: d.quotas.length, content: <>
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
                  <div><div className="text-[14px] font-semibold text-primary">Demographic Quotas</div><p className="text-[11px] text-[#969daf]">Hard quotas stop entries when full. Soft quotas only warn.</p></div>
                  {canEdit && <Button type="button" size="sm" onClick={() => setEditing("new")}><Icon name="fas fa-plus" className="mr-1" />Add Quota</Button>}
                </div>{quotasTab}</> },
              { key: "interlock", label: "Interlocked", content: interlockTab },
              { key: "suppliers", label: "Supplier Quotas", content: suppliersTab },
              { key: "pacing", label: "Daily Pacing", content: pacingTab },
              { key: "sync", label: "Sync & Alerts", count: alertList.length, content: syncTab },
              { key: "history", label: "History", content: historyTab },
            ]} />
          </Card>
        </div>

        <aside className="xl:sticky xl:top-20">
          <Card>
            <CardHeader title="Unsaved Changes" actions={<Badge tone="primary">v{version}</Badge>} />
            <div className="p-4">
              {changes.length ? <ChangeList changes={changes} /> : <p className="text-xs text-muted">No changes yet.</p>}
              {canEdit && <>
                <div className="mt-4">
                  <label htmlFor="qm-note" className="mb-1.5 block text-[12px] font-semibold text-heading">Change note <span className="text-[#dc3545]">*</span></label>
                  <Textarea id="qm-note" rows={2} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} aria-invalid={!!noteError} />
                  {noteError ? <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{noteError}</p> : <p className="mt-1 text-[11px] text-muted">Add a short note for the quota history.</p>}
                </div>
                <Button type="button" className="mt-3 w-full" onClick={review} disabled={!changes.length}><Icon name="fas fa-save" className="mr-1" />Save Quotas</Button>
              </>}
              <p className="mt-3 text-[11px] text-muted">Routing reads quota availability on every entry, so saved changes apply straight away.</p>
            </div>
          </Card>
        </aside>
      </div>

      {editing && <QuotaModal quota={editing === "new" ? null : editing} near={d.settings.alerts.near} onClose={() => setEditing(null)} onSave={(q) => {
        setD((x) => ({ ...x, quotas: editing === "new" ? [...x.quotas, q] : x.quotas.map((y) => y.id === q.id ? q : y) }));
        setEditing(null);
      }} />}
      <Modal open={confirmSave} centered onClose={() => setConfirmSave(false)}
        title={<span>Save Quotas v{version + 1}<span className="block text-[11px] font-normal text-[#969daf]">Quota changes are audited.</span></span>}
        footer={<>
          <Button type="button" variant="light" onClick={() => setConfirmSave(false)}>Cancel</Button>
          <Button type="submit" form="qm-save" disabled={pending}>{pending ? "Saving..." : "Save"}</Button>
        </>}>
        <form id="qm-save" onSubmit={onSubmit}>
          <input type="hidden" name="payload" value={JSON.stringify(d)} />
          <input type="hidden" name="version" value={version} />
          <input type="hidden" name="note" value={note} />
          <p className="mb-2 text-xs">Save {changes.length} change{changes.length > 1 ? "s" : ""} to <b>{survey.name}</b> ({survey.code})?</p>
          <ChangeList changes={changes} />
          {survey.status === "live" && <p className="mt-3 rounded-md bg-[#fff8e8] px-3 py-2 text-[11px] text-[#8a5a00]">This survey is Live. Routing uses the new quotas for the next entry.</p>}
        </form>
      </Modal>
    </>
  );
}

function ChangeList({ changes }: { changes: QuotaChange[] }) {
  return (
    <ul className="max-h-64 space-y-1.5 overflow-y-auto">
      {changes.map((c, i) => (
        <li key={i} className="rounded-md bg-[#f7f9fc] px-2.5 py-1.5 text-[11px]">
          <span className="font-semibold text-primary">{c.label}</span>
          <div className="break-words"><del className="text-[#c44242]">{c.from}</del> → <ins className="text-[#17815b] no-underline">{c.to}</ins></div>
        </li>
      ))}
    </ul>
  );
}

function QuotaModal({ quota, near, onClose, onSave }: { quota: QuotaRow | null; near: number; onClose: () => void; onSave: (q: QuotaRow) => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name")).trim(), cond = String(fd.get("cond")).trim(), target = Number(fd.get("target")), warn = Number(fd.get("warn"));
    const err: Record<string, string> = {};
    if (!name) err.name = "Enter a name.";
    if (!cond) err.cond = "Describe who counts toward this quota.";
    if (!(Number.isInteger(target) && target > 0)) err.target = "Enter a target above 0.";
    if (!(warn >= 50 && warn <= 99)) err.warn = "Enter 50–99.";
    setErrors(err);
    if (Object.keys(err).length) return;
    onSave({
      ...(quota ?? { id: `new-${Date.now()}`, achieved: 0, closed: false, source: "HBG", extId: null }),
      type: String(fd.get("type")), name, cond, target, flag: fd.get("flag") === "Soft" ? "Soft" : "Hard", warn,
    });
  };
  const err = (k: string) => errors[k] && <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{errors[k]}</p>;
  const label = "mb-1.5 block text-[12px] font-semibold text-heading";
  return (
    <Modal open centered onClose={onClose} title={<span>{quota ? "Edit Quota" : "Add Quota"}<span className="block text-[11px] font-normal text-[#969daf]">A target for one segment of respondents</span></span>}
      footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="submit" form="qm-quota">{quota ? "Update Quota" : "Add Quota"}</Button></>}>
      <form id="qm-quota" onSubmit={submit} noValidate className="grid gap-3 sm:grid-cols-2">
        <div><label htmlFor="qq-type" className={label}>Quota Type <span className="text-[#dc3545]">*</span></label>
          <Select id="qq-type" name="type" defaultValue={quota?.type ?? "Gender"}>{QUOTA_GROUP_TYPES.map((t) => <option key={t}>{t}</option>)}</Select></div>
        <div><label htmlFor="qq-name" className={label}>Quota Name <span className="text-[#dc3545]">*</span></label>
          <Input id="qq-name" name="name" maxLength={120} defaultValue={quota?.name} aria-invalid={!!errors.name} autoFocus />{err("name")}</div>
        <div className="sm:col-span-2"><label htmlFor="qq-cond" className={label}>Condition <span className="text-[#dc3545]">*</span></label>
          <Input id="qq-cond" name="cond" maxLength={255} defaultValue={quota?.cond} placeholder="e.g. Gender is Male" aria-invalid={!!errors.cond} />
          {errors.cond ? err("cond") : <p className="mt-1 text-[11px] text-muted">Uses the survey&apos;s qualifications. Add the qualification first in Targeting &amp; Qualifications if it is missing.</p>}</div>
        <div><label htmlFor="qq-target" className={label}>Target <span className="text-[#dc3545]">*</span></label>
          <Input id="qq-target" name="target" type="number" min={1} defaultValue={quota?.target} aria-invalid={!!errors.target} />{err("target")}</div>
        <div className="grid grid-cols-2 gap-2">
          <div><label htmlFor="qq-flag" className={label}>Hard / Soft</label><Select id="qq-flag" name="flag" defaultValue={quota?.flag ?? "Hard"}><option>Hard</option><option>Soft</option></Select></div>
          <div><label htmlFor="qq-warn" className={label}>Warn at</label><div className="flex items-center gap-1"><Input id="qq-warn" name="warn" type="number" min={50} max={99} defaultValue={quota?.warn ?? near} aria-invalid={!!errors.warn} />%</div>{err("warn")}</div>
        </div>
      </form>
    </Modal>
  );
}
