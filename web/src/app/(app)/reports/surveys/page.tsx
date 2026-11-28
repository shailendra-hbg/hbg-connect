import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { SURVEY_RANGES, SURVEY_STATUSES, loadSurveyReports } from "@/lib/survey-reports";
import { loadSchedules } from "@/lib/report-schedules";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { BarChartBox } from "@/components/charts";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { SchedulesCard } from "../schedules-card";
import { ExportRows } from "../executive/export-rows";

export const metadata: Metadata = { title: "Survey Reports" };

const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const TONE: Record<string, "success" | "warning" | "info" | "neutral"> = { live: "success", paused: "warning", ready: "info", testing: "info", draft: "neutral", closed: "neutral", reconciliation: "info" };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/* PRD 11.15 Survey Reports: traffic, starts, completes, terminates, quotas, IR and LOI */
export default async function SurveyReports({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("reports");
  const sp = flat(await searchParams);
  const [d, schedules] = await Promise.all([loadSurveyReports(sp), loadSchedules("surveys")]);
  const t = d.t, rangeLabel = SURVEY_RANGES.find(([r]) => r === d.range)![1];
  const filtered = !!(sp.q || sp.client || sp.project || sp.status || sp.country);
  const irObs = pc(t.rec, t.rec + t.terms), irExp = t.rec + t.terms ? t.expIrW / (t.rec + t.terms) : 0, loiObs = t.rec ? t.loi / t.rec : 0, loiExp = t.rec ? t.expLoiW / t.rec : 0;
  const chart = d.rows.filter((s) => s.rec > 0).slice(0, 10);
  const head = ["Survey ID", "Survey", "Client", "Project", "Status", "Country", "Traffic", "Starts", "Completes", "Terminates", "Quota Fulls", "Security Terms", "Conversion %", "Observed IR %", "Quoted IR %", "Observed LOI (min)", "Quoted LOI (min)", "Required", "Delivered", "Quotas", "Quotas Full"];
  const rows = d.rows.map((s) => [s.code, s.name, s.client, s.project, s.status, s.country, s.traffic, s.starts, s.rec, s.terms, s.qf, s.sec, s.conv == null ? "" : +s.conv.toFixed(1), s.ir == null ? "" : +s.ir.toFixed(1), s.expIr, s.loi == null ? "" : +s.loi.toFixed(1), s.expLoi, s.required, s.delivered, s.quotas, s.quotasFull]);
  const current = Object.fromEntries(Object.entries({ range: sp.range, client: sp.client, project: sp.project, status: sp.status, country: sp.country }).filter((e): e is [string, string] => !!e[1]));

  return (
    <>
      <PageHeader title="Survey Reports" crumbs={[{ label: "Reports" }, { label: "Survey Reports" }]}
        description={`Traffic, starts, completes, terminates and quotas for every survey, and how incidence and length compare with the quote. ${rangeLabel}.`}
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb] bg-white">
            {SURVEY_RANGES.map(([v, l]) => <Link key={v} href={`/reports/surveys?${qs(sp, { range: v === "30" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.range === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>
          {canDo(user.permissions, "Report.Export") && <ExportRows head={head} rows={rows} name="survey-reports" />}
        </div>} />

      <Card className="mb-4"><FilterBar search="Survey, project or client..." filters={[
        { name: "client", label: "Client", placeholder: "All Clients", options: d.opts.clients },
        { name: "project", label: "Project", placeholder: "All Projects", options: d.opts.projects },
        { name: "status", label: "Status", placeholder: "All Statuses", options: SURVEY_STATUSES.map((s) => ({ value: s, label: cap(s) })) },
        { name: "country", label: "Country", placeholder: "All Countries", options: d.opts.countries },
      ]} /></Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Surveys with Traffic" value={`${d.withTraffic} of ${d.rows.length}`} hint={`${n0(t.traffic)} traffic • ${n0(t.starts)} starts`} hintTone="plain" tone="info" icon={<Icon name="fas fa-poll" />} />
        <StatCard label="Completes" value={n0(t.rec)} hint={`${pc(t.rec, t.starts).toFixed(1)}% conversion • ${n0(t.terms)} terminates • ${n0(t.qf)} quota fulls`} hintTone="plain" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Incidence (IR)" value={`${irObs.toFixed(1)}%`} hint={`quoted ${irExp.toFixed(1)}%, weighted by attempts the same way`} hintTone={irObs < irExp * 0.8 ? "red" : "plain"} tone="warning" icon={<Icon name="fas fa-bullseye" />} />
        <StatCard label="Length (LOI)" value={`${loiObs.toFixed(1)} min`} hint={`quoted ${loiExp.toFixed(1)} min • ${d.off.length} survey${d.off.length === 1 ? "" : "s"} off quote`} hintTone={d.off.length ? "red" : "plain"} tone="info" icon={<Icon name="fas fa-stopwatch" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-2">
        <Card><CardHeader title="Outcomes by Survey" description="The ten busiest surveys: completes, terminates and quota fulls" icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4">{chart.length ? <BarChartBox data={chart.map((s) => ({ name: s.code, Completes: s.rec, Terminates: s.terms, "Quota Fulls": s.qf }))} x="name" stacked horizontal height={Math.max(220, chart.length * 30)}
            series={[{ key: "Completes", label: "Completes", color: "#2a9d88" }, { key: "Terminates", label: "Terminates", color: "#8d95a7" }, { key: "Quota Fulls", label: "Quota Fulls", color: "#d9a800" }]} /> : <p className="py-16 text-center text-xs text-muted">No survey traffic in this period.</p>}</div></Card>
        <Card><CardHeader title="Incidence: Observed against Quoted" description="Completes as a share of completes and terminates" icon={<Icon name="fas fa-bullseye" />} />
          <div className="p-4">{chart.length ? <BarChartBox data={chart.map((s) => ({ name: s.code, Observed: +(s.ir ?? 0).toFixed(1), Quoted: s.expIr }))} x="name" height={Math.max(220, chart.length * 30)} horizontal
            series={[{ key: "Observed", label: "Observed IR %", color: "#3f4bb0" }, { key: "Quoted", label: "Quoted IR %", color: "#20265433" }]} /> : <p className="py-16 text-center text-xs text-muted">No survey traffic in this period.</p>}</div></Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Survey Performance" description={`${rangeLabel}. IR and LOI in red are well off the quote (IR under 80% of it, LOI over 125%).`} icon={<Icon name="fas fa-table" />} />
        <div className="overflow-x-auto"><table className="w-full min-w-[1200px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Survey", "Status", "Traffic", "Completes", "Terminates", "Quota Fulls", "IR", "LOI", "Delivery", "Quotas"].map((c, i) => <th key={c} className={`${th} ${i >= 2 && i <= 7 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
          <tbody>
            {d.rows.map((s) => { const irBad = s.rec >= 30 && s.ir != null && s.ir < s.expIr * 0.8, loiBad = s.rec >= 30 && s.loi != null && s.loi > s.expLoi * 1.25, del = pc(s.delivered, s.required); return (
              <tr key={s.id}>
                <td className={td}><Link href={`/surveys/${s.id}/performance`} className="font-semibold text-primary hover:text-gold">{s.code}</Link><div className={sub}>{s.name}</div><div className={sub}>{s.client} • {s.project} • {s.country}</div></td>
                <td className={td}><Badge tone={TONE[s.status] ?? "neutral"}>{cap(s.status)}</Badge></td>
                <td className={`${td} text-right`}>{n0(s.traffic)}<div className={sub}>{n0(s.starts)} starts</div></td>
                <td className={`${td} text-right font-semibold`}>{n0(s.rec)}<div className={`${sub} font-normal`}>{s.conv == null ? "—" : `${s.conv.toFixed(1)}%`}</div></td>
                <td className={`${td} text-right`}>{n0(s.terms)}{s.sec > 0 && <div className={sub}>{n0(s.sec)} security</div>}</td>
                <td className={`${td} text-right`}>{n0(s.qf)}</td>
                <td className={`${td} text-right ${irBad ? "text-[#d9534f]" : ""}`}>{s.ir == null ? "—" : `${s.ir.toFixed(1)}%`}<div className={sub}>quoted {s.expIr}%</div></td>
                <td className={`${td} text-right ${loiBad ? "text-[#d9534f]" : ""}`}>{s.loi == null ? "—" : `${s.loi.toFixed(1)} min`}<div className={sub}>quoted {s.expLoi} min</div></td>
                <td className={`${td} min-w-[130px]`}><div className="flex justify-between"><span>{n0(s.delivered)} / {n0(s.required)}</span><span>{del.toFixed(0)}%</span></div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#eef1f5]"><div className="h-full bg-[#2a9d88]" style={{ width: `${Math.min(100, del)}%` }} /></div></td>
                <td className={td}>{s.quotas ? <Link href={`/surveys/${s.id}/quotas`} className="hover:text-primary">{s.quotas} quota{s.quotas === 1 ? "" : "s"}</Link> : <span className={sub}>none</span>}
                  {(s.quotasFull > 0 || s.quotasNear > 0) && <div className="text-[11px] text-[#d9a800]">{s.quotasFull ? `${s.quotasFull} full` : ""}{s.quotasFull && s.quotasNear ? " • " : ""}{s.quotasNear ? `${s.quotasNear} nearing full` : ""}</div>}</td>
              </tr>); })}
            {!d.rows.length && <tr><td colSpan={10} className="py-12 text-center text-muted">{filtered ? "No surveys match the selected filters." : "No surveys."}</td></tr>}
          </tbody>
          {d.rows.length > 0 && <tfoot className="font-semibold"><tr className="bg-[#f7f9fc]"><td className={td} colSpan={2}>{d.rows.length} surveys</td><td className={`${td} text-right`}>{n0(t.traffic)}</td><td className={`${td} text-right`}>{n0(t.rec)}</td>
            <td className={`${td} text-right`}>{n0(t.terms)}</td><td className={`${td} text-right`}>{n0(t.qf)}</td><td className={`${td} text-right`}>{irObs.toFixed(1)}%</td><td className={`${td} text-right`}>{loiObs.toFixed(1)} min</td><td className={td} colSpan={2}>{t.quotas} quotas • {t.full} full • {t.near} nearing</td></tr></tfoot>}
        </table></div>
      </Card>

      <SchedulesCard page="surveys" schedules={schedules} today={new Date().toISOString().slice(0, 10)} current={current} canEdit={canDo(user.permissions, "Report.Export")}
        labels={{ range: { name: "Range", values: Object.fromEntries(SURVEY_RANGES) }, client: { name: "Client", values: Object.fromEntries(d.opts.clients.map((o) => [o.value, o.label])) },
          project: { name: "Project", values: Object.fromEntries(d.opts.projects.map((o) => [o.value, o.label])) }, status: { name: "Status" }, country: { name: "Country" } }} />
    </>
  );
}
