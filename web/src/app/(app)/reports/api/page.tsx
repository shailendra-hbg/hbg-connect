import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { API_PERIODS, loadApiReports } from "@/lib/api-reports";
import { loadSchedules } from "@/lib/report-schedules";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { LineChartBox } from "@/components/charts";
import { Icon } from "@/components/ui/icon";
import { SchedulesCard } from "../schedules-card";
import { Delta } from "../clients/client-table";
import { ApiTable, CallsChart, ExportButtons } from "./api-table";

export const metadata: Metadata = { title: "API Reports" };

const ms = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(2)} s` : `${Math.round(v)} ms`);
const when = (d: string) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";

/* api-reports.php: API Reports */
export default async function ApiReports({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("reports");
  const sp = flat(await searchParams);
  const [d, schedules] = await Promise.all([loadApiReports(sp), loadSchedules("api")]);
  const a = d.a, b = d.b;
  const live = d.rows.filter((i) => i.health !== "Disabled"), ok = live.filter((i) => i.health === "Healthy").length;
  const bad = live.filter((i) => i.health === "Degraded" || i.health === "Down"), off = d.rows.length - live.length;
  const current = Object.fromEntries(Object.entries({ period: sp.period, dir: sp.dir, integration: sp.integration }).filter((e): e is [string, string] => !!e[1]));
  const labels = { period: { name: "Period", values: Object.fromEntries(API_PERIODS) }, dir: { name: "Direction", values: { Demand: "Demand APIs", Supply: "Supply APIs" } }, integration: { name: "Integration", values: Object.fromEntries(d.opts.integrations.map((o) => [o.value, o.label])) } };

  return (
    <>
      <PageHeader title="API Reports" crumbs={[{ label: "Reports" }, { label: "API Reports" }]}
        description={`Calls, failures, latency and health for every demand and supply integration. ${d.label}, compared with ${d.prevLabel}.${d.stale ? ` Latest logged call ${when(d.lastAt)}; the period ends there.` : ""}`}
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb] bg-white">
            {API_PERIODS.map(([v, l]) => <Link key={v} href={`/reports/api?${qs(sp, { period: v === "7" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.period === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>
          {canDo(user.permissions, "Report.Export") && <ExportButtons rows={d.rows} label={d.label} />}
        </div>} />

      <Card className="mb-4"><FilterBar search={false} filters={[
        { name: "dir", label: "Direction", placeholder: "Demand and Supply", options: [{ value: "Demand", label: "Demand APIs" }, { value: "Supply", label: "Supply APIs" }] },
        { name: "integration", label: "Integration", placeholder: "All Integrations", options: d.opts.integrations },
      ]} /></Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="API Calls" value={a.calls.toLocaleString("en-US")} hint={<><Delta now={a.calls} prev={b.calls} good /> vs {d.prevLabel}</>} hintTone="plain" tone="info" icon={<Icon name="fas fa-exchange-alt" />} />
        <StatCard label="Failure Rate" value={`${a.rate.toFixed(2)}%`} hint={<>{a.fail.toLocaleString("en-US")} failed calls • <Delta now={a.rate} prev={b.rate} good={false} pts /></>} hintTone="plain" tone="danger" icon={<Icon name="fas fa-exclamation-triangle" />} />
        <StatCard label="Latency, 95th Percentile" value={a.calls ? ms(a.p95) : "—"} hint={<>median {a.calls ? ms(a.p50) : "—"} • <Delta now={a.p95} prev={b.p95} good={false} /></>} hintTone="plain" tone="warning" icon={<Icon name="fas fa-tachometer-alt" />} />
        <StatCard label="Integration Health" value={`${ok} of ${live.length} healthy`} hint={bad.length ? bad.map((i) => `${i.name} ${i.health.toLowerCase()}`).join(", ") + (off ? ` • ${off} disabled` : "") : off ? `${off} disabled` : "all healthy"} hintTone={bad.length ? "red" : "plain"} tone="success" icon={<Icon name="fas fa-heartbeat" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-2">
        <Card><CardHeader title="Calls and Failure Rate by Day" description={`${d.period === "1" ? "Last 7 days. " : ""}Bars are calls; the line is the share that failed.`} icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4"><CallsChart data={d.byDay} /></div></Card>
        <Card><CardHeader title="Latency by Day" description="Median and 95th percentile response time, weighted by calls" icon={<Icon name="fas fa-chart-line" />} />
          <div className="p-4"><LineChartBox data={d.byDay} x="label" height={260} unit="ms" series={[{ key: "p50", label: "Median", color: "#2a9d88" }, { key: "p95", label: "95th percentile", color: "#d9a800" }]} /></div></Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Integration Health" description={`${d.label}. Click an integration for its endpoints and recent failures.`} icon={<Icon name="fas fa-plug" />} />
        <ApiTable rows={d.rows} label={d.label} prevLabel={d.prevLabel} />
      </Card>

      <Card className="mb-4">
        <CardHeader title="Failures by Type" description={d.label} icon={<Icon name="fas fa-bug" />} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["Type", "Failures", "Share", "Most Affected", "Endpoint", "Last Seen"].map((c, i) => <th key={c} className={`${th} ${i === 1 || i === 2 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
            <tbody>
              {d.byType.map((t) => <tr key={t.type}><td className={`${td} font-semibold text-primary`}>{t.type}</td><td className={`${td} text-right`}>{t.count.toLocaleString("en-US")}</td><td className={`${td} text-right`}>{t.share.toFixed(1)}%</td>
                <td className={td}>{t.integration}<div className="text-[11px] text-[#8d95a7]">{t.integrationCount} failures</div></td><td className={`${td} font-mono text-[11px]`}>{t.endpoint}</td><td className={`${td} whitespace-nowrap`}>{when(t.last)}</td></tr>)}
              {!d.byType.length && <tr><td colSpan={6} className="py-10 text-center text-muted">No failed calls in this period.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <SchedulesCard page="api" schedules={schedules} today={new Date().toISOString().slice(0, 10)} current={current} labels={labels} canEdit={canDo(user.permissions, "Report.Export")} />
    </>
  );
}
