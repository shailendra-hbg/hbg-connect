import Link from "next/link";
import { and, desc, eq, gte, or, sql } from "drizzle-orm";
import { db, apiCredentials, apiLogs, auditLogs, fieldMappings, integrationEndpoints, integrations, suppliers, users, webhooks } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { userOptions } from "@/lib/lookups";
import { percentile } from "@/lib/metrics";
import { cn, fmt, titleCase } from "@/lib/utils";
import { Card, CardHeader } from "@/components/ui/card";
import { StatCard, StatGrid } from "@/components/stat-card";
import { DetailRows } from "@/components/detail-list";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Table } from "@/components/ui/table";
import { CopyField, Warning } from "@/components/credential-ui";
import {
  AddEndpointButton, AddIpButton, ChangeLog, EndpointsTable, IntegrationSwitcher, GenerateKeyButton, IpList, LifecycleCard, RotateButton, SecretField,
  type ChangeRow, type EndpointRow,
} from "./api-config-view";
import { LinksCard } from "./links-card";
import { apiPublicUrl, loadSupplierLinks } from "@/lib/supplier-links";

const DAY = 86400000;
const P95_TARGET = 500; // ms
const GOOD = "text-[#28a745]";
const pad = (n: number) => String(n).padStart(6, "0");
/* .mapping-label boxes, in the original order */
const MAPPING_BOXES = [["country", "COUNTRIES"], ["language", "LANGUAGES"], ["qualification", "QUALIFICATIONS"], ["answer", "ANSWERS"], ["status", "STATUSES"], ["termination", "TERMINATIONS"], ["device", "DEVICES"]] as const;

/* Change Log wording for audit actions */
function changeOf(action: string, summary: string) {
  if (action === "rotated_credential") return "Credential Rotated";
  if (/IP whitelist/.test(summary)) return summary.startsWith("removed") ? "IP Removed" : "IP Added";
  if (/added endpoint/.test(summary)) return "Endpoint Added";
  if (/added integration/.test(summary)) return "Integration Added";
  if (/updated integration/.test(summary)) return "Integration Updated";
  if (action === "tested") return "Integration Tested";
  if (action === "status_changed") return "Status Changed";
  return titleCase(action.replace(/_/g, " "));
}

const parseIps = (json: string | null): { ip: string; description: string }[] => {
  try { const v = json ? JSON.parse(json) : []; return Array.isArray(v) ? v : []; } catch { return []; }
};

export default async function SupplierApiConfiguration({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SP> }) {
  const user = await requirePermission("suppliers");
  const id = Number((await params).id);
  const sp = flat(await searchParams);
  const canWrite = hasPermission(user.permissions, "suppliers", "write");
  const now = Date.now();

  const [[s], ints, owners, links] = await Promise.all([
    db.select().from(suppliers).where(eq(suppliers.id, id)),
    db.select({ i: integrations, owner: users.name }).from(integrations).leftJoin(users, eq(integrations.ownerId, users.id))
      .where(and(eq(integrations.supplierId, id), eq(integrations.type, "supply"))).orderBy(desc(sql`${integrations.environment} = 'production'`), integrations.id),
    userOptions(),
    loadSupplierLinks(id),
  ]);
  const sel = ints.find((r) => r.i.id === Number(sp.int)) ?? ints[0];
  const i = sel?.i;
  const intId = i?.id ?? -1;

  const [logs, endpoints, maps, hooks, [cred], audits, [rotation]] = await Promise.all([
    db.select({ endpoint: apiLogs.endpoint, status: apiLogs.statusCode, latency: apiLogs.latencyMs, error: apiLogs.errorType, at: apiLogs.createdAt })
      .from(apiLogs).where(and(eq(apiLogs.integrationId, intId), gte(apiLogs.createdAt, new Date(now - 30 * DAY)))).orderBy(desc(apiLogs.createdAt)),
    db.select().from(integrationEndpoints).where(eq(integrationEndpoints.integrationId, intId)).orderBy(integrationEndpoints.id),
    db.select({ category: fieldMappings.category, status: fieldMappings.status }).from(fieldMappings).where(eq(fieldMappings.integrationId, intId)),
    db.select().from(webhooks).where(eq(webhooks.integrationId, intId)).orderBy(desc(webhooks.createdAt)).limit(500),
    db.select().from(apiCredentials).where(and(eq(apiCredentials.ownerType, "supplier"), eq(apiCredentials.ownerId, id), eq(apiCredentials.status, "active")))
      .orderBy(desc(sql`${apiCredentials.environment} = ${i?.environment ?? "production"}`), desc(apiCredentials.createdAt)).limit(1),
    db.select({ a: auditLogs, by: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id))
      .where(or(and(eq(auditLogs.entityType, "supplier"), eq(auditLogs.entityId, id)), and(eq(auditLogs.entityType, "integration"), eq(auditLogs.entityId, intId))))
      .orderBy(desc(auditLogs.createdAt)).limit(50),
    db.select({ at: auditLogs.createdAt }).from(auditLogs)
      .where(and(eq(auditLogs.entityType, "supplier"), eq(auditLogs.entityId, id), eq(auditLogs.action, "rotated_credential"))).orderBy(desc(auditLogs.createdAt)).limit(1),
  ]);

  /* KPIs */
  const ok = logs.filter((l) => l.status < 400);
  const successRate = logs.length ? (ok.length / logs.length) * 100 : null;
  const p95 = logs.length ? percentile(logs.map((l) => l.latency), 95) : null;
  const day = logs.filter((l) => l.at.getTime() >= now - DAY);
  const failed24 = day.filter((l) => l.status >= 400).length;
  const lastError = logs.find((l) => l.status >= 400);
  const delivered = hooks.filter((h) => h.status === "delivered");
  const postback = hooks.length ? (delivered.length / hooks.length) * 100 : null;
  const health = i?.health ?? "not monitored";

  /* endpoints: last call and P95 from the API logs of the same path */
  const byPath = new Map<string, typeof logs>();
  for (const l of logs) byPath.set(l.endpoint, [...(byPath.get(l.endpoint) ?? []), l]);
  const endpointRows: EndpointRow[] = endpoints.map((e) => {
    const calls = byPath.get(e.path) ?? [];
    return {
      id: e.id, name: e.name, method: e.method, path: e.path, timeout: e.timeoutSec, limit: e.rateLimitPerMin, status: e.status,
      lastCall: calls[0] ? fmt.ago(calls[0].at) : "Never", p95: calls.length ? fmt.ms(percentile(calls.map((c) => c.latency), 95)) : "—",
    };
  });

  /* webhooks: latest delivery per event */
  const latestByEvent = hooks.filter((h, k) => hooks.findIndex((x) => x.event === h.event) === k);

  const mapCount = (c: string) => maps.filter((m) => m.category === c).length;
  const unmapped = maps.filter((m) => m.status !== "mapped").length;
  const ips = parseIps(s.ipWhitelist);
  const [testState, testMessage] = (i?.lastTestResult ?? "").split("|");

  const changes: ChangeRow[] = audits.map(({ a, by }) => ({
    id: a.id,
    at: a.createdAt.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
    change: changeOf(a.action, a.summary),
    entity: a.summary.match(/INT-\d+|CRD-\d+/)?.[0] ?? (a.entityType === "integration" ? i?.code ?? "—" : s.code),
    previous: a.previousValue ?? "—", next: a.newValue ?? "—", by: by ?? "System", correlation: `COR-${pad(a.id)}`,
  }));

  return (
    <>
      <IntegrationSwitcher supplierId={id} canWrite={canWrite} owners={owners}
        options={ints.map(({ i: x }) => ({ value: String(x.id), label: `${x.code} — ${x.name} ${x.apiVersion} — ${titleCase(x.environment)}` }))}
        current={i ? { id: i.id, name: i.name, apiVersion: i.apiVersion, status: i.status, baseUrl: i.baseUrl ?? "", ownerId: i.ownerId ? String(i.ownerId) : "", environment: i.environment } : null} />

      <StatGrid at="xl">
        <StatCard label="API Health" value={health === "not monitored" ? "N/A" : titleCase(health)} hint={successRate == null ? "No calls in 30 days" : `${fmt.pct(successRate, 2)} successful`}
          hintTone={successRate == null ? "muted" : successRate >= 99 ? "green" : successRate >= 95 ? "yellow" : "red"} tone="success" icon={<Icon name="fas fa-heartbeat" />} />
        <StatCard label="P95 Latency" value={p95 == null ? "—" : fmt.ms(p95)} hint={p95 == null ? "No calls in 30 days" : p95 <= P95_TARGET ? "Within target" : `Above ${P95_TARGET} ms target`}
          hintTone={p95 == null ? "muted" : p95 <= P95_TARGET ? "green" : "red"} tone="primary" icon={<Icon name="far fa-clock" />} />
        <StatCard label="Failed Calls (24h)" value={fmt.num(failed24)} hint={`${fmt.pct(day.length ? (failed24 / day.length) * 100 : 0, 2)} of API calls`}
          hintTone={failed24 ? "red" : "green"} tone="danger" icon={<Icon name="fas fa-exclamation-triangle" />} />
        <StatCard label="Postback Delivery" value={postback == null ? "—" : fmt.pct(postback)} hint={delivered[0] ? `Last success ${fmt.ago(delivered[0].createdAt)}` : "No successful delivery yet"}
          hintTone="plain" tone="purple" icon={<Icon name="fas fa-paper-plane" />} />
      </StatGrid>

      <div className="grid grid-cols-1 gap-x-[15px] lg:grid-cols-2">
        <Card className="mb-4 flex flex-col">
          <CardHeader icon={<Icon name="fas fa-cogs" />} title="Integration Configuration" description="Primary integration settings" />
          <div className="p-5">
            <DetailRows items={[
              ["Integration ID", i ? <Link href={`/integrations/${i.id}`}>{i.code}</Link> : "—"], ["Integration Name", i?.name ?? "—"], ["Direction", "Supply"],
              ["API Version", i?.apiVersion ?? "—"], ["Base URL", i?.baseUrl ?? "—"], ["Technical Owner", sel?.owner ?? "—"],
              ["Last Successful Call", ok[0] ? <span className={GOOD}>{fmt.ago(ok[0].at)}</span> : "—"],
              ["Last Error", lastError ? fmt.ago(lastError.at) : <span className={GOOD}>None in last 30 days</span>],
            ]} />
          </div>
        </Card>
        <Card className="mb-4 flex flex-col">
          <CardHeader icon={<Icon name="fas fa-key" />} iconTone="purple" title="Authentication" description="Secure credential reference"
            actions={canWrite && (cred ? <RotateButton credId={cred.id} /> : <GenerateKeyButton supplierId={id} />)} />
          <div className="p-5">
            <DetailRows items={[["Authentication Type", i?.authType ?? "—"], ["Credential Reference", cred ? `CRD-${pad(cred.id)}` : "—"]]} />
            {cred ? (
              <>
                <div className="mt-4"><CopyField label="API Key" value={`${cred.keyPrefix}••••••`} /></div>
                <div className="mt-2"><SecretField /></div>
                <div className="mt-4 grid grid-cols-1 gap-x-[15px] md:grid-cols-2">
                  <DetailRows items={[["Created", fmt.date(cred.createdAt)], ["Last Rotation", fmt.date(rotation?.at ?? cred.createdAt)]]} />
                  <DetailRows items={[
                    ["Expires", cred.expiresAt ? fmt.date(cred.expiresAt) : "Never"],
                    ["Status", cred.expiresAt && cred.expiresAt.getTime() < now ? <span className="text-[#dc3545]">Expired</span> : <span className={GOOD}>Active</span>],
                  ]} />
                </div>
              </>
            ) : <p className="mt-4 text-xs text-[#8f97a9]">No active API credential for this supplier.</p>}
            <Warning icon="fas fa-shield-alt" className="mb-0 mt-4">
              Existing raw secrets are not exposed by this page. New secrets should only be displayed once during secure generation or rotation.
            </Warning>
          </div>
        </Card>
      </div>

      {links && <LinksCard supplierId={id} code={s.code} entryBase={apiPublicUrl()} links={links} canEdit={canWrite} />}

      <Card className="mb-[10px]">
        <CardHeader icon={<Icon name="fas fa-code" />} iconTone="green" title="API Endpoints" description="Callable supplier integration interfaces"
          actions={canWrite && i && <AddEndpointButton intId={i.id} />} />
        <EndpointsTable rows={endpointRows} />
      </Card>

      <div className="mt-4 grid grid-cols-1 gap-x-[15px] lg:grid-cols-12">
        <Card className="mb-4 lg:col-span-7">
          <CardHeader icon={<Icon name="fas fa-random" />} iconTone="purple" title="Mapping Configuration" description="Supplier values mapped to HBG standard entities"
            actions={<ButtonLink href={`/integrations/mapping${i ? `?integration=${i.id}` : ""}`} variant="light" size="sm">Manage Mappings</ButtonLink>} />
          <div className="p-5">
            <div className="grid grid-cols-2 gap-[15px] md:grid-cols-4">
              {[...MAPPING_BOXES.map(([k, l]) => [l, mapCount(k)] as const), ["UNMAPPED", unmapped] as const].map(([l, n]) => (
                <div key={l} className="rounded-lg border border-[#e3e8ee] bg-[#f8fafc] px-3.5 py-[13px] text-center">
                  <div className={cn("text-[22px] font-bold leading-none", l === "UNMAPPED" && n ? "text-[#e3b10e]" : "text-primary")}>{n}</div>
                  <div className="mt-1 text-[10px] font-semibold text-[#8c94a6]">{l}</div>
                </div>
              ))}
            </div>
            {unmapped > 0 && (
              <Warning icon="fas fa-exclamation-circle" className="mb-0 mt-4">
                {unmapped === 1 ? "One external value is" : `${unmapped} external values are`} currently unmapped. Unmapped values should not silently enter core HBG qualification or routing logic.
              </Warning>
            )}
          </div>
        </Card>
        <Card className="mb-4 lg:col-span-5">
          <CardHeader icon={<Icon name="fas fa-network-wired" />} iconTone="green" title="IP Whitelist" description="Approved supplier network origins"
            actions={canWrite && <AddIpButton supplierId={id} />} />
          <div className="p-5"><IpList supplierId={id} ips={ips} canWrite={canWrite} /></div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-x-[15px] lg:grid-cols-12">
        <Card className="mb-4 lg:col-span-7">
          <CardHeader icon={<Icon name="fas fa-paper-plane" />} title="Webhooks & Postbacks" description="Asynchronous supplier outcome notifications" />
          <div className="overflow-x-auto">
            <Table>
              <thead><tr><th>Event</th><th>Direction</th><th>URL</th><th>Last Delivery</th><th>Status</th></tr></thead>
              <tbody>
                {latestByEvent.length === 0 && <tr><td colSpan={5} className="text-center">No webhook deliveries yet.</td></tr>}
                {latestByEvent.map((h) => (
                  <tr key={h.event}>
                    <td>{h.event}</td><td>Outgoing</td>
                    <td><span className="font-mono text-[11px]">{(() => { try { return new URL(h.url).pathname; } catch { return h.url; } })()}</span></td>
                    <td>{fmt.ago(h.createdAt)}</td>
                    <td><StatusBadge value={h.status === "delivered" ? "active" : h.status} label={h.status === "delivered" ? "Active" : titleCase(h.status)} tone={h.status === "delivered" ? "success" : h.status === "pending" ? "warning" : "danger"} /></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card>
        <Card className="mb-4 lg:col-span-5">
          <CardHeader icon={<Icon name="fas fa-tachometer-alt" />} iconTone="orange" title="Rate Limit & Retry" description="Throttling and failure recovery" />
          <div className="p-5">
            <DetailRows items={i ? [
              ["Requests / Minute", fmt.num(i.requestsPerMinute)], ["Requests / Hour", fmt.num(i.requestsPerHour)], ["Default Timeout", `${i.timeoutSec} seconds`],
              ["Retry Count", i.retryCount], ["Retry Delay", `${i.retryDelaySec} seconds`], ["Backoff", i.backoff], ["429 Handling", i.rateLimitHandling],
            ] : []} />
          </div>
        </Card>
      </div>

      {i && (
        <LifecycleCard intId={i.id} stage={i.lifecycleStage} canWrite={canWrite}
          last={i.lastTestAt && testMessage ? { ok: testState === "pass", message: testMessage, at: fmt.ago(i.lastTestAt) } : null} />
      )}

      <Card className="mb-[10px]">
        <CardHeader icon={<Icon name="fas fa-history" />} iconTone="purple" title="Integration Change Log" description="Recent configuration and security changes"
          actions={<ButtonLink href={`/suppliers/${id}/activity`} variant="light" size="sm">View Full Activity</ButtonLink>} />
        <ChangeLog rows={changes} />
      </Card>
    </>
  );
}
