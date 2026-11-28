import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { loadSpeeding } from "@/lib/speeding";
import { supColor } from "@/config/allocation-policies";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { BarChartBox } from "@/components/charts";
import { PagedTable } from "@/components/client-pagination";
import { DefaultRulesButton, ReviewMenu, SpeedingProvider, SurveyRulesButton } from "./speeding-dialogs";

export const metadata: Metadata = { title: "Speeding Detection" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const n0 = (v: number) => v.toLocaleString("en-US");
const fmt = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const REVIEW_TONE: Record<string, "warning" | "danger" | "success"> = { Pending: "warning", Upheld: "danger", Overturned: "success" };
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();

/* speeding-detection.php: Speeding Detection */
export default async function SpeedingDetection({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("quality");
  const sp = flat(await searchParams);
  const d = await loadSpeeding(sp);
  const k = d.kpi;

  return (
    <SpeedingProvider def={d.def} canEdit={canDo(user.permissions, "Quality.Configure")} canReview={canDo(user.permissions, "Quality.Approve")}>
      <PageHeader title="Speeding Detection" crumbs={[{ label: "Quality & Fraud" }, { label: "Speeding Detection" }]}
        description={`Completes finished far faster than the survey's median interview length. Data as of ${d.end.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}.`}
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb]">
            {([["7", "7 Days"], ["30", "30 Days"], ["all", "To Date"]] as const).map(([v, l]) => <Link key={v} href={`/quality/speeding?${qs(sp, { range: v === "7" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.range === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>
          <ButtonLink href={`/api/export/speeding?${qs(sp)}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />Export</ButtonLink>
          <DefaultRulesButton />
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Completes Checked" value={n0(k.comp)} hint={d.rangeText} hintTone="plain" tone="info" icon={<Icon name="fas fa-check-double" />} />
        <StatCard label="Speeders" value={n0(k.speeders)} hint={`${k.rate.toFixed(2)}% of completes`} hintTone="plain" tone="warning" icon={<Icon name="fas fa-tachometer-alt" />} />
        <StatCard label="Auto-Rejected" value={n0(k.auto)} hint={`plus ${n0(k.upheld)} rejected on review, ${n0(k.over)} overturned`} hintTone="plain" tone="danger" icon={<Icon name="fas fa-times-circle" />} />
        <StatCard label="Waiting for Review" value={n0(k.pending)} hint={k.pending ? "flagged completes to review" : "nothing waiting"} hintTone={k.pending ? "red" : "plain"} tone="purple" icon={<Icon name="fas fa-hourglass-half" />} />
      </div>

      <Card className="mb-4">
        <FilterBar search={false} filters={[
          { name: "survey", label: "Survey", placeholder: "All Surveys", options: d.opts.surveys },
          { name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers },
        ]} />
      </Card>

      <div className="mb-4 grid gap-4 xl:grid-cols-[3fr_2fr]">
        <Card>
          <CardHeader title="Interview Length vs Median" description={`${sp.survey ? d.opts.surveys.find((o) => o.value === sp.survey)?.label : "All surveys"} • flag under ${d.lim.flag}%, reject under ${d.lim.reject}%`} icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4"><BarChartBox data={d.bins} x="label" stacked logScale series={[{ key: "rejected", label: "Auto-rejected", color: "#a33b3b" }, { key: "flagged", label: "Flagged", color: "#d9a800" }, { key: "normal", label: "Normal", color: "#3f4bb0" }]} /></div>
        </Card>
        <Card>
          <CardHeader title="Speeders by Supplier" description="Share of each supplier's completes that sped" icon={<Icon name="fas fa-truck" />} />
          <div className="space-y-2.5 p-4 text-xs">{d.bySup.map((x) => { const max = Math.max(0.01, ...d.bySup.map((y) => y.pct)); return (
            <div key={x.id}><div className="flex justify-between"><span><span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: supColor(x.id) }} />{x.name}</span><span><span className="font-semibold">{x.pct.toFixed(2)}%</span> <span className="text-[#8d95a7]">{n0(x.n)} of {n0(x.comp)}</span></span></div>
              <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-[#eef1f5]"><div className="h-full" style={{ width: `${(x.pct / max) * 100}%`, background: supColor(x.id) }} /></div></div>); })}
            {!d.bySup.length && <p className="py-8 text-center text-muted">No completes in this range.</p>}</div>
        </Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Survey Thresholds" description="Speed limits are a share of each survey's actual median LOI. A survey can override the default." icon={<Icon name="fas fa-sliders-h" />} />
        <PagedTable colSpan={7} entity="surveys" empty="No surveys with completes in this range."
          head={<thead><tr className="bg-[#f7f9fc]">{["Survey", "LOI", "Thresholds", "Completes", "Speeders", "Rejected", "Actions"].map((c, i) => <th key={c} className={`${th} ${i >= 3 && i <= 5 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>}
          rows={d.surveyRows.filter((s) => !sp.survey || String(s.id) === sp.survey).map((s) => (
            <tr key={s.id} className="text-xs">
              <td className={`${td} min-w-[200px] whitespace-normal`}><Link href={`/surveys/${s.id}`} className="font-semibold text-primary hover:text-gold">{s.name}</Link><div className={sub}>{s.code}</div></td>
              <td className={td}>{s.median.toFixed(1)} min<div className={sub}>{s.trusted ? `median • target ${s.target}` : `target LOI (under ${d.def.min} completes)`}</div></td>
              <td className={td}><div>Flag under {((s.median * s.lim.flag) / 100).toFixed(1)} min ({s.lim.flag}%)</div><div>Reject under {((s.median * s.lim.reject) / 100).toFixed(1)} min ({s.lim.reject}%)</div>{s.lim.override && <Badge tone="info">Survey override • {s.lim.by}</Badge>}</td>
              <td className={`${td} text-right`}>{n0(s.completes)}</td>
              <td className={`${td} text-right`}>{n0(s.speeders)}<div className={sub}>{s.completes ? `${((s.speeders / s.completes) * 100).toFixed(2)}%` : ""}</div></td>
              <td className={`${td} text-right`}>{n0(s.rejected)}<div className={sub}>{s.pending} pending</div></td>
              <td className={td}><SurveyRulesButton s={{ id: s.id, code: s.code, name: s.name, median: s.median, flag: s.lim.flag, reject: s.lim.reject, override: s.lim.override }} /></td>
            </tr>
          ))} />
      </Card>

      <Card>
        <CardHeader title="Speeding Completes" description="Flagged completes wait for review. Upheld ones are rejected and not paid to the supplier." icon={<Icon name="fas fa-running" />} />
        <FilterBar search="Search respondent or survey..." filters={[
          { name: "review", label: "Review", placeholder: "All Review Status", options: [{ value: "Pending", label: "Pending" }, { value: "Upheld", label: "Upheld" }, { value: "Overturned", label: "Overturned" }, { value: "Completed", label: "Completed" }] },
        ]} />
        <PagedTable colSpan={8} entity="completes" empty="No speeding completes match the selected filters."
          head={<thead><tr className="bg-[#f7f9fc]">{["Time", "Respondent", "Survey", "Supplier", "LOI vs Median", "Action", "Review", "Actions"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>}
          rows={d.rows.map((r) => (
            <tr key={r.id} className="text-xs">
              <td className={`${td} whitespace-nowrap`}>{fmt(r.day)}, {r.atTime}</td>
              <td className={td}><span className="font-mono text-[11px] font-semibold text-primary">{r.respondentRef}</span>{r.straightlined && <div className={sub}>also straightlined</div>}</td>
              <td className={`${td} min-w-[160px] whitespace-normal`}>{r.survey}<div className={sub}>{r.surveyCode}</div></td>
              <td className={`${td} whitespace-nowrap`}><span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: supColor(r.supplierId) }} />{r.supplier}</td>
              <td className={td}><span className="font-semibold text-[#d9534f]">{r.loiMin} min</span> <span className={sub}>of {r.medianLoi}</span>
                <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-[#eef1f5]"><div className={`h-full ${r.action === "Rejected" ? "bg-[#a33b3b]" : "bg-[#d9a800]"}`} style={{ width: `${Math.min(100, r.ratio * 100)}%` }} /></div><div className={sub}>{Math.round(r.ratio * 100)}% of median</div></td>
              <td className={td}><Badge tone={r.action === "Rejected" ? "danger" : "warning"}>{r.action}</Badge></td>
              <td className={`${td} min-w-[150px] whitespace-normal`}><Badge tone={REVIEW_TONE[r.review]}>{r.review}</Badge>
                {r.action === "Rejected" ? <div className={sub}>Auto-rejected</div> : r.reviewer ? <div className={sub} title={r.reviewReason ?? undefined}>{r.review} by {r.reviewer}</div> : null}</td>
              <td className={td}><ReviewMenu r={{ id: r.id, ref: r.respondentRef, survey: r.surveyCode, loi: r.loiMin, median: r.medianLoi, review: r.review, action: r.action }} /></td>
            </tr>
          ))} />
      </Card>
    </SpeedingProvider>
  );
}
