import type { Metadata } from "next";
import { count, desc, eq, sql } from "drizzle-orm";
import { Download, Briefcase, Plus, Play, ClipboardList, AlertTriangle, List } from "lucide-react";
import { db, projects, clients, surveys, users } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { flat, orderOf, pageOf, rangeOf, whereOf, RANGE_OPTIONS, type SP, qc } from "@/lib/query";
import { fmt } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { PROJECT_STATUSES, SOURCES, opts } from "@/config/options";
import { clientOptions } from "@/lib/lookups";
import { PageHeader } from "@/components/page-header";
import { StatCard, StatGrid } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { DataTable, Cell2, Progress } from "@/components/data-table";
import { StatusBadge, Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/pagination";
import { RowMenu } from "@/components/row-menu";
import { ButtonLink } from "@/components/ui/button";
import { deliveryOf } from "@/lib/delivery";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("projects");
  const sp = flat(await searchParams);
  const { page, limit, offset } = pageOf(sp);
  const where = whereOf(sp.q, [projects.name, projects.code], [[projects.status, sp.status], [projects.clientId, sp.client ? Number(sp.client) : undefined], [projects.source, sp.source], [projects.country, sp.country]], [rangeOf(sp, projects.createdAt)]);
  const countries = (await db.selectDistinct({ c: projects.country }).from(projects).orderBy(projects.country)).map((r) => ({ value: r.c, label: r.c }));
  const completesSql = sql<number>`(select coalesce(sum(${qc(surveys.completes)}),0) from ${surveys} where ${qc(surveys.projectId)} = ${qc(projects.id)})`;
  const [rows, [{ total }], stats, clientOpts] = await Promise.all([
    db.select({
      p: projects, client: clients.name, clientCode: clients.code, manager: users.name, completes: completesSql,
      surveys: sql<number>`(select count(*) from ${surveys} where ${qc(surveys.projectId)} = ${qc(projects.id)})`,
      liveSurveys: sql<number>`(select count(*) from ${surveys} where ${qc(surveys.projectId)} = ${qc(projects.id)} and ${qc(surveys.status)} = 'live')`,
    }).from(projects).innerJoin(clients, eq(projects.clientId, clients.id)).leftJoin(users, eq(projects.managerId, users.id))
      .where(where).orderBy(orderOf(sp, {
        project: projects.name, client: clients.name, market: projects.country, required: projects.requiredCompletes,
        completes: completesSql, dates: projects.startDate, status: projects.status, revenue: projects.revenue,
      }, desc(projects.createdAt))).limit(limit).offset(offset),
    db.select({ total: count() }).from(projects).where(where),
    db.select({ status: projects.status, required: projects.requiredCompletes, start: projects.startDate, end: projects.endDate, completes: completesSql }).from(projects),
    clientOptions(),
  ]);
  const live = stats.filter((s) => s.status === "live");
  const [{ liveSurveys }] = await db.select({ liveSurveys: count() }).from(surveys).where(eq(surveys.status, "live"));
  const risk = live.filter((s) => deliveryOf(Number(s.completes), s.required, s.end).label === "At Risk").length;
  const canWrite = hasPermission(user.permissions, "projects", "write");

  return (
    <>
      <PageHeader title="Projects" crumbs={[{ label: "Projects" }]}
        actions={<>
          <ButtonLink href="/api/export/projects" variant="secondary" prefetch={false}><Download /> Export</ButtonLink>
          {canWrite && <ButtonLink href="/projects/new"><Plus /> Create Project</ButtonLink>}
        </>} />
      <StatGrid>
        <StatCard label="Total Projects" value={stats.length} hint={`${stats.filter((s) => s.status !== "archived").length} active lifecycle records`} tone="purple" icon={<Briefcase />} />
        <StatCard label="Live Projects" value={live.length} hint={`${live.filter((s) => s.start && s.start.getFullYear() === new Date().getFullYear() && s.start.getMonth() === new Date().getMonth()).length} started this month`} hintIcon="fas fa-arrow-up" tone="success" icon={<Play />} />
        <StatCard label="Live Surveys" value={liveSurveys} hint={`Across ${live.length} live projects`} tone="info" icon={<ClipboardList />} />
        <StatCard label="Delivery Risk" value={risk} hint="Projects need attention" tone="warning" icon={<AlertTriangle />} />
      </StatGrid>
      <FilterBar variant="card" searchLabel="Search Project" search="Project ID, name, client..." filters={[
        { name: "status", label: "Status", placeholder: "All Statuses", options: opts(PROJECT_STATUSES) },
        { name: "client", label: "Client", placeholder: "All Clients", options: clientOpts },
        { name: "country", label: "Country", placeholder: "All Countries", options: countries },
        { name: "source", label: "Source", placeholder: "All", options: opts(SOURCES).map((o) => ({ ...o, label: o.value === "api" ? "API" : "Manual" })) },
        { name: "range", label: "Date Range", placeholder: "All Dates", options: RANGE_OPTIONS, dateRange: true },
      ]} />
      <Card>
        <CardHeader icon={<List />} title="Project Directory" description="Project lifecycle, survey delivery and commercial overview" actions={<Badge tone="info">{total} projects</Badge>} />
        <DataTable sort={{ sp }} rows={rows} rowKey={(r) => r.p.id} columns={[
          { header: "Project", sortKey: "project", cell: ({ p }) => <Cell2 title={p.name} sub={p.code} href={`/projects/${p.id}`} /> },
          { header: "Client", sortKey: "client", cell: (r) => <Cell2 title={r.client} sub={r.clientCode} /> },
          { header: "Market", sortKey: "market", cell: ({ p }) => <Cell2 title={p.country} sub={p.language} /> },
          { header: "Surveys", cell: (r) => <Cell2 title={<strong>{r.surveys}</strong>} sub={`${r.liveSurveys} live`} /> },
          { header: "Required", sortKey: "required", cell: ({ p }) => fmt.num(p.requiredCompletes) },
          { header: "Completes", sortKey: "completes", cell: (r) => fmt.num(Number(r.completes)) },
          { header: "Delivery", cell: (r) => { const d = deliveryOf(Number(r.completes), r.p.requiredCompletes, r.p.endDate); return (
            <div className="min-w-[120px]">
              <div className="mb-1 flex justify-between gap-2 text-xs"><span>{fmt.pct(d.pct)}</span><span className={d.tone === "danger" ? "text-[#dc3545]" : d.tone === "success" ? "font-medium text-[#17815b]" : "text-[#8d95a7]"}>{d.label}</span></div>
              <Progress value={d.pct} tone={d.tone === "danger" ? "danger" : "success"} />
            </div>
          ); } },
          { header: "Dates", sortKey: "dates", cell: ({ p }) => <Cell2 title={fmt.date(p.startDate)} sub={fmt.date(p.endDate)} /> },
          { header: "Project Manager", cell: (r) => r.manager ?? "—" },
          { header: "Source", cell: ({ p }) => <Badge tone={p.source === "api" ? "primary" : "neutral"}>{p.source === "api" ? <><Icon name="fas fa-plug" className="mr-1" />API</> : "Manual"}</Badge> },
          { header: "Status", sortKey: "status", cell: ({ p }) => <StatusBadge value={p.status} /> },
          { header: "Commercials", sortKey: "revenue", cell: ({ p }) => <Cell2 title={fmt.moneyCompact(p.revenue)} sub={`${fmt.pct(p.revenue ? ((p.revenue - p.cost) / p.revenue) * 100 : 0)} margin`} /> },
          { header: "Action", align: "right", cell: ({ p }) => (
            <RowMenu items={[
              { label: "View Details", icon: "far fa-eye", href: `/projects/${p.id}` },
              ...(canWrite ? [{ label: "Configuration", icon: "fas fa-cog", href: `/projects/${p.id}/edit` }] : []),
              { label: "Supplier Allocation", icon: "fas fa-random", href: `/projects/${p.id}/allocation` },
              { label: "Project Report", icon: "fas fa-chart-bar", href: `/projects/${p.id}/report` },
            ]} />
          ) },
        ]} />
        <Pagination page={page} pageSize={limit} total={total} searchParams={sp} entity="projects" />
      </Card>
    </>
  );
}
