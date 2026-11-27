import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { fmt } from "@/lib/utils";
import { HEALTH_RANGES } from "@/lib/integration-health";
import { ERROR_CATEGORIES, ERROR_STATUSES, SEVERITIES, loadApiErrors } from "@/lib/api-errors";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { BarChartBox, DonutChartBox } from "@/components/charts";
import { PagedTable } from "@/components/client-pagination";
import { ErrorDetailButton } from "./error-detail";

export const metadata: Metadata = { title: "API Errors" };

const compact = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : String(n));
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2";
const when = (d: Date) => d.toLocaleString("en-US", { month: "short", day: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
const label = (list: { value: string; label: string }[], v: string) => list.find((x) => x.value === v)?.label ?? v;
const STATUS_TONE = { open: "danger", investigating: "warning", monitoring: "info", resolved: "success" } as const;

/* api-errors.php: API Error Monitoring */
export default async function ApiErrors({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("integrations");
  const sp = flat(await searchParams);
  const d = await loadApiErrors(sp);
  const k = d.kpi, s = d.summary;
  const canEdit = canDo(user.permissions, "API.Integration.Edit");
  const qs = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]);
  const range = sp.range === "custom" ? "Custom range" : HEALTH_RANGES.find((r) => r.value === (sp.range || "30"))?.label ?? "Last 30 Days";

  return (
    <>
      <PageHeader title="API Errors" crumbs={[{ label: "API Integrations", href: "/integrations" }, { label: "API Errors" }]} />
      <Card className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <div className="flex items-center gap-2 text-[16px] font-semibold text-primary">API Error Monitoring <StatusBadge value="live" label="Monitoring Active" /></div>
            <p className="text-[11px] text-[#969daf]">Authentication • Timeouts • Mapping • Webhooks • Routing • System Failures</p>
          </div>
          <div className="flex gap-2">
            <ButtonLink href={`/integrations/errors?${qs}`} variant="light" size="sm"><Icon name="fas fa-sync-alt" className="mr-1" />Refresh</ButtonLink>
            <ButtonLink href={`/api/export/api-errors?${qs}`} variant="light" size="sm" prefetch={false}><Icon name="fas fa-download" className="mr-1" />Export Errors</ButtonLink>
          </div>
        </div>
        <FilterBar search="Search errors..." filters={[
          { name: "id", label: "All Integrations", options: d.integrations.map((i) => ({ value: String(i.id), label: i.name })) },
          { name: "category", label: "All Categories", options: ERROR_CATEGORIES.map((c) => ({ value: c, label: c })) },
          { name: "severity", label: "All Severities", options: SEVERITIES },
          { name: "status", label: "All Statuses", options: ERROR_STATUSES },
          { name: "range", label: "Last 30 Days", placeholder: "Last 30 Days", options: HEALTH_RANGES.filter((r) => r.value !== "30"), dateRange: true },
        ]} />
      </Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Errors" value={compact(k.total)} hint={range} hintTone="plain" tone="danger" icon={<Icon name="fas fa-bug" />} />
        <StatCard label="Open Errors" value={k.open} hint="Awaiting resolution" hintTone={k.open ? "red" : "plain"} tone="warning" icon={<Icon name="fas fa-folder-open" />} />
        <StatCard label="Critical Errors" value={k.critical} hint="Immediate attention required" hintTone={k.critical ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-exclamation-triangle" />} />
        <StatCard label="Resolved Errors" value={k.resolved} hint={k.resolutionRate == null ? "—" : `${k.resolutionRate.toFixed(1)}% resolution rate`} hintTone="green" tone="success" icon={<Icon name="fas fa-check-circle" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="API Error Trend" description="Error occurrences by day and severity" icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4"><BarChartBox data={d.trend} x="label" height={260} stacked series={SEVERITIES.map((v) => ({ key: v.value, label: v.label, color: d.sevColors[v.value] }))} /></div>
        </Card>
        <Card>
          <CardHeader title="Error Distribution" description="By technical error category" icon={<Icon name="fas fa-chart-pie" />} />
          <div className="p-4"><DonutChartBox data={d.distribution} height={220} />
            <ul className="mt-3 grid gap-1 text-xs">{d.distribution.map((h) => <li key={h.name} className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: h.color }} />{h.name}<b className="ml-auto">{compact(h.value)}</b></li>)}</ul>
          </div>
        </Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="API Error Log" description="Error records, occurrence counts, ownership and resolution status" icon={<Icon name="fas fa-list" />}
          actions={<span className="text-[11px] text-[#8d95a7]">Errors grouped by category and integration</span>} />
        <PagedTable colSpan={11} entity="errors" empty="No matching errors found"
          head={<thead><tr className="bg-[#f7f9fc]">{["Error ID", "Integration", "Category", "Severity", "Error Message", "First Occurrence", "Latest Occurrence", "Count", "Status", "Assigned Owner", "Action"].map((c) => <th key={c} className={`${th} ${c === "Count" ? "text-right" : ""}`}>{c}</th>)}</tr></thead>}
          rows={d.rows.map((r) => (
            <tr key={r.id} className="text-xs">
              <td className={`${td} font-mono text-[11px] font-semibold text-primary`}>{r.ref}</td>
              <td className={td}><div className="font-semibold text-primary">{r.integration}</div><div className="text-[11px] text-[#8d95a7]">{r.code}</div></td>
              <td className={td}>{r.category}</td><td className={td}><StatusBadge value={r.severity} label={label(SEVERITIES, r.severity)} /></td>
              <td className={td}><div>{r.message}</div><div className="font-mono text-[10px] text-[#8d95a7]">{r.errorCode}</div></td>
              <td className={`${td} whitespace-nowrap`}>{when(r.first)}</td><td className={`${td} whitespace-nowrap`}>{when(r.last)}</td>
              <td className={`${td} text-right`}>{fmt.num(r.count)}</td>
              <td className={td}><StatusBadge value={r.status} label={label(ERROR_STATUSES, r.status)} tone={STATUS_TONE[r.status as keyof typeof STATUS_TONE]} /></td>
              <td className={td}>{r.owner}</td>
              <td className={`${td} text-right`}><ErrorDetailButton owners={d.owners} canEdit={canEdit} e={{
                id: r.id, ref: r.ref, integration: r.integration, category: r.category, severity: r.severity, count: fmt.num(r.count), first: when(r.first), last: when(r.last),
                message: r.message, errorCode: r.errorCode, status: r.status, ownerId: r.ownerId, resolvedAt: r.resolvedAt, notes: r.notes,
              }} /></td>
            </tr>
          ))} />
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Top Affected Integrations" description="Integrations generating the highest error volume" icon={<Icon name="fas fa-plug" />} />
          <div className="p-4"><BarChartBox data={d.topIntegrations} x="name" height={240} horizontal series={[{ key: "errors", label: "Errors", color: "#dc3545" }]} /></div>
        </Card>
        <Card>
          <CardHeader title="Error Resolution Summary" description="Current investigation and resolution workload" icon={<Icon name="fas fa-tasks" />} />
          <dl className="grid grid-cols-[1fr_auto] gap-y-2 p-4 text-xs">
            <dt className="text-[#657087]">Open</dt><dd className="font-semibold text-[#d9534f]">{s.open}</dd>
            <dt className="text-[#657087]">Investigating</dt><dd className="font-semibold">{s.investigating}</dd>
            <dt className="text-[#657087]">Monitoring</dt><dd className="font-semibold">{s.monitoring}</dd>
            <dt className="text-[#657087]">Resolved</dt><dd className="font-semibold text-[#17815b]">{s.resolved}</dd>
            <dt className="text-[#657087]">Average Resolution Time</dt><dd className="font-semibold">{s.avgHours == null ? "—" : `${s.avgHours.toFixed(1)} hours`}</dd>
            <dt className="text-[#657087]">Critical Unresolved</dt><dd className="font-semibold text-[#d9534f]">{k.critical}</dd>
          </dl>
          <p className="mx-4 mb-4 rounded-md bg-[#f3f5fb] p-2 text-[11px] text-[#657087]"><Icon name="fas fa-info-circle" className="mr-1" />Repeated API errors may later be grouped into incidents. Individual error records and audit history must remain traceable.</p>
        </Card>
      </div>
    </>
  );
}
