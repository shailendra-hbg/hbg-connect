import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { loadProjectReports } from "@/lib/project-reports";
import { loadSchedules } from "@/lib/report-schedules";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { BarChartBox } from "@/components/charts";
import { Icon } from "@/components/ui/icon";
import { SchedulesCard } from "../schedules-card";
import { ExportButtons, ProjectTable } from "./project-table";

export const metadata: Metadata = { title: "Project Reports" };

const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
const pct = (a: number, b: number, dp = 1) => (b ? `${((a / b) * 100).toFixed(dp)}%` : "—");
const stamp = (d: Date) => d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

/* project-reports.php: Project Reports */
export default async function ProjectReports({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("reports");
  const sp = flat(await searchParams);
  const [d, schedules] = await Promise.all([loadProjectReports(sp), loadSchedules("projects")]);
  const list = d.rows;
  const t = list.reduce((a, r) => ({ required: a.required + r.required, completes: a.completes + r.completes, revenue: a.revenue + r.revenue, cost: a.cost + r.cost, estimated: a.estimated + r.estimated }), { required: 0, completes: 0, revenue: 0, cost: 0, estimated: 0 });
  const live = list.filter((r) => r.status === "Live").length, behind = list.filter((r) => r.pace === "behind").length, low = list.filter((r) => r.margin != null && r.margin < 30).length;
  const inField = list.filter((r) => r.completes > 0).sort((a, b) => b.required - a.required), byRev = list.filter((r) => r.revenue > 0).sort((a, b) => b.revenue - a.revenue);
  const filtered = !!(sp.q || sp.period || sp.client || sp.pm || sp.status);
  const current = Object.fromEntries(Object.entries({ period: sp.period, client: sp.client, pm: sp.pm, status: sp.status }).filter((e): e is [string, string] => !!e[1]));
  const labels = {
    period: { name: "Field dates", values: Object.fromEntries(d.opts.periods.map((o) => [o.value, o.label])) }, client: { name: "Client", values: Object.fromEntries(d.opts.clients.map((o) => [o.value, o.label])) },
    pm: { name: "Project manager", values: Object.fromEntries(d.opts.pms.map((o) => [o.value, o.label])) }, status: { name: "Status", values: Object.fromEntries(d.opts.statuses.map((o) => [o.value, o.label])) },
  };

  return (
    <>
      <PageHeader title="Project Reports" crumbs={[{ label: "Reports" }, { label: "Project Reports" }]}
        description={`Delivery, survey performance, revenue and cost for every project, rolled up from its surveys. Data to ${stamp(new Date())}. Amounts in USD.`}
        actions={canDo(user.permissions, "Report.Export") ? <ExportButtons rows={list} /> : undefined} />

      <Card className="mb-4">
        <FilterBar search="Project, survey or client ID..." filters={[
          { name: "period", label: "Field Dates", placeholder: "Any Field Dates", options: d.opts.periods },
          { name: "client", label: "Client", placeholder: "All Clients", options: d.opts.clients },
          { name: "pm", label: "Project Manager", placeholder: "All Project Managers", options: d.opts.pms },
          { name: "status", label: "Status", placeholder: "All Statuses", options: d.opts.statuses },
        ]} />
      </Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Projects" value={list.length} hint={`${live} live • ${behind ? `${behind} behind pace` : "none behind pace"}`} hintTone={behind ? "red" : "plain"} tone="info" icon={<Icon name="fas fa-folder-open" />} />
        <StatCard label="Delivery" value={pct(t.completes, t.required)} hint={`${t.completes.toLocaleString("en-US")} of ${t.required.toLocaleString("en-US")} completes • ${Math.max(0, t.required - t.completes).toLocaleString("en-US")} to go`} hintTone="plain" tone="success" icon={<Icon name="fas fa-truck" />} />
        <StatCard label="Revenue" value={money(t.revenue)} hint={`${pct(t.revenue, t.estimated, 0)} of ${money(t.estimated)} estimated`} hintTone="plain" tone="warning" icon={<Icon name="fas fa-dollar-sign" />} />
        <StatCard label="Gross Margin" value={t.revenue ? `${(((t.revenue - t.cost) / t.revenue) * 100).toFixed(1)}%` : "—"} hint={`${money(t.revenue - t.cost)} gross profit${low ? ` • ${low} under 30%` : ""}`} hintTone={low ? "red" : "plain"} tone="info" icon={<Icon name="fas fa-percentage" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-2">
        <Card><CardHeader title="Delivery by Project" description="Completes against required sample. Projects not yet in field are left out." icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4">{inField.length ? <BarChartBox data={inField.map((r) => ({ name: r.name, completes: r.completes, required: r.required }))} x="name" horizontal height={Math.max(200, inField.length * 30)}
            series={[{ key: "completes", label: "Completes", color: "#2a9d88" }, { key: "required", label: "Required", color: "#20265420" }]} /> : <p className="py-16 text-center text-xs text-muted">No project in field.</p>}</div></Card>
        <Card><CardHeader title="Revenue and Cost by Project" description="Booked on completes, before client reconciliation" icon={<Icon name="fas fa-dollar-sign" />} />
          <div className="p-4">{byRev.length ? <BarChartBox data={byRev.map((r) => ({ name: r.name, revenue: Math.round(r.revenue), cost: Math.round(r.cost) }))} x="name" horizontal height={Math.max(200, byRev.length * 30)}
            series={[{ key: "revenue", label: "Revenue", color: "#202654" }, { key: "cost", label: "Cost", color: "#d9a800" }]} /> : <p className="py-16 text-center text-xs text-muted">No revenue yet.</p>}</div></Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Project Performance" description="Click a project for its surveys and suppliers" icon={<Icon name="fas fa-table" />} />
        <ProjectTable key={new URLSearchParams(current).toString() + (sp.q ?? "")} rows={list} empty={filtered ? "No projects match the selected filters." : "No projects."} />
      </Card>

      <SchedulesCard page="projects" schedules={schedules} today={d.today} current={current} labels={labels} canEdit={canDo(user.permissions, "Report.Export")} />
    </>
  );
}
