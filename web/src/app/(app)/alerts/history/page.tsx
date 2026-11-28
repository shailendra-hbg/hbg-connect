import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { flat, type SP } from "@/lib/query";
import { fmt } from "@/lib/utils";
import { loadAlertHistory } from "@/lib/alert-history";
import { ALERT_TYPES, SEV_LABEL } from "@/config/alerts";
import { spanText } from "@/config/allocation-exceptions";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PagedTable } from "@/components/client-pagination";
import { BarChartBox } from "@/components/charts";
import { HistOpen, HistProvider } from "./history-modal";

export const metadata: Metadata = { title: "Alert History" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const SEV_TONE: Record<string, "danger" | "warning" | "info" | "neutral"> = { critical: "danger", high: "warning", medium: "info", low: "neutral" };
const SEV_COLOR: Record<string, string> = { critical: "#a33b3b", high: "#e07b39", medium: "#e9b949", low: "#9aa5b1" };
const OUTCOME: Record<string, [string, "success" | "neutral" | "info"]> = { person: ["Resolved", "success"], system: ["Cleared", "neutral"], active: ["Active", "info"] };
const span = (m: number | null) => (m == null ? "-" : spanText(m));
const stamp = (d: Date) => d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined>) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();

/* alert-history.php: Alert History */
export default async function AlertHistory({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("alerts");
  const sp = flat(await searchParams);
  const d = await loadAlertHistory(sp);
  const k = d.kpi, pl = `Last ${d.period} days`;
  const view = d.rows.map((a) => ({
    id: a.id, ref: a.ref, title: a.title, type: a.type, rule: a.rule, message: a.message, severity: a.severity, status: a.status, outcome: a.outcome, entity: a.entity, entityRef: a.entityRef, link: a.link,
    owner: a.owner, team: a.team, raised: a.raised.toISOString(), ackBy: a.ackBy, ackAt: a.ackAt?.toISOString() ?? null, toAck: a.toAck, resolvedBy: a.resolvedBy, resolvedAt: a.resolvedAt?.toISOString() ?? null, toRes: a.toRes,
    channels: a.channels, activity: a.activity.map((x) => ({ ...x, at: x.at.toISOString() })),
  }));
  const initial = sp.id ? d.rows.find((a) => a.ref === sp.id || String(a.id) === sp.id)?.id : undefined;

  return (
    <HistProvider rows={view} initial={initial}>
      <PageHeader title="Alert History" crumbs={[{ label: "Alerts & Exceptions" }, { label: "Alert History" }]}
        description={`Every alert raised by the alert rules, open and closed. Data to ${fmt.dateTime(new Date())}.`}
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb]">
            {[7, 30, 90].map((p) => <Link key={p} href={`/alerts/history?${qs(sp, { period: p === 90 ? undefined : String(p) })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.period === p ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{p} Days</Link>)}
          </div>
          <ButtonLink href={`/api/export/alert-history?${qs(sp, {})}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />CSV</ButtonLink>
          <ButtonLink href="/alerts/critical" variant="light" size="sm"><Icon name="fas fa-bell" className="mr-1" />Critical Alerts</ButtonLink>
        </div>} />

      <Card className="mb-4">
        <FilterBar search={false} filters={[
          { name: "type", label: "Type", placeholder: "All Alert Types", options: ALERT_TYPES.map((t) => ({ value: t, label: `${t} alerts` })) },
          { name: "severity", label: "Severity", placeholder: "All Severities", options: d.severities.map((s) => ({ value: s, label: SEV_LABEL[s] })) },
          { name: "owner", label: "Owner", placeholder: "All Owners", options: d.owners },
          { name: "outcome", label: "Outcome", placeholder: "Any Outcome", options: [{ value: "person", label: "Resolved by a person" }, { value: "system", label: "Cleared by the system" }, { value: "active", label: "Still open" }] },
        ]} />
      </Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Alerts Raised" value={k.raised} hint={`${k.critical} critical${k.prev != null ? ` • ${k.prev} in the ${d.period} days before` : ""}`} hintTone="plain" tone="danger" icon={<Icon name="fas fa-bell" />} />
        <StatCard label="Time to Acknowledge" value={span(k.toAck)} hint={k.waiting ? `${k.waiting} not acknowledged yet` : "all acknowledged or cleared"} hintTone={k.waiting ? "red" : "plain"} tone="warning" icon={<Icon name="far fa-eye" />} />
        <StatCard label="Time to Resolve" value={span(k.toRes)} hint={k.open ? `${k.open} still open` : "all resolved"} hintTone="plain" tone="info" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Cleared by the System" value={k.sysPct == null ? "-" : `${k.sysPct}%`} hint={`${k.sys} of ${k.resolved} resolved alerts`} hintTone="plain" tone="purple" icon={<Icon name="fas fa-robot" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Alerts Raised by Week" description={`${pl}, ${d.period === 7 ? "by day" : "by week"} and severity.`} icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4"><BarChartBox data={d.weeks} x="label" stacked series={d.severities.map((s) => ({ key: s, label: SEV_LABEL[s], color: SEV_COLOR[s] }))} /></div>
        </Card>
        <Card>
          <CardHeader title="Median Time to Resolve by Type" description={`${pl}. Median time from raised to resolved, for alerts a person resolved.`} icon={<Icon name="far fa-clock" />} />
          <div className="p-4">{d.byType.length ? <BarChartBox data={d.byType} x="type" horizontal series={[{ key: "hours", label: "Median to resolve (h)", color: "#3f4bb0" }]} /> : <p className="py-16 text-center text-xs text-muted">No resolved alerts match these filters.</p>}</div>
        </Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Alerts by Rule" description="How often each rule fires and how it gets closed. A rule the system clears on its own most of the time may need a higher threshold." icon={<Icon name="fas fa-sliders-h" />} />
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["Rule", "Alerts", "Critical or High", "Median to Acknowledge", "Median to Resolve", "Cleared by System", "Most Often On"].map((c, i) => <th key={c} className={`${th} ${i && i < 6 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
            <tbody>
              {d.rules.map((r) => (
                <tr key={r.rule}>
                  <td className={td}><Link href={`/alerts/history?${qs(sp, { q: r.rule })}#all-alerts`} className="font-semibold text-primary hover:text-gold">{r.rule}</Link><div className={sub}>{r.type}</div></td>
                  <td className={`${td} text-right`}>{r.n}</td>
                  <td className={`${td} text-right`}>{r.severe}</td>
                  <td className={`${td} text-right`}>{span(r.toAck)}</td>
                  <td className={`${td} text-right`}>{span(r.toRes)}</td>
                  <td className={`${td} text-right ${r.sysPct != null && r.sysPct >= 50 ? "font-semibold text-[#e07b39]" : ""}`}>{r.sysPct == null ? "-" : `${r.sysPct}%`}</td>
                  <td className={td}>{r.top}<div className={sub}>{r.topN} of {r.n}</div></td>
                </tr>
              ))}
              {!d.rules.length && <tr><td colSpan={7} className={`${td} text-center text-muted`}>No alerts match these filters</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Card id="all-alerts">
        <CardHeader title="All Alerts" description={`${pl}. Select an alert to see its full history.`} icon={<Icon name="fas fa-history" />} />
        <FilterBar search="Search alerts..." />
        <PagedTable colSpan={8} pageSize={15} entity="alerts" empty="No alerts match these filters"
          head={<thead><tr className="bg-[#f7f9fc]">{["Raised", "Severity", "Alert", "Entity", "Owner", "To Acknowledge", "To Resolve", "Outcome"].map((c, i) => <th key={c} className={`${th} ${i === 5 || i === 6 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>}
          rows={d.rows.map((a) => (
            <tr key={a.id} className="text-xs">
              <td className={`${td} whitespace-nowrap`}>{stamp(a.raised)}</td>
              <td className={td}><StatusBadge value={a.severity} label={SEV_LABEL[a.severity]} tone={SEV_TONE[a.severity]} /></td>
              <td className={td}><HistOpen id={a.id}>{a.title}</HistOpen><div className={sub}>{a.ref} • {a.type} • {a.rule}</div></td>
              <td className={td}>{a.entity}<div className={sub}>{a.entityRef}</div></td>
              <td className={td}>{a.owner}<div className={sub}>{a.team}</div></td>
              <td className={`${td} text-right`}>{span(a.toAck)}</td>
              <td className={`${td} text-right`}>{span(a.toRes)}</td>
              <td className={td}><StatusBadge value={a.outcome} label={OUTCOME[a.outcome][0]} tone={OUTCOME[a.outcome][1]} />
                <div className={sub}>{a.outcome === "active" ? a.status : a.outcome === "system" ? "condition cleared" : `by ${a.resolvedBy}`}</div></td>
            </tr>
          ))} />
      </Card>
    </HistProvider>
  );
}
