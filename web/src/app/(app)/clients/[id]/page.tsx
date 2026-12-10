import Link from "next/link";
import { and, asc, desc, eq, gte, inArray, ne, or, sql } from "drizzle-orm";
import { qc } from "@/lib/query";
import { db, alerts, apiCredentials, apiLogs, auditLogs, clients, integrations, projects, routingEvents, surveys, users, webhooks } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { percentile } from "@/lib/metrics";
import { cn, fmt, titleCase } from "@/lib/utils";
import { ENVIRONMENT_LABELS } from "@/config/options";
import { Card, CardHeader } from "@/components/ui/card";
import { StatCard, StatGrid } from "@/components/stat-card";
import { DetailRows } from "@/components/detail-list";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Table } from "@/components/ui/table";
import { HealthItem } from "@/components/health-item";
import { ActivityList } from "@/components/activity-list";
import { NotesCard } from "./notes-card";
import { RulesCard } from "./rules-card";
import { defaultRedirects, elicitRedirects } from "@/config/client-rules";
import { apiPublicUrl } from "@/lib/supplier-links";

const DAY = 86400000;
const P95_TARGET = 500; // ms

/* .api-box */
function ApiBox({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-2.5 rounded-lg border border-[#e8edf3] bg-[#f8fbfe] px-3 py-1.5", className)}>
      <div className="text-[10px] font-semibold uppercase tracking-[.4px] text-[#929aab]">{label}</div>
      <div className="mt-0.5 break-all text-xs font-semibold text-primary">{children}</div>
    </div>
  );
}

/* .status-pill for project status */
const PROJECT_PILL: Record<string, string> = {
  live: "text-[#238c7d] bg-[rgba(73,174,156,.14)]", setup: "text-[#aa8100] bg-[rgba(227,177,14,.15)]", paused: "text-[#aa8100] bg-[rgba(227,177,14,.15)]",
  reconciliation: "text-[#7a3f8f] bg-[#f3e9f7]", closed: "bg-[#f0f1f3] text-[#686e78]", draft: "bg-[#f0f1f3] text-[#686e78]",
};

/* .activity-item icons */
const ACTIVITY = {
  request: ["fas fa-exchange-alt", "blue"],
  webhook: ["fas fa-paper-plane", "green"],
  project: ["fas fa-folder", "purple"],
  key: ["fas fa-key", "orange"],
  change: ["far fa-edit", "purple"],
} as const;

export default async function ClientOverview({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("clients");
  const id = Number((await params).id);
  const now = Date.now();

  const [[row], ints, projs, [key], audits] = await Promise.all([
    db.select({ c: clients, owner: users.name }).from(clients).leftJoin(users, eq(clients.accountOwnerId, users.id)).where(eq(clients.id, id)),
    db.select({ id: integrations.id, code: integrations.code }).from(integrations).where(eq(integrations.clientId, id)),
    db.select({
      p: projects,
      surveys: sql<number>`(select count(*) from ${surveys} where ${qc(surveys.projectId)} = ${qc(projects.id)})`,
      completes: sql<number>`(select coalesce(sum(${qc(surveys.completes)}), 0) from ${surveys} where ${qc(surveys.projectId)} = ${qc(projects.id)})`,
      entrants: sql<number>`(select count(*) from ${routingEvents} join ${surveys} on ${qc(surveys.id)} = ${qc(routingEvents.surveyId)} where ${qc(surveys.projectId)} = ${qc(projects.id)})`,
      lastSurvey: sql<string | null>`(select max(${qc(surveys.updatedAt)}) from ${surveys} where ${qc(surveys.projectId)} = ${qc(projects.id)})`,
    }).from(projects).where(eq(projects.clientId, id)).orderBy(desc(projects.updatedAt)),
    db.select().from(apiCredentials).where(and(eq(apiCredentials.ownerType, "client"), eq(apiCredentials.ownerId, id), eq(apiCredentials.status, "active"))).orderBy(desc(apiCredentials.createdAt)).limit(1),
    db.select({ a: auditLogs, by: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id))
      .where(and(eq(auditLogs.entityType, "client"), eq(auditLogs.entityId, id))).orderBy(desc(auditLogs.createdAt)).limit(30),
  ]);
  const c = row.c;
  const intIds = ints.length ? ints.map((i) => i.id) : [-1];

  const [logs, hooks, [lastOk], [lastHook], [openAlerts], [created]] = await Promise.all([
    db.select({ statusCode: apiLogs.statusCode, latencyMs: apiLogs.latencyMs, createdAt: apiLogs.createdAt, endpoint: apiLogs.endpoint, method: apiLogs.method })
      .from(apiLogs).where(and(inArray(apiLogs.integrationId, intIds), gte(apiLogs.createdAt, new Date(now - 60 * DAY)))).orderBy(desc(apiLogs.createdAt)),
    db.select({ status: webhooks.status, n: sql<number>`count(*)` }).from(webhooks)
      .where(and(inArray(webhooks.integrationId, intIds), gte(webhooks.createdAt, new Date(now - 30 * DAY)))).groupBy(webhooks.status),
    db.select({ at: sql<string | null>`max(${apiLogs.createdAt})` }).from(apiLogs).where(and(inArray(apiLogs.integrationId, intIds), sql`${apiLogs.statusCode} < 400`)),
    db.select({ event: webhooks.event, status: webhooks.status, createdAt: webhooks.createdAt }).from(webhooks).where(inArray(webhooks.integrationId, intIds)).orderBy(desc(webhooks.createdAt)).limit(1),
    db.select({ n: sql<number>`count(*)` }).from(alerts).where(and(ne(alerts.status, "resolved"),
      or(and(eq(alerts.entityType, "client"), eq(alerts.entityId, id)), and(eq(alerts.entityType, "integration"), inArray(alerts.entityId, intIds))))),
    db.select({ by: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id))
      .where(and(eq(auditLogs.entityType, "client"), eq(auditLogs.entityId, id), eq(auditLogs.action, "created"))).orderBy(asc(auditLogs.createdAt)).limit(1),
  ]);

  /* API numbers: last 30 days vs the 30 days before */
  const cut = now - 30 * DAY;
  const cur = logs.filter((l) => l.createdAt.getTime() >= cut);
  const prev = logs.length - cur.length;
  const ok = cur.filter((l) => l.statusCode < 400).length;
  const successRate = cur.length ? (ok / cur.length) * 100 : null;
  const authRate = cur.length ? ((cur.length - cur.filter((l) => l.statusCode === 401).length) / cur.length) * 100 : null;
  const p95 = cur.length ? percentile(cur.map((l) => l.latencyMs), 95) : null;
  const reqChange = prev ? ((cur.length - prev) / prev) * 100 : 0;
  const hookTotal = hooks.reduce((s, h) => s + Number(h.n), 0);
  const hookRate = hookTotal ? (Number(hooks.find((h) => h.status === "delivered")?.n ?? 0) / hookTotal) * 100 : null;
  const activeProjects = projs.filter((p) => p.p.status === "live");
  const ipCount = c.ipWhitelist?.split("\n").filter((l) => l.trim()).length ?? 0;

  /* Recent Activity: latest request, latest webhook and the latest account changes */
  const lastReq = logs[0];
  const activity = [
    ...(lastReq ? [{ kind: lastReq.statusCode < 400 ? "request" : "request", at: lastReq.createdAt, title: lastReq.statusCode < 400 ? "API request completed successfully" : "API request failed", text: `${lastReq.method} ${lastReq.endpoint} • ${lastReq.statusCode} • ${lastReq.latencyMs} ms` }] : []),
    ...(lastHook ? [{ kind: "webhook", at: lastHook.createdAt, title: lastHook.status === "delivered" ? "Webhook delivered" : `Webhook ${lastHook.status}`, text: `${titleCase(lastHook.event)} callback ${lastHook.status === "delivered" ? "delivered successfully" : lastHook.status}.` }] : []),
    ...audits.slice(0, 4).map(({ a, by }) => ({
      kind: a.action === "viewed_credentials" || a.summary.includes("key") ? "key" : "change", at: a.createdAt,
      title: titleCase(a.action.replace("_", " ")), text: `${by ?? "System"} ${a.summary}.`,
    })),
  ].sort((x, y) => y.at.getTime() - x.at.getTime()).slice(0, 4) as { kind: keyof typeof ACTIVITY; at: Date; title: string; text: string }[];

  const health = c.apiHealth === "down" ? "down" : c.apiHealth;

  return (
    <>
      <StatGrid at="xl">
        <StatCard label="API Requests (30d)" value={fmt.compact(cur.length)} hint={`${Math.abs(reqChange).toFixed(1)}% vs previous period`}
          hintTone={reqChange >= 0 ? "green" : "red"} hintIcon={reqChange >= 0 ? "fas fa-arrow-up" : "fas fa-arrow-down"} icon={<Icon name="fas fa-exchange-alt" />} />
        <StatCard label="API Success Rate" value={fmt.pct(successRate, 2)} hint={successRate == null ? "No traffic" : successRate >= 99 ? "Healthy" : successRate >= 95 ? "Degraded" : "Unhealthy"}
          hintTone={successRate == null || successRate >= 99 ? "green" : successRate >= 95 ? "yellow" : "red"} icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Active Projects" value={activeProjects.length} hint={`${projs.length} total projects`} hintTone="yellow" icon={<Icon name="fas fa-folder-open" />} />
        <StatCard label="P95 API Latency" value={fmt.ms(p95)} hint={p95 == null ? "No traffic" : p95 <= P95_TARGET ? "Within target" : "Above target"}
          hintTone={p95 == null || p95 <= P95_TARGET ? "green" : "red"} icon={<Icon name="far fa-clock" />} />
      </StatGrid>

      <div className="grid grid-cols-1 gap-x-[15px] lg:grid-cols-3">
        <Card className="mb-[10px]">
          <CardHeader icon={<Icon name="far fa-building" />} title="Company Information" description="Account and organization details" />
          <div className="px-5 py-2">
            <DetailRows items={[
              ["Company", c.name], ["Client ID", c.code], ["Industry", c.industry ?? "—"],
              ["Website", c.website ? <a key="w" href={c.website} target="_blank" rel="noopener noreferrer">{c.website.replace(/^https?:\/\//, "")}</a> : "—"],
              ["Environment", ENVIRONMENT_LABELS[c.environment] ?? c.environment], ["Created", fmt.date(c.createdAt)],
            ]} />
          </div>
        </Card>
        <Card className="mb-[10px]">
          <CardHeader icon={<Icon name="far fa-user" />} iconTone="green" title="Primary Contact" description="Client communication contact" />
          <div className="px-5 py-2">
            <DetailRows items={[
              ["Name", c.contactName ?? "—"], ["Job Title", c.contactTitle ?? "—"],
              ["Email", c.contactEmail ? <a key="e" href={`mailto:${c.contactEmail}`}>{c.contactEmail}</a> : "—"],
              ["Phone", c.contactPhone ?? "—"],
              ["Location", [c.city, c.country].filter(Boolean).join(", ") || "—"],
              ["Address", [c.addressLine, c.state, c.postalCode].filter(Boolean).join(", ") || "—"],
            ]} />
          </div>
        </Card>
        <Card className="mb-[10px]">
          <CardHeader icon={<Icon name="fas fa-user-cog" />} iconTone="purple" title="Account Information" description="Internal account configuration" />
          <div className="px-5 py-2">
            <DetailRows items={[
              ["Account Manager", row.owner ?? "—"], ["Currency", c.currency], ["Payment Terms", c.paymentTerms],
              ["Credit Limit", new Intl.NumberFormat("en-US", { style: "currency", currency: c.currency, maximumFractionDigits: 0 }).format(c.creditLimit)],
              ["Billing Email", c.billingEmail ?? "—"], ["Last Updated", fmt.date(c.updatedAt)],
            ]} />
          </div>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-x-[15px] lg:grid-cols-12">
        <Card className="mb-4 lg:col-span-5">
          <CardHeader icon={<Icon name="fas fa-heartbeat" />} iconTone="green" title="Integration Health" description="Current client integration performance"
            actions={<StatusBadge value={health} />} />
          <div className="px-5 py-2">
            <HealthItem name="API Success Rate" value={fmt.pct(successRate, 2)} bar={successRate ?? undefined} />
            <HealthItem name="Webhook Delivery" value={fmt.pct(hookRate)} bar={hookRate ?? undefined} />
            <HealthItem name="Authentication Success" value={fmt.pct(authRate)} bar={authRate ?? undefined} />
            <HealthItem name="Last Successful Request" value={lastOk?.at ? fmt.ago(new Date(lastOk.at)) : "—"} />
            <HealthItem name="Open Alerts" value={Number(openAlerts.n)} valueClass={Number(openAlerts.n) ? "!text-[#d9534f]" : "!text-[#28a745]"} />
          </div>
        </Card>
        <Card className="mb-4 lg:col-span-7">
          <CardHeader icon={<Icon name="fas fa-plug" />} title="API Configuration" description="Current integration configuration"
            actions={<ButtonLink href={`/clients/${id}/credentials`} variant="light" size="sm">Manage Credentials</ButtonLink>} />
          <div className="grid grid-cols-1 gap-x-[15px] px-5 py-2 md:grid-cols-2">
            <ApiBox label="API Access">
              {c.apiEnabled
                ? <span className="text-[#28a745]"><Icon name="fas fa-check-circle" className="mr-1" />Enabled</span>
                : <span className="text-[#d9534f]"><Icon name="far fa-times-circle" className="mr-1" />Disabled</span>}
            </ApiBox>
            <ApiBox label="Environment">{ENVIRONMENT_LABELS[c.environment] ?? c.environment}</ApiBox>
            <ApiBox label="Rate Limit">{fmt.num(c.rateLimitPerMin)} requests / minute</ApiBox>
            <ApiBox label="Monthly Limit">{c.monthlyRequestLimit ? `${fmt.num(c.monthlyRequestLimit)} requests` : "Unlimited"}</ApiBox>
            <ApiBox label="Webhook URL" className="md:col-span-2">{c.webhooksEnabled ? c.callbackUrl ?? "—" : "Webhooks disabled"}</ApiBox>
            <ApiBox label="IP Restriction">{c.ipRestriction ? `Enabled • ${ipCount} approved IP${ipCount === 1 ? "" : "s"}` : "Disabled"}</ApiBox>
            <ApiBox label="API Key">{key ? `${key.keyPrefix}••••••••` : "No active key"}</ApiBox>
          </div>
        </Card>
      </div>

      <Card className="mb-[10px]">
        <CardHeader icon={<Icon name="fas fa-folder-open" />} iconTone="purple" title="Active Projects" description="Current projects for this client"
          actions={<ButtonLink href={`/projects?client=${id}`} variant="light" size="sm">View All Projects</ButtonLink>} />
        <Table>
          <thead><tr><th>Project</th><th>Country</th><th>Surveys</th><th>Completes</th><th>Conversion</th><th>Status</th><th>Last Activity</th></tr></thead>
          <tbody>
            {activeProjects.length === 0 && <tr><td colSpan={7} className="dt-empty">No live projects for this client.</td></tr>}
            {activeProjects.map(({ p, surveys: n, completes, entrants, lastSurvey }) => {
              const last = Math.max(p.updatedAt.getTime(), lastSurvey ? new Date(lastSurvey).getTime() : 0);
              return (
                <tr key={p.id}>
                  <td><Link href={`/projects/${p.id}`} className="font-semibold text-primary hover:text-gold">{p.name}</Link><div className="text-[10px] text-[#6c757d]">{p.code}</div></td>
                  <td>{p.country}</td>
                  <td>{n}</td>
                  <td>{fmt.num(Number(completes))} / {fmt.num(p.requiredCompletes)}</td>
                  <td>{Number(entrants) ? fmt.pct((Number(completes) / Number(entrants)) * 100) : "—"}</td>
                  <td><span className={cn("inline-flex rounded-[14px] px-[7px] py-1 text-[10px] font-semibold leading-none", PROJECT_PILL[p.status] ?? PROJECT_PILL.draft)}>{titleCase(p.status)}</span></td>
                  <td>{fmt.ago(new Date(last))}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card>

      <RulesCard clientId={id} redirects={c.redirectRules ?? (ints.some((i) => i.code === "INT-OPN-001") ? elicitRedirects(apiPublicUrl()) : defaultRedirects(c.code, apiPublicUrl()))} quality={c.qualityRequirements ?? null} canEdit={hasPermission(user.permissions, "clients", "write")} />
      <div className="grid grid-cols-1 gap-x-[15px] gap-y-[10px] lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader icon={<Icon name="far fa-clock" />} title="Recent Activity" description="Latest client and integration events"
            actions={<ButtonLink href={`/clients/${id}/activity`} variant="light" size="sm">View All Activity</ButtonLink>} />
          <div className="px-5 pb-5 pt-2">
            <ActivityList items={activity.map((a) => ({ icon: ACTIVITY[a.kind][0], tone: ACTIVITY[a.kind][1], title: a.title, text: a.text, time: fmt.ago(a.at) }))} />
          </div>
        </Card>
        <div className="lg:col-span-5">
          <NotesCard clientId={id} notes={c.notes} canEdit={hasPermission(user.permissions, "clients", "write")}
            footer={<DetailRows items={[["Created by", created?.by ?? "—"], ["Last updated", fmt.dateTime(c.updatedAt)]]} />} />
        </div>
      </div>
    </>
  );
}
