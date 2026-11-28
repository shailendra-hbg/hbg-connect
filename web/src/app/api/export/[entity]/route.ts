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
import { loadAlerts } from "@/lib/alerts";
import { loadApiExceptions } from "@/lib/api-exceptions";
import { outcomeLabel } from "@/config/api-exceptions";
import { authLabel } from "@/config/webhooks";
import { loadAllocationExceptions } from "@/lib/allocation-exceptions";
import { loadAlertHistory } from "@/lib/alert-history";
import { loadRoutingRules } from "@/lib/routing-rules";
import { loadAllocationPolicies } from "@/lib/allocation-policies";
import { loadSupplierAllocation } from "@/lib/supplier-allocation";
import { loadTrafficDistribution } from "@/lib/traffic-distribution";
import { loadRoutingHistory } from "@/lib/routing-history";
import { loadQualityDashboard, qClass } from "@/lib/quality-dashboard";
import { LAYERS, loadFraudDashboard, ruleText } from "@/lib/fraud-dashboard";
import { loadRespondentQuality } from "@/lib/respondent-quality";
import { MATCH_TYPES, loadDuplicates } from "@/lib/duplicates";
import { loadSpeeding } from "@/lib/speeding";
import { loadQualityEvents } from "@/lib/quality-events";
import { loadBlocklist } from "@/lib/blocklist";
import { loadFinanceDashboard } from "@/lib/finance-dashboard";
import { SIGNALS, band } from "@/config/respondent-quality";
import { METHODS, PACE, shares } from "@/config/allocation-policies";
import { actionText, condsText, scopeText } from "@/config/routing-rules";
import { loadTransactions } from "@/lib/finance-transactions";
import { loadPayables } from "@/lib/supplier-payments";
import { loadBilling } from "@/lib/client-billing";
import { loadInvoices } from "@/lib/invoices";
import { loadReconciliation } from "@/lib/reconciliation";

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
  /* api-exceptions.php → Failed Calls CSV: every failed call of the day with its retries (payloads are not exported) */
  "api-failed-calls": {
    module: "alerts" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadApiExceptions(sp);
      return [
        ["API Log ID", "Time", "Integration", "Integration ID", "Method", "Endpoint", "Category", "HTTP", "Latency (ms)", "Retries", "Max Attempts", "Retry Outcome", "Correlation ID", "Exception"],
        ...d.calls.map((c) => [c.ref, fmt.dateTime(c.at), c.integration, c.code, c.method, c.endpoint, c.category, c.http, c.latency, c.retries, c.attempts, outcomeLabel(c.outcome), c.correlation, c.exception]),
      ];
    },
  },
  /* finance-dashboard.php → CSV: revenue, cost and margin by client and supplier for the period */
  "finance-summary": {
    module: "finance" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadFinanceDashboard(sp);
      const m = (r: number, c: number) => (r ? +(((r - c) / r) * 100).toFixed(1) : "");
      return [
        ["View", "Name", "HBG Completes", "Approved / Payable Completes", "Revenue", "Supplier Cost", "Gross Margin", "Margin %", "Period From", "Period To"],
        ...d.byClient.map((c) => ["Client", c.name, c.rec, c.appr, +c.rev.toFixed(2), +c.cost.toFixed(2), +(c.rev - c.cost).toFixed(2), m(c.rev, c.cost), d.from, d.to]),
        ...d.bySupplier.map((x) => ["Supplier", x.name, x.rec, x.rec - x.rej, +x.rev.toFixed(2), +x.cost.toFixed(2), +(x.rev - x.cost).toFixed(2), m(x.rev, x.cost), d.from, d.to]),
      ];
    },
  },
  /* transactions.php → CSV: every complete for the month and filters */
  "finance-transactions": {
    module: "finance" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadTransactions(sp, true);
      return [
        ["Transaction", "Completed", "Month", "Survey", "Client", "Supplier", "Respondent", "Client Review", "Fault", "Reason", "Client CPI", "Supplier CPI", "Revenue", "Cost", "Margin", "Revenue Adjustments", "Cost Adjustments", "Reconciliation", "Invoice", "Invoice No", "Supplier Payment"],
        ...d.rows.map((r) => [r.code, fmt.dateTime(r.at), r.month, r.survey, r.client, r.supplier, r.respondent, r.review, r.fault ?? "", r.reason ?? "", r.cpi, r.scpi, +r.revenue.toFixed(2), +r.cost.toFixed(2), +(r.revenue - r.cost).toFixed(2), r.adjRev, r.adjCost, r.recon, r.invoice, r.invoiceNo ?? "", r.pay]),
      ];
    },
  },
  /* supplier-payments.php → CSV: payables for the filters */
  "supplier-payables": {
    module: "finance" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadPayables(sp);
      return [
        ["Payable", "Period", "Supplier", "Terms", "Method", "HBG Completes", "Payable Completes", "Amount", "Approved", "Pending Reconciliation", "Paid", "Supplier Invoice", "Invoice Amount", "Due", "Status", "Payment Reference", "Hold Reason"],
        ...d.rows.map((p) => [p.code, p.month, p.supplier, `Net ${p.terms}`, p.method, p.completes, p.payCompletes, p.amount, p.approved, p.pending, p.paid, p.invoice?.ref ?? "", p.invoice?.amount ?? "", p.due, p.status, p.payRef, p.holdReason]),
      ];
    },
  },
  /* client-billing.php → CSV: billing periods for the filters */
  "client-billing": {
    module: "finance" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadBilling(sp);
      return [
        ["Client", "Period", "HBG Completes", "Client Approved", "Rejected", "Approved Revenue", "Reconciliation Status", "Invoice Reference", "PO", "Invoice Date", "Due", "Received", "Balance", "Invoice Status"],
        ...d.rows.map((p) => [p.client, p.month, p.hbg, p.approved, p.rejected, p.amount, p.recon, p.invoice?.ref ?? "", p.invoice?.po ?? "", p.invoice?.issued ?? "", p.invoice?.due ?? "", p.paid, p.balance, p.status]),
      ];
    },
  },
  /* invoices.php → CSV: the invoice register for the filters */
  "finance-invoices": {
    module: "finance" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadInvoices(sp);
      const T = { sale: "Client invoice", bill: "Supplier invoice", credit: "Credit note" };
      return [
        ["Document", "Reference", "Client or Supplier", "Period", "Dated", "Due", "Amount", "Expected", "Credit Notes", "Unpaid", "Match", "Payment", "Accounting", "Batch", "HBG Payable", "PO"],
        ...d.rows.map((x) => [T[x.type], x.ref, x.partyName, x.month, x.date, x.due, x.amount, x.expected, x.credit, x.unpaid, x.match, x.payment, x.acc, x.batch, x.payableCode, x.po]),
      ];
    },
  },
  /* reconciliation.php → CSV: records for the filters */
  "finance-reconciliation": {
    module: "finance" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadReconciliation(sp);
      return [
        ["Record", "Survey", "Survey Name", "Client", "Period", "Client CPI", "HBG Completes", "Client Approved", "Rejected, Supplier Fault", "Rejected, Other", "Supplier Claimed", "Payable", "Revenue", "Cost", "Differences", "Status", "Owner", "Opened", "Client File", "Reconciled"],
        ...d.rows.map((r) => [r.code, r.survey, r.name, r.client, r.month, r.cpi, r.t.hbg, r.t.hasFile ? r.t.appr : "", r.t.fault, r.t.other, r.t.claimed, r.t.payable, r.t.rev, r.t.cost, r.differences.join("; "), r.status, r.owner, r.opened.slice(0, 10), r.file.slice(0, 10), r.closed.slice(0, 10)]),
      ];
    },
  },
  /* blocklist.php → CSV: entries for the list and filters */
  blocklist: {
    module: "quality" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadBlocklist(sp.q && !sp.status ? { ...sp, status: "all" } : sp);
      return [
        ["List", "Type", "Value", "Label", "Scope", "Source", "Reason", "Added", "Added By", "Expires", "Status", "Blocked Attempts", "Last Hit", "Skips"],
        ...d.rows.map((e) => [e.list, e.typeName, e.value, e.label ?? "", e.scopeText, e.sourceName, e.reason, fmt.dateTime(e.added), e.addedBy, e.expiresAt ? fmt.dateTime(e.expiresAt) : "Never", e.status, e.hits, e.lastHit ?? "", e.skips ?? ""]),
      ];
    },
  },
  /* suspicious-activity.php → CSV: events in the queue or range shown */
  "quality-events": {
    module: "quality" as const,
    async rows(sp: Record<string, string | undefined>, user?: { id: number }) {
      const d = await loadQualityEvents(sp, user?.id ?? 0);
      return [
        ["Event ID", "Time", "Type", "Rule", "Action at Entry", "Session", "Survey", "Supplier", "Respondent", "Device", "IP", "Risk Score", "Risk Level", "Status", "Assignee", "Decision"],
        ...d.rows.map((e) => [e.code, fmt.dateTime(e.at), e.typeName, e.rule, e.action, e.sessionRef, e.surveyCode, e.supplier, e.respondentRef, e.device, e.ip, e.score, e.level, e.status, e.assignee, e.note]),
      ];
    },
  },
  /* speeding-detection.php → CSV: speeding completes for the range and filters */
  speeding: {
    module: "quality" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadSpeeding(sp);
      return [
        ["Date", "Time", "Respondent", "Survey ID", "Survey", "Supplier", "LOI (min)", "Median LOI (min)", "% of Median", "Straightlined", "Action", "Review", "Reviewed By", "Review Reason"],
        ...d.rows.map((r) => [r.day, r.atTime, r.respondentRef, r.surveyCode, r.survey, r.supplier, r.loiMin, r.medianLoi, Math.round(r.ratio * 100), r.straightlined ? "Yes" : "No", r.action, r.review, r.reviewer ?? "", r.reviewReason ?? ""]),
      ];
    },
  },
  /* duplicate-detection.php → CSV: one row per attempt in the clusters shown */
  "duplicate-clusters": {
    module: "quality" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadDuplicates(sp);
      return [
        ["Cluster", "Match Type", "Match Key", "Status", "Cross-Supplier", "Time", "Supplier", "Supplier PID", "Survey", "IP", "Device", "Result"],
        ...d.rows.flatMap((c) => c.attempts.map((a) => [c.code, MATCH_TYPES[c.type]?.name ?? c.type, c.key, c.status, c.cross ? "Yes" : "No", fmt.dateTime(a.at), a.supplier, a.pid, a.survey, a.ip, a.device, a.result])),
      ];
    },
  },
  /* respondent-quality.php → CSV: respondents for the filters with their signals */
  "respondent-quality": {
    module: "quality" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadRespondentQuality(sp);
      const keys = Object.keys(SIGNALS);
      return [
        ["Respondent ID", "Supplier PID", "Supplier", "Market", "Device", "Sessions", "Completes", "Score", "Band", ...keys.map((k) => SIGNALS[k].name), "First Seen", "Last Seen", "Status", "Status Note"],
        ...d.rows.map((r) => [r.code, r.pid, r.supplier, r.country, r.device, r.sessions, r.completes, r.score, band(r.score), ...keys.map((k) => r.sig[k]), r.firstSeen, r.lastSeen ?? "", r.status, r.note]),
      ];
    },
  },
  /* fraud-dashboard.php → CSV: fraud rules with hits for the range and filters */
  "fraud-rules": {
    module: "quality" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadFraudDashboard(sp);
      return [
        ["Rule ID", "Rule", "Layer", "Condition", "Severity", "Action", "Hits", "Previous Hits", "False Positive %", "Active", "Version", "Range"],
        ...d.rules.map((r) => [r.code, r.name, LAYERS[r.layer]?.name ?? r.layer, ruleText(r), r.severity, r.action, r.hits, r.prevHits, +r.fp.toFixed(1), r.active ? "Yes" : "No", r.version, d.rangeText]),
      ];
    },
  },
  /* quality-dashboard.php → CSV: supplier quality for the range and filters */
  "quality-suppliers": {
    module: "quality" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadQualityDashboard(sp);
      const pc = (a: number, b: number) => (b ? +((a / b) * 100).toFixed(2) : "");
      return [
        ["Supplier ID", "Supplier", "Quality Score", "Quality Class", "Previous Score", "Entries", "Starts", "Fraud", "Fraud Rate %", "Security Terms", "Security Term Rate %", "Completes", "Client Rejections", "Rejection Rate %", "Action State", "Action Note", "Range (days)"],
        ...d.stats.map((x) => [x.code, x.name, x.q == null ? "" : +x.q.toFixed(1), x.q == null ? "" : qClass(x.q), x.q0 == null ? "" : +x.q0.toFixed(1), x.now.traffic, x.now.starts, x.now.fraud, pc(x.now.fraud, x.now.starts),
          x.now.sec, pc(x.now.sec, x.now.starts), x.now.comp, x.now.rej, pc(x.now.rej, x.now.comp), x.state.action, x.state.note, d.range]),
      ];
    },
  },
  /* routing-history.php → CSV: decisions for the range and filters */
  "routing-history": {
    module: "routing" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadRoutingHistory(sp);
      return [
        ["Time", "Session", "Transaction", "Supplier Respondent ID", "Supplier", "Country", "Language", "Device", "Surveys Tried", "Attempt Results", "Routing", "Final Status", "Survey", "LOI (min)", "Decision (ms)", "Reasons"],
        ...d.rows.map((r) => [fmt.dateTime(r.createdAt), r.sessionRef, r.txnRef, r.respondentRef, r.supplier, r.country, r.language, r.device, r.attempts.map((a) => a.code).join("; "), r.attempts.map((a) => a.text).join("; "),
          r.outcome, r.finalStatus, r.survey ?? "", r.loiMin ?? "", r.ms, r.reasons.join("; ")]),
      ];
    },
  },
  /* traffic-distribution.php → CSV: one row per supplier per survey for the range and filters */
  "traffic-distribution": {
    module: "routing" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadTrafficDistribution(sp);
      return [
        ["Survey ID", "Survey", "Client", "Market", "Survey Status", "Allocation ID", "Supplier", "Allocation Status", "Target %", "Actual %", "Drift (pts)", "Entries", "Rejected", "Starts", "Completes", "Conversion %", "Terms", "Quota Full", "Dropouts", "Range"],
        ...d.list.flatMap((s) => s.rows.map((r) => [s.code, s.survey, s.client, s.country, s.status, r.ref, r.supplier, r.status, +r.target.toFixed(1), r.actual == null ? "" : +r.actual.toFixed(1), r.drift == null ? "" : +r.drift.toFixed(1),
          r.t.entries, r.t.rejects, r.t.starts, r.t.completes, r.t.starts ? ((r.t.completes / r.t.starts) * 100).toFixed(1) : "0.0", r.t.terms, r.t.qf, r.t.drop, d.rangeText])),
      ];
    },
  },
  /* supplier-allocation.php → CSV: allocations for the page filters */
  "supplier-allocations": {
    module: "routing" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadSupplierAllocation(sp);
      const rows = sp.id ? d.rows.filter((a) => String(a.surveyId) === sp.id) : d.rows;
      return [
        ["Allocation ID", "Survey ID", "Survey", "Client", "Market", "Survey Status", "Supplier ID", "Supplier", "Status", "Supplier CPI", "Client CPI", "Margin %", "Margin Floor %", "Allocation %", "Traffic Cap", "Daily Cap", "Priority", "Min Quality", "Starts", "Completes", "Start", "End"],
        ...rows.map((a) => [a.ref, a.code, a.survey, a.client, a.country, a.surveyStatus, a.supCode, a.supplier, a.status, a.cpi.toFixed(2), a.clientCpi.toFixed(2), a.margin.toFixed(1), a.floor, a.pct, a.cap ?? "", a.daily || "", a.priority, a.quality, a.starts, a.completes, a.start ?? "", a.end ?? ""]),
      ];
    },
  },
  /* allocation-rules.php → CSV: policies for the page filters */
  "allocation-policies": {
    module: "routing" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadAllocationPolicies(sp);
      const code = new Map(d.opts.surveys.map((s) => [Number(s.value), s.label.split(" • ")[0]]));
      return [
        ["Policy ID", "Policy", "Method", "Default", "Split", "Min Margin %", "Max Supplier CPI %", "Pacing", "Clients", "Markets", "Surveys", "Status", "Start", "End", "Version"],
        ...d.rows.map((p) => [p.code, p.name, METHODS[p.method]?.label ?? p.method, p.isDefault ? "Yes" : "", shares(p, d.sup).map((x) => `${d.sup[x.sup]?.name ?? x.sup} ${x.share.toFixed(0)}%`).join("; "),
          p.commercial.margin, p.commercial.maxCpi, PACE[p.pacing.mode] ?? p.pacing.mode, p.scope.clients.map((c) => d.clients[c] ?? c).join("; "), p.scope.countries.join("; "), p.surveys.map((s) => code.get(s) ?? s).join("; "), p.status, p.startDate ?? "", p.endDate ?? "", `v${p.version}`]),
      ];
    },
  },
  /* routing-rules.php → CSV: rules for the page filters, in priority order */
  "routing-rules": {
    module: "routing" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadRoutingRules(sp);
      return [
        ["Priority", "Rule ID", "Rule", "Type", "Conditions", "Action", "Scope", "Start", "End", "Status", "Version"],
        ...d.rows.map((r) => [r.priority, r.code, r.name, r.type, condsText(r.type, r.conds, d.names), actionText(r.type, r.settings, d.names), scopeText(r.scope, d.names).join("; "), r.startDate ?? "", r.endDate ?? "", r.status, `v${r.version}`]),
      ];
    },
  },
  /* alert-history.php → CSV: alerts for the period and filters with response times */
  "alert-history": {
    module: "alerts" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadAlertHistory(sp);
      return [
        ["Alert ID", "Severity", "Type", "Rule", "Alert", "Entity", "Reference", "Message", "Raised", "Owner", "Owner Team", "Acknowledged By", "Acknowledged At", "Minutes to Acknowledge", "Resolved By", "Resolved At", "Minutes to Resolve", "Outcome", "Resolution"],
        ...d.rows.map((a) => [a.ref, a.severity, a.type, a.rule, a.title, a.entity, a.entityRef, a.message, fmt.dateTime(a.raised), a.owner, a.team, a.ackBy ?? "", a.ackAt ? fmt.dateTime(a.ackAt) : "", a.toAck ?? "", a.resolvedBy ?? "", a.resolvedAt ? fmt.dateTime(a.resolvedAt) : "", a.toRes ?? "", a.outcome === "person" ? "Resolved" : a.outcome === "system" ? "Cleared" : "Active", a.resolution ?? ""]),
      ];
    },
  },
  /* allocation-exceptions.php → CSV: exceptions for the page filters */
  "allocation-exceptions": {
    module: "alerts" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadAllocationExceptions(sp);
      return [
        ["Exception ID", "Category", "Severity", "Title", "Survey", "Client", "Supplier", "Session", "Transaction", "Entered", "Raised", "Owner", "Status", "Final Status", "Message"],
        ...d.rows.map((x) => [x.code, x.category, x.severity, x.title, x.survey ?? "", x.client ?? "", x.supplier ?? "", x.session ?? "", x.txn ?? "", x.enteredAt ? fmt.dateTime(x.enteredAt) : "", fmt.dateTime(x.raisedAt), x.owner, x.status, x.finalStatus ?? "", x.message]),
      ];
    },
  },
  /* critical-alerts.php → CSV: alerts for the page filters with acknowledgement and resolution */
  alerts: {
    module: "alerts" as const,
    async rows(sp: Record<string, string | undefined>) {
      const d = await loadAlerts(sp);
      return [
        ["Alert ID", "Severity", "Type", "Rule", "Alert", "Entity", "Reference", "Message", "Raised", "Owner", "Team", "Status", "Acknowledged By", "Acknowledged At", "Resolved By", "Resolved At", "Resolution"],
        ...d.rows.map((a) => [a.ref, a.severity, a.type, a.rule, a.title, a.entity, a.entityRef, a.message, fmt.dateTime(a.raised), a.owner, a.team, a.status, a.ackBy, a.ackAt ? fmt.dateTime(a.ackAt) : "", a.resolvedBy, a.resolvedAt ? fmt.dateTime(a.resolvedAt) : "", a.resolution]),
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
  const body = csv(await def.rows(sp, user));
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${entity}${sp.type ? `-${sp.type}` : ""}-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
