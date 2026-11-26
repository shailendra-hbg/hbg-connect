import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { asc, desc, eq, gte } from "drizzle-orm";
import { db, apiCredentials, auditLogs, clients, integrationEndpoints, integrations, ipAllowlist, suppliers, users, webhookConfigs, webhooks } from "@/db";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { getSettings } from "@/lib/settings";
import { toDateInput } from "@/lib/utils";
import { API_DEFAULTS } from "@/config/api-settings";
import { PageHeader } from "@/components/page-header";
import { ApiSettingsView } from "./api-settings-view";

export const metadata: Metadata = { title: "API Settings" };
const DAY = 86_400_000;

export default async function ApiSettingsPage() {
  const me = await requirePermission("integrations");
  if (!canDo(me.permissions, "Settings.View") && !canDo(me.permissions, "API.Integration.View")) redirect("/forbidden");
  const since = new Date(Date.now() - 7 * DAY);
  const [ints, endpoints, creds, ips, hooks, deliveries, people, partners, logs, defaults] = await Promise.all([
    db.select().from(integrations).orderBy(asc(integrations.code)),
    db.select().from(integrationEndpoints).orderBy(asc(integrationEndpoints.id)),
    db.select().from(apiCredentials).orderBy(desc(apiCredentials.createdAt)),
    db.select().from(ipAllowlist).orderBy(desc(ipAllowlist.createdAt)),
    db.select().from(webhookConfigs).orderBy(asc(webhookConfigs.id)),
    db.select().from(webhooks).where(gte(webhooks.createdAt, since)).orderBy(desc(webhooks.createdAt)),
    db.select({ id: users.id, name: users.name }).from(users).orderBy(asc(users.name)),
    Promise.all([db.select({ id: clients.id, name: clients.name }).from(clients), db.select({ id: suppliers.id, name: suppliers.name }).from(suppliers)]),
    db.select({ a: auditLogs, by: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id)).where(eq(auditLogs.entityType, "integration")).orderBy(desc(auditLogs.createdAt), desc(auditLogs.id)),
    getSettings(API_DEFAULTS.map((d) => d.key)),
  ]);
  const name = (id: number | null) => people.find((p) => p.id === id)?.name ?? "—";
  const partner = (i: typeof ints[number]) => (i.clientId ? partners[0].find((c) => c.id === i.clientId)?.name : partners[1].find((s) => s.id === i.supplierId)?.name) ?? "—";
  const defaultLogs = await db.select({ a: auditLogs, by: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id)).where(eq(auditLogs.entityType, "setting")).orderBy(desc(auditLogs.createdAt));
  return (
    <>
      <PageHeader title="API Settings" description="Connection, security and limits for every API integration." crumbs={[{ label: "Administration" }, { label: "API Settings" }]} />
      <ApiSettingsView
        meId={me.id} today={toDateInput(new Date())} isAdmin={me.permissions.includes("*")}
        can={{ integration: canDo(me.permissions, "API.Integration.Edit"), credential: canDo(me.permissions, "API.Credential.Edit"), settings: canDo(me.permissions, "Settings.Configure") }}
        integrations={ints.map((i) => ({
          id: i.id, code: i.code, name: i.name, partner: partner(i), type: i.type, environment: i.environment, apiVersion: i.apiVersion, authType: i.authType, baseUrl: i.baseUrl ?? "",
          sandboxBaseUrl: i.sandboxBaseUrl ?? "", status: i.status, ownerId: i.ownerId, uat: toDateInput(i.uatCertifiedAt), useDefaults: i.useDefaults,
          rpm: i.requestsPerMinute, rph: i.requestsPerHour, timeoutMs: i.timeoutSec * 1000, onLimit: ["backoff", "queue", "drop"].includes(i.rateLimitHandling) ? i.rateLimitHandling : "backoff",
          retries: i.retryCount, firstRetry: i.retryDelaySec, backoff: Number(i.backoff) || 2, maxDelay: i.maxDelaySec, lastTest: i.lastTestResult ?? "", lastTestAt: i.lastTestAt?.toISOString() ?? null,
          endpoints: endpoints.filter((e) => e.integrationId === i.id).map((e) => ({ id: e.id, name: e.name, method: e.method, path: e.path, timeoutMs: e.timeoutSec * 1000, rateLimit: e.rateLimitPerMin, active: e.status !== "disabled" })),
        }))}
        credentials={creds.map((c) => ({ id: c.id, integrationId: c.integrationId, label: c.label, type: c.credType, environment: c.environment, last4: c.keyPrefix, created: toDateInput(c.createdAt), expires: toDateInput(c.expiresAt), status: c.status, lastUsed: c.lastUsedAt?.toISOString() ?? null, revokedReason: c.revokedReason ?? "" }))}
        ips={ips.map((r) => ({ id: r.id, integrationId: r.integrationId, environment: r.environment, cidr: r.cidr, label: r.label, reason: r.reason ?? "", status: r.status, requestedBy: r.requestedBy, by: name(r.requestedBy), approvedBy: name(r.approvedBy), approvedAt: r.approvedAt?.toISOString() ?? null, added: r.createdAt.toISOString() }))}
        webhooks={hooks.map((w) => {
          const list = deliveries.filter((d) => d.integrationId === w.integrationId && d.url === w.url);
          return { id: w.id, integrationId: w.integrationId, url: w.url, security: w.security, retries: w.retries, firstRetry: w.firstRetrySec, timeoutMs: w.timeoutMs, events: w.events, active: w.active,
            sent: list.length, failed: list.filter((d) => d.status === "failed").length, last: list[0]?.createdAt.toISOString() ?? null,
            recent: list.slice(0, 8).map((d) => ({ at: d.createdAt.toISOString(), event: d.event, code: d.responseCode, tries: d.attempts, status: d.status })) };
        })}
        people={people} defaults={defaults}
        logs={logs.map(({ a, by }) => ({ integrationId: a.entityId!, at: a.createdAt.toISOString(), by: by ?? "System", text: a.summary }))}
        defaultLogs={defaultLogs.filter(({ a }) => a.summary.startsWith("API defaults:")).map(({ a, by }) => ({ at: a.createdAt.toISOString(), by: by ?? "System", text: a.summary.replace(/^API defaults:\s*/, "") }))}
      />
    </>
  );
}
