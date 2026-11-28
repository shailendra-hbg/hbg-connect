import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { loadExportCenter } from "@/lib/export-center";
import { istNow, nextRun } from "@/config/report-schedules";
import { FORMATS } from "@/config/export-center";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { Icon } from "@/components/ui/icon";
import { HistoryTable, SchedulesTable, TemplatesTable } from "./export-ui";

export const metadata: Metadata = { title: "Export Center" };
const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/* export-center.php: Export Center */
export default async function ExportCenter({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("reports");
  const sp = flat(await searchParams);
  const d = await loadExportCenter(sp), k = d.kpi, canEdit = canDo(user.permissions, "Report.Export");
  const next = d.schedules.filter((s) => s.active).map((s) => ({ s, on: `${nextRun(s, d.today, istNow())} ${s.time}` })).sort((a, b) => a.on.localeCompare(b.on))[0];
  const filtered = !!(sp.q || sp.status || sp.format || sp.kind);

  return (
    <>
      <PageHeader title="Export Center" crumbs={[{ label: "Reports" }, { label: "Export Center" }]}
        description="Build an export from the reconciled figures, save it as a template, send it on a schedule and download recent files. Files are kept for 7 days." />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Exports This Month" value={k.month} hint={`${k.manual} manual • ${k.month - k.manual} scheduled`} hintTone="plain" tone="info" icon={<Icon name="fas fa-file-export" />} />
        <StatCard label="Ready to Download" value={k.ready} hint={k.ready ? `oldest kept until ${day(k.oldestKept)}` : "nothing to download"} hintTone="plain" tone="success" icon={<Icon name="fas fa-file-download" />} />
        <StatCard label="Scheduled Reports" value={`${k.active} of ${k.total}`} hint={next ? `next: ${next.s.name}, ${day(next.on.slice(0, 10))} ${next.s.time}` : "all paused"} hintTone="plain" tone="warning" icon={<Icon name="fas fa-clock" />} />
        <StatCard label="Failed, Last 7 Days" value={k.failed} hint={k.failed ? `latest: ${k.lastFailed}` : "none"} hintTone={k.failed ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-exclamation-triangle" />} />
      </div>

      <Card className="mb-4">
        <CardHeader title="Report Templates" description="Saved exports: dimensions, metrics, date range and filters" icon={<Icon name="fas fa-layer-group" />} />
        <TemplatesTable templates={d.templates} cur={d.cur} opts={d.opts} canEdit={canEdit} />
      </Card>

      <Card className="mb-4">
        <CardHeader title="Scheduled Reports" description="Every scheduled delivery: from the report pages and from templates" icon={<Icon name="fas fa-calendar-alt" />} />
        <SchedulesTable schedules={d.schedules} templates={d.templates} today={d.today} canEdit={canEdit} />
      </Card>

      <Card>
        <CardHeader title="Export History" description="Manual exports and scheduled runs. Files are removed after 7 days." icon={<Icon name="fas fa-history" />} />
        <FilterBar search="Export ID, name, person, schedule..." filters={[
          { name: "status", label: "Status", placeholder: "All Statuses", options: ["Ready", "Processing", "Emailed", "Failed", "Expired"].map((s) => ({ value: s, label: s })) },
          { name: "format", label: "Format", placeholder: "All Formats", options: FORMATS.map((f) => ({ value: f, label: f })) },
          { name: "kind", label: "Source", placeholder: "Manual and Scheduled", options: [{ value: "manual", label: "Manual" }, { value: "schedule", label: "Scheduled" }] },
        ]} />
        <HistoryTable key={JSON.stringify(sp)} rows={d.rows} canEdit={canEdit} empty={filtered ? "No exports match the selected filters." : "No exports yet."} />
      </Card>
    </>
  );
}
