"use client";

/* survey-activity.php: summary cards, the Activity Log (search, survey / event / actor / time filters,
   15 per page), the Event detail modal and Export of the filtered rows. */

import { useState } from "react";
import Link from "next/link";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/ui/badge";
import { StatCard } from "@/components/stat-card";
import { ClientPagination, usePaged } from "@/components/client-pagination";
import { cn } from "@/lib/utils";
import type { ActivityRow, Actor, EventType } from "@/lib/survey-activity";

const TYPES: Record<EventType, [tone: string, icon: string, page: string, pageLabel: string]> = {
  Status: ["bg-[#fff4df] text-[#b7791f]", "fas fa-exchange-alt", "", "Survey Details"],
  Configuration: ["bg-[#edf5ff] text-[#1677ff]", "fas fa-sliders-h", "/edit", "Configuration"],
  Pricing: ["bg-[#e9f8f1] text-[#17815b]", "fas fa-dollar-sign", "/edit", "Configuration"],
  Quota: ["bg-purple-soft text-purple", "fas fa-chart-pie", "/quotas", "Quota Management"],
  Supplier: ["bg-[#eef1f5] text-[#4b5568]", "fas fa-truck", "/suppliers", "Supplier Eligibility"],
  Targeting: ["bg-[#fdecec] text-[#c44242]", "fas fa-bullseye", "/targeting", "Targeting & Qualifications"],
  API: ["bg-[#e6f6fb] text-[#138496]", "fas fa-cloud-download-alt", "", "Survey Details"],
};
const ACTOR_ICON: Record<Actor, string> = { User: "fas fa-user", API: "fas fa-plug", System: "fas fa-cog" };
const RANGES = [["", "All Time"], ["1", "Today"], ["7", "7 Days"], ["30", "30 Days"]] as const;
const DAY = 86_400_000;
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

function TypeBadge({ type }: { type: EventType }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold", TYPES[type][0])}><Icon name={TYPES[type][1]} />{type}</span>;
}
function Change({ r }: { r: ActivityRow }) {
  if (!r.previous && !r.next) return <span className="text-[#657087]">{r.title}</span>;
  return <span className="break-words"><del className="text-[#c44242]">{r.previous ?? "—"}</del> → <ins className="text-[#17815b] no-underline">{r.next ?? "—"}</ins></span>;
}

export function ActivityView({ rows, surveys, initialSurvey = "", today, summary }: {
  rows: ActivityRow[]; surveys: { id: number; code: string; name: string; status: string }[]; initialSurvey?: string; today: number;
  summary: { events: number; surveys: number; status: number; system: number; pricing: number; api: number };
}) {
  const [q, setQ] = useState("");
  const [survey, setSurvey] = useState(initialSurvey);
  const [type, setType] = useState("");
  const [actor, setActor] = useState("");
  const [range, setRange] = useState("");
  const [open, setOpen] = useState<ActivityRow | null>(null);

  const term = q.trim().toLowerCase();
  const filtered = rows.filter((r) =>
    (!survey || r.surveyId === Number(survey)) && (!type || r.type === type) && (!actor || r.actor === actor) &&
    (!range || new Date(r.at).getTime() >= today - (Number(range) - 1) * DAY) &&
    (!term || [r.title, r.survey, r.code, r.by, r.note, r.previous, r.next, r.type].some((x) => x?.toLowerCase().includes(term))));
  const paged = usePaged(filtered, 15);
  const reset = () => { setQ(""); setSurvey(""); setType(""); setActor(""); setRange(""); paged.setPage(1); };
  const on = <T,>(set: (v: T) => void) => (v: T) => { set(v); paged.setPage(1); };
  const scoped = surveys.find((s) => s.id === Number(survey));

  const exportCsv = () => {
    const cell = (x: unknown) => { const s = String(x ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const lines = [["Date & Time", "Survey ID", "Survey", "Event Type", "Event", "Change", "Note", "By", "Actor", "Version"],
      ...filtered.map((r) => [when(r.at), r.code, r.survey, r.type, r.title, r.previous || r.next ? `${r.previous ?? ""} → ${r.next ?? ""}` : "", r.note, r.by, r.actor, r.version])];
    const url = URL.createObjectURL(new Blob([lines.map((l) => l.map(cell).join(",")).join("\n")], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "survey-activity.csv" }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="mb-4 flex justify-end gap-2">
        {scoped && !initialSurvey && <Link href={`/surveys/${scoped.id}`} className="inline-flex items-center rounded-[7px] border border-[#dce3eb] bg-white px-3 py-1 text-xs text-[#657087] hover:text-primary"><Icon name="fas fa-arrow-left" className="mr-1" />Back to Details</Link>}
        <Button type="button" size="sm" onClick={exportCsv} disabled={!filtered.length}><Icon name="fas fa-file-export" className="mr-1" />Export</Button>
      </div>
      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Events (7 days)" value={summary.events} hint={`across ${summary.surveys} surveys`} hintTone="plain" tone="primary" icon={<Icon name="fas fa-stream" />} />
        <StatCard label="Status Changes" value={summary.status} hint={`${summary.system} automatic (system)`} hintTone="plain" tone="warning" icon={<Icon name="fas fa-exchange-alt" />} />
        <StatCard label="Pricing Changes" value={summary.pricing} hint="client and supplier CPI" hintTone="plain" tone="success" icon={<Icon name="fas fa-dollar-sign" />} />
        <StatCard label="API Updates" value={summary.api} hint="changes received from clients" hintTone="plain" tone="info" icon={<Icon name="fas fa-cloud-download-alt" />} />
      </div>

      <Card>
        <CardHeader title="Activity Log" description="Every change is recorded with who made it, when, and why" icon={<Icon name="fas fa-history" />} />
        <div className="flex flex-wrap items-center gap-2 border-b border-black/[.08] p-4">
          <div className="flex min-w-56 flex-1">
            <Input placeholder="Search activity" aria-label="Search activity" className="h-8 rounded-r-none text-xs" value={q} onChange={(e) => on(setQ)(e.target.value)} />
            <span className="grid w-9 place-items-center rounded-r-md border border-l-0 border-input bg-white text-[#788196]"><Icon name="fas fa-search" /></span>
          </div>
          <Select aria-label="Survey" className="h-8 w-56 text-xs" value={survey} onChange={(e) => on(setSurvey)(e.target.value)}>
            <option value="">All Surveys</option>{surveys.map((s) => <option key={s.id} value={s.id}>{s.code} · {s.name}</option>)}
          </Select>
          <Select aria-label="Event type" className="h-8 w-36 text-xs" value={type} onChange={(e) => on(setType)(e.target.value)}>
            <option value="">All Events</option>{(Object.keys(TYPES) as EventType[]).map((t) => <option key={t}>{t}</option>)}
          </Select>
          <Select aria-label="Actor" className="h-8 w-32 text-xs" value={actor} onChange={(e) => on(setActor)(e.target.value)}>
            <option value="">All Actors</option>{(["User", "API", "System"] as const).map((a) => <option key={a}>{a}</option>)}
          </Select>
          <Select aria-label="Time" className="h-8 w-28 text-xs" value={range} onChange={(e) => on(setRange)(e.target.value)}>{RANGES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
          <Button type="button" variant="light" size="sm" onClick={reset}><Icon name="fas fa-undo" className="mr-1" />Reset</Button>
        </div>
        {scoped && <p className="border-b border-black/[.08] bg-[#f7f9fc] px-4 py-2 text-[11px] text-[#657087]"><Icon name="fas fa-filter" className="mr-1" />Showing activity for <b>{scoped.name}</b> ({scoped.code}), currently {scoped.status}.</p>}
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#f7f9fc]"><tr>{["Date & Time", "Survey", "Event", "Change", "By", "Actions"].map((h) => <th key={h} className={cn("px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]", h === "Actions" && "text-right")}>{h}</th>)}</tr></thead>
            <tbody>
              {!paged.shown.length && <tr><td colSpan={6} className="px-3 py-6 text-center text-muted">{rows.length ? "No activity matches the selected filters." : "No activity recorded yet."}</td></tr>}
              {paged.shown.map((r) => (
                <tr key={r.id} className="border-t border-[#eef1f5] align-top">
                  <td className="whitespace-nowrap px-3 py-2">{when(r.at)}<div className="text-[11px] text-[#8d95a7]">{r.version ? `version ${r.version}` : "—"}</div></td>
                  <td className="px-3 py-2"><Link href={`/surveys/${r.surveyId}`} className="font-semibold text-primary hover:text-gold">{r.survey}</Link><div className="text-[11px] text-[#8d95a7]">{r.code}</div></td>
                  <td className="px-3 py-2"><TypeBadge type={r.type} /><div className="mt-1 max-w-64 font-semibold text-primary">{r.title}</div></td>
                  <td className="max-w-80 px-3 py-2 text-[11px]"><Change r={r} />{r.note && <div className="mt-0.5 italic text-[#8d95a7]">&quot;{r.note}&quot;</div>}</td>
                  <td className="whitespace-nowrap px-3 py-2"><Icon name={ACTOR_ICON[r.actor]} className="mr-1 text-[#788196]" />{r.by}<div className="text-[11px] text-[#8d95a7]">{r.actor}</div></td>
                  <td className="px-3 py-2 text-right"><button type="button" title="View event" aria-label="View event" onClick={() => setOpen(r)} className="grid size-[29px] place-items-center rounded-[5px] border border-[#e1e3e7] text-primary hover:bg-[#f8f9fa]"><Icon name="far fa-eye" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ClientPagination {...paged} entity="events" />
      </Card>

      {open && (
        <Modal open centered onClose={() => setOpen(null)} title={<span>{open.title}<span className="block text-[11px] font-normal text-[#969daf]">{open.survey} · {open.code}</span></span>}
          footer={<>
            <Button type="button" variant="light" onClick={() => setOpen(null)}>Close</Button>
            <Link href={`/surveys/${open.surveyId}${TYPES[open.type][2]}`} className="inline-flex items-center rounded-[7px] bg-primary px-3 py-1.5 text-xs text-white"><Icon name="fas fa-external-link-alt" className="mr-1" />Open {TYPES[open.type][3]}</Link>
          </>}>
          <dl className="grid grid-cols-[130px_1fr] gap-x-3 gap-y-2 text-xs">
            <dt className="text-[#7b8497]">Event</dt><dd><TypeBadge type={open.type} /></dd>
            <dt className="text-[#7b8497]">When</dt><dd>{when(open.at)}</dd>
            <dt className="text-[#7b8497]">By</dt><dd><Icon name={ACTOR_ICON[open.actor]} className="mr-1" />{open.by} <span className="text-[#8d95a7]">({open.actor})</span></dd>
            <dt className="text-[#7b8497]">Change</dt><dd><Change r={open} /></dd>
            <dt className="text-[#7b8497]">Note</dt><dd>{open.note || <span className="text-muted">No note</span>}</dd>
            <dt className="text-[#7b8497]">Survey version</dt><dd>{open.version ? `v${open.version}` : "—"}</dd>
            <dt className="text-[#7b8497]">Survey status now</dt><dd><StatusBadge value={open.status} /></dd>
            {open.actor === "API" && <><dt className="text-[#7b8497]">Request</dt><dd><code className="text-[11px]">req_{open.id}</code> <span className="text-[#8d95a7]">full payload in API Integrations &gt; Logs</span></dd></>}
            {open.actor === "System" && <><dt className="text-[#7b8497]">Trigger</dt><dd>Automatic rule (quota cap or field end date)</dd></>}
          </dl>
        </Modal>
      )}
    </>
  );
}
