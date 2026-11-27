import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { flat, type SP } from "@/lib/query";
import { fmt } from "@/lib/utils";
import { HEALTH_RANGES } from "@/lib/integration-health";
import { LOG_PAGE, METHODS, STATUS_CLASS, loadApiActivity } from "@/lib/api-activity";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { StatusBadge, TypeBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { BarChartBox, DonutChartBox } from "@/components/charts";
import { PagedTable } from "@/components/client-pagination";
import { Pagination } from "@/components/pagination";
import { LogDetailButton } from "./log-detail";

export const metadata: Metadata = { title: "API Activity" };

const compact = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : String(n));
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2";
const codeTone = (c: number) => (c >= 500 ? "bg-[#fdecee] text-[#c9302c]" : c >= 400 ? "bg-[#fff6e5] text-[#b7791f]" : "bg-[#e8f6ee] text-[#17815b]");

/* api-activity.php: API Request & Response Activity */
export default async function ApiActivity({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("integrations");
  const sp = flat(await searchParams);
  const d = await loadApiActivity(sp);
  const k = d.kpi;
  const qs = new URLSearchParams(Object.entries(sp).filter(([key, v]) => v && key !== "page") as [string, string][]);
  const head = (cols: string[], right: number[] = []) => <thead><tr className="bg-[#f7f9fc]">{cols.map((c, i) => <th key={c} className={`${th} ${right.includes(i) ? "text-right" : ""}`}>{c}</th>)}</tr></thead>;

  return (
    <>
      <PageHeader title="API Activity" crumbs={[{ label: "API Integrations", href: "/integrations" }, { label: "API Activity" }]} />
      <Card className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <div className="flex items-center gap-2 text-[16px] font-semibold text-primary">API Request &amp; Response Activity <StatusBadge value="live" label="Logging Active" /></div>
            <p className="text-[11px] text-[#969daf]">Request Logs • Response Codes • Correlation IDs • Technical Activity</p>
          </div>
          <div className="flex gap-2">
            <ButtonLink href={`/integrations/activity?${qs}`} variant="light" size="sm"><Icon name="fas fa-sync-alt" className="mr-1" />Refresh</ButtonLink>
            <ButtonLink href={`/api/export/api-activity?${qs}`} variant="light" size="sm" prefetch={false}><Icon name="fas fa-download" className="mr-1" />Export Logs</ButtonLink>
          </div>
        </div>
        <FilterBar search={false} filters={[
          { name: "id", label: "All Integrations", options: d.integrations.map((i) => ({ value: String(i.id), label: i.name })) },
          { name: "type", label: "All API Types", options: [{ value: "demand", label: "Demand" }, { value: "supply", label: "Supply" }] },
          { name: "method", label: "All Methods", options: METHODS.map((m) => ({ value: m, label: m })) },
          { name: "status", label: "All Statuses", options: STATUS_CLASS },
          { name: "range", label: "Last 30 Days", placeholder: "Last 30 Days", options: HEALTH_RANGES.filter((r) => r.value !== "30"), dateRange: true },
        ]} />
      </Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total API Requests" value={compact(k.total)} hint={k.change == null ? "No previous period data" : `${k.change >= 0 ? "+" : ""}${k.change.toFixed(1)}% vs previous period`} hintTone={k.change == null ? "plain" : k.change >= 0 ? "green" : "red"} icon={<Icon name="fas fa-exchange-alt" />} />
        <StatCard label="Successful Requests" value={compact(k.success)} hint={k.successRate == null ? "—" : `${fmt.pct(k.successRate, 2)} success rate`} hintTone="green" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Failed Requests" value={compact(k.failed)} hint={k.errorRate == null ? "—" : `${fmt.pct(k.errorRate, 2)} error rate`} hintTone={k.failed ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-times-circle" />} />
        <StatCard label="Average Response Time" value={k.avg == null ? "—" : `${fmt.num(Math.round(k.avg))} ms`} hint={k.p95 == null ? "—" : `P95 latency: ${fmt.num(Math.round(k.p95))} ms`} hintTone="plain" tone="info" icon={<Icon name="far fa-clock" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="API Request Volume" description="Successful and failed requests over time" icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4"><BarChartBox data={d.trend} x="label" height={260} stacked series={[{ key: "success", label: "Successful", color: "#28a745" }, { key: "failed", label: "Failed", color: "#dc3545" }]} /></div>
        </Card>
        <Card>
          <CardHeader title="HTTP Response Distribution" description="2xx / 4xx / 5xx responses" icon={<Icon name="fas fa-chart-pie" />} />
          <div className="p-4"><DonutChartBox data={d.distribution} height={220} />
            <ul className="mt-3 grid gap-1 text-xs">{d.distribution.map((h) => <li key={h.name} className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: h.color }} />{h.name}<b className="ml-auto">{fmt.num(h.value)}</b></li>)}</ul>
          </div>
        </Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="API Request / Response Logs" description="Technical request history with correlation-level traceability" icon={<Icon name="fas fa-stream" />}
          actions={<span className="text-[11px] text-[#8d95a7]"><Icon name="fas fa-user-shield" className="mr-1" />Sensitive data masked</span>} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px]">
            {head(["API Log ID", "Date / Time", "Integration", "Type", "Endpoint", "Method", "HTTP Code", "Latency", "Result", "Retry", "Correlation ID", "Action"], [7, 9])}
            <tbody>
              {!d.rows.length && <tr><td colSpan={12} className={`${td} py-6 text-center text-xs text-muted`}>No API requests match the selected filters.</td></tr>}
              {d.rows.map((r) => (
                <tr key={r.id} className="text-xs">
                  <td className={`${td} font-mono text-[11px] font-semibold text-primary`}>{r.logId}</td><td className={`${td} whitespace-nowrap`}>{fmt.dateTime(r.at)}</td>
                  <td className={td}><div className="font-semibold text-primary">{r.integration}</div><div className="text-[11px] text-[#8d95a7]">{r.code}</div></td>
                  <td className={td}><TypeBadge>{r.type === "demand" ? "Demand" : "Supply"}</TypeBadge></td><td className={`${td} font-mono text-[11px]`}>{r.endpoint}</td><td className={td}>{r.method}</td>
                  <td className={td}><span className={`rounded px-1.5 py-0.5 font-semibold ${codeTone(r.status)}`}>{r.status}</span></td><td className={`${td} text-right`}>{fmt.num(r.latency)} ms</td>
                  <td className={td}><StatusBadge value={r.ok ? "active" : "closed"} label={r.ok ? "Success" : "Failed"} /></td><td className={`${td} text-right`}>{r.retry}</td>
                  <td className={`${td} font-mono text-[11px]`}>{r.correlation}</td>
                  <td className={`${td} text-right`}><LogDetailButton log={{ logId: r.logId, integration: r.integration, correlation: r.correlation, method: r.method, status: r.status, latency: r.latency, retry: r.retry, endpoint: r.endpoint, at: r.at.toISOString(), error: r.error }} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={d.page} pageSize={LOG_PAGE} total={d.total} searchParams={sp} entity="logs" />
      </Card>

      <Card>
        <CardHeader title="Endpoint Activity Summary" description="Request volume, errors and latency by endpoint" icon={<Icon name="fas fa-sitemap" />} />
        <PagedTable colSpan={8} entity="endpoints" empty="No API calls in the selected period."
          head={head(["Endpoint", "Integration", "Method", "Requests", "Successful", "Error Rate", "Avg Latency", "Last Call"], [3, 4, 5, 6])}
          rows={d.endpoints.map((e) => (
            <tr key={e.key} className="text-xs">
              <td className={`${td} font-mono text-[11px]`}>{e.endpoint}</td><td className={td}>{e.integration}</td><td className={td}>{e.method}</td>
              <td className={`${td} text-right`}>{compact(e.requests)}</td><td className={`${td} text-right`}>{compact(e.success)}</td>
              <td className={`${td} text-right ${e.errorRate > 2 ? "font-semibold text-[#d9534f]" : ""}`}>{fmt.pct(e.errorRate, 2)}</td><td className={`${td} text-right`}>{fmt.num(Math.round(e.avg))} ms</td><td className={td}>{fmt.ago(e.last)}</td>
            </tr>
          ))} />
      </Card>
    </>
  );
}
