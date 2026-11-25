import type { Metadata } from "next";
import { and, count, desc, eq, gte, lt, sql } from "drizzle-orm";
import { db, clients, projects, surveys, integrations, apiLogs, users } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { flat, orderOf, pageOf, whereOf, type SP, qc } from "@/lib/query";
import { fmt } from "@/lib/utils";
import { CLIENT_TYPES, PARTNER_STATUSES, opts } from "@/config/options";
import { PageHeader } from "@/components/page-header";
import { StatCard, StatGrid } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { DataTable } from "@/components/data-table";
import { HealthStatus, StatusBadge, TypeBadge } from "@/components/ui/badge";
import { Pagination } from "@/components/pagination";
import { RowMenu } from "@/components/row-menu";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import Link from "next/link";

export const metadata: Metadata = { title: "Clients" };

/* clients/index.php colours: Active = green, Pending = .event-warning, Inactive / Suspended = .event-failed */
const STATUS_TONE = { active: "success", pending: "warning", inactive: "danger", suspended: "danger" } as const;
const successTone = (p: number) => (p >= 99 ? "text-[#28a745]" : p >= 95 ? "text-[#e3b10e]" : "text-[#d9534f]");
const DAY = 86400000;

export default async function ClientsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("clients");
  const sp = flat(await searchParams);
  const { page, limit, offset } = pageOf(sp);
  const where = whereOf(sp.q, [clients.name, clients.code, clients.country, users.name], [
    [clients.type, sp.type], [clients.status, sp.status],
    [clients.apiEnabled, sp.api === "yes" ? true : sp.api === "no" ? false : undefined],
  ]);

  const now = Date.now();
  const since = new Date(now - 30 * DAY);
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const errorsIn = (from: number, to: number) => db.select({ n: count() }).from(apiLogs).innerJoin(integrations, eq(apiLogs.integrationId, integrations.id))
    .where(and(eq(integrations.type, "demand"), gte(apiLogs.statusCode, 400), gte(apiLogs.createdAt, new Date(from)), lt(apiLogs.createdAt, new Date(to))));

  const [rows, [{ total }], statusCounts, usage, [{ newThisMonth }], [{ n: err24 }], [{ n: errPrev }]] = await Promise.all([
    db.select({
      c: clients, owner: users.name,
      projects: sql<number>`(select count(*) from ${projects} where ${qc(projects.clientId)} = ${qc(clients.id)})`,
      surveys: sql<number>`(select count(*) from ${surveys} where ${qc(surveys.clientId)} = ${qc(clients.id)})`,
    }).from(clients).leftJoin(users, eq(clients.accountOwnerId, users.id)).where(where)
      .orderBy(orderOf(sp, { client: clients.name, type: clients.type, status: clients.status, country: clients.country, owner: users.name, created: clients.createdAt }, desc(clients.updatedAt)))
      .limit(limit).offset(offset),
    db.select({ total: count() }).from(clients).leftJoin(users, eq(clients.accountOwnerId, users.id)).where(where),
    db.select({ status: clients.status, n: count() }).from(clients).groupBy(clients.status),
    db.select({ clientId: integrations.clientId, req: count(), ok: sql<number>`sum(${apiLogs.statusCode} < 400)`, last: sql<string>`max(${apiLogs.createdAt})` })
      .from(apiLogs).innerJoin(integrations, eq(apiLogs.integrationId, integrations.id)).where(gte(apiLogs.createdAt, since)).groupBy(integrations.clientId),
    db.select({ newThisMonth: count() }).from(clients).where(gte(clients.createdAt, monthStart)),
    errorsIn(now - DAY, now),
    errorsIn(now - 2 * DAY, now - DAY),
  ]);
  const usageMap = new Map(usage.map((u) => [u.clientId, u]));
  const n = (s: string) => statusCounts.find((x) => x.status === s)?.n ?? 0;
  const all = statusCounts.reduce((a, b) => a + b.n, 0);
  const growth = all - newThisMonth ? (newThisMonth / (all - newThisMonth)) * 100 : 0;
  const errChange = errPrev ? ((err24 - errPrev) / errPrev) * 100 : 0;
  const canWrite = hasPermission(user.permissions, "clients", "write");

  return (
    <>
      <PageHeader title="Clients" card={false} crumbs={[{ label: "Clients List" }]} />
      <StatGrid>
        <StatCard label="Total Clients" value={fmt.num(all)} hint={`${growth.toFixed(1)}% this month`} hintIcon="fas fa-arrow-up" icon={<Icon name="fas fa-users" />} />
        <StatCard label="Active Clients" value={fmt.num(n("active"))} hint={`${fmt.pct(all ? (n("active") / all) * 100 : 0)} of total`} hintIcon="fas fa-circle" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Pending Clients" value={fmt.num(n("pending"))} hint="Awaiting setup" hintTone="yellow" hintIcon="fas fa-clock" icon={<Icon name="fas fa-user-clock" />} />
        <StatCard label="API Errors (24h)" value={fmt.num(err24)} hint={`${Math.abs(errChange).toFixed(1)}% from yesterday`} hintTone={errChange > 0 ? "red" : "green"}
          hintIcon={errChange >= 0 ? "fas fa-arrow-up" : "fas fa-arrow-down"} icon={<Icon name="fas fa-exclamation-triangle" />} />
      </StatGrid>

      <Card>
        <CardHeader icon={<Icon name="fas fa-users" />} iconTone="green" title="Client List"
          description="Manage API demand partners, integrations, projects and client performance."
          actions={<>
            <ButtonLink href={`/api/export/clients?${new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][])}`} variant="light" prefetch={false} className="mr-1"><Icon name="fas fa-download" /> Export</ButtonLink>
            {canWrite && <ButtonLink href="/clients/new" className="rounded-[7px]"><Icon name="fas fa-plus" /> Add Client</ButtonLink>}
          </>} />
        <FilterBar
          search="Search client, HBG ID, country, owner..."
          filters={[
            { name: "type", label: "All Types", options: opts(CLIENT_TYPES) },
            { name: "status", label: "All Status", options: opts(PARTNER_STATUSES) },
            { name: "api", label: "All API Status", options: [{ value: "yes", label: "API Enabled" }, { value: "no", label: "API Disabled" }] },
          ]}
        />
        <DataTable
          sort={{ sp }}
          rows={rows}
          rowKey={(r) => r.c.id}
          empty={sp.q || sp.type || sp.status || sp.api ? "No clients match the selected filters." : "No clients available."}
          columns={[
            {
              header: "Client", sortKey: "client", cell: ({ c }) => (
                <Link href={`/clients/${c.id}`} className="block">
                  <div className="font-semibold text-primary">{c.name}</div>
                  <div>{c.code}</div>
                </Link>
              ),
            },
            { header: "Type", sortKey: "type", cell: ({ c }) => <TypeBadge>{c.type}</TypeBadge> },
            { header: "Status", sortKey: "status", cell: ({ c }) => <StatusBadge value={c.status} tone={STATUS_TONE[c.status as keyof typeof STATUS_TONE]} /> },
            { header: "Country / Region", sortKey: "country", cell: ({ c }) => <>{c.country}<div className="mt-0.5 text-[9px] text-[#9ca3b2]">{c.region}</div></> },
            {
              header: "API Enabled", cell: ({ c }) => (c.apiEnabled
                ? <span className="text-[#28a745]"><Icon name="fas fa-check-circle" className="mr-1" />Yes</span>
                : <span className="text-[#d9534f]"><Icon name="far fa-times-circle" className="mr-1" />No</span>),
            },
            { header: "Integration", cell: ({ c }) => c.integrationType },
            { header: "API Health", cell: ({ c }) => <HealthStatus value={c.apiHealth} /> },
            { header: "Projects", cell: (r) => r.projects },
            { header: "Surveys", cell: (r) => r.surveys },
            { header: "API Requests", cell: ({ c }) => <strong>{fmt.num(usageMap.get(c.id)?.req ?? 0)}</strong> },
            {
              header: "Success Rate", cell: ({ c }) => {
                const u = usageMap.get(c.id);
                if (!u?.req) return "—";
                const p = (Number(u.ok) / u.req) * 100;
                return <span className={successTone(p)}>{fmt.pct(p, 2)}</span>;
              },
            },
            { header: "Account Owner", sortKey: "owner", cell: (r) => r.owner ?? "—" },
            {
              header: "Last Activity", cell: ({ c }) => {
                const last = usageMap.get(c.id)?.last;
                const t = Math.max(c.updatedAt.getTime(), last ? new Date(last).getTime() : 0);
                return fmt.ago(new Date(t));
              },
            },
            { header: "Created", sortKey: "created", cell: ({ c }) => fmt.date(c.createdAt) },
            {
              header: "Actions", align: "right", cell: ({ c }) => (
                <RowMenu viewHref={`/clients/${c.id}`} viewLabel="View Client" items={[
                  { label: "Client Details", href: `/clients/${c.id}`, icon: "far fa-id-card" },
                  { label: "API Credentials", href: `/clients/${c.id}/credentials`, icon: "fas fa-key" },
                  { label: "API Usage", href: `/clients/${c.id}/usage`, icon: "fas fa-chart-line" },
                  { label: "Activity", href: `/clients/${c.id}/activity`, icon: "fas fa-history" },
                ]} />
              ),
            },
          ]}
        />
        <Pagination page={page} pageSize={limit} total={total} searchParams={sp} entity="clients" />
      </Card>
    </>
  );
}
