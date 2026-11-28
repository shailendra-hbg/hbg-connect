import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { loadAlerts } from "@/lib/alerts";
import { ALERT_SEVERITIES, ALERT_STATUS_FILTER, ALERT_TYPES, SEV_LABEL, STATUS_LABEL } from "@/config/alerts";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PagedTable } from "@/components/client-pagination";
import { AlertActions, AlertProvider, SEV_TONE, STATE_TONE } from "../alert-center";

export const metadata: Metadata = { title: "Critical Alerts" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2";
const stamp = (d: Date) => d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/* critical-alerts.php: Alert Center */
export default async function CriticalAlerts({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("alerts");
  const sp = flat(await searchParams);
  const d = await loadAlerts(sp);
  const k = d.kpi;
  const qs = new URLSearchParams(Object.entries(sp).filter(([key, v]) => v && key !== "id") as [string, string][]);
  const view = d.rows.map((a) => ({ ...a, raised: a.raised.toISOString(), ackAt: a.ackAt?.toISOString() ?? null, resolvedAt: a.resolvedAt?.toISOString() ?? null, activity: a.activity.map((x) => ({ ...x, at: x.at.toISOString() })) }));

  return (
    <AlertProvider alerts={view} owners={d.owners} canEdit={canDo(user.permissions, "Alert.Edit")} initialId={Number(sp.id) || undefined}>
      <PageHeader title="Critical Alerts" crumbs={[{ label: "Alerts & Exceptions" }, { label: "Critical Alerts" }]}
        actions={<div className="flex gap-2">
          <ButtonLink href={`/api/export/alerts?${qs}`} variant="light" size="sm" prefetch={false}><Icon name="fas fa-download" className="mr-1" />CSV</ButtonLink>
          <ButtonLink href="/alerts/history" variant="light" size="sm"><Icon name="fas fa-history" className="mr-1" />Alert History</ButtonLink>
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Critical" value={k.critical} hint="Open and acknowledged" hintTone={k.critical ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-radiation" />} />
        <StatCard label="High" value={k.high} hint="Open and acknowledged" hintTone="plain" tone="warning" icon={<Icon name="fas fa-exclamation-triangle" />} />
        <StatCard label="Not Acknowledged" value={k.notAck} hint="Waiting for an owner" hintTone={k.notAck ? "red" : "plain"} tone="info" icon={<Icon name="far fa-bell" />} />
        <StatCard label="Resolved, Last 7 Days" value={k.resolved7} hint="Closed with a resolution note" hintTone="green" tone="success" icon={<Icon name="fas fa-check-circle" />} />
      </div>

      <Card>
        <CardHeader title="Alert Center" description="Open alerts across APIs, projects, quotas, suppliers and finance, most severe first" icon={<Icon name="fas fa-bell" />} iconTone="red" />
        <FilterBar search={false} filters={[
          { name: "severity", label: "All Severities", options: ALERT_SEVERITIES.map((s) => ({ value: s, label: SEV_LABEL[s] })) },
          { name: "type", label: "All Alert Types", options: ALERT_TYPES.map((t) => ({ value: t, label: t })) },
          { name: "status", label: "Open and Acknowledged", options: ALERT_STATUS_FILTER },
          { name: "owner", label: "All Owners", options: d.owners.map((o) => ({ value: String(o.id), label: o.name })) },
        ]} />
        <PagedTable colSpan={7} entity="alerts" empty="No alerts match the selected filters."
          head={<thead><tr className="bg-[#f7f9fc]">{["Severity", "Alert", "Entity", "Raised", "Owner", "Status", "Actions"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>}
          rows={d.rows.map((a) => (
            <tr key={a.id} className="text-xs">
              <td className={td}><StatusBadge value={a.severity} label={SEV_LABEL[a.severity]} tone={SEV_TONE[a.severity]} /></td>
              <td className={td}><div className="font-semibold text-primary">{a.title}</div><div className="text-[11px] text-[#8d95a7]">{a.ref} • {a.type} • {a.rule}</div></td>
              <td className={td}><div>{a.entity}</div><div className="text-[11px] text-[#8d95a7]">{a.entityRef}</div></td>
              <td className={`${td} whitespace-nowrap`}>{stamp(a.raised)}</td>
              <td className={td}><div>{a.owner}</div><div className="text-[11px] text-[#8d95a7]">{a.team}</div></td>
              <td className={td}><StatusBadge value={a.status} label={STATUS_LABEL[a.status]} tone={STATE_TONE[a.status]} />
                <div className="mt-0.5 text-[11px] text-[#8d95a7]">{a.status === "open" ? "Not acknowledged" : a.status === "acknowledged" ? `by ${a.ackBy}` : `by ${a.resolvedBy}`}</div></td>
              <td className={`${td} whitespace-nowrap text-right`}><AlertActions a={{ id: a.id, status: a.status, link: a.link, entityRef: a.entityRef }} /></td>
            </tr>
          ))} />
      </Card>
    </AlertProvider>
  );
}
