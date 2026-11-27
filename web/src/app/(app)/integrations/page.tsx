import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, pageOf, type SP } from "@/lib/query";
import { fmt } from "@/lib/utils";
import { HEALTH_LABEL, STATUS_LABEL, loadIntegrationList } from "@/lib/integration-list";
import { PageHeader } from "@/components/page-header";
import { StatCard, StatGrid } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { DataTable } from "@/components/data-table";
import { HealthStatus, StatusBadge, TypeBadge } from "@/components/ui/badge";
import { Pagination } from "@/components/pagination";
import { RowMenu } from "@/components/row-menu";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { DonutChartBox } from "@/components/charts";

export const metadata: Metadata = { title: "API Integrations" };

const STATUS_TONE = { active: "success", testing: "warning", paused: "danger", disabled: "neutral" } as const;
const HEALTH_COLORS: Record<string, string> = { healthy: "#28a745", degraded: "#f0ad4e", down: "#dc3545", "not monitored": "#9aa3b5" };
const opts = (m: Record<string, string>) => Object.entries(m).map(([value, label]) => ({ value, label }));

/* integration-list.php: Integration Management (API Integrations) */
export default async function IntegrationList({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("integrations");
  const sp = flat(await searchParams);
  const { all, rows } = await loadIntegrationList(sp);
  const { page, limit, offset } = pageOf(sp);
  const shown = rows.slice(offset, offset + limit);
  const active = all.filter((i) => i.status === "active");
  const req = all.reduce((t, i) => t + i.requests, 0), err = all.reduce((t, i) => t + i.errors, 0);
  const errRate = req ? (err / req) * 100 : 0;
  const attention = all.filter((i) => i.health === "down" || i.health === "degraded" || (i.errorRate ?? 0) > 2)
    .map((i) => ({ ...i, critical: i.health === "down", reason: i.health === "down" ? (i.lastError ?? "API down") : (i.avgLatency ?? 0) > 800 ? "High API latency" : (i.lastError ?? "Degraded health") }))
    .sort((a, b) => Number(b.critical) - Number(a.critical));
  const health = Object.keys(HEALTH_LABEL).map((h) => ({ name: HEALTH_LABEL[h], value: all.filter((i) => i.health === h).length, color: HEALTH_COLORS[h] }));
  const exportQs = new URLSearchParams(Object.entries(sp).filter(([k, v]) => v && k !== "page") as [string, string][]);

  return (
    <>
      <PageHeader title="API Integrations" description="Configure, monitor and manage demand-side and supply-side API integrations." crumbs={[{ label: "API Integrations" }]} />
      <StatGrid>
        <StatCard label="Total Integrations" value={fmt.num(all.length)} hint={`${all.filter((i) => i.type === "demand").length} demand • ${all.filter((i) => i.type === "supply").length} supply`} hintTone="plain" icon={<Icon name="fas fa-project-diagram" />} />
        <StatCard label="Active Integrations" value={fmt.num(active.length)} hint="Production operational" hintIcon="fas fa-circle" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="API Error Rate" value={fmt.pct(errRate, 1)} hint={errRate <= 2 ? "Within configured threshold" : "Above the 2% threshold"} hintTone={errRate <= 2 ? "green" : "red"} tone="warning" icon={<Icon name="fas fa-exclamation-triangle" />} />
        <StatCard label="Integrations Needing Attention" value={fmt.num(attention.length)} hint="Errors / degraded health" hintTone={attention.length ? "red" : "green"} tone="danger" icon={<Icon name="fas fa-heartbeat" />} />
      </StatGrid>

      <Card>
        <CardHeader icon={<Icon name="fas fa-plug" />} title="Integration Directory" description="Partner APIs, configuration, environment and technical health"
          actions={<>
            <ButtonLink href={`/api/export/integrations?${exportQs}`} variant="light" prefetch={false} className="mr-1"><Icon name="fas fa-download" /> Export</ButtonLink>
            {canDo(user.permissions, "API.Integration.Create") && <ButtonLink href="/integrations/new" className="rounded-[7px]"><Icon name="fas fa-plus" /> Add Integration</ButtonLink>}
          </>} />
        <FilterBar search="Search integration, partner, ID or owner..." searchLabel="Search Integration" filters={[
          { name: "type", label: "All Types", options: [{ value: "demand", label: "Demand" }, { value: "supply", label: "Supply" }] },
          { name: "env", label: "All Environments", options: [{ value: "production", label: "Production" }, { value: "sandbox", label: "Sandbox" }] },
          { name: "status", label: "All Statuses", options: opts(STATUS_LABEL) },
          { name: "health", label: "All Health", options: opts(HEALTH_LABEL) },
        ]} />
        <DataTable rows={shown} rowKey={(r) => r.id} empty={rows.length === all.length ? "No integrations yet." : "No matching integrations found"} columns={[
          { header: "Integration", cell: (r) => <Link href={`/integrations/health?id=${r.id}`} className="block"><div className="font-semibold text-primary">{r.name}</div><div>{r.code}</div></Link> },
          { header: "Partner", cell: (r) => <>{r.partner}<div className="mt-0.5 text-[10px] text-[#9ca3b2]">{r.partnerCode}</div></> },
          { header: "Type", cell: (r) => <TypeBadge>{r.type === "demand" ? "Demand" : "Supply"}</TypeBadge> },
          { header: "Environment", cell: (r) => <span className="capitalize">{r.environment}</span> },
          { header: "API Version", cell: (r) => r.apiVersion },
          { header: "Authentication", cell: (r) => r.authType },
          { header: "Status", cell: (r) => <StatusBadge value={r.status} label={STATUS_LABEL[r.status] ?? r.status} tone={STATUS_TONE[r.status as keyof typeof STATUS_TONE]} /> },
          { header: "Health", cell: (r) => <HealthStatus value={HEALTH_LABEL[r.health] ?? r.health} /> },
          { header: "Uptime", align: "right", cell: (r) => (r.successRate == null ? "—" : fmt.pct(r.successRate, 2)) },
          { header: "Avg Latency", align: "right", cell: (r) => (r.avgLatency == null ? "—" : `${Math.round(r.avgLatency)} ms`) },
          { header: "Error Rate", align: "right", cell: (r) => (r.errorRate == null ? "—" : <span className={r.errorRate > 2 ? "font-semibold text-[#d9534f]" : ""}>{fmt.pct(r.errorRate, 1)}</span>) },
          { header: "Last Successful Call", cell: (r) => (r.lastSuccessAt ? <>{fmt.date(r.lastSuccessAt)}<div className="mt-0.5 text-[10px] text-[#9ca3b2]">{fmt.ago(r.lastSuccessAt)}</div></> : "—") },
          { header: "Technical Owner", cell: (r) => r.owner },
          { header: "Action", align: "right", cell: (r) => (
            <RowMenu viewHref={`/integrations/health?id=${r.id}`} viewLabel="Integration Health" items={[
              { label: "Integration Health", href: `/integrations/health?id=${r.id}`, icon: "fas fa-heartbeat" },
              { label: "API Activity", href: `/integrations/activity?id=${r.id}`, icon: "fas fa-stream" },
              { label: "API Errors", href: `/integrations/errors?id=${r.id}`, icon: "fas fa-exclamation-circle" },
              { label: "Mapping", href: `/integrations/mapping?id=${r.id}`, icon: "fas fa-exchange-alt" },
              { label: "Authentication", href: `/integrations/authentication?id=${r.id}`, icon: "fas fa-key" },
            ]} />
          ) },
        ]} />
        <Pagination page={page} pageSize={limit} total={rows.length} searchParams={sp} entity="integrations" />
        <p className="px-4 pb-3 text-[11px] text-muted">Uptime, latency and error rate cover the last 30 days of API logs.</p>
      </Card>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader icon={<Icon name="fas fa-chart-pie" />} title="Integration Health Overview" description="Operational status distribution" />
          <div className="p-4"><DonutChartBox data={health} height={240} /></div>
        </Card>
        <Card>
          <CardHeader icon={<Icon name="fas fa-exclamation-triangle" />} iconTone="red" title="Integrations Requiring Attention" description="Current technical exceptions" />
          <ul className="divide-y divide-[#eef1f5]">
            {!attention.length && <li className="px-4 py-3 text-xs text-[#17815b]"><Icon name="fas fa-check-circle" className="mr-1" />No integrations need attention.</li>}
            {attention.map((i) => (
              <li key={i.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0"><Link href={`/integrations/health?id=${i.id}`} className="text-xs font-semibold text-primary hover:text-gold">{i.name}</Link><div className="text-[11px] text-[#8d95a7]">{i.code} • {i.reason}</div></div>
                <StatusBadge value={i.critical ? "closed" : "paused"} label={i.critical ? "Critical" : "Warning"} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
