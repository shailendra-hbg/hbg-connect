import { desc, eq, sql } from "drizzle-orm";
import { db, clients, suppliers, users } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { flat, whereOf } from "@/lib/query";
import { fmt } from "@/lib/utils";
import { loadProjectReport } from "@/lib/project-report";
import { HEALTH_LABEL, STATUS_LABEL, loadIntegrationList } from "@/lib/integration-list";
import { loadIntegrationHealth } from "@/lib/integration-health";
import { loadApiActivity } from "@/lib/api-activity";
import { loadApiErrors } from "@/lib/api-errors";
import { loadApiLatency } from "@/lib/api-latency";
import { loadWebhooks } from "@/lib/webhooks";
import { loadAuthentication } from "@/lib/authentication";
import { loadMapping } from "@/lib/mapping";
import { authLabel } from "@/config/webhooks";

/* CSV export for the list pages' Export button. Uses the same filters as the list (?q, ?type, …). */

/* a text cell starting with = + - @ is prefixed with ' so spreadsheets do not run it as a formula */
const cell = (c: string | number | null | undefined) => (typeof c === "string" ? c.replace(/^\s*[=+\-@]/, (m) => `'${m}`) : String(c ?? ""));
const csv = (rows: (string | number | null | undefined)[][]) =>
  rows.map((r) => r.map((c) => `"${cell(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");

const EXPORTS = {
  clients: {
    module: "clients" as const,
    async rows(sp: Record<string, string | undefined>) {
      const where = whereOf(sp.q, [clients.name, clients.code, clients.country, users.name], [
        [clients.type, sp.type], [clients.status, sp.status],
        [clients.apiEnabled, sp.api === "yes" ? true : sp.api === "no" ? false : undefined],
      ]);
      const list = await db.select({ c: clients, owner: users.name }).from(clients).leftJoin(users, eq(clients.accountOwnerId, users.id)).where(where).orderBy(desc(clients.updatedAt));
      return [
        ["Client", "HBG ID", "Type", "Status", "Country", "Region", "API Enabled", "Integration", "API Health", "Account Owner", "Created"],
        ...list.map(({ c, owner }) => [c.name, c.code, c.type, c.status, c.country, c.region, c.apiEnabled ? "Yes" : "No", c.integrationType, c.apiHealth, owner, fmt.date(c.createdAt)]),
      ];
    },
  },
  suppliers: {
    module: "suppliers" as const,
    async rows(sp: Record<string, string | undefined>) {
      const quality = sp.quality === "good" ? sql`${suppliers.qualityScore} >= 92` : sp.quality === "watch" ? sql`${suppliers.qualityScore} >= 85 and ${suppliers.qualityScore} < 92` : sp.quality === "risk" ? sql`${suppliers.qualityScore} < 85` : undefined;
      const where = whereOf(sp.q, [suppliers.name, suppliers.code, suppliers.markets, suppliers.country, users.name], [[suppliers.type, sp.type], [suppliers.status, sp.status]], [quality]);
      const list = await db.select({ s: suppliers, manager: users.name }).from(suppliers).leftJoin(users, eq(suppliers.supplyManagerId, users.id)).where(where).orderBy(desc(suppliers.updatedAt));
      return [
        ["Supplier", "Supplier ID", "Type", "Status", "Markets", "Integration", "Environment", "API Health", "Quality Score", "Default CPI", "Currency", "Margin %", "Supply Manager", "Created"],
        ...list.map(({ s, manager }) => [s.name, s.code, s.type, s.status, s.markets, s.integrationType, s.environment, s.apiHealth, s.qualityScore, s.defaultCpi, s.currency, s.marginPct, manager, fmt.date(s.createdAt)]),
      ];
    },
  },
  /* integration-list.php → Export: the directory with the page filters */
  integrations: {
    module: "integrations" as const,
    async rows(sp: Record<string, string | undefined>) {
      const { rows } = await loadIntegrationList(sp);
      return [
        ["Integration", "Integration ID", "Partner", "Partner ID", "Type", "Environment", "API Version", "Authentication", "Status", "Health", "Uptime %", "Avg Latency (ms)", "Error Rate %", "Last Successful Call", "Technical Owner"],
        ...rows.map((r) => [r.name, r.code, r.partner, r.partnerCode, r.type, r.environment, r.apiVersion, r.authType, STATUS_LABEL[r.status] ?? r.status, HEALTH_LABEL[r.health] ?? r.health,
          r.successRate?.toFixed(2), r.avgLatency != null ? Math.round(r.avgLatency) : "", r.errorRate?.toFixed(1), r.lastSuccessAt ? fmt.date(r.lastSuccessAt) : "", r.owner]),
      ];
    },
  },
  /* mapping.php → Export: partner mapping directory for the page filters */
  mapping: {
    module: "integrations" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadMapping(sp);
      return [
        ["Mapping ID", "Integration", "Type", "External Key", "External Value", "HBG Value", "Direction", "Version", "Effective Date", "Status", "Validation", "Modified By"],
        ...d.rows.map((r) => [r.ref, r.integration, r.mapType, r.externalKey, r.externalValue, r.hbgValue ? `${r.hbgValue} (${r.hbgText})` : "", r.direction, r.version, r.effectiveDate, r.status, r.validation, r.modifiedBy]),
      ];
    },
  },
  /* authentication.php → Export: credential reference metadata (never secret values) and IP rules */
  authentication: {
    module: "integrations" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadAuthentication(sp);
      return [
        ["Credential Reference", "Label", "Integration", "Integration ID", "Authentication", "Environment", "Created", "Expiry", "Last Rotation", "Next Rotation", "Version", "Status", "Owner"],
        ...d.credentials.map((r) => [r.ref, r.label, r.integration, r.code, r.authType, r.environment, r.createdOn, r.expiresOn, r.lastRotatedOn, r.nextRotationOn, r.version, r.status, r.owner]),
        [],
        ["Rule ID", "Integration", "Environment", "IP / CIDR", "Purpose", "Status", "Last Modified"],
        ...d.ipRules.map((r) => [r.ref, r.integration, r.environment, r.cidr, r.purpose, r.statusLabel, fmt.date(r.modified)]),
      ];
    },
  },
  /* webhooks-postbacks.php → Export: configurations and delivery attempts for the page filters */
  webhooks: {
    module: "integrations" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadWebhooks(sp);
      return [
        ["Webhook", "Webhook ID", "Integration", "Integration ID", "Direction", "Event Type", "Endpoint URL", "Authentication", "Max Retries", "Retry Strategy", "Timeout (sec)", "Status", "Last Delivery", "Last Result"],
        ...d.rows.map((r) => [r.name, r.ref, r.integration, r.code, r.direction, r.eventType, r.url, authLabel(r.security), r.retries, r.retryStrategy, r.timeoutSec, r.status, r.last ? fmt.dateTime(r.last.at) : "", r.last?.result]),
        [],
        ["Delivery ID", "Webhook ID", "Direction", "Event", "Attempt Time", "HTTP Code", "Latency (ms)", "Retry", "Result", "Correlation ID"],
        ...d.log.map((r) => [r.ref, r.whRef, r.direction, r.event, fmt.dateTime(r.at), r.code, r.latency, `${r.retry}/${r.maxRetry}`, r.result, r.correlation]),
      ];
    },
  },
  /* api-latency.php → Export Latency: endpoint response times for the page filters */
  "api-latency": {
    module: "integrations" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadApiLatency(sp);
      return [
        ["Endpoint", "Path", "Integration", "Integration ID", "Type", "Environment", "Requests", "Avg (ms)", "P50 (ms)", "P95 (ms)", "P99 (ms)", "Slow Requests", "Status"],
        ...d.endpoints.map((e) => [e.name, e.endpoint, e.integration, e.code, e.type, e.environment, e.requests, Math.round(e.avg), Math.round(e.p50), Math.round(e.p95), Math.round(e.p99), e.slow, e.status]),
      ];
    },
  },
  /* api-errors.php → Export Errors: error records for the page filters */
  "api-errors": {
    module: "integrations" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadApiErrors(sp);
      return [
        ["Error ID", "Integration", "Integration ID", "Category", "Severity", "Error Message", "Error Code", "First Occurrence", "Latest Occurrence", "Count", "Status", "Assigned Owner", "Resolution Date"],
        ...d.rows.map((r) => [r.ref, r.integration, r.code, r.category, r.severity, r.message, r.errorCode, fmt.dateTime(r.first), fmt.dateTime(r.last), r.count, r.status, r.owner, r.resolvedAt]),
      ];
    },
  },
  /* api-activity.php → Export Logs: every request log for the page filters (no payloads are stored) */
  "api-activity": {
    module: "integrations" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadApiActivity(sp);
      return [
        ["API Log ID", "Date / Time", "Integration", "Integration ID", "Type", "Endpoint", "Method", "HTTP Code", "Latency (ms)", "Result", "Retry", "Correlation ID", "Error Type"],
        ...d.all.map((l) => { const i = d.names.get(l.integrationId); return [`LOG-${String(l.id).padStart(6, "0")}`, fmt.dateTime(l.createdAt), i?.name, i?.code, i?.type, l.endpoint, l.method, l.statusCode, l.latencyMs, l.statusCode < 400 ? "Success" : "Failed", l.retryCount, l.correlationId, l.errorType]; }),
      ];
    },
  },
  /* integration-health.php → Export Health: integration and endpoint health for the page filters */
  "integration-health": {
    module: "integrations" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadIntegrationHealth(sp);
      return [
        ["Integration", "Integration ID", "Partner", "Type", "Environment", "Health", "Uptime %", "Requests", "Avg Latency (ms)", "P95 Latency (ms)", "Error Rate %", "Last Success"],
        ...d.details.map((r) => [r.name, r.code, r.partner, r.type, r.environment, HEALTH_LABEL[r.health] ?? r.health, r.uptime?.toFixed(2), r.requests, r.avg != null ? Math.round(r.avg) : "", r.p95 != null ? Math.round(r.p95) : "", r.errorRate?.toFixed(1), r.lastSuccess ? fmt.date(r.lastSuccess) : ""]),
        [],
        ["Endpoint", "Integration ID", "Method", "Requests", "Success Rate %", "Avg Latency (ms)", "P95 Latency (ms)", "HTTP Errors", "Status"],
        ...d.endpoints.map((e) => [e.endpoint, e.code, e.method, e.requests, e.success.toFixed(2), Math.round(e.avg), Math.round(e.p95), e.httpErrors, e.status]),
      ];
    },
  },
  /* project-reports.php → Export: ?id=…&type=summary|survey|supplier|transaction|finance plus the page filters */
  "project-report": {
    module: "projects" as const,
    async rows(sp: Record<string, string | undefined>) {
      const r = await loadProjectReport(Number(sp.id), sp);
      if (!r) return [["Project not found"]];
      const t = r.total;
      const money = (n: number | null) => (n == null ? "N/A" : n.toFixed(2));
      const pct = (n: number) => n.toFixed(1);
      const head = [["Project", r.project.code, r.project.name], ["Period", fmt.date(r.start), fmt.date(new Date(r.end.getTime() - 86400000))], []];
      switch (sp.type) {
        case "survey":
          return [...head, ["Survey", "Survey ID", "Status", "Traffic", "Starts", "Completes", "Required", "Delivery %", "Conversion %", "IR %", "LOI (min)", "Revenue", "Cost", "Margin %"],
            ...r.surveyRows.map((s) => [s.name, s.code, s.status, s.traffic, s.starts, s.completes, s.required, pct(s.delivery), pct(s.conversion), pct(s.ir), s.loi.toFixed(1), money(s.revenue), money(s.cost), pct(s.margin)])];
        case "supplier":
          return [...head, ["Supplier", "Supplier ID", "Traffic", "Completes", "Share %", "Conversion %", "IR %", "Quality", "Rejections %", "Supplier CPI", "Cost", "Margin %"],
            ...r.supplierRows.map((s) => [s.name, s.code, s.traffic, s.completes, pct(s.share), pct(s.conversion), pct(s.ir), s.quality.toFixed(1), pct(s.rejectionRate), money(s.avgCpi), money(s.cost), pct(s.margin)])];
        case "transaction":
          return [...head, ["Transaction ID", "Date / Time", "Survey", "Supplier", "HBG Status", "Termination Reason", "LOI (min)", "Client CPI", "Supplier CPI", "Margin", "Reconciliation"],
            ...r.transactions.map((x) => [x.code, fmt.dateTime(x.at), x.survey, x.supplier, x.status, x.reason ?? "", x.loi?.toFixed(1) ?? "", money(x.clientCpi), money(x.supplierCpi), money(x.margin), x.reconciliation ?? "N/A"])];
        case "finance":
          return [...head, ["Survey", "Survey ID", "Completes", "Revenue", "Cost", "Gross Margin", "Margin %"],
            ...r.surveyRows.map((s) => [s.name, s.code, s.completes, money(s.revenue), money(s.cost), money(s.contribution), pct(s.margin)]),
            ["Total", "", t.completes, money(t.revenue), money(t.cost), money(t.contribution), pct(t.margin)]];
        default:
          return [...head, ["Metric", "Value"], ["Traffic", t.traffic], ["Completes", t.completes], ["Required Completes", r.required], ["Conversion %", pct(t.conversion)],
            ["Gross Margin %", pct(t.margin)], ["Observed IR %", pct(t.ir)], ["Expected IR %", pct(t.expectedIr)], ["Observed LOI (min)", t.loi.toFixed(1)], ["Expected LOI (min)", t.expectedLoi.toFixed(1)],
            ["Quality Rate", t.quality.toFixed(1)], ["Client Rejection %", pct(t.rejectionRate)], ["Revenue", money(t.revenue)], ["Cost", money(t.cost)],
            [], ["Outcome", "Count"], ["Complete", t.completes], ["Terminate", t.terminates], ["Quota Full", t.quotaFull], ["Security Terminate", t.securityTerms], ["Dropout / Other", t.dropouts]];
      }
    },
  },
};

export async function GET(req: Request, { params }: { params: Promise<{ entity: string }> }) {
  const { entity } = await params;
  const def = EXPORTS[entity as keyof typeof EXPORTS];
  if (!def) return new Response("Unknown export", { status: 404 });
  const user = await getCurrentUser();
  if (!user) return new Response("Sign in required", { status: 401 });
  if (!hasPermission(user.permissions, def.module, "read")) return new Response("Forbidden", { status: 403 });

  const sp = flat(Object.fromEntries(new URL(req.url).searchParams));
  const body = csv(await def.rows(sp));
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${entity}${sp.type ? `-${sp.type}` : ""}-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
