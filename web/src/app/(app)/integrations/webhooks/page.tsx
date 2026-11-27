import { Fragment } from "react";
import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { fmt } from "@/lib/utils";
import { HEALTH_RANGES } from "@/lib/integration-health";
import { loadWebhooks } from "@/lib/webhooks";
import { WH_DIRECTIONS, WH_EVENTS, WH_STATUSES, WH_STRATEGIES, authLabel } from "@/config/webhooks";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { DonutChartBox, LineChartBox } from "@/components/charts";
import { PagedTable } from "@/components/client-pagination";
import { DeliveryDetailButton, TestWebhookButton, WebhookFormButton } from "./webhook-dialogs";

export const metadata: Metadata = { title: "Webhooks / Postbacks" };

const compact = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : String(n));
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2";
const head = (cols: string[], right: number[] = []) => <thead><tr className="bg-[#f7f9fc]">{cols.map((c, i) => <th key={c} className={`${th} ${right.includes(i) ? "text-right" : ""}`}>{c}</th>)}</tr></thead>;
const RESULT_TONE: Record<string, "success" | "warning" | "danger"> = { Success: "success", "Pending Retry": "warning", Failed: "danger" };
const Dir = ({ v }: { v: string }) => <span className={`inline-flex items-center gap-1 text-[11px] font-semibold ${v === "incoming" ? "text-[#2a9d88]" : "text-[#3f4bb0]"}`}><Icon name={v === "incoming" ? "fas fa-arrow-down" : "fas fa-arrow-up"} />{v === "incoming" ? "Incoming" : "Outgoing"}</span>;

/* webhooks-postbacks.php: Webhook & Postback Management */
export default async function Webhooks({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("integrations");
  const sp = flat(await searchParams);
  const d = await loadWebhooks(sp);
  const k = d.kpi;
  const canCreate = canDo(user.permissions, "API.Integration.Create"), canEdit = canDo(user.permissions, "API.Integration.Edit");
  const qs = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]);

  return (
    <>
      <PageHeader title="Webhooks / Postbacks" crumbs={[{ label: "API Integrations", href: "/integrations" }, { label: "Webhooks / Postbacks" }]} />
      <Card className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <div className="flex items-center gap-2 text-[16px] font-semibold text-primary">Webhook &amp; Postback Management <StatusBadge value="live" label="Monitoring Active" /></div>
            <p className="text-[11px] text-[#969daf]">Incoming &amp; Outgoing Events • Delivery Attempts • Retries • Technical Monitoring</p>
          </div>
          <div className="flex gap-2">
            <ButtonLink href={`/integrations/webhooks?${qs}`} variant="light" size="sm"><Icon name="fas fa-sync-alt" className="mr-1" />Refresh</ButtonLink>
            <ButtonLink href={`/api/export/webhooks?${qs}`} variant="light" size="sm" prefetch={false}><Icon name="fas fa-download" className="mr-1" />Export</ButtonLink>
            {canCreate && <WebhookFormButton integrations={d.integrations} />}
          </div>
        </div>
        <FilterBar search="Search webhooks..." filters={[
          { name: "id", label: "All Integrations", options: d.integrations.map((i) => ({ value: String(i.id), label: i.name })) },
          { name: "direction", label: "All Directions", options: WH_DIRECTIONS },
          { name: "event", label: "All Events", options: WH_EVENTS.map((e) => ({ value: e, label: e })) },
          { name: "cstatus", label: "All Statuses", options: WH_STATUSES },
          { name: "result", label: "All Results", options: ["Success", "Failed", "Pending Retry"].map((r) => ({ value: r, label: r })) },
          { name: "range", label: "Last 30 Days", placeholder: "Last 30 Days", options: HEALTH_RANGES.filter((r) => r.value !== "30"), dateRange: true },
        ]} />
      </Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active Webhooks" value={k.active} hint={`${k.outgoing} outgoing • ${k.incoming} incoming`} hintTone="plain" icon={<Icon name="fas fa-link" />} />
        <StatCard label="Delivery Attempts" value={compact(k.attempts)} hint="Selected reporting period" hintTone="plain" tone="info" icon={<Icon name="fas fa-paper-plane" />} />
        <StatCard label="Successful Deliveries" value={k.successRate == null ? "—" : fmt.pct(k.successRate, 1)} hint={`${compact(k.okAttempts)} successful attempts`} hintTone="green" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Failed Deliveries" value={compact(k.failed)} hint={`${k.pending} awaiting retry`} hintTone={k.failed ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-times-circle" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Webhook Delivery Trend" description="Successful and failed delivery attempts" icon={<Icon name="fas fa-chart-line" />} />
          <div className="p-4"><LineChartBox data={d.trend} x="label" height={260} series={[{ key: "success", label: "Successful", color: "#49ae9c" }, { key: "failed", label: "Failed", color: "#e05260" }]} /></div>
        </Card>
        <Card>
          <CardHeader title="Delivery Status" description="Attempt distribution" icon={<Icon name="fas fa-chart-pie" />} />
          <div className="p-4"><DonutChartBox data={d.status} height={220} />
            <ul className="mt-3 grid gap-1 text-xs">{d.status.map((h) => <li key={h.name} className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: h.color }} />{h.name}<b className="ml-auto">{k.attempts ? fmt.pct((h.value / k.attempts) * 100, 1) : "—"}</b></li>)}</ul>
          </div>
        </Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Webhook Configurations" description="Event subscriptions, delivery endpoints and retry policies" icon={<Icon name="fas fa-cogs" />} actions={<span className="text-[11px] text-[#8d95a7]">Configuration Directory</span>} />
        <PagedTable colSpan={11} entity="webhooks" empty="No matching webhook configurations found"
          head={head(["Webhook", "Integration", "Direction", "Event Type", "Endpoint URL", "Authentication", "Retry Policy", "Timeout", "Status", "Last Delivery", "Action"])}
          rows={d.rows.map((r) => (
            <tr key={r.id} className="text-xs">
              <td className={td}><div className="font-semibold text-primary">{r.name}</div><div className="text-[11px] text-[#8d95a7]">{r.ref}</div></td>
              <td className={td}><div>{r.integration}</div><div className="text-[11px] text-[#8d95a7]">{r.code}</div></td>
              <td className={td}><Dir v={r.direction} /></td><td className={td}>{r.eventType}</td>
              <td className={`${td} max-w-56 truncate font-mono text-[11px]`} title={r.url}>{r.url}</td><td className={td}>{authLabel(r.security)}</td>
              <td className={td}>{r.direction === "incoming" ? "Partner managed" : r.retryStrategy === "none" || !r.retries ? "No retry" : `${r.retries} attempts / ${WH_STRATEGIES.find((s) => s.value === r.retryStrategy)?.label.split(" ")[0].toLowerCase()}`}</td>
              <td className={td}>{r.timeoutSec} sec</td>
              <td className={td}><StatusBadge value={r.status === "testing" ? "testing" : r.status} label={WH_STATUSES.find((s) => s.value === r.status)?.label ?? r.status} /></td>
              <td className={td}>{r.last ? <><StatusBadge value={r.last.result} label={r.last.result} tone={RESULT_TONE[r.last.result]} /><div className="mt-0.5 text-[11px] text-[#8d95a7]">{fmt.dateTime(r.last.at)}</div></> : <span className="text-[#8d95a7]">Not attempted</span>}</td>
              <td className={`${td} whitespace-nowrap text-right`}><span className="inline-flex gap-1">{canEdit && <WebhookFormButton row={r} integrations={d.integrations} />}<TestWebhookButton row={r} /></span></td>
            </tr>
          ))} />
      </Card>

      <Card className="mb-4">
        <CardHeader title="Webhook Delivery Log" description="Individual delivery attempts, response codes and retry history" icon={<Icon name="fas fa-stream" />} actions={<span className="text-[11px] text-[#8d95a7]">Latest attempts</span>} />
        <PagedTable colSpan={11} entity="deliveries" empty="No matching delivery attempts found"
          head={head(["Delivery ID", "Webhook", "Direction", "Event", "Attempt Time", "HTTP Code", "Latency", "Retry", "Result", "Correlation ID", "Action"], [6])}
          rows={d.log.map((r) => (
            <tr key={r.id} className="text-xs">
              <td className={td}><div className="font-mono text-[11px] font-semibold text-primary">{r.ref}</div><div className="text-[11px] text-[#8d95a7]">Attempt ATT-{String(r.attempt).padStart(3, "0")}</div></td>
              <td className={td}><div>{r.webhook}</div><div className="text-[11px] text-[#8d95a7]">{r.whRef}</div></td>
              <td className={td}><Dir v={r.direction} /></td><td className={td}>{r.event}</td><td className={`${td} whitespace-nowrap`}>{fmt.dateTime(r.at)}</td>
              <td className={td}>{r.code ?? "—"}</td><td className={`${td} text-right`}>{r.latency == null ? "—" : `${fmt.num(r.latency)} ms`}</td><td className={td}>{r.retry} / {r.maxRetry}</td>
              <td className={td}><StatusBadge value={r.result} label={r.result} tone={RESULT_TONE[r.result]} /></td><td className={`${td} font-mono text-[11px]`}>{r.correlation}</td>
              <td className={`${td} text-right`}><DeliveryDetailButton d={{ ...r, at: r.at.toISOString() }} /></td>
            </tr>
          ))} />
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Delivery Exceptions" description="Failures and retry conditions requiring attention" icon={<Icon name="fas fa-exclamation-circle" />} iconTone="red" />
          <ul className="divide-y divide-[#eef1f5]">
            {!d.exceptions.length && <li className="px-4 py-3 text-xs text-[#17815b]"><Icon name="fas fa-check-circle" className="mr-1" />No delivery exceptions.</li>}
            {d.exceptions.map((x) => (
              <li key={x.key} className="flex items-start justify-between gap-3 px-4 py-3">
                <div className="min-w-0 text-xs"><div className="font-semibold text-primary">{x.title}</div><div className="text-[#657087]">{x.message}</div><div className="text-[11px] text-[#8d95a7]">{x.ref}</div></div>
                <StatusBadge value={x.severity === "High" ? "high" : "medium"} label={x.severity} />
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader title="Delivery Controls" description="Governance and operational safeguards" icon={<Icon name="fas fa-shield-alt" />} />
          <dl className="grid grid-cols-[1fr_auto] gap-y-2 p-4 text-xs">
            {[["Delivery Attempt Logging", "Enabled"], ["Correlation ID Tracking", "Enabled"], ["Credential Masking", "Required"], ["Retry Backoff", "Configurable"], ["Duplicate Delivery Protection", "Idempotency Key"], ["Manual Retry", "Controlled"]].map(([a, b]) => <Fragment key={a}><dt className="text-[#657087]">{a}</dt><dd className="font-semibold">{b}</dd></Fragment>)}
          </dl>
          <p className="mx-4 mb-4 rounded-md bg-[#fff8e6] p-2 text-[11px] text-[#8a6d1f]"><Icon name="fas fa-info-circle" className="mr-1" />Retrying an outgoing postback must not create a duplicate financial transaction or modify a finalized respondent outcome.</p>
        </Card>
      </div>
    </>
  );
}
