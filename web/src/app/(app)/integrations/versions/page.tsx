import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { loadApiVersions } from "@/lib/api-versions";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { PagedTable } from "@/components/client-pagination";
import { AddVersionButton, DeprecateButton, MigrationActions } from "./versions-ui";

export const metadata: Metadata = { title: "API Versions" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const day = (d: string | null) => (d ? new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "—");
const left = (n: number | null) => (n == null ? "" : n < 0 ? `${-n} day${n === -1 ? "" : "s"} overdue` : n === 0 ? "today" : `in ${n} day${n === 1 ? "" : "s"}`);

/* PRD 11.7 API Version Management: current and deprecated versions, sunset dates and migration plans */
export default async function ApiVersions() {
  const user = await requirePermission("integrations");
  const d = await loadApiVersions();
  const canEdit = canDo(user.permissions, "API.Integration.Edit");
  const k = d.kpi;

  return (
    <>
      <PageHeader title="API Versions" crumbs={[{ label: "API Integrations", href: "/integrations" }, { label: "API Versions" }]}
        description="The partner API version each integration runs on, versions the partner has deprecated, and migrations to newer versions."
        actions={canEdit && <AddVersionButton integrations={d.list.map((i) => ({ value: String(i.id), label: `${i.name} (${i.apiVersion})` }))} users={d.users} />} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="On Latest Version" value={`${k.latest} / ${k.total}`} hint="integrations with no newer partner version" hintTone="plain" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Running a Deprecated Version" value={k.deprecated} hint="the partner has set a sunset date" hintTone={k.deprecated ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-exclamation-triangle" />} />
        <StatCard label="Planned Migrations" value={k.planned} hint={k.overdue ? `${k.overdue} past the due date` : "none overdue"} hintTone={k.overdue ? "red" : "plain"} tone="warning" icon={<Icon name="fas fa-code-branch" />} />
        <StatCard label="Next Sunset" value={k.nextSunset ? day(k.nextSunset.on) : "—"} hint={k.nextSunset ? `${k.nextSunset.name} ${k.nextSunset.version} • ${left(k.nextSunset.in)}` : "no deprecated version in use"} hintTone={k.nextSunset && k.nextSunset.in < 30 ? "red" : "plain"} tone="info" icon={<Icon name="far fa-calendar-times" />} />
      </div>

      <Card className="mb-4">
        <CardHeader title="Migration Plan" description="Newer partner versions not adopted yet, by due date. Make Current once the integration runs on the new version." icon={<Icon name="fas fa-code-branch" />} />
        <div className="overflow-x-auto"><table className="w-full min-w-[980px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Integration", "Version", "Current Sunset", "Due", "Status", "Owner", "What Changes", ""].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>
          <tbody>{d.migrations.map((m) => {
            const late = (m.dueIn ?? 0) < 0 && m.migrationStatus !== "Ready", afterSunset = m.currentSunset && m.migrationDue && m.migrationDue > m.currentSunset;
            return (
              <tr key={m.id}>
                <td className={td}><div className="font-semibold text-primary">{m.integration}</div><div className={sub}>{m.code} • {m.partner}</div></td>
                <td className={`${td} whitespace-nowrap font-semibold`}>{m.from} <Icon name="fas fa-long-arrow-alt-right" className="mx-1 text-[#8d95a7]" /> {m.version}<div className={`${sub} font-normal`}>released {day(m.releasedOn)}</div></td>
                <td className={`${td} whitespace-nowrap ${m.currentSunset ? "text-[#d9534f]" : ""}`}>{day(m.currentSunset)}</td>
                <td className={`${td} whitespace-nowrap ${late || afterSunset ? "font-semibold text-[#d9534f]" : ""}`}>{day(m.migrationDue)}<div className={sub}>{left(m.dueIn)}{afterSunset && " • after sunset"}</div></td>
                <td className={td}><StatusBadge value={late ? "overdue" : m.migrationStatus === "Ready" ? "ready" : m.migrationStatus === "Testing" ? "testing" : m.migrationStatus === "In progress" ? "pending" : "not started"} label={late ? `Overdue • ${m.migrationStatus}` : m.migrationStatus ?? "—"} /></td>
                <td className={td}>{m.owner ?? "—"}</td>
                <td className={`${td} max-w-[280px] text-[#606980]`}>{m.changelog ?? "—"}</td>
                <td className={td}>{canEdit && <MigrationActions id={m.id} version={m.version} from={m.from} users={d.users} due={m.migrationDue} status={m.migrationStatus} owner={m.ownerId} notes={m.changelog} />}</td>
              </tr>);
          })}
            {!d.migrations.length && <tr><td colSpan={8} className="py-10 text-center text-muted">Every integration is on the partner&apos;s latest version.</td></tr>}</tbody>
        </table></div>
      </Card>

      <Card className="mb-4">
        <CardHeader title="Versions by Integration" description="The version in use, its deprecation, and the versions it replaced" icon={<Icon name="fas fa-history" />} />
        <div className="overflow-x-auto">
          <PagedTable colSpan={6} entity="integrations" pageSize={10}
            head={<thead><tr className="bg-[#f7f9fc]">{["Integration", "Current Version", "Deprecation", "Upcoming", "Previous Versions", "Status"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>}
            rows={d.list.map((i) => (
              <tr key={i.id}>
                <td className={td}><div className="font-semibold text-primary">{i.name}</div><div className={sub}>{i.code} • {i.partner} • {i.type === "demand" ? "Demand" : "Supply"} • {i.environment}</div></td>
                <td className={td}><span className="font-semibold">{i.apiVersion}</span>{i.current && <div className={sub}>since {day(i.current.releasedOn)}</div>}</td>
                <td className={td}>{i.current?.sunsetOn ? <><Badge tone="danger">Deprecated</Badge><div className={`${sub} mt-1`}>sunset {day(i.current.sunsetOn)} • {left(i.sunsetIn)}</div></> : <span className="text-[#2a9d88]">Supported</span>}
                  {canEdit && i.current && <div className="mt-1"><DeprecateButton id={i.current.id} version={i.apiVersion} sunset={i.current.sunsetOn} /></div>}</td>
                <td className={td}>{i.upcoming.map((u) => <div key={u.id}><span className="font-semibold">{u.version}</span> <span className={sub}>due {day(u.migrationDue)}</span></div>)}{!i.upcoming.length && "—"}</td>
                <td className={td}>{i.previous.map((p) => <div key={p.id}>{p.version} <span className={sub}>{p.sunsetOn && p.sunsetOn < d.today ? `retired ${day(p.sunsetOn)}` : `supported until ${day(p.sunsetOn)}`}</span></div>)}{!i.previous.length && "—"}</td>
                <td className={td}><StatusBadge value={i.status} /></td>
              </tr>))} />
        </div>
      </Card>
    </>
  );
}
