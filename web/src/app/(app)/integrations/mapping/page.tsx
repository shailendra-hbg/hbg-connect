import { Fragment } from "react";
import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { fmt } from "@/lib/utils";
import { loadMapping } from "@/lib/mapping";
import { MAP_DIRECTIONS, MAP_TYPES, VALIDATIONS } from "@/config/mapping";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { BarChartBox, DonutChartBox } from "@/components/charts";
import { PagedTable } from "@/components/client-pagination";
import { AddMappingButton, EditMappingButton, MappingProvider, ValidateButton } from "./mapping-dialogs";

export const metadata: Metadata = { title: "Mapping" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2";
const head = (cols: string[]) => <thead><tr className="bg-[#f7f9fc]">{cols.map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>;
const day = (d: string | null) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }) : "—");
const V_TONE: Record<string, "success" | "warning" | "danger"> = { valid: "success", unmapped: "warning", conflict: "danger", invalid: "danger" };
const vLabel = (v: string) => VALIDATIONS.find((x) => x.value === v)?.label ?? v;

/* mapping.php: Partner Mapping Management */
export default async function Mapping({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("integrations");
  const sp = flat(await searchParams);
  const d = await loadMapping(sp);
  const k = d.kpi;
  const canCreate = canDo(user.permissions, "API.Integration.Create"), canEdit = canDo(user.permissions, "API.Integration.Edit");
  const qs = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]);

  return (
    <MappingProvider options={d.options} integrations={d.integrations}>
      <PageHeader title="Mapping" crumbs={[{ label: "API Integrations", href: "/integrations" }, { label: "Mapping" }]} />
      <Card className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <div className="flex items-center gap-2 text-[16px] font-semibold text-primary">Partner Mapping Management <StatusBadge value="live" label="Mapping Engine Active" /></div>
            <p className="text-[11px] text-[#969daf]">External Partner Values ↔ HBG Standardized Data Model</p>
          </div>
          <div className="flex gap-2">
            {canEdit && <ValidateButton />}
            <ButtonLink href={`/api/export/mapping?${qs}`} variant="light" size="sm" prefetch={false}><Icon name="fas fa-download" className="mr-1" />Export</ButtonLink>
            {canCreate && <AddMappingButton />}
          </div>
        </div>
        <FilterBar search="Search mappings..." filters={[
          { name: "id", label: "All Integrations", options: d.integrations.map((i) => ({ value: String(i.id), label: i.name })) },
          { name: "mtype", label: "All Types", options: MAP_TYPES.map((t) => ({ value: t, label: t })) },
          { name: "direction", label: "All Directions", options: MAP_DIRECTIONS },
          { name: "validation", label: "All Validation", options: VALIDATIONS },
          { name: "mstatus", label: "All Statuses", options: [{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }] },
        ]} />
      </Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Mappings" value={fmt.num(k.total)} hint="Across active integrations" hintTone="plain" icon={<Icon name="fas fa-exchange-alt" />} />
        <StatCard label="Valid Mappings" value={fmt.num(k.valid)} hint={k.total ? `${((k.valid / k.total) * 100).toFixed(1)}% validated` : "—"} hintTone="green" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Unmapped Values" value={k.unmapped} hint="Require mapping review" hintTone={k.unmapped ? "red" : "plain"} tone="warning" icon={<Icon name="fas fa-unlink" />} />
        <StatCard label="Mapping Conflicts" value={k.conflicts} hint="Conflicts / invalid values" hintTone={k.conflicts ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-random" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Mapping Coverage by Type" description="Validated mappings across standardized data categories" icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4"><BarChartBox data={d.coverage} x="type" height={260} stacked series={[{ key: "valid", label: "Valid", color: "#3f4bb0" }, { key: "issues", label: "Needs Review", color: "#f0ad4e" }]} /></div>
        </Card>
        <Card>
          <CardHeader title="Validation Distribution" description="Overall mapping health" icon={<Icon name="fas fa-chart-pie" />} />
          <div className="p-4"><DonutChartBox data={d.distribution} height={220} />
            <ul className="mt-3 grid gap-1 text-xs">{d.distribution.map((h) => <li key={h.name} className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: h.color }} />{h.name}<b className="ml-auto">{fmt.num(h.value)}</b></li>)}</ul>
          </div>
        </Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Partner Mapping Directory" description="External-to-HBG value associations and validation status" icon={<Icon name="fas fa-project-diagram" />}
          actions={<span className="text-[11px] text-[#8d95a7]"><Icon name="fas fa-code-branch" className="mr-1" />Versioned &amp; auditable</span>} />
        <PagedTable colSpan={13} entity="mappings" empty="No matching mappings found"
          head={head(["Mapping ID", "Integration", "Type", "External Key", "External Value", "HBG Value", "Direction", "Version", "Effective Date", "Status", "Validation", "Modified By", "Action"])}
          rows={d.rows.map((r) => (
            <tr key={r.id} className="text-xs">
              <td className={`${td} font-mono text-[11px] font-semibold text-primary`}>{r.ref}</td>
              <td className={td}><div>{r.integration}</div><div className="text-[11px] text-[#8d95a7]">{r.code}</div></td>
              <td className={td}>{r.mapType}</td><td className={`${td} font-mono text-[11px]`}>{r.externalKey}</td><td className={`${td} font-mono text-[11px]`}>{r.externalValue}</td>
              <td className={td}><div className={r.validation === "valid" ? "font-semibold" : "font-semibold text-[#d9534f]"}>{r.hbgValue ?? "—"}</div><div className="text-[11px] text-[#8d95a7]">{r.hbgText}</div></td>
              <td className={td}>{MAP_DIRECTIONS.find((x) => x.value === r.direction)?.label}</td><td className={td}>{r.version}</td><td className={`${td} whitespace-nowrap`}>{day(r.effectiveDate)}</td>
              <td className={td}><StatusBadge value={r.status} label={r.status === "active" ? "Active" : "Inactive"} /></td>
              <td className={td}><StatusBadge value={r.validation} label={vLabel(r.validation)} tone={V_TONE[r.validation]} /></td>
              <td className={td}>{r.modifiedBy}</td>
              <td className={`${td} text-right`}>{canEdit && <EditMappingButton row={{ id: r.id, ref: r.ref, integrationId: r.integrationId, mapType: r.mapType, externalKey: r.externalKey, externalValue: r.externalValue, hbgValue: r.hbgValue, direction: r.direction, version: r.version, effectiveDate: r.effectiveDate, status: r.status, validation: r.validation }} />}</td>
            </tr>
          ))} />
      </Card>

      <div className="mb-4 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Mapping Validation Exceptions" description="Unmapped values and conflicting mapping definitions" icon={<Icon name="fas fa-exclamation-circle" />} iconTone="red" />
          <ul className="max-h-[320px] divide-y divide-[#eef1f5] overflow-y-auto">
            {!d.exceptions.length && <li className="px-4 py-3 text-xs text-[#17815b]"><Icon name="fas fa-check-circle" className="mr-1" />All mappings are valid.</li>}
            {d.exceptions.map((x) => (
              <li key={x.key} className="flex items-start justify-between gap-3 px-4 py-3">
                <div className="min-w-0 text-xs"><div className="font-semibold text-primary">{x.title}</div><div className="text-[#657087]">{x.message}</div><div className="text-[11px] text-[#8d95a7]">{x.ref}</div></div>
                <StatusBadge value={x.severity} label={vLabel(x.severity)} tone={V_TONE[x.severity]} />
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader title="Mapping Governance" description="Standardization and change controls" icon={<Icon name="fas fa-balance-scale" />} />
          <dl className="grid grid-cols-[1fr_auto] gap-y-2 p-4 text-xs">
            {[["HBG Master Data Validation", "Required"], ["Duplicate Mapping Detection", "Enabled"], ["Mapping Version History", "Enabled"], ["Effective Date Tracking", "Enabled"], ["Change Reason", "Required"], ["Audit Logging", "Enabled"]].map(([a, b]) => <Fragment key={a}><dt className="text-[#657087]">{a}</dt><dd className="font-semibold">{b}</dd></Fragment>)}
          </dl>
          <p className="mx-4 mb-4 rounded-md bg-[#f3f5fb] p-2 text-[11px] text-[#657087]"><Icon name="fas fa-info-circle" className="mr-1" />Partner-specific mapping values must translate into HBG-standard values without modifying the platform&apos;s core business logic.</p>
        </Card>
      </div>

      <Card>
        <CardHeader title="Mapping Change History" description="Versioned mapping configuration and audit events" icon={<Icon name="fas fa-history" />} />
        <PagedTable colSpan={9} entity="events" empty="No mapping changes recorded yet."
          head={head(["Date / Time", "Mapping ID", "Integration", "Action", "Previous Value", "New Value", "Version", "Changed By", "Correlation ID"])}
          rows={d.changes.map((h) => (
            <tr key={h.id} className="text-xs">
              <td className={`${td} whitespace-nowrap`}>{fmt.dateTime(h.at)}</td><td className={`${td} font-mono text-[11px]`}>{h.ref}</td><td className={td}>{h.integration}</td>
              <td className={`${td} font-semibold text-primary`}>{h.action}</td><td className={td}>{h.previous}</td><td className={td}>{h.next}</td><td className={td}>{h.version}</td>
              <td className={td}>{h.actor}</td><td className={`${td} font-mono text-[11px]`}>{h.correlation}</td>
            </tr>
          ))} />
      </Card>
    </MappingProvider>
  );
}
