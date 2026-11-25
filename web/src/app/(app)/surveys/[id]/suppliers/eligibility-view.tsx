"use client";

/* supplier-eligibility.php: summary cards, tabs (Approved Suppliers · Excluded · Eligibility Check · History),
   Allocation Checks, Unsaved Changes, and the Add / Edit Allocation, Exclude Supplier and Save modals. */

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { RowMenu } from "@/components/row-menu";
import { StatCard } from "@/components/stat-card";
import { DetailTabs } from "../details-view";
import {
  allocationChecks, blendedCpi, eligibility, eligibilityChanges, marginOf,
  type Alloc, type EligibilityChange, type EligibilityState, type SupplierInfo, type SurveyFacts,
} from "@/config/eligibility";
import { useFormSubmit } from "@/lib/use-form-submit";
import { cn } from "@/lib/utils";
import { saveAllocations } from "./actions";

type Survey = { id: number; code: string; name: string; status: string; client: string; version: number };
type HistoryItem = { id: number; title: string; by: string; at: string; previous: string | null; next: string | null };
type SaveResult = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; version?: number };

const num = (v: number | "") => Number(v || 0).toLocaleString();
const money = (v: number | "") => `$${Number(v || 0).toFixed(2)}`;
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const label = "mb-1.5 block text-[12px] font-semibold text-heading";

function Bar({ value, total }: { value: number; total: number }) {
  const p = total ? Math.round((value / total) * 100) : 0;
  return <div className="mt-1 h-1.5 w-24 rounded-full bg-[#eef1f5]"><div className={cn("h-full rounded-full", p >= 100 ? "bg-[#dc3545]" : "bg-[#2a9d88]")} style={{ width: `${Math.min(100, p)}%` }} /></div>;
}
const QScore = ({ v }: { v: number }) => <span title="Quality score" className={cn("ml-1.5 rounded px-1.5 py-0.5 text-[10px] font-semibold", v >= 85 ? "bg-[#e9f8f1] text-[#17815b]" : v >= 70 ? "bg-[#fff4df] text-[#b7791f]" : "bg-[#fdecec] text-[#c44242]")}>Q {v}</span>;
const Ck = ({ c }: { c: [boolean, string] }) => c[0] ? <Icon name="fas fa-check-circle" className="text-[#28a745]" /> : <span title={c[1]}><Icon name="fas fa-times-circle" className="text-[#dc3545]" /></span>;

export function EligibilityView({ survey, facts, suppliers, clientBlocks, initial, history, canEdit }: {
  survey: Survey; facts: SurveyFacts; suppliers: SupplierInfo[]; clientBlocks: { supplierId: number; reason: string }[];
  initial: EligibilityState; history: HistoryItem[]; canEdit: boolean;
}) {
  const router = useRouter();
  const [base, setBase] = useState(initial);
  const [d, setD] = useState(initial);
  const [version, setVersion] = useState(survey.version);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState("");
  const [editing, setEditing] = useState<Alloc | { add: number | null } | null>(null);
  const [excluding, setExcluding] = useState<number | null | undefined>(undefined);
  const [confirmSave, setConfirmSave] = useState(false);

  const sup = new Map(suppliers.map((s) => [s.id, s]));
  const nameOf = (id: number) => sup.get(id)?.name ?? `Supplier ${id}`;
  const blockOf = (id: number) => clientBlocks.find((c) => c.supplierId === id)?.reason;
  const isExcluded = (id: number) => d.excluded.some((x) => x.supplierId === id);
  const elig = (id: number) => eligibility(sup.get(id)!, facts, d.rules, isExcluded(id), blockOf(id));
  const changes = eligibilityChanges(base, d, nameOf);
  const checks = allocationChecks(d, facts, nameOf, (id) => !elig(id).ok);
  const act = d.alloc.filter((a) => a.status === "active"), sum = act.reduce((t, a) => t + Number(a.pct || 0), 0);
  const blended = blendedCpi(d.alloc);
  const eligibleIds = suppliers.filter((s) => elig(s.id).ok && !d.alloc.some((a) => a.supplierId === s.id)).map((s) => s.id);
  const setAlloc = (sid: number, patch: Partial<Alloc>) => setD((x) => ({ ...x, alloc: x.alloc.map((a) => a.supplierId === sid ? { ...a, ...patch } : a) }));
  const percentMode = d.rules.mode === "percent";

  const onOk = useCallback((s: SaveResult) => {
    toast.success(`Allocations v${s.version} saved.`);
    setBase(d); setVersion(s.version!); setNote(""); setConfirmSave(false);
    router.refresh();
  }, [d, router]);
  const { onSubmit, pending } = useFormSubmit<SaveResult>(saveAllocations.bind(null, survey.id), onOk, () => setConfirmSave(false));
  const review = () => {
    if (!note.trim()) { setNoteError("Add a short note for the allocation history."); document.getElementById("se-note")?.focus(); return; }
    setNoteError(""); setConfirmSave(true);
  };
  const discard = () => { if (!changes.length || confirm("Discard all unsaved changes?")) { setD(base); setNote(""); setNoteError(""); } };
  const openAdd = (sid: number | null = null) => {
    if (!eligibleIds.length) { toast.error("No other supplier is eligible for this survey. Check the Eligibility Check tab for reasons."); return; }
    setEditing({ add: sid });
  };
  const splitEvenly = () => {
    if (!act.length) return;
    const each = Math.floor(100 / act.length), extra = 100 - each * act.length;
    let i = 0;
    setD((x) => ({ ...x, alloc: x.alloc.map((a) => a.status === "active" ? { ...a, pct: each + (i++ < extra ? 1 : 0) } : a) }));
  };

  const allocTab = (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
        <div><div className="text-[14px] font-semibold text-primary">Approved Suppliers &amp; Allocation</div><p className="text-[11px] text-[#969daf]">Which suppliers can send traffic to this survey, at what CPI, and how much</p></div>
        {canEdit && <div className="flex gap-2">
          <Button type="button" variant="light" size="sm" onClick={splitEvenly} disabled={!act.length}><Icon name="fas fa-equals" className="mr-1" />Split Evenly</Button>
          <Button type="button" size="sm" onClick={() => openAdd()}><Icon name="fas fa-plus" className="mr-1" />Add Supplier</Button>
        </div>}
      </div>
      <div className="overflow-x-auto p-4">
        <table className="w-full text-xs">
          <thead className="bg-[#f7f9fc]"><tr>{["Supplier", "Status", "Supplier CPI", "Allocation", "Traffic Cap", "Priority", "Completes", ""].map((h, i) => <th key={i} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {!d.alloc.length && <tr><td colSpan={8} className="px-3 py-6 text-center text-muted">No suppliers are approved for this survey yet. Add one to start sending traffic.</td></tr>}
            {[...d.alloc].sort((a, b) => Number(a.priority) - Number(b.priority)).map((a) => {
              const s = sup.get(a.supplierId)!, m = marginOf(facts.cpi, a.cpi), e = elig(a.supplierId), target = Math.round((facts.required * Number(a.pct || 0)) / 100);
              return (
                <tr key={a.supplierId} className={cn("border-t border-[#eef1f5] align-top", a.status !== "active" && "opacity-60")}>
                  <td className="min-w-48 px-3 py-2">
                    <Link href={`/suppliers/${s.id}`} className="font-semibold text-primary hover:text-gold">{s.name}</Link><QScore v={s.quality} />
                    <div className="text-[11px] text-[#8d95a7]">{s.code} · min Q {a.quality === "" ? d.rules.quality : a.quality}</div>
                    <div className="text-[11px] text-[#8d95a7]">{a.start || "—"} to {a.end || "—"}</div>
                    {!e.ok && <div className="mt-0.5 text-[11px] text-[#c44242]"><Icon name="fas fa-exclamation-triangle" className="mr-1" />{e.reasons.join("; ")}</div>}
                  </td>
                  <td className="px-3 py-2"><Badge tone={a.status === "active" ? "success" : "warning"}>{a.status[0].toUpperCase() + a.status.slice(1)}</Badge></td>
                  <td className="px-3 py-2"><Input type="number" min={0.01} step={0.01} aria-label={`${s.name} CPI`} className="h-8 w-24" value={a.cpi} disabled={!canEdit}
                    onChange={(ev) => setAlloc(a.supplierId, { cpi: ev.target.value === "" ? "" : Number(ev.target.value) })} />
                    <div className={cn("text-[11px]", m < d.rules.margin ? "text-[#c44242]" : "text-[#17815b]")}>{m.toFixed(1)}% margin</div></td>
                  <td className="px-3 py-2"><div className="flex items-center gap-1"><Input type="number" min={0} max={100} aria-label={`${s.name} allocation`} className="h-8 w-16" value={a.pct} disabled={!canEdit}
                    onChange={(ev) => setAlloc(a.supplierId, { pct: ev.target.value === "" ? "" : Number(ev.target.value) })} />%</div><div className="text-[11px] text-[#8d95a7]">≈ {num(target)} completes</div></td>
                  <td className="px-3 py-2"><Input type="number" min={0} placeholder="None" aria-label={`${s.name} traffic cap`} className="h-8 w-24" value={a.cap} disabled={!canEdit}
                    onChange={(ev) => setAlloc(a.supplierId, { cap: ev.target.value === "" ? "" : Number(ev.target.value) })} />
                    <div className="text-[11px] text-[#8d95a7]">{num(a.starts)} used · daily {a.daily === "" ? "no cap" : num(a.daily)}</div></td>
                  <td className="px-3 py-2"><Input type="number" min={1} max={3} aria-label={`${s.name} priority`} className="h-8 w-14" value={a.priority} disabled={!canEdit}
                    onChange={(ev) => setAlloc(a.supplierId, { priority: ev.target.value === "" ? "" : Number(ev.target.value) })} /></td>
                  <td className="px-3 py-2">{num(a.completes)} of {num(target)}<Bar value={a.completes} total={target} /></td>
                  <td className="px-3 py-2 text-right">
                    {canEdit && <RowMenu items={[]} actions={[
                      { label: "Edit Allocation", icon: "fas fa-pen", onClick: () => setEditing(a) },
                      a.status === "active" ? { label: "Pause Traffic", icon: "fas fa-pause", onClick: () => setAlloc(a.supplierId, { status: "paused" }) }
                        : { label: "Resume Traffic", icon: "fas fa-play", onClick: () => setAlloc(a.supplierId, { status: "active" }) },
                      { label: "Supplier Details", icon: "fas fa-external-link-alt", onClick: () => router.push(`/suppliers/${s.id}`) },
                      { label: "Remove & Exclude", icon: "fas fa-ban", danger: true, onClick: () => setExcluding(a.supplierId) },
                      { label: "Remove", icon: "fas fa-trash-alt", danger: true, onClick: () => setD((x) => ({ ...x, alloc: x.alloc.filter((y) => y.supplierId !== a.supplierId) })) },
                    ]} />}
                  </td>
                </tr>
              );
            })}
          </tbody>
          {!!d.alloc.length && (
            <tfoot className="border-t-2 border-[#e3e7ee] bg-[#f7f9fc] text-xs font-semibold">
              <tr>
                <td className="px-3 py-2">Total ({act.length} active)</td><td />
                <td className="px-3 py-2">{money(blended)}</td>
                <td className="px-3 py-2"><span className={cn(!percentMode || sum === 100 ? "text-[#17815b]" : "text-[#c44242]")}>{sum}%</span>{percentMode && sum !== 100 && <div className="text-[11px] font-normal text-[#c44242]">should be 100%</div>}</td>
                <td /><td /><td className="px-3 py-2">{num(d.alloc.reduce((t, a) => t + a.completes, 0))} of {num(facts.required)}</td><td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      <div className="grid gap-4 border-t border-[#eef1f5] p-4 md:grid-cols-3">
        <div className="md:col-span-3 text-[13px] font-semibold text-primary">Allocation Rules</div>
        <label className="text-[12px] font-semibold text-heading">Traffic Splitting
          <Select className="mt-1 h-8 text-xs" value={d.rules.mode} disabled={!canEdit} onChange={(e) => setD((x) => ({ ...x, rules: { ...x.rules, mode: e.target.value as "percent" | "priority" } }))}>
            <option value="percent">By allocation %</option><option value="priority">By priority (fill top first)</option>
          </Select>
          <span className="mt-1 block text-[11px] font-normal text-muted">{percentMode ? "Entries are split by the % on each supplier." : "Priority 1 gets traffic until its cap, then priority 2."}</span>
        </label>
        <label className="text-[12px] font-semibold text-heading">Minimum Margin
          <span className="mt-1 flex items-center gap-1.5"><Input type="number" min={0} max={100} className="h-8" value={d.rules.margin} disabled={!canEdit} onChange={(e) => setD((x) => ({ ...x, rules: { ...x.rules, margin: Number(e.target.value) || 0 } }))} /><span className="font-normal text-muted">%</span></span>
          <span className="mt-1 block text-[11px] font-normal text-muted">Supplier CPI must leave this margin on the client CPI.</span>
        </label>
        <label className="text-[12px] font-semibold text-heading">Default Quality Threshold
          <span className="mt-1 flex items-center gap-1.5"><Input type="number" min={0} max={100} className="h-8" value={d.rules.quality} disabled={!canEdit} onChange={(e) => setD((x) => ({ ...x, rules: { ...x.rules, quality: Number(e.target.value) || 0 } }))} /><span className="font-normal text-muted">score</span></span>
          <span className="mt-1 block text-[11px] font-normal text-muted">Suppliers below this quality score are not eligible.</span>
        </label>
      </div>
    </>
  );

  const exclTab = (
    <div className="p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div><div className="text-[14px] font-semibold text-primary">Excluded Suppliers</div><p className="text-[11px] text-[#969daf]">Suppliers blocked from this survey, by HBG or by a client rule</p></div>
        {canEdit && <Button type="button" variant="danger-outline" size="sm" onClick={() => setExcluding(null)}><Icon name="fas fa-ban" className="mr-1" />Exclude Supplier</Button>}
      </div>
      <div className="divide-y divide-[#eef1f5]">
        {!d.excluded.length && !clientBlocks.length && <p className="py-3 text-xs text-muted">No suppliers are excluded from this survey.</p>}
        {d.excluded.map((x) => (
          <div key={x.supplierId} className="flex items-start gap-3 py-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#fdecec] text-xs text-[#c44242]"><Icon name="fas fa-ban" /></span>
            <div className="min-w-0 flex-1 text-[11px]">
              <div className="text-xs font-semibold text-primary">{nameOf(x.supplierId)} <span className="font-normal text-[#8d95a7]">{sup.get(x.supplierId)?.code}</span></div>
              <div className="text-[#657087]">{x.reason}</div><div className="text-[#8d95a7]">Excluded by {x.by} · {when(x.at)}</div>
            </div>
            <Button type="button" variant="light" size="sm" disabled={!canEdit} onClick={() => setD((s) => ({ ...s, excluded: s.excluded.filter((y) => y.supplierId !== x.supplierId) }))}><Icon name="fas fa-undo" className="mr-1" />Restore</Button>
          </div>
        ))}
        {clientBlocks.map((r) => (
          <div key={`rule-${r.supplierId}`} className="flex items-start gap-3 py-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-purple-soft text-xs text-purple"><Icon name="fas fa-shield-alt" /></span>
            <div className="min-w-0 flex-1 text-[11px]">
              <div className="text-xs font-semibold text-primary">{nameOf(r.supplierId)} <span className="font-normal text-[#8d95a7]">{sup.get(r.supplierId)?.code}</span></div>
              <div className="text-[#657087]">{r.reason}</div><div className="text-[#8d95a7]">Client rule for {survey.client}. Change it in Routing &amp; Allocation &gt; Exclusion Rules.</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const eligibleCount = suppliers.filter((s) => elig(s.id).ok).length;
  const checkTab = (
    <div className="p-4">
      <div className="mb-3"><div className="text-[14px] font-semibold text-primary">Eligibility Check</div>
        <p className="text-[11px] text-[#969daf]">Every supplier checked against this survey: {facts.country}, {facts.devices.join(" / ")}, quality {d.rules.quality}+, fraud under 5%</p></div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-[#f7f9fc]"><tr>{["Supplier", "Active", "Market", "Device", "Quality", "Fraud", "Client Rule", "Result", ""].map((h, i) => <th key={i} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {suppliers.map((s) => {
              const e = elig(s.id), c = e.checks, approved = d.alloc.some((a) => a.supplierId === s.id), excl = isExcluded(s.id);
              return (
                <tr key={s.id} className="border-t border-[#eef1f5] align-top">
                  <td className="px-3 py-2"><span className="font-semibold text-primary">{s.name}</span><div className="text-[11px] text-[#8d95a7]">{s.code}</div>
                    {!e.ok && !excl && <div className="text-[11px] text-[#c44242]">{e.reasons.join("; ")}</div>}</td>
                  <td className="px-3 py-2"><Ck c={c.active} /></td><td className="px-3 py-2"><Ck c={c.market} /></td><td className="px-3 py-2"><Ck c={c.device} /></td>
                  <td className="px-3 py-2"><Ck c={c.quality} /><div className="text-[11px] text-[#8d95a7]">{s.quality}</div></td>
                  <td className="px-3 py-2"><Ck c={c.fraud} /><div className="text-[11px] text-[#8d95a7]">{s.fraud}%</div></td>
                  <td className="px-3 py-2"><Ck c={c.client} /></td>
                  <td className="px-3 py-2">{excl ? <Badge tone="danger">Excluded</Badge> : approved ? <Badge tone="success">Approved</Badge> : e.ok ? <Badge tone="user">Eligible</Badge> : <Badge tone="neutral">Not eligible</Badge>}</td>
                  <td className="px-3 py-2 text-right">{!excl && !approved && e.ok && <Button type="button" variant="light" size="sm" disabled={!canEdit} onClick={() => openAdd(s.id)}><Icon name="fas fa-plus" className="mr-1" />Add</Button>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex flex-wrap gap-4 text-[11px] text-[#657087]">
        <span><Icon name="fas fa-check-circle" className="mr-1 text-[#28a745]" />passes</span><span><Icon name="fas fa-times-circle" className="mr-1 text-[#dc3545]" />fails (hover for the reason)</span>
        <span>{eligibleCount} of {suppliers.length} suppliers are eligible</span>
      </div>
    </div>
  );

  const historyTab = (
    <div className="p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div><div className="text-[14px] font-semibold text-primary">Allocation History</div><p className="text-[11px] text-[#969daf]">Suppliers added, excluded, re-priced or re-allocated</p></div>
        <Link href={`/surveys/${survey.id}/activity`} className="rounded-md border border-[#dce3eb] px-2.5 py-1 text-[11px] text-[#657087] hover:text-primary">All Survey Activity</Link>
      </div>
      <ul className="space-y-3">
        {!history.length && <li className="text-xs text-muted">No allocation changes recorded yet.</li>}
        {history.map((h) => (
          <li key={h.id} className="flex gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#edf5ff] text-xs text-[#1677ff]"><Icon name="fas fa-truck" /></span>
            <div className="min-w-0 text-[11px]">
              <div className="text-xs font-semibold text-primary">{h.title}</div><div className="text-[#8d95a7]">{when(h.at)} · {h.by}</div>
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
          <Button type="button" size="sm" onClick={review} disabled={!changes.length}><Icon name="fas fa-save" className="mr-1" />Save Allocations</Button>
        </div>
      )}
      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Approved Suppliers" value={d.alloc.length} hint={`${act.length} active · ${d.alloc.length - act.length} paused`} hintTone="plain" tone="primary" icon={<Icon name="fas fa-user-check" />} />
        <StatCard label="Traffic Allocated" value={`${sum}%`} tone={!percentMode || sum === 100 ? "success" : "danger"} icon={<Icon name="fas fa-random" />}
          hint={!percentMode ? "split by priority" : sum === 100 ? "of active traffic" : `should be 100%`} hintTone={!percentMode || sum === 100 ? "success" : "danger"} />
        <StatCard label="Blended Supplier CPI" value={money(blended)} tone="info" icon={<Icon name="fas fa-dollar-sign" />}
          hint={`${marginOf(facts.cpi, blended).toFixed(1)}% margin on ${money(facts.cpi)} client CPI`} hintTone={marginOf(facts.cpi, blended) < d.rules.margin ? "danger" : "success"} />
        <StatCard label="Excluded Suppliers" value={d.excluded.length + clientBlocks.length} tone="danger" icon={<Icon name="fas fa-ban" />}
          hint={`${d.excluded.length} by HBG · ${clientBlocks.length} client rule${clientBlocks.length === 1 ? "" : "s"}`} hintTone="plain" />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <DetailTabs tabs={[
            { key: "alloc", label: "Approved Suppliers", count: d.alloc.length, content: allocTab },
            { key: "excl", label: "Excluded", count: d.excluded.length + clientBlocks.length, content: exclTab },
            { key: "check", label: "Eligibility Check", content: checkTab },
            { key: "history", label: "History", content: historyTab },
          ]} />
        </Card>

        <aside className="space-y-4 xl:sticky xl:top-20">
          <Card>
            <CardHeader title="Allocation Checks" icon={<Icon name="fas fa-clipboard-check" />} />
            <ul className="space-y-2 p-4">
              {checks.map(([lvl, text], i) => (
                <li key={i} className="flex gap-2 text-[11px]">
                  <Icon name={lvl === "ok" ? "fas fa-check-circle" : lvl === "warn" ? "fas fa-exclamation-triangle" : "fas fa-times-circle"} className={cn("mt-0.5", { ok: "text-[#28a745]", warn: "text-[#e3b10e]", err: "text-[#dc3545]" }[lvl])} />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardHeader title="Unsaved Changes" actions={<Badge tone="primary">v{version}</Badge>} />
            <div className="p-4">
              {changes.length ? <ChangeList changes={changes} /> : <p className="text-xs text-muted">No changes yet.</p>}
              {canEdit && <>
                <div className="mt-4">
                  <label htmlFor="se-note" className={label}>Change note <span className="text-[#dc3545]">*</span></label>
                  <Textarea id="se-note" rows={2} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} aria-invalid={!!noteError} />
                  {noteError ? <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{noteError}</p> : <p className="mt-1 text-[11px] text-muted">Add a short note for the allocation history.</p>}
                </div>
                <Button type="button" className="mt-3 w-full" onClick={review} disabled={!changes.length}><Icon name="fas fa-save" className="mr-1" />Save Allocations</Button>
              </>}
              <p className="mt-3 text-[11px] text-muted">A supplier relationship does not give access to every survey. Only suppliers listed here can send traffic.</p>
            </div>
          </Card>
        </aside>
      </div>

      {editing && <AllocModal alloc={"add" in editing ? null : editing} preset={"add" in editing ? editing.add : null} options={"add" in editing ? eligibleIds.map((id) => sup.get(id)!) : []}
        facts={facts} rules={d.rules} nameOf={nameOf} onClose={() => setEditing(null)}
        onSave={(a) => { setD((x) => ({ ...x, alloc: x.alloc.some((y) => y.supplierId === a.supplierId) ? x.alloc.map((y) => y.supplierId === a.supplierId ? a : y) : [...x.alloc, a] })); setEditing(null); }} />}
      {excluding !== undefined && <ExcludeModal preset={excluding} options={suppliers.filter((s) => !isExcluded(s.id))} alloc={d.alloc} onClose={() => setExcluding(undefined)}
        onSave={(sid, reason) => {
          setD((x) => ({ ...x, alloc: x.alloc.filter((a) => a.supplierId !== sid), excluded: [...x.excluded, { supplierId: sid, reason, by: "You", at: new Date().toISOString() }] }));
          setExcluding(undefined);
        }} />}
      <Modal open={confirmSave} centered onClose={() => setConfirmSave(false)}
        title={<span>Save Allocations v{version + 1}<span className="block text-[11px] font-normal text-[#969daf]">Allocation changes are audited.</span></span>}
        footer={<>
          <Button type="button" variant="light" onClick={() => setConfirmSave(false)}>Cancel</Button>
          <Button type="submit" form="se-save" disabled={pending || checks.some(([l, t]) => l === "err" && t.startsWith("End date"))}>{pending ? "Saving..." : "Save"}</Button>
        </>}>
        <form id="se-save" onSubmit={onSubmit}>
          <input type="hidden" name="payload" value={JSON.stringify(d)} />
          <input type="hidden" name="version" value={version} />
          <input type="hidden" name="note" value={note} />
          <p className="mb-2 text-xs">Save {changes.length} change{changes.length > 1 ? "s" : ""} to <b>{survey.name}</b> ({survey.code})?</p>
          <ChangeList changes={changes} />
          {(() => {
            const warn = [...checks.filter(([l]) => l !== "ok").map(([, t]) => t), ...(survey.status === "live" ? ["This survey is Live. Routing uses the new allocation for the next entry."] : [])];
            return warn.length ? <ul className="mt-3 list-disc space-y-1 rounded-md bg-[#fff8e8] px-6 py-2 text-[11px] text-[#8a5a00]">{warn.map((w) => <li key={w}>{w}</li>)}</ul> : null;
          })()}
        </form>
      </Modal>
    </>
  );
}

function ChangeList({ changes }: { changes: EligibilityChange[] }) {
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

function AllocModal({ alloc, preset, options, facts, rules, nameOf, onClose, onSave }: {
  alloc: Alloc | null; preset: number | null; options: SupplierInfo[]; facts: SurveyFacts; rules: EligibilityState["rules"]; nameOf: (id: number) => string;
  onClose: () => void; onSave: (a: Alloc) => void;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sid, setSid] = useState(alloc?.supplierId ?? preset ?? 0);
  const [cpi, setCpi] = useState<number | "">(alloc?.cpi ?? options.find((o) => o.id === preset)?.cpi ?? "");
  const m = marginOf(facts.cpi, cpi);
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const n = (k: string): number | "" => (String(fd.get(k) ?? "") === "" ? "" : Number(fd.get(k)));
    const pct = n("pct"), start = String(fd.get("start") ?? ""), end = String(fd.get("end") ?? "");
    const err: Record<string, string> = {};
    if (!sid) err.sid = "Choose a supplier.";
    if (!(Number(cpi) > 0)) err.cpi = "Enter a CPI above 0.";
    if (pct === "" || pct < 0 || pct > 100) err.pct = "Enter 0 to 100.";
    if (start && end && end < start) err.end = "End date must be on or after the start date.";
    setErrors(err);
    if (Object.keys(err).length) return;
    onSave({
      ...(alloc ?? { id: `new-${sid}`, starts: 0, completes: 0 }), supplierId: sid, status: String(fd.get("status")), cpi, pct,
      priority: n("priority") || 1, cap: n("cap"), daily: n("daily"), quality: n("quality"), start, end,
    });
  };
  const err = (k: string) => errors[k] && <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{errors[k]}</p>;
  return (
    <Modal open size="lg" onClose={onClose} title={<span>{alloc ? "Edit Allocation" : "Add Supplier"}<span className="block text-[11px] font-normal text-[#969daf]">Only suppliers that pass the eligibility check can be added.</span></span>}
      footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="submit" form="se-alloc">{alloc ? "Update Allocation" : "Add Supplier"}</Button></>}>
      <form id="se-alloc" onSubmit={submit} noValidate className="grid gap-3 sm:grid-cols-2">
        <div><label htmlFor="sa-sup" className={label}>Supplier <span className="text-[#dc3545]">*</span></label>
          {alloc ? <Input id="sa-sup" value={nameOf(alloc.supplierId)} disabled /> : (
            <Select id="sa-sup" value={sid || ""} aria-invalid={!!errors.sid} onChange={(e) => { const id = Number(e.target.value); setSid(id); setCpi(options.find((o) => o.id === id)?.cpi ?? ""); }}>
              <option value="">Select supplier</option>{options.map((o) => <option key={o.id} value={o.id}>{o.name} · Q {o.quality}</option>)}
            </Select>
          )}{err("sid")}</div>
        <div><label htmlFor="sa-status" className={label}>Allocation Status</label>
          <Select id="sa-status" name="status" defaultValue={alloc?.status === "paused" ? "paused" : "active"}><option value="active">Active</option><option value="paused">Paused</option></Select></div>
        <div><label htmlFor="sa-cpi" className={label}>Supplier CPI <span className="text-[#dc3545]">*</span></label>
          <div className="flex items-center gap-1.5"><span className="text-xs">$</span><Input id="sa-cpi" type="number" min={0.01} step={0.01} value={cpi} aria-invalid={!!errors.cpi} onChange={(e) => setCpi(e.target.value === "" ? "" : Number(e.target.value))} /></div>
          {err("cpi") || <p className={cn("mt-1 text-[11px]", m < rules.margin ? "text-[#c44242]" : "text-[#17815b]")}>{m.toFixed(1)}% margin on {`$${facts.cpi.toFixed(2)}`} client CPI</p>}</div>
        <div><label htmlFor="sa-pct" className={label}>Allocation <span className="text-[#dc3545]">*</span></label>
          <div className="flex items-center gap-1.5"><Input id="sa-pct" name="pct" type="number" min={0} max={100} defaultValue={alloc?.pct ?? 0} aria-invalid={!!errors.pct} /><span className="text-xs">%</span></div>{err("pct")}</div>
        <div><label htmlFor="sa-pri" className={label}>Priority</label><Input id="sa-pri" name="priority" type="number" min={1} max={3} defaultValue={alloc?.priority ?? 1} /><p className="mt-1 text-[11px] text-muted">1 is used first.</p></div>
        <div><label htmlFor="sa-cap" className={label}>Traffic Cap</label><Input id="sa-cap" name="cap" type="number" min={0} placeholder="None" defaultValue={alloc?.cap ?? ""} /><p className="mt-1 text-[11px] text-muted">Total entries allowed.</p></div>
        <div><label htmlFor="sa-daily" className={label}>Daily Cap</label><Input id="sa-daily" name="daily" type="number" min={0} placeholder="None" defaultValue={alloc?.daily ?? ""} /></div>
        <div><label htmlFor="sa-q" className={label}>Quality Threshold</label><Input id="sa-q" name="quality" type="number" min={0} max={100} defaultValue={alloc?.quality ?? rules.quality} /></div>
        <div><label htmlFor="sa-start" className={label}>Start Date</label><Input id="sa-start" name="start" type="date" defaultValue={alloc?.start} /></div>
        <div><label htmlFor="sa-end" className={label}>End Date</label><Input id="sa-end" name="end" type="date" defaultValue={alloc?.end} aria-invalid={!!errors.end} />{err("end")}</div>
      </form>
    </Modal>
  );
}

function ExcludeModal({ preset, options, alloc, onClose, onSave }: { preset: number | null; options: SupplierInfo[]; alloc: Alloc[]; onClose: () => void; onSave: (sid: number, reason: string) => void }) {
  const [sid, setSid] = useState(preset ?? 0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const a = alloc.find((x) => x.supplierId === sid);
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const reason = String(new FormData(e.currentTarget).get("reason") ?? "").trim();
    const err: Record<string, string> = {};
    if (!sid) err.sid = "Choose a supplier.";
    if (!reason) err.reason = "Add a reason.";
    setErrors(err);
    if (!Object.keys(err).length) onSave(sid, reason);
  };
  return (
    <Modal open centered onClose={onClose} title={<span>Exclude Supplier<span className="block text-[11px] font-normal text-[#969daf]">An excluded supplier cannot send traffic to this survey.</span></span>}
      footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="submit" variant="danger" form="se-excl">Exclude</Button></>}>
      <form id="se-excl" onSubmit={submit} noValidate className="space-y-3">
        <div><label htmlFor="sx-sup" className={label}>Supplier <span className="text-[#dc3545]">*</span></label>
          <Select id="sx-sup" value={sid || ""} aria-invalid={!!errors.sid} onChange={(e) => setSid(Number(e.target.value))}>
            <option value="">Select supplier</option>{options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </Select>{errors.sid && <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{errors.sid}</p>}</div>
        <div><label htmlFor="sx-reason" className={label}>Reason <span className="text-[#dc3545]">*</span></label>
          <Textarea id="sx-reason" name="reason" rows={3} maxLength={300} aria-invalid={!!errors.reason} />{errors.reason && <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{errors.reason}</p>}</div>
        {a && <p className="rounded-md bg-[#fff8e8] px-3 py-2 text-[11px] text-[#8a5a00]">This supplier is approved{a.completes ? ` with ${a.completes} completes` : ""}. Excluding it removes its allocation.</p>}
      </form>
    </Modal>
  );
}
