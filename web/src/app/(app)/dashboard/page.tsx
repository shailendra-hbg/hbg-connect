import Link from "next/link";
import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { dashboardData, PERIODS, readFilters } from "@/lib/dashboard";
import { flat, type SP } from "@/lib/query";
import { fmt, cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Table } from "@/components/ui/table";
import { Pill, type PillTone } from "@/components/ui/badge";
import { DashboardTabs } from "./dashboard-tabs";
import { DashboardFilterBar, ErrorRateChart, LatencyChart, PanelHead, RequestVolumeChart, TinyTrend } from "./widgets";

export const metadata: Metadata = { title: "Dashboard" };

/* ---------- pieces of dashboard.php ---------- */

/** .card.payslip-card.flex-fill.p-2 */
const Panel = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <div className={cn("mb-[10px] min-w-0 flex-1 rounded-[6px] bg-white p-2 shadow-card", className)}>{children}</div>
);

/** Bootstrap .row / .col-* with 7.5px gutters */
const Row = ({ children }: { children: React.ReactNode }) => <div className="-mx-[7.5px] flex flex-wrap">{children}</div>;
const Col = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <div className={cn("relative flex w-full px-[7.5px]", className)}>{children}</div>
);

const ICON_BG = {
  primary: "bg-primary text-white", success: "bg-[#28a745] text-white", warning: "bg-[#ffc107] text-[#1f2d3d]", danger: "bg-[#dc3545] text-white",
  info: "bg-[#17a2b8] text-white", purple: "bg-[#6f42c1] text-white", orange: "bg-[#fd7e14] text-[#1f2d3d]", pink: "bg-[#e83e8c] text-white",
};

/** .info-box inside a KPI card; `better` says which direction is good for the change arrow */
function InfoBox({ icon, bg, label, value, change, better = "up", note }: {
  icon: string; bg: keyof typeof ICON_BG; label: string; value: React.ReactNode; change?: number; better?: "up" | "down"; note?: React.ReactNode;
}) {
  const good = change === undefined || change === 0 || (change > 0) === (better === "up");
  return (
    <Col className="flex-[1_1_0px] max-w-full">
      <Panel>
        <div className="flex">
          <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg text-[.7rem] shadow-[0_1px_3px_rgba(0,0,0,.12),0_1px_2px_rgba(0,0,0,.24)]", ICON_BG[bg])}>
            <Icon name={icon} />
          </span>
          <div className="flex min-w-0 flex-col pl-[15px] pr-2.5 text-[11px] font-semibold">
            <span className="whitespace-nowrap text-primary">{label}</span>
            <span className="text-[14px] font-bold text-primary">{value}</span>
            {note ?? (change !== undefined && (
              <span className={good ? "text-[#49ae9c]" : "text-[#d9534f]"}>
                <Icon name={change >= 0 ? "fas fa-arrow-up" : "fas fa-arrow-down"} /> {Math.abs(change).toFixed(2)}%
              </span>
            ))}
          </div>
        </div>
      </Panel>
    </Col>
  );
}

const HEALTH: Record<string, [PillTone, string]> = { healthy: ["success", "Healthy"], degraded: ["warning", "Degraded"], down: ["danger", "Failed"] };

const ViewAll = ({ href }: { href: string }) => <Link href={href} className="text-xs text-primary hover:text-gold">View All</Link>;
const PartnerLink = ({ href, children }: { href: string | null; children: React.ReactNode }) => (href ? <Link href={href}>{children}</Link> : <>{children}</>);

/** .metric-row of four .metric blocks */
function Metrics({ items }: { items: { label: string; value: React.ReactNode; change: React.ReactNode; tone: "green" | "red" | "blue"; icon?: string }[] }) {
  const tone = { green: "text-[#0ca368]", red: "text-[#ef3340]", blue: "text-[#d9a800]" };
  return (
    <div className="grid grid-cols-4 gap-[7px] p-1">
      {items.map((m) => (
        <div key={m.label} className="min-w-0">
          <div className="mb-0.5 whitespace-nowrap text-[9px] text-[#90969f]">{m.label}</div>
          <div className="my-[3px] text-[17px] font-bold leading-[1.15] text-primary">{m.value}</div>
          <div className={cn("text-[10px] font-medium", tone[m.tone])}>{m.icon && <><Icon name={m.icon} /> </>}{m.change}</div>
        </div>
      ))}
    </div>
  );
}

const pad2 = (n: number) => (n < 10 ? `0${n}` : String(n));
const share = (n: number, of: number) => fmt.pct(of ? (n / of) * 100 : 0);
const SEVERITY: Record<string, string> = { critical: "text-[#d9534f]", high: "text-[#e3b10e]", medium: "text-[#17a2b8]", low: "text-[#6c757d]" };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default async function DashboardPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("dashboard");
  const filters = readFilters(flat(await searchParams));
  const d = await dashboardData(filters);
  const k = d.kpis;

  const exportRows = [
    ["Metric", "Value"],
    ["Period", PERIODS.find(([p]) => p === filters.period)?.[1] ?? `${filters.from} to ${filters.to}`],
    ["Active Integrations", String(k.active)], ["Healthy Integrations", String(k.healthy)], ["Degraded Integrations", String(k.degraded)], ["Failed Integrations", String(k.failed)],
    ["Total API Requests", String(k.requests)], ["Error Rate %", k.errorRate.toFixed(2)], ["P95 Latency ms", String(k.p95)],
    ["Authentication Failures", String(k.authFailures)], ["Mapping Errors", String(k.mappingErrors)], ["Failed Webhooks", String(k.failedHooks)],
    [], ["Partner", "Type", "Environment", "Status", "Success Rate %", "P95 Latency ms", "Last Success", "Last Error"],
    ...d.health.map((h) => [h.partner, h.type, h.environment, h.health, h.successRate?.toFixed(2) ?? "", String(h.p95 ?? ""), h.lastSuccess, h.lastError]),
  ];

  return (
    <>
      <DashboardTabs active="/dashboard" />
      <DashboardFilterBar periods={PERIODS.map(([value, label]) => ({ value, label }))} partners={d.options.partners} endpoints={d.options.endpoints} exportRows={exportRows} />

      <Row>
        <InfoBox icon="fas fa-link" bg="primary" label="Active Integrations" value={pad2(k.active)} note={<span className="text-[#49ae9c]"><Icon name="fas fa-circle" /> {share(k.healthy, k.active)} healthy</span>} />
        <InfoBox icon="fa fa-check" bg="success" label="Healthy Integrations" value={pad2(k.healthy)} note={<span className="text-[#49ae9c]"><Icon name="fas fa-circle" /> {share(k.healthy, k.active)} of active</span>} />
        <InfoBox icon="fas fa-exclamation-triangle" bg="warning" label="Degraded Integrations" value={pad2(k.degraded)} note={<span className={k.degraded ? "text-[#d9534f]" : "text-[#49ae9c]"}><Icon name="fas fa-circle" /> {share(k.degraded, k.active)} of active</span>} />
        <InfoBox icon="fas fa-times" bg="danger" label="Failed Integrations" value={pad2(k.failed)} note={<span className={k.failed ? "text-[#d9534f]" : "text-[#49ae9c]"}><Icon name="fas fa-circle" /> {share(k.failed, k.active)} of active</span>} />
        <InfoBox icon="fa fa-layer-group" bg="info" label="Total API Requests" value={fmt.compact(k.requests)} change={k.requestsChange} />
        <InfoBox icon="fas fa-exclamation-triangle" bg="danger" label="Error Rate" value={fmt.pct(k.errorRate, 2)} change={k.errorRateChange} better="down" />
        <InfoBox icon="fas fa-clock" bg="purple" label="P95 Latency" value={fmt.ms(k.p95)} change={k.p95Change} better="down" />
        <InfoBox icon="fas fa-lock" bg="orange" label="Authentication Failures" value={fmt.num(k.authFailures)} change={k.authChange} better="down" />
        <InfoBox icon="fas fa-file-alt" bg="info" label="Mapping Errors" value={fmt.num(k.mappingErrors)} change={k.mappingChange} better="down" />
        <InfoBox icon="fas fa-project-diagram" bg="pink" label="Failed Webhooks" value={pad2(k.failedHooks)} change={k.failedHooksChange} better="down" />
      </Row>

      <Row>
        <Col className="lg:w-1/2 xl:w-1/3">
          <Panel><RequestVolumeChart series={{ hourly: d.charts.hourly, daily: d.charts.daily, weekly: d.charts.weekly }} /></Panel>
        </Col>
        <Col className="lg:w-1/2 xl:w-1/3">
          <Panel><ErrorRateChart series={{ hourly: d.charts.hourly, daily: d.charts.daily, weekly: d.charts.weekly }} /></Panel>
        </Col>
        <Col className="lg:w-1/2 xl:w-1/3">
          <Panel><LatencyChart series={d.charts.latency} /></Panel>
        </Col>

        <Col className="xl:w-1/2">
          <Panel>
            <PanelHead icon="fas fa-life-ring" title="Integration Health"><ViewAll href="/integrations/health" /></PanelHead>
            <Table variant="dashboard">
              <thead><tr><th>#</th><th>Partner</th><th>Type</th><th>Environment</th><th>Status</th><th>Success Rate</th><th>P95 Latency</th><th>Last Success</th><th>Last Error</th></tr></thead>
              <tbody>
                {d.health.length === 0 && <tr><td colSpan={9} className="dt-empty">No integrations match the filters.</td></tr>}
                {d.health.map((h, i) => {
                  const [tone, label] = HEALTH[h.health] ?? ["info", cap(h.health)];
                  return (
                    <tr key={h.id}>
                      <td>{i + 1}</td>
                      <td><PartnerLink href={h.href}>{h.partner}</PartnerLink></td>
                      <td>{cap(h.type)}</td>
                      <td>{cap(h.environment)}</td>
                      <td><Pill tone={tone} dot>{label}</Pill></td>
                      <td>{fmt.pct(h.successRate, 2)}</td>
                      <td>{fmt.ms(h.p95)}</td>
                      <td>{h.lastSuccess}</td>
                      <td className={h.health === "down" && h.lastError !== "-" ? "!text-[#ef3340]" : undefined}>{h.lastError}</td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </Panel>
        </Col>
        <Col className="xl:w-1/2">
          <Panel>
            <PanelHead icon="fas fa-th-large" title="Top API Errors"><ViewAll href="/integrations/errors" /></PanelHead>
            <Table variant="dashboard">
              <thead><tr><th>#</th><th>Error Type</th><th>Count</th><th>% of Total</th><th>Trend</th><th>Top Partner</th></tr></thead>
              <tbody>
                {d.topErrors.length === 0 && <tr><td colSpan={6} className="dt-empty">No API errors in this period.</td></tr>}
                {d.topErrors.map((e, i) => (
                  <tr key={e.type}>
                    <td>{i + 1}</td><td>{e.type}</td><td>{fmt.num(e.count)}</td><td>{fmt.pct(e.share)}</td>
                    <td><TinyTrend values={e.trend} /></td><td>{e.topPartner}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Panel>
        </Col>

        <Col className="lg:w-1/2 xl:w-1/3">
          <Panel>
            <PanelHead icon="fas fa-user-cog" title="Webhook / Postback Delivery"><ViewAll href="/integrations/webhooks" /></PanelHead>
            <Metrics items={[
              { label: "Total Webhooks", value: fmt.num(d.webhook.total), change: `${Math.abs(d.webhook.totalChange).toFixed(1)}%`, tone: "green", icon: d.webhook.totalChange >= 0 ? "fas fa-arrow-up" : "fas fa-arrow-down" },
              { label: "Delivered", value: fmt.num(d.webhook.delivered), change: share(d.webhook.delivered, d.webhook.total), tone: "green", icon: "fas fa-circle" },
              { label: "Failed", value: fmt.num(d.webhook.failed), change: share(d.webhook.failed, d.webhook.total), tone: "red", icon: "fas fa-dot-circle" },
              { label: "Pending Retry", value: fmt.num(d.webhook.pending), change: share(d.webhook.pending, d.webhook.total), tone: "red", icon: "fas fa-dot-circle" },
            ]} />
          </Panel>
        </Col>
        <Col className="lg:w-1/2 xl:w-1/3">
          <Panel>
            <PanelHead icon="fas fa-lock" title="Authentication Status"><ViewAll href="/integrations/authentication" /></PanelHead>
            <Metrics items={[
              { label: "Successful Auth", value: fmt.compact(d.auth.ok), change: share(d.auth.ok, d.auth.total), tone: "green", icon: "fas fa-circle" },
              { label: "Failed Auth", value: fmt.num(d.auth.failed), change: share(d.auth.failed, d.auth.total), tone: "red", icon: "fas fa-arrow-down" },
              { label: "Expired Tokens", value: fmt.num(d.auth.expired), change: d.auth.expired ? "Renew" : "0.0%", tone: d.auth.expired ? "red" : "green", icon: "fas fa-circle" },
              { label: "Expiring Soon", value: fmt.num(d.auth.expiring), change: <Link href="/integrations/authentication" className="underline">View</Link>, tone: "blue", icon: "fas fa-dot-circle" },
            ]} />
          </Panel>
        </Col>
        <Col className="lg:w-1/2 xl:w-1/3">
          <Panel>
            <PanelHead icon="fas fa-file-alt" title="Mapping Status"><ViewAll href="/integrations/mapping" /></PanelHead>
            <Metrics items={[
              { label: "Mapped Fields", value: fmt.num(d.mapping.mapped), change: share(d.mapping.mapped, d.mapping.total), tone: "green", icon: "fas fa-circle" },
              { label: "Unmapped Fields", value: fmt.num(d.mapping.unmapped), change: share(d.mapping.unmapped, d.mapping.total), tone: "red", icon: "fas fa-circle" },
              { label: "New Values (24h)", value: fmt.num(d.mapping.newValues), change: <Link href="/integrations/mapping" className="underline">Review</Link>, tone: "blue" },
              { label: "Mapping Errors", value: fmt.num(d.mapping.errors), change: `${Math.abs(d.mapping.errorsChange).toFixed(1)}%`, tone: d.mapping.errorsChange > 0 ? "red" : "green", icon: d.mapping.errorsChange >= 0 ? "fas fa-arrow-up" : "fas fa-arrow-down" },
            ]} />
          </Panel>
        </Col>

        <Col className="xl:w-1/2">
          <Panel>
            <PanelHead icon="fas fa-exclamation-triangle" title={<>Critical Alerts <span>({d.critical.length})</span></>} />
            <Table variant="dashboard">
              <thead><tr><th>Time</th><th>Severity</th><th>Integration</th><th>Issue</th><th>Message</th><th>Status</th><th>Owner</th></tr></thead>
              <tbody>
                {d.critical.length === 0 && <tr><td colSpan={7} className="dt-empty">No open alerts.</td></tr>}
                {d.critical.slice(0, 6).map((a) => (
                  <tr key={a.id}>
                    <td>{a.createdAt.toTimeString().slice(0, 5)}</td>
                    <td><span className={SEVERITY[a.severity]}><Icon name="fas fa-exclamation-triangle" /> {cap(a.severity)}</span></td>
                    <td>{a.integration ? <PartnerLink href={a.href}>{a.integration}</PartnerLink> : "-"}</td>
                    <td>{a.title}</td>
                    <td>{a.message}</td>
                    <td><Pill tone={a.status === "open" ? "danger" : "info"}>{cap(a.status)}</Pill></td>
                    <td>{a.owner ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Panel>
        </Col>
        <Col className="xl:w-1/2">
          <Panel>
            <PanelHead icon="fas fa-clock" title="Recent API Activity"><ViewAll href="/integrations/activity" /></PanelHead>
            <Table variant="dashboard">
              <thead><tr><th>Time</th><th>Event</th><th>Integration</th><th>Endpoint</th><th>Status</th><th>Response Time</th></tr></thead>
              <tbody>
                {d.recent.length === 0 && <tr><td colSpan={6} className="dt-empty">No API activity in this period.</td></tr>}
                {d.recent.map((r, i) => (
                  <tr key={i}>
                    <td>{r.time}</td><td>{r.event}</td>
                    <td><PartnerLink href={r.href}>{r.partner}</PartnerLink></td>
                    <td>{r.endpoint}</td>
                    <td>{r.ok ? <Pill tone="success" dot>Success</Pill> : <Pill tone="danger" dot>Failed</Pill>}</td>
                    <td>{r.ms == null ? "-" : fmt.ms(r.ms)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Panel>
        </Col>
      </Row>
    </>
  );
}
