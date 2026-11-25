import { and, desc, eq, gte, inArray, or } from "drizzle-orm";
import { db, apiLogs, auditLogs, clients, integrations, projects, users, webhooks } from "@/db";
import { requirePermission } from "@/lib/auth";
import { fmt, titleCase } from "@/lib/utils";
import { StatCard, StatGrid } from "@/components/stat-card";
import { Icon } from "@/components/ui/icon";
import { ActivityLog, type ActivityEvent } from "./activity-log";

const DAY = 86400000;
const WINDOW = 30 * DAY; // the log covers the last 30 days
const PER_SOURCE = 300;

const reqId = (n: number) => `req_${n.toString(16).padStart(8, "0")}`;
const CREDENTIAL = /API key|credential|IP whitelist|signing secret/i;

export default async function ClientActivity({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("clients");
  const id = Number((await params).id);
  const now = Date.now();
  const since = new Date(now - WINDOW);

  const [[c], ints, projs] = await Promise.all([
    db.select({ name: clients.name }).from(clients).where(eq(clients.id, id)),
    db.select({ id: integrations.id, name: integrations.name, environment: integrations.environment }).from(integrations).where(eq(integrations.clientId, id)),
    db.select({ id: projects.id }).from(projects).where(eq(projects.clientId, id)),
  ]);
  const intIds = ints.length ? ints.map((i) => i.id) : [-1];
  const projIds = projs.length ? projs.map((p) => p.id) : [-1];
  const intName = new Map(ints.map((i) => [i.id, i]));

  const [logs, hooks, audits] = await Promise.all([
    db.select().from(apiLogs).where(and(inArray(apiLogs.integrationId, intIds), gte(apiLogs.createdAt, since))).orderBy(desc(apiLogs.createdAt)).limit(PER_SOURCE),
    db.select().from(webhooks).where(and(inArray(webhooks.integrationId, intIds), gte(webhooks.createdAt, since))).orderBy(desc(webhooks.createdAt)).limit(PER_SOURCE),
    db.select({ a: auditLogs, by: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id))
      .where(and(gte(auditLogs.createdAt, since), or(
        and(eq(auditLogs.entityType, "client"), eq(auditLogs.entityId, id)),
        and(eq(auditLogs.entityType, "project"), inArray(auditLogs.entityId, projIds)),
      ))).orderBy(desc(auditLogs.createdAt)).limit(PER_SOURCE),
  ]);

  const events: ActivityEvent[] = [
    ...logs.map((l): ActivityEvent => {
      const auth = l.statusCode === 401 || l.statusCode === 403;
      const ok = l.statusCode < 400;
      const env = intName.get(l.integrationId)?.environment === "sandbox" ? "Sandbox" : "Production";
      return {
        key: `api-${l.id}`, type: auth ? "auth" : "api",
        title: auth ? "Authentication failed" : ok ? "API request completed" : "API request failed",
        description: `${l.method} ${l.endpoint} • ${l.statusCode}${l.errorType ? ` ${l.errorType}` : ""} • ${l.latencyMs} ms`,
        status: ok ? "Success" : "Failed", severity: auth || l.statusCode >= 500 ? "High" : ok ? "Low" : "Medium",
        source: `${env} API`, reference: reqId(l.id), at: l.createdAt.toISOString(),
        details: { request_id: reqId(l.id), integration: intName.get(l.integrationId)?.name ?? null, method: l.method, endpoint: l.endpoint, status: l.statusCode, latency_ms: l.latencyMs, error: l.errorType },
      };
    }),
    ...hooks.map((h): ActivityEvent => ({
      key: `hook-${h.id}`, type: "webhook",
      title: h.status === "delivered" ? "Webhook delivered" : h.status === "pending" ? "Webhook pending retry" : "Webhook delivery failed",
      description: `${h.event} callback${h.responseCode ? ` • HTTP ${h.responseCode}` : ""}${h.attempts > 1 ? ` • ${h.attempts} attempts` : ""}`,
      status: h.status === "delivered" ? "Success" : "Failed", severity: h.status === "delivered" ? "Low" : "Medium",
      source: "System", reference: `wh_${h.id}`, at: h.createdAt.toISOString(),
      details: { event: h.event, url: h.url, status: h.status, response_code: h.responseCode, attempts: h.attempts },
    })),
    ...audits.map(({ a, by }): ActivityEvent => {
      const credential = a.entityType === "client" && (CREDENTIAL.test(a.summary) || a.action.includes("credential") || a.action.includes("secret"));
      const type = a.entityType === "project" ? "project" : credential ? "credential" : "admin";
      const security = credential || a.action === "status_changed";
      return {
        key: `audit-${a.id}`, type, title: titleCase(a.action.replace(/_/g, " ")), description: `${by ?? "System"} ${a.summary}`,
        status: security ? "Security" : "Updated", severity: a.action === "revoked" || a.action === "status_changed" ? "Medium" : "Low",
        source: by ?? "System", reference: `${a.entityType}#${a.entityId}`, at: a.createdAt.toISOString(),
        details: { action: a.action, entity: a.entityType, entity_id: a.entityId, summary: a.summary, user: by },
      };
    }),
  ].sort((x, y) => y.at.localeCompare(x.at));

  /* KPI cards: last 24 hours vs the 24 hours before */
  const inDay = (e: ActivityEvent, from: number) => { const t = new Date(e.at).getTime(); return t >= from && t < from + DAY; };
  const today = events.filter((e) => inDay(e, now - DAY));
  const yesterday = events.filter((e) => inDay(e, now - 2 * DAY)).length;
  const okCount = today.filter((e) => e.status === "Success").length;
  const failCount = today.filter((e) => e.status === "Failed").length;
  const adminCount = today.filter((e) => e.type === "admin" || e.type === "credential").length;
  const change = yesterday ? ((today.length - yesterday) / yesterday) * 100 : 0;
  const pct = (n: number) => fmt.pct(today.length ? (n / today.length) * 100 : 0, 2);

  return (
    <>
      <StatGrid at="xl">
        <StatCard label="Events (24h)" value={fmt.num(today.length)} hint={`${Math.abs(change).toFixed(1)}% vs previous day`}
          hintTone={change >= 0 ? "green" : "red"} hintIcon={change >= 0 ? "fas fa-arrow-up" : "fas fa-arrow-down"} icon={<Icon name="fas fa-stream" />} />
        <StatCard label="Successful Events" value={fmt.num(okCount)} hint={`${pct(okCount)} success`} icon={<Icon name="fas fa-check" />} />
        <StatCard label="Failed / Error" value={fmt.num(failCount)} hint={`${pct(failCount)} of events`} hintTone="red" icon={<Icon name="fas fa-exclamation-triangle" />} />
        <StatCard label="Admin Changes" value={fmt.num(adminCount)} hint="Last 24 hours" hintTone="muted" icon={<Icon name="fas fa-user-shield" />} />
      </StatGrid>
      <ActivityLog events={events} clientName={c.name} />
    </>
  );
}
