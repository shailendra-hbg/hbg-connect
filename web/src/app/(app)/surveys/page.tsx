import type { Metadata } from "next";
import { count, desc, eq, sql } from "drizzle-orm";
import { ClipboardList, Download, List, Radio, Target, AlertTriangle } from "lucide-react";
import { db, surveys, clients, projects } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { flat, orderOf, pageOf, whereOf, type SP } from "@/lib/query";
import { fmt } from "@/lib/utils";
import { SURVEY_STATUSES, SURVEY_TRANSITIONS, COUNTRY_CODES, opts } from "@/config/options";
import { clientOptions } from "@/lib/lookups";
import { PageHeader } from "@/components/page-header";
import { StatCard, StatGrid } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { DataTable, Cell2, Progress } from "@/components/data-table";
import { StatusBadge, Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/pagination";
import { SurveyRowActions, CreateSurveyButton } from "./survey-row-actions";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Surveys" };

/** "10 Sep – 10 Oct" */
const dm = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }).replace("Sept", "Sep");
const fieldDates = (a: Date | null, b: Date | null) => (a && b ? `${dm(a)} – ${dm(b)}` : a ? `From ${dm(a)}` : "—");

export default async function SurveysPage({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("surveys");
  const sp = flat(await searchParams);
  const { page, limit, offset } = pageOf(sp);
  const where = whereOf(sp.q, [surveys.name, surveys.code, surveys.externalRef, projects.name, projects.code], [
    [surveys.status, sp.status], [surveys.clientId, sp.client ? Number(sp.client) : undefined], [surveys.country, sp.country], [surveys.source, sp.source],
  ]);
  const [rows, [{ total }], stats, clientOpts] = await Promise.all([
    db.select({ s: surveys, client: clients.name, project: projects.name, projectCode: projects.code })
      .from(surveys).innerJoin(clients, eq(surveys.clientId, clients.id)).innerJoin(projects, eq(surveys.projectId, projects.id))
      .where(where).orderBy(orderOf(sp, { survey: surveys.name, client: clients.name, status: surveys.status, cpi: surveys.cpi, loi: surveys.loi, ir: surveys.ir, completes: surveys.completes, dates: surveys.startDate }, desc(surveys.createdAt))).limit(limit).offset(offset),
    db.select({ total: count() }).from(surveys).innerJoin(projects, eq(surveys.projectId, projects.id)).where(where),
    db.select({ status: surveys.status, n: count(), completes: sql<number>`sum(${surveys.completes})`, required: sql<number>`sum(${surveys.requiredCompletes})`, lowIr: sql<number>`sum(${surveys.ir} < 10)` })
      .from(surveys).groupBy(surveys.status),
    clientOptions(),
  ]);
  const all = stats.reduce((a, b) => a + b.n, 0);
  const live = stats.find((s) => s.status === "live");
  const paused = stats.find((s) => s.status === "paused")?.n ?? 0;
  const [{ projectsCount }] = await db.select({ projectsCount: sql<number>`count(distinct ${surveys.projectId})` }).from(surveys);
  const [{ lowIrLive }] = await db.select({ lowIrLive: count() }).from(surveys).where(sql`${surveys.status} = 'live' and ${surveys.ir} < 10`);
  const canWrite = hasPermission(user.permissions, "surveys", "write");

  return (
    <>
      <PageHeader title="Surveys" description="Manage survey opportunities from creation or API ingestion through live fieldwork, closure and reconciliation." crumbs={[{ label: "Surveys" }]}
        actions={<>
          <ButtonLink href="/api/export/surveys" variant="secondary" prefetch={false}><Download /> Export</ButtonLink>
          {canWrite && <CreateSurveyButton />}
        </>} />
      <StatGrid>
        <StatCard label="Total Surveys" value={all} hint={`Across ${projectsCount} projects`} icon={<ClipboardList />} />
        <StatCard label="Live Surveys" value={live?.n ?? 0} hint={`${fmt.pct(all ? ((live?.n ?? 0) / all) * 100 : 0)} currently in field`} tone="success" icon={<Radio />} />
        <StatCard label="Live Completes" value={fmt.num(Number(live?.completes ?? 0))} hint={`of ${fmt.num(Number(live?.required ?? 0))} required on live surveys`} tone="info" icon={<Target />} />
        <StatCard label="Needs Attention" value={paused + lowIrLive} hint="Paused or live with IR below 10%" tone="danger" icon={<AlertTriangle />} />
      </StatGrid>
      <Card>
        <CardHeader icon={<List />} title="Survey Directory" description="Client, project, market, specification, field progress and lifecycle status for every survey" />
        <FilterBar search="Search survey, ID, external ID, project..." filters={[
          { name: "client", label: "All Clients", options: clientOpts },
          { name: "country", label: "All Countries", options: COUNTRY_CODES.map((c) => ({ value: c, label: c })) },
          { name: "status", label: "All Status", options: opts(SURVEY_STATUSES) },
          { name: "source", label: "All Sources", options: [{ value: "api", label: "API" }, { value: "manual", label: "Manual" }] },
        ]} />
        <DataTable sort={{ sp }} rows={rows} rowKey={(r) => r.s.id} columns={[
          { header: "Survey", sortKey: "survey", cell: ({ s }) => <Cell2 title={<span className="block max-w-64 truncate" title={s.name}>{s.name}</span>} sub={`${s.code}${s.externalRef ? ` · ${s.externalRef}` : ""}`} href={`/surveys/${s.id}`} /> },
          { header: "Client", sortKey: "client", cell: (r) => r.client },
          { header: "Project", cell: (r) => <Cell2 title={<span className="block max-w-48 truncate">{r.project}</span>} sub={r.projectCode} href={`/projects/${r.s.projectId}`} /> },
          { header: "Market", cell: ({ s }) => <Cell2 title={s.country} sub={s.language} /> },
          { header: "Status", sortKey: "status", cell: ({ s }) => <StatusBadge value={s.status} /> },
          { header: "Source", cell: ({ s }) => <Cell2 title={<Badge tone={s.source === "api" ? "primary" : "neutral"}>{s.source === "api" ? "API" : "Manual"}</Badge>} sub={s.source === "api" ? (s.lastSyncedAt ? `Synced ${fmt.ago(s.lastSyncedAt)}` : "Not synced yet") : "Created in HBG"} /> },
          { header: "CPI", sortKey: "cpi", align: "right", cell: ({ s }) => `${fmt.money(s.cpi)} USD` },
          { header: "LOI", sortKey: "loi", align: "right", cell: ({ s }) => `${s.loi} min` },
          { header: "IR", sortKey: "ir", align: "right", cell: ({ s }) => <span className={s.ir < 10 ? "font-medium text-danger" : ""}>{s.ir}%</span> },
          { header: "Completes", sortKey: "completes", cell: ({ s }) => <div className="flex items-center gap-2"><Progress value={s.requiredCompletes ? (s.completes / s.requiredCompletes) * 100 : 0} /><span className="text-xs tabular-nums">{fmt.num(s.completes)} / {fmt.num(s.requiredCompletes)} ({fmt.pct(s.requiredCompletes ? (s.completes / s.requiredCompletes) * 100 : 0, 0)})</span></div> },
          { header: "Device", cell: ({ s }) => s.device },
          { header: "Field Dates", sortKey: "dates", cell: ({ s }) => <span className="whitespace-nowrap">{fieldDates(s.startDate, s.endDate)}</span> },
          { header: "Actions", align: "right", cell: ({ s }) => <SurveyRowActions id={s.id} code={s.code} name={s.name} moves={SURVEY_TRANSITIONS[s.status] ?? []} canWrite={canWrite} /> },
        ]} />
        <Pagination page={page} pageSize={limit} total={total} searchParams={sp} entity="surveys" />
      </Card>
    </>
  );
}
