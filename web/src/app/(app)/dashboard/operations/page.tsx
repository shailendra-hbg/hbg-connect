import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { flat, type SP } from "@/lib/query";
import { TRAFFIC_RANGES, loadOperations } from "@/lib/operations-dashboard";
import { OUTCOMES, OUTCOME_COLOR } from "@/lib/traffic";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { BarChartBox } from "@/components/charts";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { DashboardTabs } from "../dashboard-tabs";

export const metadata: Metadata = { title: "Operations Dashboard" };

const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const ago = (d: string) => { if (!d) return "never"; const h = (Date.now() - Date.parse(d)) / 3600_000; return h < 1 ? `${Math.max(1, Math.round(h * 60))} min ago` : h < 48 ? `${Math.round(h)} h ago` : `${Math.round(h / 24)} days ago`; };
const SURVEY_TONE: Record<string, "success" | "warning" | "info" | "neutral" | "danger"> = { live: "success", paused: "warning", ready: "info", testing: "info", draft: "neutral", closed: "neutral", reconciliation: "info" };

/* PRD 11.4 B: Operations Dashboard */
export default async function OperationsDashboard({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("dashboard");
  const sp = flat(await searchParams);
  const d = await loadOperations(sp), t = d.traffic.a, p = d.projects;
  const rangeLabel = TRAFFIC_RANGES.find(([r]) => r === d.range)?.[1] ?? "";

  return (
    <>
      <PageHeader title="Operations Dashboard" crumbs={[{ label: "Dashboard" }, { label: "Operations" }]}
        description={`Live projects and delivery risk, the survey inventory, quotas, traffic and supplier activity. Traffic is for ${rangeLabel.toLowerCase()} from the session log; delivery is to date.`}
        actions={<div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb] bg-white">
          {TRAFFIC_RANGES.map(([v, l]) => <Link key={v} href={`/dashboard/operations${v === "24h" ? "" : `?range=${v}`}`} scroll={false}
            className={`px-3 py-1.5 text-xs font-semibold ${d.range === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
        </div>} />
      <DashboardTabs active="/dashboard/operations" />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Live Projects" value={p.live} hint={`${p.paused} paused • ${p.behind ? `${p.behind} behind pace` : "none behind pace"}`} hintTone={p.behind ? "red" : "plain"} tone="info" icon={<Icon name="fas fa-folder-open" />} />
        <StatCard label="Delivery Risk" value={p.behind} hint={`${p.endingSoon} project${p.endingSoon === 1 ? "" : "s"} end within 7 days`} hintTone={p.behind ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-exclamation-triangle" />} />
        <StatCard label="Starts" value={n0(t.starts)} hint={`${n0(t.incoming)} incoming • ${rangeLabel}`} hintTone="plain" tone="info" icon={<Icon name="fas fa-play-circle" />} />
        <StatCard label="Completes" value={n0(t.complete)} hint={`${t.conversion.toFixed(1)}% conversion • ${n0(t.inSurvey)} in a survey now`} hintTone="plain" tone="success" icon={<Icon name="fas fa-check-circle" />} />
      </div>
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {([["Terminates", t.terminate, "Terminate"], ["Quota Fulls", t.quotaFull, "Quota Full"], ["Security Terminates", t.security, "Security Terminate"], ["Dropouts", t.dropout, "Dropout"], ["No Match", t.noMatch, "No Match"]] as [string, number, string][]).map(([l, v, k]) => (
          <Link key={l} href="/traffic" className="rounded-lg border border-[#e6ebf2] bg-white px-3 py-2.5 hover:border-primary"><div className="flex items-center gap-1.5 text-[11px] text-[#7b8497]"><span className="size-2 rounded-full" style={{ background: OUTCOME_COLOR[k] }} />{l}</div>
            <div className="mt-0.5 text-lg font-semibold text-primary">{n0(v)}</div></Link>))}
        <Link href="/traffic/exceptions" className="rounded-lg border border-[#e6ebf2] bg-white px-3 py-2.5 hover:border-primary"><div className="flex items-center gap-1.5 text-[11px] text-[#7b8497]"><Icon name="fas fa-exclamation-triangle text-[#d9534f]" />Open Exceptions</div>
          <div className={`mt-0.5 text-lg font-semibold ${d.traffic.openExc ? "text-[#d9534f]" : "text-primary"}`}>{n0(d.traffic.openExc)}</div></Link>
      </div>

      <Card className="mb-4">
        <CardHeader title="Delivery Risk" description="Live and paused projects, behind pace first, then by end date" icon={<Icon name="fas fa-flag-checkered" />} actions={<Link href="/reports/projects?status=live" className="text-xs font-semibold text-primary hover:text-gold">Project Reports</Link>} />
        <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Project", "Delivery", "To Go", "Ends", "Needed per Day", "Pace", "Status"].map((c, i) => <th key={c} className={`${th} ${i === 2 || i === 4 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
          <tbody>{p.risk.map((r) => (
            <tr key={r.id}>
              <td className={td}><Link href={`/projects/${r.id}`} className="font-semibold text-primary hover:text-gold">{r.name}</Link><div className={sub}>{r.code} • {r.client} • {r.pm}</div></td>
              <td className={`${td} min-w-[160px]`}><div className="flex justify-between"><span>{n0(r.completes)} / {n0(r.required)}</span><span className="font-semibold">{r.delivery.toFixed(0)}%</span></div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#eef1f5]"><div className={`h-full ${r.pace === "behind" ? "bg-[#d9534f]" : "bg-[#2a9d88]"}`} style={{ width: `${Math.min(100, r.delivery)}%` }} /></div></td>
              <td className={`${td} text-right`}>{n0(r.togo)}</td>
              <td className={`${td} whitespace-nowrap`}>{r.end ? day(r.end) : "—"}<div className={r.daysLeft != null && r.daysLeft <= 7 ? "text-[11px] text-[#d9534f]" : sub}>{r.daysLeft == null ? "" : r.daysLeft < 0 ? `${-r.daysLeft} day${r.daysLeft === -1 ? "" : "s"} over` : r.daysLeft === 0 ? "ends today" : `${r.daysLeft} day${r.daysLeft === 1 ? "" : "s"} left`}</div></td>
              <td className={`${td} text-right`}>{r.togo ? n0(r.perDay) : <span className={sub}>done</span>}</td>
              <td className={td}>{r.pace ? <Badge tone={r.pace === "behind" ? "danger" : "success"}>{r.pace}</Badge> : <span className={sub}>—</span>}</td>
              <td className={td}><Badge tone={r.status === "Live" ? "success" : "warning"}>{r.status}</Badge></td>
            </tr>))}
            {!p.risk.length && <tr><td colSpan={7} className="py-10 text-center text-muted">No live projects.</td></tr>}</tbody></table></div>
      </Card>

      <div className="mb-4 grid gap-4 xl:grid-cols-[3fr_2fr]">
        <Card><CardHeader title={`Traffic by ${d.range === "7d" ? "Day" : "Hour"}`} description="Every session by its final status (UTC)" icon={<Icon name="fas fa-chart-bar" />} actions={<Link href={`/traffic?range=${d.range}`} className="text-xs font-semibold text-primary hover:text-gold">Traffic Overview</Link>} />
          <div className="p-4"><BarChartBox data={d.traffic.trend} x="label" stacked height={260} series={OUTCOMES.map((o) => ({ key: o, label: o, color: OUTCOME_COLOR[o] }))} /></div></Card>
        <Card><CardHeader title="Survey Inventory" description="Surveys by status, with completes against required" icon={<Icon name="fas fa-poll" />} actions={<Link href="/surveys" className="text-xs font-semibold text-primary hover:text-gold">Survey List</Link>} />
          <ul className="space-y-2 p-4 text-xs">{d.inventory.filter((s) => s.n).map((s) => <li key={s.status} className="flex items-center justify-between gap-2">
            <Link href={`/surveys?status=${s.status}`} className="hover:opacity-80"><Badge tone={SURVEY_TONE[s.status] ?? "neutral"}>{s.status.charAt(0).toUpperCase() + s.status.slice(1)}</Badge></Link>
            <span className="text-[#4b5468]"><b className="text-primary">{s.n}</b> survey{s.n === 1 ? "" : "s"} <span className={sub}>• {n0(s.done)} of {n0(s.req)} completes</span></span></li>)}</ul></Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card><CardHeader title="Quotas to Watch" description={`${d.quotas.open} open on live and paused surveys • ${d.quotas.near} nearing full • ${d.quotas.full} full • ${d.quotas.closed} closed`} icon={<Icon name="fas fa-chart-pie" />} />
          <div className="overflow-x-auto"><table className="w-full min-w-[480px] text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["Quota", "Survey", "Filled", "Status"].map((c, i) => <th key={c} className={`${th} ${i === 2 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
            <tbody>{d.quotas.watch.map((x) => <tr key={x.id}><td className={td}>{x.name}<div className={sub}>{x.type}</div></td>
              <td className={td}><Link href={`/surveys/${x.surveyId}/quotas`} className="font-semibold text-primary hover:text-gold">{x.survey}</Link></td>
              <td className={`${td} text-right`}>{n0(x.done)} / {n0(x.target)}<div className={x.pct >= 100 ? "text-[11px] text-[#d9534f]" : sub}>{x.pct.toFixed(0)}%</div></td>
              <td className={td}><Badge tone={x.pct >= 100 ? "danger" : "warning"}>{x.pct >= 100 ? "Full, still open" : "Nearing full"}</Badge></td></tr>)}
              {!d.quotas.watch.length && <tr><td colSpan={4} className="py-10 text-center text-muted">No quota is close to full.</td></tr>}</tbody></table></div></Card>
        <Card><CardHeader title="Supplier Activity" description={`Sessions in the last 24 hours and the latest one • conversion for ${rangeLabel.toLowerCase()}`} icon={<Icon name="fas fa-truck" />} actions={<Link href="/traffic/sessions" className="text-xs font-semibold text-primary hover:text-gold">Sessions</Link>} />
          <div className="overflow-x-auto"><table className="w-full min-w-[480px] text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["Supplier", "Last 24 Hours", "Latest Session", "Conversion"].map((c, i) => <th key={c} className={`${th} ${i === 1 || i === 3 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
            <tbody>{d.supplierActivity.map((s) => <tr key={s.id}><td className={td}><Link href={`/traffic/sessions?supplier=${s.id}`} className="font-semibold text-primary hover:text-gold">{s.name}</Link>{s.status !== "active" && <> <Badge tone="danger">{s.status}</Badge></>}</td>
              <td className={`${td} text-right ${s.today ? "" : "text-[#d9534f]"}`}>{n0(s.today)}</td><td className={td}>{ago(s.last)}</td><td className={`${td} text-right`}>{s.starts ? `${s.conversion.toFixed(1)}%` : "—"}</td></tr>)}</tbody></table></div></Card>
      </div>
    </>
  );
}
