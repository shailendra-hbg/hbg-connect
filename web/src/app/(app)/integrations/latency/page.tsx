import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { flat, type SP } from "@/lib/query";
import { fmt } from "@/lib/utils";
import { HEALTH_RANGES } from "@/lib/integration-health";
import { LATENCY_STATUSES, loadApiLatency } from "@/lib/api-latency";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { HealthStatus, StatusBadge, TypeBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { BarChartBox, DonutChartBox, LineChartBox } from "@/components/charts";
import { PagedTable } from "@/components/client-pagination";

export const metadata: Metadata = { title: "API Latency" };

const compact = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : String(n));
const ms = (v: number | null) => (v == null ? "—" : `${fmt.num(Math.round(v))} ms`);
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2";
const head = (cols: string[], right: number[] = []) => <thead><tr className="bg-[#f7f9fc]">{cols.map((c, i) => <th key={c} className={`${th} ${right.includes(i) ? "text-right" : ""}`}>{c}</th>)}</tr></thead>;
const tone = (s: string) => (s === "Critical" ? "text-[#d9534f]" : s === "Warning" ? "text-[#b7791f]" : "");

/* api-latency.php: API Response Time Monitoring */
export default async function ApiLatency({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("integrations");
  const sp = flat(await searchParams);
  const d = await loadApiLatency(sp);
  const k = d.kpi;
  const qs = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]);

  return (
    <>
      <PageHeader title="API Latency" crumbs={[{ label: "API Integrations", href: "/integrations" }, { label: "API Latency" }]} />
      <Card className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <div className="flex items-center gap-2 text-[16px] font-semibold text-primary">API Response Time Monitoring <StatusBadge value="live" label="Monitoring Active" /></div>
            <p className="text-[11px] text-[#969daf]">Average Latency • P50 / P95 / P99 • Endpoint Performance • Slow Requests</p>
          </div>
          <div className="flex gap-2">
            <ButtonLink href={`/integrations/latency?${qs}`} variant="light" size="sm"><Icon name="fas fa-sync-alt" className="mr-1" />Refresh</ButtonLink>
            <ButtonLink href={`/api/export/api-latency?${qs}`} variant="light" size="sm" prefetch={false}><Icon name="fas fa-download" className="mr-1" />Export Latency</ButtonLink>
          </div>
        </div>
        <FilterBar search="Search endpoints..." filters={[
          { name: "id", label: "All Integrations", options: d.integrations.map((i) => ({ value: String(i.id), label: i.name })) },
          { name: "type", label: "All Types", options: [{ value: "demand", label: "Demand" }, { value: "supply", label: "Supply" }] },
          { name: "env", label: "All Environments", options: [{ value: "production", label: "Production" }, { value: "sandbox", label: "Sandbox" }] },
          { name: "lstatus", label: "All Statuses", options: LATENCY_STATUSES },
          { name: "range", label: "Last 30 Days", placeholder: "Last 30 Days", options: HEALTH_RANGES.filter((r) => r.value !== "30"), dateRange: true },
        ]} />
      </Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Average Latency" value={ms(k.avg)} hint={k.change == null ? "No prior period data" : `${Math.abs(k.change).toFixed(1)}% ${k.change <= 0 ? "faster" : "slower"} than prior period`} hintTone={k.change == null ? "plain" : k.change <= 0 ? "green" : "red"} tone="info" icon={<Icon name="far fa-clock" />} />
        <StatCard label="P50 Latency" value={ms(k.p50)} hint="Median response time" hintTone="plain" tone="success" icon={<Icon name="fas fa-tachometer-alt" />} />
        <StatCard label="P95 Latency" value={ms(k.p95)} hint={k.p95 != null && k.p95 > d.slow ? "Tail latency above threshold" : "Tail latency requires monitoring"} hintTone={k.p95 != null && k.p95 > d.slow ? "red" : "plain"} tone="warning" icon={<Icon name="fas fa-stopwatch" />} />
        <StatCard label="P99 Latency" value={ms(k.p99)} hint="Slowest 1% of requests" hintTone="plain" tone="danger" icon={<Icon name="fas fa-hourglass-half" />} />
        <StatCard label="API Requests" value={compact(k.requests)} hint="Selected period" hintTone="plain" icon={<Icon name="fas fa-exchange-alt" />} />
        <StatCard label="Slow Requests" value={compact(k.slow)} hint={`Above ${fmt.num(d.slow)} ms`} hintTone={k.slow ? "red" : "plain"} tone="warning" icon={<Icon name="fas fa-history" />} />
        <StatCard label="Latency Alerts" value={k.critical + k.warning} hint={`${k.critical} critical • ${k.warning} warning`} hintTone={k.critical ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-bell" />} />
        <StatCard label="Healthy Endpoints" value={k.healthyPct == null ? "—" : fmt.pct(k.healthyPct, 1)} hint="Within configured latency thresholds" hintTone="green" tone="success" icon={<Icon name="fas fa-check-circle" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="API Latency Trend" description="Average, P95 and P99 response times" icon={<Icon name="fas fa-chart-line" />} />
          <div className="p-4"><LineChartBox data={d.trend} x="label" height={260} unit="ms" series={[{ key: "avg", label: "Average", color: "#2a9d88" }, { key: "p95", label: "P95", color: "#f0ad4e" }, { key: "p99", label: "P99", color: "#dc3545", dash: [5, 4] }]} /></div>
        </Card>
        <Card>
          <CardHeader title="Latency Distribution" description="Requests by response-time range" icon={<Icon name="fas fa-chart-pie" />} />
          <div className="p-4"><DonutChartBox data={d.distribution} height={220} />
            <ul className="mt-3 grid gap-1 text-xs">{d.distribution.map((h) => <li key={h.name} className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: h.color }} />{h.name}<b className="ml-auto">{h.pct.toFixed(1)}%</b></li>)}</ul>
          </div>
        </Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Integration Latency Comparison" description="Average and P95 response time by integration" icon={<Icon name="fas fa-chart-bar" />} />
        <div className="p-4"><BarChartBox data={d.comparison} x="name" height={260} series={[{ key: "avg", label: "Average", color: "#3f4bb0" }, { key: "p95", label: "P95", color: "#f0ad4e" }]} /></div>
      </Card>

      <Card className="mb-4">
        <CardHeader title="Endpoint Latency Details" description="Technical response-time performance by endpoint" icon={<Icon name="fas fa-sitemap" />}
          actions={<span className="text-[11px] text-[#8d95a7]">Sorted by P95 latency</span>} />
        <PagedTable colSpan={12} entity="endpoints" empty="No matching endpoints found"
          head={head(["Endpoint", "Integration", "Type", "Environment", "Requests", "Avg", "P50", "P95", "P99", "Slow Requests", "Status", "Action"], [4, 5, 6, 7, 8, 9])}
          rows={d.endpoints.map((e) => (
            <tr key={e.key} className="text-xs">
              <td className={td}><div className="font-semibold text-primary">{e.name}</div><div className="font-mono text-[11px] text-[#8d95a7]">{e.endpoint}</div></td>
              <td className={td}><div>{e.integration}</div><div className="text-[11px] text-[#8d95a7]">{e.code}</div></td>
              <td className={td}><TypeBadge>{e.type === "demand" ? "Demand" : "Supply"}</TypeBadge></td><td className={`${td} capitalize`}>{e.environment}</td>
              <td className={`${td} text-right`}>{fmt.num(e.requests)}</td><td className={`${td} text-right ${tone(e.status)}`}>{ms(e.avg)}</td><td className={`${td} text-right`}>{ms(e.p50)}</td>
              <td className={`${td} text-right font-semibold`}>{ms(e.p95)}</td><td className={`${td} text-right`}>{ms(e.p99)}</td><td className={`${td} text-right`}>{fmt.num(e.slow)}</td>
              <td className={td}><HealthStatus value={e.status} /></td>
              <td className={`${td} text-right`}>
                <Link href={e.status === "Critical" ? `/integrations/errors?id=${e.integrationId}` : `/integrations/activity?id=${e.integrationId}`} title={e.status === "Critical" ? "View Errors" : "View API Activity"}
                  className="inline-grid size-[29px] place-items-center rounded-[5px] border border-[#e1e3e7] text-primary hover:bg-[#f8f9fa]"><Icon name="far fa-eye" /></Link>
              </td>
            </tr>
          ))} />
      </Card>

      <div className="mb-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Slowest API Requests" description="Recent requests exceeding latency thresholds" icon={<Icon name="fas fa-hourglass-end" />} iconTone="red" />
          <PagedTable colSpan={7} entity="slow requests" pageSize={5} empty="No matching slow requests found"
            head={head(["API Log ID", "Integration", "Endpoint", "Latency", "HTTP Code", "Time", "Correlation ID"], [3])}
            rows={d.slowest.map((r) => (
              <tr key={r.id} className="text-xs">
                <td className={`${td} font-mono text-[11px] font-semibold text-primary`}>{r.ref}</td><td className={td}>{r.integration}</td><td className={`${td} font-mono text-[11px]`}>{r.endpoint}</td>
                <td className={`${td} text-right font-semibold text-[#d9534f]`}>{fmt.num(r.ms)} ms</td><td className={td}>{r.status}</td><td className={`${td} whitespace-nowrap`}>{fmt.dateTime(r.at)}</td>
                <td className={`${td} font-mono text-[11px]`}>{r.cor}</td>
              </tr>
            ))} />
        </Card>
        <Card>
          <CardHeader title="Latency Alerts" description="Threshold breaches requiring investigation" icon={<Icon name="fas fa-bell" />} iconTone="red" />
          <ul className="max-h-[360px] divide-y divide-[#eef1f5] overflow-y-auto">
            {!d.alerts.length && <li className="px-4 py-3 text-xs text-[#17815b]"><Icon name="fas fa-check-circle" className="mr-1" />All endpoints are within latency thresholds.</li>}
            {d.alerts.map((a) => (
              <li key={a.key} className="flex items-start justify-between gap-3 px-4 py-3">
                <div className="min-w-0 text-xs"><div className="font-semibold text-primary">{a.title}</div><div className="text-[#657087]">{a.message}</div><div className="text-[11px] text-[#8d95a7]">{a.ref}</div></div>
                <StatusBadge value={a.severity === "Critical" ? "critical" : "high"} label={a.severity} />
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <CardHeader title="Latency Monitoring Thresholds" description="Reference thresholds for performance classification" icon={<Icon name="fas fa-sliders-h" />} />
        <div className="grid gap-3 p-4 text-xs sm:grid-cols-2 xl:grid-cols-4">
          {[["Healthy", `< ${fmt.num(d.warn)} ms`, "Average latency", "#28a745"], ["Warning", `${fmt.num(d.warn)}–${fmt.num(d.crit)} ms`, "Average latency", "#f0ad4e"], ["Critical", `> ${fmt.num(d.crit)} ms`, "Average latency", "#dc3545"], ["Slow Request", `> ${fmt.num(d.slow)} ms`, "Individual request", "#3f4bb0"]].map(([n, v, h, c]) => (
            <div key={n} className="rounded-md border border-[#eef1f5] p-3" style={{ borderLeft: `3px solid ${c}` }}><div className="font-semibold text-primary">{n}</div><div className="text-[15px] font-semibold">{v}</div><div className="text-[11px] text-[#8d95a7]">{h}</div></div>
          ))}
        </div>
        <p className="px-4 pb-4 text-[11px] text-muted">The warning threshold comes from the latency alert setting in <Link href="/admin/api-settings" className="font-semibold text-primary">API Settings</Link>; critical is twice that value. Alert rules are set in <Link href="/admin/settings" className="font-semibold text-primary">System Settings</Link>.</p>
      </Card>
    </>
  );
}
