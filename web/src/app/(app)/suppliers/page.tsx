import type { Metadata } from "next";
import Link from "next/link";
import { asc, count, eq, gte, sql } from "drizzle-orm";
import { db, apiLogs, integrations, routingEvents, suppliers, surveySuppliers, users } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { flat, orderOf, pageOf, whereOf, type SP, qc } from "@/lib/query";
import { fmt, titleCase } from "@/lib/utils";
import { SUPPLIER_TYPES, PARTNER_STATUSES, opts } from "@/config/options";
import { ContextCard } from "@/components/page-header";
import { StatCard, StatGrid } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { DataTable } from "@/components/data-table";
import { HealthStatus, Pill, StatusBadge, TypeBadge } from "@/components/ui/badge";
import { Pagination } from "@/components/pagination";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { qualityBand } from "./fields";
import { SupplierRowMenu } from "./supplier-row-menu";

export const metadata: Metadata = { title: "Suppliers" };

const DAY = 86400000;
/* suppliers.php colours */
const STATUS_TONE = { active: "success", pending: "warning", inactive: "danger", suspended: "danger" } as const;
const BAND = { good: ["success", "Good"], watch: ["warning", "Watch"], risk: ["danger", "Risk"] } as const;
const rateTone = (p: number, good: number, watch: number) => (p >= good ? "text-[#28a745]" : p >= watch ? "text-[#e3b10e]" : "text-[#dc3545]");
const integrationNote = (kind: string, env: string) => (kind === "Redirect" ? "URL based" : kind === "Manual" ? "Manual setup" : titleCase(env));

export default async function SuppliersPage({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("suppliers");
  const sp = flat(await searchParams);
  const { page, limit, offset } = pageOf(sp);
  const qualityWhere = sp.quality === "good" ? sql`${suppliers.qualityScore} >= 92` : sp.quality === "watch" ? sql`${suppliers.qualityScore} >= 85 and ${suppliers.qualityScore} < 92` : sp.quality === "risk" ? sql`${suppliers.qualityScore} < 85` : undefined;
  const where = whereOf(sp.q, [suppliers.name, suppliers.code, suppliers.markets, suppliers.country, users.name], [[suppliers.type, sp.type], [suppliers.status, sp.status]], [qualityWhere]);
  const since = new Date(Date.now() - 30 * DAY);

  const [rows, [{ total }], all, traffic, api] = await Promise.all([
    db.select({
      s: suppliers, manager: users.name,
      completes: sql<number>`(select coalesce(sum(${qc(surveySuppliers.completes)}),0) from ${surveySuppliers} where ${qc(surveySuppliers.supplierId)} = ${qc(suppliers.id)})`,
      entrants: sql<number>`(select coalesce(sum(${qc(surveySuppliers.entrants)}),0) from ${surveySuppliers} where ${qc(surveySuppliers.supplierId)} = ${qc(suppliers.id)})`,
    }).from(suppliers).leftJoin(users, eq(suppliers.supplyManagerId, users.id)).where(where)
      .orderBy(orderOf(sp, { supplier: suppliers.name, type: suppliers.type, status: suppliers.status, quality: suppliers.qualityScore, cpi: suppliers.defaultCpi, margin: suppliers.marginPct, manager: users.name }, asc(suppliers.name)))
      .limit(limit).offset(offset),
    db.select({ total: count() }).from(suppliers).leftJoin(users, eq(suppliers.supplyManagerId, users.id)).where(where),
    db.select({ status: suppliers.status, q: suppliers.qualityScore, health: suppliers.apiHealth }).from(suppliers),
    /* Traffic (30d) = respondents routed to the supplier */
    db.select({ id: routingEvents.supplierId, n: count(), last: sql<string>`max(${routingEvents.createdAt})` }).from(routingEvents)
      .where(gte(routingEvents.createdAt, since)).groupBy(routingEvents.supplierId),
    db.select({ id: integrations.supplierId, latency: sql<number>`avg(${apiLogs.latencyMs})`, last: sql<string>`max(${apiLogs.createdAt})` })
      .from(apiLogs).innerJoin(integrations, eq(apiLogs.integrationId, integrations.id))
      .where(gte(apiLogs.createdAt, since)).groupBy(integrations.supplierId),
  ]);
  const trafficOf = new Map(traffic.map((t) => [t.id, t]));
  const apiOf = new Map(api.map((a) => [a.id, a]));
  const active = all.filter((s) => s.status === "active").length;
  const canWrite = hasPermission(user.permissions, "suppliers", "write");
  const exportQuery = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]);

  /* Last Activity: newest of API traffic, routing and record changes */
  const lastActivity = (s: typeof rows[number]["s"]): [Date, string] => {
    const cands: [number, string][] = [
      [apiOf.get(s.id)?.last ? new Date(apiOf.get(s.id)!.last).getTime() : 0, "API traffic"],
      [trafficOf.get(s.id)?.last ? new Date(trafficOf.get(s.id)!.last).getTime() : 0, "Survey request"],
      [s.updatedAt.getTime(), "Profile updated"],
    ];
    const [t, label] = cands.sort((a, b) => b[0] - a[0])[0];
    return [new Date(t), label];
  };

  return (
    <>
      <ContextCard icon="fas fa-users" tone="purple" title="Suppliers"
        meta="Manage supply partners, integrations, quality, traffic and commercial performance."
        actions={<>
          <ButtonLink href={`/api/export/suppliers?${exportQuery}`} variant="light" size="sm" prefetch={false}><Icon name="fas fa-download" /> Export</ButtonLink>
          {canWrite && <ButtonLink href="/suppliers/new" size="sm"><Icon name="fas fa-plus" /> Add Supplier</ButtonLink>}
        </>} />

      <StatGrid at="xl">
        <StatCard label="Total Suppliers" value={fmt.num(all.length)} hint="All approved supply sources" hintTone="plain" tone="primary" icon={<Icon name="fas fa-users" />} />
        <StatCard label="Active Suppliers" value={fmt.num(active)} hint={`${fmt.pct(all.length ? (active / all.length) * 100 : 0)} currently active`} hintTone="success" tone="success" icon={<Icon name="fas fa-check" />} />
        <StatCard label="Quality Watch" value={fmt.num(all.filter((s) => s.q < 92).length)} hint="Requires supply review" hintTone="yellow" tone="warning" icon={<Icon name="fas fa-exclamation-circle" />} />
        <StatCard label="Integration Issues" value={fmt.num(all.filter((s) => s.health === "degraded" || s.health === "down").length)} hint="Degraded / unavailable APIs" hintTone="danger" tone="danger" icon={<Icon name="fas fa-heartbeat" />} />
      </StatGrid>

      <Card>
        <CardHeader icon={<Icon name="fas fa-truck-loading" />} iconTone="green" title="Supplier Directory" description="Operational, integration, quality and commercial supplier overview" />
        <FilterBar search="Search supplier, ID, country, manager..." resetTone="primary" filters={[
          { name: "type", label: "All Types", options: opts(SUPPLIER_TYPES) },
          { name: "status", label: "All Status", options: opts(PARTNER_STATUSES) },
          { name: "quality", label: "All Quality", options: [{ value: "good", label: "Good" }, { value: "watch", label: "Watch" }, { value: "risk", label: "Risk" }] },
        ]} />
        <DataTable
          sort={{ sp, defaultKey: "supplier" }}
          rows={rows}
          rowKey={(r) => r.s.id}
          empty={sp.q || sp.type || sp.status || sp.quality ? "No suppliers match the selected filters." : "No suppliers available."}
          columns={[
            {
              header: "Supplier", sortKey: "supplier", cell: ({ s }) => (
                <Link href={`/suppliers/${s.id}`} className="block">
                  <div className="font-semibold text-primary">{s.name}</div>
                  <div className="mt-0.5 text-[10px] text-[#9aa2b2]">{s.code}</div>
                </Link>
              ),
            },
            { header: "Type", sortKey: "type", cell: ({ s }) => <TypeBadge>{s.type}</TypeBadge> },
            { header: "Status", sortKey: "status", cell: ({ s }) => <StatusBadge value={s.status} tone={STATUS_TONE[s.status as keyof typeof STATUS_TONE]} /> },
            {
              header: "Markets", cell: ({ s }) => {
                const m = s.markets.split(/\s*,\s*/).filter(Boolean);
                return <><span className="font-bold text-primary">{m.length}</span><div className="mt-0.5 text-[9px] text-[#9ca3b2]">{m.slice(0, 3).join(", ")}{m.length > 3 ? ` +${m.length - 3}` : ""}</div></>;
              },
            },
            { header: "Integration", cell: ({ s }) => <>{s.integrationType}<div className="mt-0.5 text-[9px] text-[#9ca3b2]">{integrationNote(s.integrationType, s.environment)}</div></> },
            {
              header: "API Health", cell: ({ s }) => {
                const lat = apiOf.get(s.id)?.latency;
                return <><HealthStatus value={s.apiHealth} />{lat != null && s.apiHealth !== "n/a" && <div className="mt-0.5 text-[9px] text-[#9ca3b2]">{fmt.ms(Number(lat))}</div>}</>;
              },
            },
            { header: "Traffic (30d)", cell: ({ s }) => <strong>{fmt.compact(trafficOf.get(s.id)?.n ?? 0)}</strong> },
            { header: "Completes", cell: (r) => <strong>{fmt.num(Number(r.completes))}</strong> },
            {
              header: "Conversion", cell: (r) => {
                const p = Number(r.entrants) ? (Number(r.completes) / Number(r.entrants)) * 100 : r.s.conversionPct;
                return <span className={rateTone(p, 25, 15)}>{fmt.pct(p)}</span>;
              },
            },
            {
              header: "Quality", sortKey: "quality", cell: ({ s }) => {
                const [tone, label] = BAND[qualityBand(s.qualityScore)];
                return <Pill tone={tone}>{s.qualityScore.toFixed(1)} • {label}</Pill>;
              },
            },
            { header: "Default CPI", sortKey: "cpi", cell: ({ s }) => <>{fmt.money(s.defaultCpi, s.currency)}<div className="mt-0.5 text-[9px] text-[#9ca3b2]">{s.currency}</div></> },
            { header: "Margin", sortKey: "margin", cell: ({ s }) => <span className={rateTone(s.marginPct, 25, 15)}>{fmt.pct(s.marginPct)}</span> },
            { header: "Supply Manager", sortKey: "manager", cell: (r) => r.manager ?? "—" },
            {
              header: "Last Activity", cell: ({ s }) => {
                const [at, label] = lastActivity(s);
                return <>{fmt.ago(at)}<div className="mt-0.5 text-[9px] text-[#9ca3b2]">{label}</div></>;
              },
            },
            {
              header: "Actions", align: "right", cell: ({ s }) => (
                <SupplierRowMenu id={s.id} name={s.name} active={s.status === "active"} canWrite={canWrite} items={[
                  { label: "Supplier Details", href: `/suppliers/${s.id}`, icon: "far fa-id-card" },
                  ...(s.integrationType === "REST API" ? [{ label: "API Configuration", href: `/suppliers/${s.id}/credentials`, icon: "fas fa-plug" }] : []),
                  { label: "Performance", href: `/suppliers/${s.id}/performance`, icon: "fas fa-chart-line" },
                  { label: "Activity", href: `/suppliers/${s.id}/activity`, icon: "fas fa-history" },
                ]} />
              ),
            },
          ]}
        />
        <Pagination page={page} pageSize={limit} total={total} searchParams={sp} entity="suppliers" />
      </Card>
    </>
  );
}
