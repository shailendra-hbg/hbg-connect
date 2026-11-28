import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { loadRespondentQuality } from "@/lib/respondent-quality";
import { BAND_TONE, RSTATUS_TONE, SIGNALS, WINDOW_DAYS, band } from "@/config/respondent-quality";
import { supColor } from "@/config/allocation-policies";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PagedTable } from "@/components/client-pagination";
import { RespondentLink, RespondentMenu, RespondentProvider } from "./respondent-dialogs";

export const metadata: Metadata = { title: "Respondent Quality" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const n0 = (v: number) => v.toLocaleString("en-US");
const fmt = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();

/* respondent-quality.php: Respondent Quality */
export default async function RespondentQuality({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("quality");
  const sp = flat(await searchParams);
  const d = await loadRespondentQuality(sp);
  const k = d.kpi;

  return (
    <RespondentProvider canEdit={canDo(user.permissions, "Quality.Configure")}>
      <PageHeader title="Respondent Quality" crumbs={[{ label: "Quality & Fraud" }, { label: "Respondent Quality" }]}
        description="Quality score for each respondent from their survey history: speeding, straightlining, attention checks, open-ends, client rejections and security events."
        actions={<div className="flex gap-2">
          <ButtonLink href={`/api/export/respondent-quality?${qs(sp)}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />Export</ButtonLink>
          <ButtonLink href="/quality/blocklist" variant="light" size="sm"><Icon name="fas fa-ban" className="mr-1" />Blocklist</ButtonLink>
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Respondents" value={n0(k.total)} hint={`${n0(k.sessions)} sessions in the last ${WINDOW_DAYS} days`} hintTone="plain" tone="info" icon={<Icon name="fas fa-users" />} />
        <StatCard label="Average Score" value={k.avg == null ? "-" : k.avg.toFixed(1)} hint={`${k.high} ${k.high === 1 ? "respondent scores" : "respondents score"} 80 or more`} hintTone="plain" tone="success" icon={<Icon name="fas fa-star" />} />
        <StatCard label="Low Quality" value={n0(k.low)} hint={`${k.lowPct.toFixed(1)}% score under 50 • ${k.watch} on the watch list`} hintTone={k.low ? "red" : "plain"} tone="warning" icon={<Icon name="fas fa-user-times" />} />
        <StatCard label="Excluded" value={n0(k.excluded)} hint="blocked from new surveys" hintTone="plain" tone="danger" icon={<Icon name="fas fa-ban" />} />
      </div>

      <Card>
        <CardHeader title="Respondents" description={`Score starts at 100 and loses points for each quality signal in the last ${WINDOW_DAYS} days`} icon={<Icon name="fas fa-user-check" />} />
        <FilterBar search="Search respondent ID or PID..." filters={[
          { name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers },
          { name: "country", label: "Market", placeholder: "All Markets", options: d.opts.countries },
          { name: "band", label: "Score", placeholder: "All Scores", options: [{ value: "High", label: "High (80+)" }, { value: "Medium", label: "Medium (50 to 79)" }, { value: "Low", label: "Low (under 50)" }] },
          { name: "status", label: "Status", placeholder: "All Status", options: [{ value: "Active", label: "Active" }, { value: "Watch", label: "Watch" }, { value: "Excluded", label: "Excluded" }] },
        ]} />
        <div className="flex flex-wrap items-center gap-2 border-b border-[#eef1f5] px-4 py-2 text-xs">
          <span className="text-[#8d95a7]">Has signal</span>
          {Object.entries(SIGNALS).map(([key, s]) => {
            const on = d.on.includes(key), next = on ? d.on.filter((x) => x !== key) : [...d.on, key];
            return <Link key={key} href={`/quality/respondents?${qs(sp, { sig: next.join(",") || undefined })}`} scroll={false}
              className={`rounded-full border px-2.5 py-0.5 ${on ? "border-primary bg-primary text-white" : "border-[#dce3eb] text-[#4b5468] hover:border-primary"}`}>{s.name} <span className={on ? "text-white/80" : "text-[#8d95a7]"}>{d.sigCounts[key]}</span></Link>;
          })}
        </div>
        <PagedTable colSpan={9} entity="respondents" empty={sp.q || sp.supplier || sp.country || sp.band || sp.status || d.on.length ? "No respondents match the selected filters." : "No respondents yet."}
          head={<thead><tr className="bg-[#f7f9fc]">{["Respondent", "Supplier", "Market", "Activity", "Score", "Signals", "Last Seen", "Status", "Actions"].map((c, i) => <th key={c} className={`${th} ${i === 3 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>}
          rows={d.rows.map((r) => {
            const b = band(r.score), sigs = Object.keys(SIGNALS).filter((x) => r.sig[x]);
            return (
              <tr key={r.id} className="text-xs">
                <td className={td}><RespondentLink r={r} /><div className={sub}>PID {r.pid}</div></td>
                <td className={`${td} whitespace-nowrap`}><span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: supColor(r.supplierId) }} />{r.supplier}</td>
                <td className={td}>{r.country}<div className={sub}>{r.device}</div></td>
                <td className={`${td} text-right`}>{r.sessions} sessions<div className={sub}>{r.completes} completes</div></td>
                <td className={td}><span className="text-sm font-semibold text-primary">{r.score}</span> <Badge tone={BAND_TONE[b]}>{b}</Badge>
                  <div className="mt-1 h-1 w-20 overflow-hidden rounded-full bg-[#eef1f5]"><div className="h-full" style={{ width: `${r.score}%`, background: b === "High" ? "#2a9d88" : b === "Medium" ? "#d9a800" : "#a33b3b" }} /></div></td>
                <td className={`${td} min-w-[180px] whitespace-normal`}>{sigs.length ? <div className="flex flex-wrap gap-1">{sigs.map((x) => <Badge key={x} tone="warning">{SIGNALS[x].name} ×{r.sig[x]}</Badge>)}</div> : <span className={sub}>None</span>}</td>
                <td className={`${td} whitespace-nowrap`}>{r.lastSeen ? fmt(r.lastSeen) : "-"}</td>
                <td className={`${td} min-w-[150px] whitespace-normal`}><Badge tone={RSTATUS_TONE[r.status]}>{r.status}</Badge>{r.note && <div className={sub}>{r.note}</div>}</td>
                <td className={td}><RespondentMenu r={r} /></td>
              </tr>
            );
          })} />
      </Card>
    </RespondentProvider>
  );
}
