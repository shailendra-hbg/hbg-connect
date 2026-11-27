import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { flat, type SP } from "@/lib/query";
import { fmt } from "@/lib/utils";
import { HEALTH_RANGES, P95_WARNING_MS, UPTIME_TARGET, loadIntegrationHealth } from "@/lib/integration-health";
import { HEALTH_LABEL } from "@/lib/integration-list";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { HealthStatus, StatusBadge, TypeBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { AreaChartBox, BarChartBox, DonutChartBox, LineChartBox } from "@/components/charts";
import { PagedTable } from "@/components/client-pagination";

export const metadata: Metadata = { title: "Integration Health" };

const compact = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : String(n));
const ms = (v: number | null) => (v == null ? "—" : `${fmt.num(Math.round(v))} ms`);
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2";

/* integration-health.php: API Integration Health */
export default async function IntegrationHealth({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("integrations");
  const sp = flat(await searchParams);
  const d = await loadIntegrationHealth(sp);
  const k = d.kpi;
  const qs = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]);
  const head = (cols: string[], right: number[] = []) => <thead><tr className="bg-[#f7f9fc]">{cols.map((c, i) => <th key={c} className={`${th} ${right.includes(i) ? "text-right" : ""}`}>{c}</th>)}</tr></thead>;

  return (
    <>
      <PageHeader title="Integration Health" crumbs={[{ label: "API Integrations", href: "/integrations" }, { label: "Integration Health" }]} />
      <Card className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <div className="flex items-center gap-2 text-[16px] font-semibold text-primary">API Integration Health <StatusBadge value="live" label="Monitoring Active" /></div>
            <p className="text-[11px] text-[#969daf]">Demand &amp; Supply APIs • Production &amp; Sandbox • Technical Monitoring</p>
          </div>
          <div className="flex gap-2">
            <ButtonLink href={`/integrations/health?${qs}`} variant="light" size="sm"><Icon name="fas fa-sync-alt" className="mr-1" />Refresh</ButtonLink>
            <ButtonLink href={`/api/export/integration-health?${qs}`} variant="light" size="sm" prefetch={false}><Icon name="fas fa-download" className="mr-1" />Export Health</ButtonLink>
          </div>
        </div>
        <FilterBar search={false} filters={[
          { name: "id", label: "All Integrations", options: d.integrations.map((i) => ({ value: String(i.id), label: i.name })) },
          { name: "type", label: "All Types", options: [{ value: "demand", label: "Demand" }, { value: "supply", label: "Supply" }] },
          { name: "env", label: "All Environments", options: [{ value: "production", label: "Production" }, { value: "sandbox", label: "Sandbox" }] },
          { name: "health", label: "All Health", options: [{ value: "healthy", label: "Healthy" }, { value: "degraded", label: "Degraded" }, { value: "down", label: "Down" }] },
          { name: "range", label: "Last 30 Days", placeholder: "Last 30 Days", options: HEALTH_RANGES.filter((r) => r.value !== "30"), dateRange: true },
        ]} />
      </Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="API Availability" value={k.availability == null ? "—" : fmt.pct(k.availability, 2)} hint="Overall uptime" hintTone={k.availability != null && k.availability < UPTIME_TARGET ? "red" : "green"} tone="success" icon={<Icon name="fas fa-signal" />} />
        <StatCard label="API Requests" value={compact(k.requests)} hint="Selected reporting period" hintTone="plain" icon={<Icon name="fas fa-exchange-alt" />} />
        <StatCard label="Average Latency" value={ms(k.avg)} hint={k.avg != null && k.avg > d.latencyWarn ? "Above target threshold" : "Within target threshold"} hintTone={k.avg != null && k.avg > d.latencyWarn ? "red" : "green"} tone="info" icon={<Icon name="far fa-clock" />} />
        <StatCard label="API Error Rate" value={k.errorRate == null ? "—" : fmt.pct(k.errorRate, 1)} hint={`${compact(k.failed)} failed requests`} hintTone={k.errorRate != null && k.errorRate > d.errorWarn ? "red" : "plain"} tone="warning" icon={<Icon name="fas fa-exclamation-triangle" />} />
        <StatCard label="Healthy Integrations" value={k.healthy} hint={`${k.total ? Math.round((k.healthy / k.total) * 100) : 0}% of integrations`} hintTone="plain" tone="success" icon={<Icon name="fas fa-heartbeat" />} />
        <StatCard label="Degraded / Down" value={k.degraded + k.down} hint={`${k.degraded} degraded • ${k.down} down`} hintTone={k.degraded + k.down ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-heart-broken" />} />
        <StatCard label="Failed Webhooks" value={k.failedHooks} hint={`${k.pendingHooks} awaiting retry`} hintTone="plain" tone="purple" icon={<Icon name="fas fa-paper-plane" />} />
        <StatCard label="Authentication Failures" value={fmt.num(k.authFailures)} hint="Across active integrations" hintTone="plain" tone="danger" icon={<Icon name="fas fa-user-lock" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="API Request & Error Trend" description="Request volume and failed requests over time" icon={<Icon name="fas fa-chart-area" />} />
          <div className="p-4"><AreaChartBox data={d.trend} x="label" height={260} series={[{ key: "requests", label: "Requests", color: "#3f4bb0" }, { key: "failed", label: "Failed Requests", color: "#dc3545" }]} /></div>
        </Card>
        <Card>
          <CardHeader title="Integration Health Distribution" description="Current technical health" icon={<Icon name="fas fa-chart-pie" />} />
          <div className="p-4"><DonutChartBox data={d.health} height={220} />
            <ul className="mt-3 grid grid-cols-2 gap-1 text-xs">{d.health.map((h) => <li key={h.name} className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: h.color }} />{h.name}<b className="ml-auto">{h.value}</b></li>)}</ul>
          </div>
        </Card>
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="API Latency Trend" description="Average and P95 response time" icon={<Icon name="fas fa-stopwatch" />} />
          <div className="p-4"><LineChartBox data={d.trend} x="label" height={240} unit="ms" series={[{ key: "avg", label: "Average Latency", color: "#2a9d88" }, { key: "p95", label: "P95 Latency", color: "#f0ad4e" }]} /></div>
        </Card>
        <Card>
          <CardHeader title="Error Categories" description="Technical failures by category" icon={<Icon name="fas fa-bug" />} />
          <div className="p-4"><BarChartBox data={d.categories} x="name" height={240} horizontal series={[{ key: "errors", label: "Errors", color: "#dc3545" }]} /></div>
        </Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Integration Health Details" description="Integration-level monitoring and technical performance" icon={<Icon name="fas fa-list" />} />
        <PagedTable colSpan={12} entity="integrations" empty="No integrations match the selected filters."
          head={head(["Integration", "Partner", "Type", "Environment", "Health", "Uptime", "Requests", "Avg Latency", "P95 Latency", "Error Rate", "Last Success", "Action"], [5, 6, 7, 8, 9])}
          rows={d.details.map((r) => (
            <tr key={r.id} className="text-xs">
              <td className={td}><div className="font-semibold text-primary">{r.name}</div><div className="text-[11px] text-[#8d95a7]">{r.code}</div></td>
              <td className={td}>{r.partner}</td><td className={td}><TypeBadge>{r.type === "demand" ? "Demand" : "Supply"}</TypeBadge></td><td className={`${td} capitalize`}>{r.environment}</td>
              <td className={td}><HealthStatus value={HEALTH_LABEL[r.health] ?? r.health} /></td>
              <td className={`${td} text-right`}>{r.uptime == null ? "—" : fmt.pct(r.uptime, 2)}</td><td className={`${td} text-right`}>{compact(r.requests)}</td>
              <td className={`${td} text-right`}>{ms(r.avg)}</td><td className={`${td} text-right ${r.p95 != null && r.p95 > P95_WARNING_MS ? "text-[#d9534f]" : ""}`}>{ms(r.p95)}</td>
              <td className={`${td} text-right ${r.errorRate != null && r.errorRate > d.errorWarn ? "font-semibold text-[#d9534f]" : ""}`}>{r.errorRate == null ? "—" : fmt.pct(r.errorRate, 1)}</td>
              <td className={td}>{r.lastSuccess ? fmt.ago(r.lastSuccess) : "—"}</td>
              <td className={`${td} text-right`}>
                <Link href={r.health === "down" || r.health === "degraded" ? `/integrations/errors?id=${r.id}` : `/integrations/activity?id=${r.id}`} title={r.health === "down" || r.health === "degraded" ? "View Errors" : "View API Activity"}
                  className="inline-grid size-[29px] place-items-center rounded-[5px] border border-[#e1e3e7] text-primary hover:bg-[#f8f9fa]"><Icon name="far fa-eye" /></Link>
              </td>
            </tr>
          ))} />
      </Card>

      <Card className="mb-4">
        <CardHeader title="Endpoint Health" description="Availability, response time and failures by API endpoint" icon={<Icon name="fas fa-sitemap" />} />
        <PagedTable colSpan={10} entity="endpoints" empty="No API calls in the selected period."
          head={head(["Endpoint", "Integration", "Method", "Requests", "Success Rate", "Avg Latency", "P95 Latency", "HTTP Errors", "Last Call", "Status"], [3, 4, 5, 6, 7])}
          rows={d.endpoints.map((e) => (
            <tr key={e.key} className="text-xs">
              <td className={`${td} font-mono text-[11px]`}>{e.endpoint}</td><td className={td}>{e.code}</td><td className={td}>{e.method}</td>
              <td className={`${td} text-right`}>{compact(e.requests)}</td><td className={`${td} text-right`}>{fmt.pct(e.success, 2)}</td><td className={`${td} text-right`}>{ms(e.avg)}</td>
              <td className={`${td} text-right`}>{ms(e.p95)}</td><td className={`${td} text-right`}>{fmt.num(e.httpErrors)}</td><td className={td}>{fmt.ago(e.last)}</td>
              <td className={td}><HealthStatus value={e.status} /></td>
            </tr>
          ))} />
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Active Technical Exceptions" description="Issues requiring investigation or resolution" icon={<Icon name="fas fa-exclamation-circle" />} iconTone="red"
            actions={<Link href="/integrations/errors" className="text-xs font-semibold text-primary hover:text-gold">View All</Link>} />
          <ul className="divide-y divide-[#eef1f5]">
            {!d.exceptions.length && <li className="px-4 py-3 text-xs text-[#17815b]"><Icon name="fas fa-check-circle" className="mr-1" />No active technical exceptions.</li>}
            {d.exceptions.map((x) => (
              <li key={`${x.id}-${x.title}`} className="flex items-start justify-between gap-3 px-4 py-3">
                <div className="min-w-0 text-xs"><div className="font-semibold text-primary">{x.title}</div><div className="text-[#657087]">{x.message}</div><div className="text-[11px] text-[#8d95a7]">{x.ref}</div></div>
                <StatusBadge value={x.severity === "Critical" ? "closed" : "paused"} label={x.severity} />
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader title="Monitoring Configuration" description="Reference thresholds for health indicators" icon={<Icon name="fas fa-sliders-h" />} />
          <dl className="grid grid-cols-[1fr_auto] gap-y-2 p-4 text-xs">
            <dt className="text-[#657087]">Uptime Target</dt><dd className="font-semibold">{UPTIME_TARGET}%</dd>
            <dt className="text-[#657087]">Average Latency Warning</dt><dd className="font-semibold">{fmt.num(d.latencyWarn)} ms</dd>
            <dt className="text-[#657087]">P95 Latency Warning</dt><dd className="font-semibold">{fmt.num(P95_WARNING_MS)} ms</dd>
            <dt className="text-[#657087]">Error Rate Warning</dt><dd className="font-semibold">{d.errorWarn.toFixed(1)}%</dd>
            <dt className="text-[#657087]">API Health Check Interval</dt><dd className="font-semibold">5 minutes</dd>
            <dt className="text-[#657087]">Monitoring Environment</dt><dd className="font-semibold">{sp.env === "sandbox" ? "Sandbox" : sp.env === "production" ? "Production" : "Production & Sandbox"}</dd>
          </dl>
          <p className="px-4 pb-4 text-[11px] text-muted">Latency and error-rate warnings come from <Link href="/admin/api-settings" className="font-semibold text-primary">API Settings</Link>; alert rules are set in <Link href="/admin/settings" className="font-semibold text-primary">System Settings</Link>.</p>
        </Card>
      </div>
    </>
  );
}
