import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { fmt } from "@/lib/utils";
import { HEALTH_LABEL } from "@/lib/integration-list";
import { loadIntegrationFailures } from "@/lib/integration-failures";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { HealthStatus, StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PagedTable } from "@/components/client-pagination";
import { FailureProvider, IntActions, JobActions } from "./failure-dialogs";
import { minsText } from "@/config/api-exceptions";

export const metadata: Metadata = { title: "Integration Failures" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2";
const head = (cols: string[], right: number[] = []) => <thead><tr className="bg-[#f7f9fc]">{cols.map((c, i) => <th key={c} className={`${th} ${right.includes(i) ? "text-right" : ""}`}>{c}</th>)}</tr></thead>;
const stamp = (d: Date) => d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const JOB_TONE: Record<string, "success" | "warning" | "danger" | "neutral"> = { OK: "success", Warning: "warning", Failed: "danger", Paused: "neutral", "No runs": "neutral" };
const SEV_TONE: Record<string, "danger" | "warning" | "info" | "neutral"> = { critical: "danger", high: "warning", medium: "info", low: "neutral" };

/* integration-failures.php: Integration Failures */
export default async function IntegrationFailures({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("alerts");
  const sp = flat(await searchParams);
  const d = await loadIntegrationFailures(sp);
  const k = d.kpi;
  const perms = { pause: canDo(user.permissions, "API.Integration.Deactivate"), edit: canDo(user.permissions, "API.Integration.Edit") };
  const q = sp.q?.trim().toLowerCase();
  const rows = q ? d.rows.filter((r) => [r.name, r.code].some((s) => s.toLowerCase().includes(q))) : d.rows;
  const view = d.rows.map((r) => ({ ...r, liveSince: r.liveSince.toISOString(), lastSuccess: r.lastSuccess?.toISOString() ?? null, changes: r.changes.map((c) => ({ ...c, at: c.at.toISOString() })) }));
  const asOf = d.isToday ? "" : ` (latest traffic ${stamp(d.anchor)})`;

  return (
    <FailureProvider rows={view} perms={perms}>
      <PageHeader title="Integration Failures" crumbs={[{ label: "Alerts & Exceptions" }, { label: "Integration Failures" }]}
        actions={<div className="flex gap-2">
          <ButtonLink href="/alerts/api" variant="light" size="sm"><Icon name="fas fa-bug" className="mr-1" />API Exceptions</ButtonLink>
          <ButtonLink href="/integrations/activity" variant="light" size="sm"><Icon name="fas fa-chart-line" className="mr-1" />API Reports</ButtonLink>
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Integrations With Problems" value={k.problems} hint="Degraded, down or with open exceptions" hintTone={k.problems ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-plug" />} />
        <StatCard label="Downtime, Last 30 Days" value={minsText(k.downtime)} hint={`${d.outages.length} outages`} hintTone="plain" tone="warning" icon={<Icon name="fas fa-power-off" />} />
        <StatCard label="Sync Jobs With Problems" value={k.jobs} hint="Failed or warning in the last 24 hours" hintTone={k.jobs ? "red" : "plain"} tone="info" icon={<Icon name="fas fa-sync-alt" />} />
        <StatCard label={d.isToday ? "Failed Postbacks Today" : "Failed Postbacks, 24 h"} value={k.postbacks} hint="Outgoing outcome postbacks" hintTone={k.postbacks ? "red" : "plain"} tone="purple" icon={<Icon name="fas fa-paper-plane" />} />
      </div>

      <Card className="mb-4">
        <CardHeader title="Integration Status" description={`Health on the last 24 hours, as on API Reports${asOf}. Click an integration for its last 14 days and change log.`} icon={<Icon name="fas fa-heartbeat" />} />
        <FilterBar search="Search integrations..." filters={[{ name: "dir", label: "Demand and Supply", options: [{ value: "demand", label: "Demand APIs" }, { value: "supply", label: "Supply APIs" }] }]} />
        <PagedTable colSpan={7} entity="integrations" empty="No integrations match."
          head={head(["Integration", "Health", "Failure Rate, 24 h", "Uptime, 30 Days", "Last Successful Call", "Open Problems", "Actions"], [2, 3])}
          rows={rows.map((r) => (
            <tr key={r.id} className="text-xs">
              <td className={td}><div className="font-semibold text-primary">{r.name}</div><div className="text-[11px] text-[#8d95a7]">{r.code} • {r.type === "demand" ? "Demand" : "Supply"}{r.status === "paused" ? " • paused" : ""}</div></td>
              <td className={td}><HealthStatus value={HEALTH_LABEL[r.health] ?? r.health} /></td>
              <td className={`${td} text-right`}>{r.rate24 == null ? "—" : <><div className={r.rate24 > 2 ? "font-semibold text-[#d9534f]" : ""}>{r.rate24.toFixed(2)}%</div><div className="text-[11px] text-[#8d95a7]">{fmt.num(r.fail24)} of {fmt.num(r.calls24)}</div></>}</td>
              <td className={`${td} text-right`}><div>{r.uptime.toFixed(2)}%</div><div className="text-[11px] text-[#8d95a7]">{r.down ? `${minsText(r.down)} down` : "no downtime"}</div></td>
              <td className={`${td} whitespace-nowrap`}>{r.lastSuccess ? stamp(r.lastSuccess) : "None in 30 days"}</td>
              <td className={td}>{r.problems.length ? r.problems.slice(0, 2).map((p) => <div key={p.ref} className="flex items-center gap-1"><StatusBadge value={p.severity} label={p.ref} tone={SEV_TONE[p.severity]} /></div>) : <span className="text-[#8d95a7]">none</span>}{r.problems.length > 2 && <div className="text-[11px] text-[#8d95a7]">+{r.problems.length - 2} more</div>}</td>
              <td className={`${td} whitespace-nowrap text-right`}><IntActions id={r.id} status={r.status} /></td>
            </tr>
          ))} />
      </Card>

      <Card className="mb-4">
        <CardHeader title="Sync Jobs" description="Scheduled survey, quota and status syncs with demand partners, and the jobs that push to suppliers" icon={<Icon name="fas fa-sync-alt" />} />
        <PagedTable colSpan={7} entity="jobs" empty="No sync jobs."
          head={head(["Job", "Integration", "Schedule", "Last Run", "Result", "Failed Today", "Actions"], [5])}
          rows={d.jobs.map((j) => (
            <tr key={j.id} className="text-xs">
              <td className={td}><div className="font-semibold text-primary">{j.name}</div><div className="font-mono text-[10px] text-[#8d95a7]">{j.endpoint}</div></td>
              <td className={td}><div>{j.integration}</div><div className="text-[11px] text-[#8d95a7]">{j.type === "demand" ? "Demand" : "Supply"}</div></td>
              <td className={td}>{j.schedule}</td>
              <td className={`${td} whitespace-nowrap`}>{j.lastRun ? stamp(j.lastRun) : "—"}{j.lastBy && <div className="text-[11px] text-[#8d95a7]">by {j.lastBy}</div>}</td>
              <td className={td}><StatusBadge value={j.result} label={j.result} tone={JOB_TONE[j.result]} /><div className="mt-0.5 text-[11px] text-[#8d95a7]">{j.lastBy && j.lastNote ? j.lastNote : j.note}</div></td>
              <td className={`${td} text-right ${j.failed ? "font-semibold text-[#d9534f]" : ""}`}>{j.failed}</td>
              <td className={`${td} whitespace-nowrap text-right`}><JobActions id={j.id} integrationId={j.integrationId} canRun={j.result !== "Paused"} /></td>
            </tr>
          ))} />
      </Card>

      <Card>
        <CardHeader title="Outages, Last 30 Days" description="Times an integration could not be reached at all. Short blips under 10 minutes are included." icon={<Icon name="fas fa-power-off" />} iconTone="red" />
        <PagedTable colSpan={7} entity="outages" empty="No outages in the last 30 days."
          head={head(["Incident", "Integration", "Started", "Duration", "Calls Failed", "Cause", "Status"], [3, 4])}
          rows={d.outages.map((o) => (
            <tr key={o.id} className="text-xs">
              <td className={`${td} font-mono text-[11px] font-semibold text-primary`}>{o.ref}</td>
              <td className={td}><div>{o.integration}</div><div className="text-[11px] text-[#8d95a7]">{o.type === "demand" ? "Demand" : "Supply"}</div></td>
              <td className={`${td} whitespace-nowrap`}>{stamp(o.started)}</td>
              <td className={`${td} text-right ${o.minutes >= 60 ? "font-semibold text-[#d9534f]" : ""}`}>{minsText(o.minutes)}</td>
              <td className={`${td} text-right`}>{fmt.num(o.calls)}</td>
              <td className={td}>{o.cause}{o.error && <div className="text-[11px] text-[#8d95a7]">{o.error}</div>}</td>
              <td className={td}>{o.ended ? <><StatusBadge value="resolved" label="Resolved" /><div className="mt-0.5 text-[11px] text-[#8d95a7]">back at {o.ended.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</div></> : <StatusBadge value="down" label="Ongoing" />}</td>
            </tr>
          ))} />
      </Card>
    </FailureProvider>
  );
}
