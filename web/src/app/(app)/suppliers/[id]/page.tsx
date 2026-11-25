import Link from "next/link";
import { aliasedTable, and, count, desc, eq, gte, inArray, lt, sql, sum } from "drizzle-orm";
import { db, alerts, apiLogs, auditLogs, integrations, respondentChecks, routingEvents, supplierDocuments, supplierRates, suppliers, surveySuppliers, surveys, transactions, users, webhooks } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { percentile } from "@/lib/metrics";
import { cn, fmt, titleCase } from "@/lib/utils";
import { MARKET_OPTIONS } from "@/config/options";
import { Card, CardHeader } from "@/components/ui/card";
import { StatCard, StatGrid } from "@/components/stat-card";
import { DetailRows } from "@/components/detail-list";
import { HealthItem } from "@/components/health-item";
import { ActivityList, type ActivityItem } from "@/components/activity-list";
import { ProfileTabs } from "@/components/profile-tabs";
import { MiniStat, ScoreCircle } from "@/components/quality-widgets";
import { StatusBadge, TypeBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PagedTable } from "@/components/client-pagination";
import { qualityBand } from "../fields";
import { SupplierNotes } from "./notes-card";
import { AddDocument } from "./add-document";

const DAY = 86400000;
const MARKET_NAME = new Map<string, string>(MARKET_OPTIONS);
const STATUS_TONE = { active: "success", pending: "warning", inactive: "danger", suspended: "danger", live: "success", paused: "warning", closed: "neutral" } as const;
const GOOD = "text-[#28a745]";
const BAND_LABEL = { good: "Good", watch: "Watch", risk: "Risk" } as const;
const pctOf = (n: number, d: number) => (d ? (n / d) * 100 : 0);
const DOC_ICON: Record<string, string> = { VSA: "far fa-file-pdf", RFI: "far fa-file-alt", "API Documentation": "fas fa-code", Compliance: "fas fa-shield-alt" };

/* .capability-group */
function Capability({ title, items }: { title: string; items: React.ReactNode[] }) {
  return (
    <div className="mb-4 last:mb-0">
      <div className="mb-[7px] text-[10px] font-bold uppercase tracking-[.4px] text-[#7a8396]">{title}</div>
      <div className="flex flex-wrap gap-1 leading-[2]">{items.length ? items.map((t, i) => <TypeBadge key={i}>{t}</TypeBadge>) : <span className="text-[11px] text-[#9ca3b2]">Not specified</span>}</div>
    </div>
  );
}

/* .contact-item */
function Contact({ type, name, detail, primary }: { type: string; name: string | null; detail: (string | null)[]; primary?: boolean }) {
  return (
    <div className="flex items-center border-b border-[#f0f2f5] py-3 last:border-b-0">
      <div className="grow">
        <div className="text-[9px] font-bold uppercase text-[#969dac]">{type}</div>
        <div className="text-[11px] font-bold text-primary">{name ?? "Not assigned"}</div>
        {detail.some(Boolean) && <div className="mt-[3px] text-[10px] text-[#7d8698]">{detail.filter(Boolean).join(" • ")}</div>}
      </div>
      {primary && <StatusBadge value="primary" label="Primary" tone="success" />}
    </div>
  );
}

/* .soft-badge */
const SoftBadge = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex rounded-[20px] bg-[#eef3f9] px-2 py-1 text-[10px] font-semibold text-[#657087]">{children}</span>
);

/* card used inside the profile sections: .custom-card.h-100 */
function Section({ className, children, ...head }: React.ComponentProps<typeof CardHeader> & { children: React.ReactNode }) {
  return (
    <Card className={cn("flex h-full flex-col", className)}>
      <CardHeader {...head} />
      {children}
    </Card>
  );
}

export default async function SupplierOverview({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("suppliers");
  const id = Number((await params).id);
  const now = Date.now();
  const since30 = new Date(now - 30 * DAY);
  const since24 = new Date(now - DAY);
  const owner = aliasedTable(users, "owner");
  const qOwner = aliasedTable(users, "quality_owner");
  const fOwner = aliasedTable(users, "finance_owner");
  const eOwner = aliasedTable(users, "escalation_owner");

  const [[row], ints, allocs, audits, rates, docs] = await Promise.all([
    db.select({ s: suppliers, manager: users.name, qualityOwner: qOwner.name, financeOwner: fOwner.name, escalationOwner: eOwner.name }).from(suppliers)
      .leftJoin(users, eq(suppliers.supplyManagerId, users.id)).leftJoin(qOwner, eq(suppliers.qualityOwnerId, qOwner.id))
      .leftJoin(fOwner, eq(suppliers.financeOwnerId, fOwner.id)).leftJoin(eOwner, eq(suppliers.escalationOwnerId, eOwner.id))
      .where(eq(suppliers.id, id)),
    db.select({ i: integrations, owner: owner.name }).from(integrations).leftJoin(owner, eq(integrations.ownerId, owner.id))
      .where(eq(integrations.supplierId, id)).orderBy(desc(sql`${integrations.environment} = 'production'`), desc(integrations.updatedAt)),
    db.select({ a: surveySuppliers, sv: surveys }).from(surveySuppliers).innerJoin(surveys, eq(surveySuppliers.surveyId, surveys.id))
      .where(eq(surveySuppliers.supplierId, id)).orderBy(desc(surveySuppliers.allocationPct)),
    db.select({ a: auditLogs, by: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id))
      .where(and(eq(auditLogs.entityType, "supplier"), eq(auditLogs.entityId, id))).orderBy(desc(auditLogs.createdAt)).limit(20),
    db.select({ r: supplierRates, by: users.name }).from(supplierRates).leftJoin(users, eq(supplierRates.updatedById, users.id))
      .where(eq(supplierRates.supplierId, id)).orderBy(sql`${supplierRates.status} = 'active' desc`, sql`${supplierRates.rateType} = 'default_cpi' desc`, desc(supplierRates.effectiveFrom)),
    db.select().from(supplierDocuments).where(eq(supplierDocuments.supplierId, id)).orderBy(desc(supplierDocuments.updatedAt)),
  ]);
  const s = row.s;
  const intIds = ints.length ? ints.map((r) => r.i.id) : [-1];
  const primary = ints[0];

  const trafficIn = (from: Date, to: Date) => db.select({ n: count() }).from(routingEvents)
    .where(and(eq(routingEvents.supplierId, id), gte(routingEvents.createdAt, from), lt(routingEvents.createdAt, to)));
  const [[{ n: traffic30 }], [{ n: trafficPrev }], [{ n: traffic24 }], logs, [lastOk], [hooks], checks, [{ cost }], [{ openAlerts }]] = await Promise.all([
    trafficIn(since30, new Date(now)),
    trafficIn(new Date(now - 60 * DAY), since30),
    trafficIn(since24, new Date(now)),
    db.select({ status: apiLogs.statusCode, latency: apiLogs.latencyMs, error: apiLogs.errorType, at: apiLogs.createdAt }).from(apiLogs)
      .where(and(inArray(apiLogs.integrationId, intIds), gte(apiLogs.createdAt, since30))),
    db.select({ at: sql<string | null>`max(${apiLogs.createdAt})` }).from(apiLogs).where(and(inArray(apiLogs.integrationId, intIds), lt(apiLogs.statusCode, 400))),
    db.select({ total: count(), ok: sql<number>`coalesce(sum(${webhooks.status} = 'delivered'), 0)` }).from(webhooks)
      .where(and(inArray(webhooks.integrationId, intIds), gte(webhooks.createdAt, since30))),
    db.select({ type: respondentChecks.checkType, result: respondentChecks.result, n: count() }).from(respondentChecks)
      .where(and(eq(respondentChecks.supplierId, id), gte(respondentChecks.createdAt, since30))).groupBy(respondentChecks.checkType, respondentChecks.result),
    db.select({ cost: sum(transactions.amount) }).from(transactions)
      .where(and(eq(transactions.supplierId, id), eq(transactions.type, "supplier_payment"), gte(transactions.createdAt, since30))),
    db.select({ openAlerts: count() }).from(alerts).where(and(eq(alerts.entityType, "supplier"), eq(alerts.entityId, id), eq(alerts.status, "open"))),
  ]);

  /* KPIs */
  const completes = allocs.reduce((a, r) => a + r.a.completes, 0);
  const entrants = allocs.reduce((a, r) => a + r.a.entrants, 0);
  const conversion = entrants ? pctOf(completes, entrants) : s.conversionPct;
  const trafficChange = trafficPrev ? pctOf(traffic30 - trafficPrev, trafficPrev) : 0;
  const band = qualityBand(s.qualityScore);

  /* API health (30 days, last 24 hours) */
  const ok = logs.filter((l) => l.status < 400).length;
  const successRate = logs.length ? pctOf(ok, logs.length) : null;
  const p95 = logs.length ? percentile(logs.map((l) => l.latency), 95) : null;
  const day = logs.filter((l) => l.at.getTime() >= since24.getTime());
  const authFails = day.filter((l) => l.status === 401 || l.status === 403).length;
  const failed24 = day.filter((l) => l.status >= 400);
  const lastError = failed24.sort((a, b) => b.at.getTime() - a.at.getTime())[0];
  const postback = hooks?.total ? pctOf(Number(hooks.ok), hooks.total) : null;

  /* quality indicators: share of checks that did not pass, by check type */
  const checkTotal = checks.reduce((a, c) => a + c.n, 0);
  const rate = (type?: string, result?: string) => pctOf(
    checks.filter((c) => (!type || c.type === type) && (result ? c.result === result : c.result !== "pass")).reduce((a, c) => a + c.n, 0),
    type ? checks.filter((c) => c.type === type).reduce((a, c) => a + c.n, 0) : checkTotal,
  );
  const fraud = rate("suspicious"), duplicate = rate("duplicate"), security = rate(undefined, "block"), rejects = rate("quality");
  const flagged = checks.filter((c) => c.result === "flag").reduce((a, c) => a + c.n, 0);
  const vpn = checks.filter((c) => c.type === "suspicious").reduce((a, c) => a + c.n, 0);
  const lastReview = audits[0];

  /* commercials: cost = supplier payments in the last 30 days; revenue from the margin */
  const cost30 = Number(cost ?? 0);
  const revenue30 = s.marginPct < 100 ? cost30 / (1 - s.marginPct / 100) : cost30;
  const money = (n: number) => fmt.money(n, s.currency);

  const markets = s.markets.split(/\s*,\s*/).filter(Boolean);
  const languages = (s.languages ?? "").split(/\s*,\s*/).filter(Boolean);
  const check = (label: string) => <><Icon name="fas fa-check" /> {label}</>;
  const canWrite = hasPermission(user.permissions, "suppliers", "write");

  const activity: ActivityItem[] = audits.slice(0, 4).map(({ a, by }) => {
    const tone = a.action === "created" ? "green" : a.action === "status_changed" ? "orange" : /credential|key|secret/i.test(a.summary) ? "purple" : "blue";
    const icon = a.action === "created" ? "fas fa-plus" : a.action === "status_changed" ? "fas fa-exchange-alt" : /credential|key|secret/i.test(a.summary) ? "fas fa-key" : "far fa-edit";
    return { icon, tone, title: titleCase(a.action.replace(/_/g, " ")), text: a.summary, time: `${fmt.ago(a.createdAt)} • ${by ?? "System"}` };
  });

  const overview = (
    <>
      <div className="grid grid-cols-1 gap-x-[15px] gap-y-[10px] lg:grid-cols-3">
        <Section icon={<Icon name="far fa-building" />} title="Supplier Profile" description="Business and legal information">
          <div className="p-5">
            <DetailRows items={[
              ["HBG Supplier ID", s.code], ["Supplier Name", s.name], ["Legal Name", s.legalName ?? "—"], ["Supplier Type", s.type],
              ["Headquarters", s.country ?? "—"],
              ["Website", s.website ? <a href={s.website} target="_blank" rel="noreferrer">{s.website.replace(/^https?:\/\//, "")}</a> : "—"],
              ["Supply Manager", row.manager ?? "—"], ["Created", fmt.date(s.createdAt)],
            ]} />
          </div>
        </Section>
        <Section icon={<Icon name="fas fa-plug" />} iconTone="green" title="Integration" description="Current supply-side API status">
          <div className="p-5">
            <DetailRows items={[
              ["API Enabled", s.apiEnabled ? <span className={GOOD}><Icon name="fas fa-check-circle" className="mr-1" />Yes</span> : <span className="text-[#dc3545]"><Icon name="far fa-times-circle" className="mr-1" />No</span>],
              ["Integration", primary ? <Link href={`/integrations/${primary.i.id}`}>{primary.i.code}</Link> : "—"],
              ["Type", s.integrationType], ["API Version", primary?.i.apiVersion ?? s.apiVersion], ["Environment", titleCase(primary?.i.environment ?? s.environment)],
              ["Integration Status", primary ? <StatusBadge value={primary.i.status} /> : <StatusBadge value={s.integrationStage} />],
              ["Last Successful Call", lastOk?.at ? fmt.ago(lastOk.at) : "—"],
              ["Last Error", lastError ? <span className="text-[#dc3545]">{lastError.error ?? `HTTP ${lastError.status}`} • {fmt.ago(lastError.at)}</span> : <span className={GOOD}>None in last 24h</span>],
            ]} />
          </div>
        </Section>
        <Section icon={<Icon name="fas fa-dollar-sign" />} iconTone="orange" title="Commercial Summary" description="Default supplier commercial configuration">
          <div className="p-5">
            <DetailRows items={[
              ["Default Supplier CPI", money(s.defaultCpi)], ["Currency", s.currency], ["Payment Terms", s.paymentTerms],
              ["Cost (30d)", money(cost30)], ["Revenue Contribution", money(revenue30)],
              ["Gross Margin", <span key="g" className={GOOD}>{money(revenue30 - cost30)}</span>],
              ["Margin %", <span key="m" className={GOOD}>{fmt.pct(s.marginPct)}</span>],
              ["Effective Since", s.commercialEffectiveDate ? fmt.date(s.commercialEffectiveDate) : "—"],
            ]} />
          </div>
        </Section>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-x-[15px] lg:grid-cols-12">
        <Section className="mb-4 lg:col-span-7" icon={<Icon name="fas fa-heartbeat" />} iconTone="green" title="Integration Health"
          description="Technical health for the primary supplier integration" actions={<StatusBadge value={s.apiHealth} />}>
          <div className="px-5 py-2">
            <HealthItem name="API Success Rate" value={successRate == null ? "—" : fmt.pct(successRate, 2)} bar={successRate ?? undefined} />
            <HealthItem name="Postback Delivery" value={postback == null ? "—" : fmt.pct(postback)} bar={postback ?? undefined} />
            <HealthItem name="P95 API Latency" value={p95 == null ? "—" : fmt.ms(p95)} />
            <HealthItem name="Authentication Failures (24h)" value={authFails} valueClass={authFails ? "text-[#dc3545]" : GOOD} />
            <HealthItem name="Failed API Calls (24h)" value={fmt.num(failed24.length)} />
          </div>
        </Section>
        <Section className="mb-4 lg:col-span-5" icon={<Icon name="fas fa-shield-alt" />} iconTone="purple" title="Supplier Quality" description="Supplier-level quality indicators">
          <div className="p-5">
            <ScoreCircle score={s.qualityScore} label="QUALITY SCORE" />
            <div className="grid grid-cols-3 gap-x-[15px]">
              <MiniStat value={fmt.pct(fraud)} label="Fraud Rate" />
              <MiniStat value={fmt.pct(security)} label="Security Terms" />
              <MiniStat value={fmt.pct(rejects)} label="Client Reject" />
            </div>
            <div className="mt-4 text-center">
              <StatusBadge value={band} label={BAND_LABEL[band]} tone={band === "good" ? "success" : band === "watch" ? "warning" : "danger"} />{" "}
              <SoftBadge>{titleCase(s.riskClass)} Risk</SoftBadge>
            </div>
          </div>
        </Section>
      </div>
    </>
  );

  const contacts = (
    <div className="grid grid-cols-1 gap-x-[15px] lg:grid-cols-12">
      <Section className="mb-4 lg:col-span-7" icon={<Icon name="far fa-address-book" />} title="Supplier Contacts" description="Business, technical, finance, quality and operations contacts">
        <div className="p-5">
          <Contact type="Primary Business Contact" name={s.contactName} detail={[s.contactEmail, s.contactPhone]} primary />
          <Contact type="Technical Contact" name={s.techContactName} detail={[s.techDepartment, s.techContactEmail]} />
          <Contact type="Finance Contact" name={s.financeContactName} detail={[s.financeTitle, s.financeContactEmail]} />
          <Contact type="Quality Contact" name={s.qualityContactName} detail={[s.qualityContactTitle, s.qualityContactEmail]} />
        </div>
      </Section>
      <Section className="mb-4 lg:col-span-5" icon={<Icon name="fas fa-user-tie" />} iconTone="green" title="HBG Ownership" description="Internal supplier ownership">
        <div className="p-5">
          <DetailRows items={[
            ["Supply Manager", row.manager ?? "—"], ["API Owner", primary?.owner ?? "—"], ["Quality Owner", row.qualityOwner ?? "—"],
            ["Finance Owner", row.financeOwner ?? "—"], ["Escalation Owner", row.escalationOwner ?? "—"],
          ]} />
        </div>
      </Section>
    </div>
  );

  const capabilities = (
    <div className="grid grid-cols-1 gap-x-[15px] lg:grid-cols-12">
      <Section className="mb-4 lg:col-span-7" icon={<Icon name="fas fa-globe-americas" />} iconTone="purple" title="Supply Capabilities" description="Markets, languages, audience and device support">
        <div className="p-5">
          <Capability title="Primary Markets" items={[...markets.slice(0, 8).map((m) => MARKET_NAME.get(m) ?? m), ...(markets.length > 8 ? [`+${markets.length - 8} more`] : [])]} />
          <Capability title="Languages" items={languages} />
          <Capability title="Device Support" items={[s.desktop && check("Desktop"), s.mobile && check("Mobile"), s.tablet && check("Tablet")].filter(Boolean)} />
          <Capability title="Audience Capabilities" items={[s.b2c && check("B2C"), s.b2b && check("B2B"), ...(s.audienceSegments ?? "").split(/\s*,\s*/).filter(Boolean)].filter(Boolean)} />
        </div>
      </Section>
      <Section className="mb-4 lg:col-span-5" icon={<Icon name="fas fa-tachometer-alt" />} iconTone="orange" title="Capacity & Traffic" description="Default supplier-wide controls">
        <div className="p-5">
          <DetailRows items={[
            ["Traffic Status", <span key="t" className={s.trafficStatus === "enabled" ? GOOD : s.trafficStatus === "restricted" ? "text-[#e3b10e]" : "text-[#dc3545]"}>{titleCase(s.trafficStatus)}</span>],
            ["Estimated Daily Capacity", fmt.num(s.dailyCapacity)], ["Daily Traffic Cap", fmt.num(s.dailyTrafficCap)], ["Hourly Traffic Cap", fmt.num(s.hourlyTrafficCap)],
            ["Default Priority", titleCase(s.defaultPriority)], ["Current 24h Traffic", fmt.num(traffic24)],
          ]} />
        </div>
      </Section>
    </div>
  );

  const commercials = (
    <Card className="mb-4">
      <CardHeader icon={<Icon name="fas fa-file-invoice-dollar" />} iconTone="orange" title="Commercial Terms" description="Current and historical supplier commercial rates" />
      <PagedTable colSpan={8} empty="No commercial rates recorded." entity="rates"
          head={<thead><tr><th>Rate Type</th><th>Scope</th><th>Rate</th><th>Currency</th><th>Effective From</th><th>Effective To</th><th>Status</th><th>Updated By</th></tr></thead>}
          rows={rates.map(({ r, by }) => {
              const active = r.status === "active";
              return (
                <tr key={r.id}>
                  <td>{r.rateType === "country_cpi" ? "Country CPI" : "Default CPI"}</td>
                  <td>{r.scope === "Global" ? "Global" : MARKET_NAME.get(r.scope) ?? r.scope}</td>
                  <td>{active ? <strong>{fmt.money(r.rate, r.currency)}</strong> : fmt.money(r.rate, r.currency)}</td>
                  <td>{r.currency}</td><td>{fmt.date(r.effectiveFrom)}</td><td>{r.effectiveTo ? fmt.date(r.effectiveTo) : "—"}</td>
                  <td>{active ? <StatusBadge value="active" tone="success" /> : <SoftBadge>{titleCase(r.status)}</SoftBadge>}</td>
                  <td>{by ?? "—"}</td>
                </tr>
              );
            })} />
    </Card>
  );

  const allocations = (
    <Card className="mb-4">
      <CardHeader icon={<Icon name="fas fa-project-diagram" />} title="Survey Allocations" description="Current surveys this supplier is permitted to access"
        actions={<ButtonLink href={`/routing/supplier-allocation?supplier=${id}`} variant="light" size="sm">Manage Allocations</ButtonLink>} />
      <PagedTable colSpan={9} empty="This supplier is not allocated to any survey." entity="allocations"
          head={<thead><tr><th>Allocation</th><th>Survey</th><th>Country</th><th>Supplier CPI</th><th>Daily Cap</th><th>Priority</th><th>Allocation %</th><th>Quality Threshold</th><th>Status</th></tr></thead>}
          rows={allocs.map(({ a, sv }) => (
              <tr key={a.id}>
                <td>ALC-{String(a.id).padStart(6, "0")}</td>
                <td><Link href={`/surveys/${sv.id}`} className="font-bold text-primary hover:text-gold">{sv.code}</Link><div className="text-[9px] text-[#6c757d]">{sv.name}</div></td>
                <td>{MARKET_NAME.get(sv.country) ?? sv.country}</td><td>{fmt.money(a.cpi, s.currency)}</td><td>{fmt.num(a.dailyCap)}</td>
                <td>{a.priority}</td><td>{a.allocationPct}%</td><td>{s.qualityThreshold}</td>
                <td><StatusBadge value={a.status} tone={STATUS_TONE[a.status as keyof typeof STATUS_TONE]} /></td>
              </tr>
            ))} />
    </Card>
  );

  const quality = (
    <div className="grid grid-cols-1 gap-x-[15px] lg:grid-cols-12">
      <Section className="mb-4 lg:col-span-4" icon={<Icon name="fas fa-award" />} iconTone="green" title="Quality Classification" description="Current supplier quality status">
        <div className="p-5">
          <ScoreCircle score={s.qualityScore} label="QUALITY" />
          <DetailRows items={[
            ["Quality Status", <span key="q" className={s.qualityStatus === "good" || s.qualityStatus === "approved" ? GOOD : ""}>{titleCase(s.qualityStatus)}</span>],
            ["Risk", titleCase(s.riskClass)], ["Minimum Threshold", s.qualityThreshold],
          ]} />
        </div>
      </Section>
      <Section className="mb-4 lg:col-span-8" icon={<Icon name="fas fa-exclamation-triangle" />} iconTone="red" title="Quality Indicators" description="Recent quality and security performance">
        <div className="p-5">
          <div className="grid grid-cols-2 gap-[15px] md:grid-cols-4">
            <MiniStat value={fmt.pct(fraud)} label="Fraud Rate" />
            <MiniStat value={fmt.pct(duplicate)} label="Duplicate Rate" />
            <MiniStat value={fmt.pct(security)} label="Security Terms" />
            <MiniStat value={fmt.pct(rejects)} label="Client Rejects" />
          </div>
          <hr className="my-4 border-black/10" />
          <DetailRows items={[
            ["VPN / Proxy Events (30d)", fmt.num(vpn)], ["Manual Review Events", fmt.num(flagged)],
            ["Open Quality Alerts", <span key="o" className={openAlerts ? "text-[#dc3545]" : GOOD}>{openAlerts}</span>],
            ["Last Quality Review", lastReview ? `${fmt.date(lastReview.a.createdAt)} • ${lastReview.by ?? "System"}` : "—"],
          ]} />
        </div>
      </Section>
    </div>
  );

  const ok2 = (cond: boolean, yes: string, no: string) => <span className={cond ? GOOD : "text-[#e3b10e]"}>{cond ? yes : no}</span>;
  const documents = (
    <div className="grid grid-cols-1 gap-x-[15px] lg:grid-cols-12">
      <Section className="mb-4 lg:col-span-7" icon={<Icon name="far fa-folder-open" />} iconTone="purple" title="Supplier Documents" description="RFI, agreements, compliance and API references"
        actions={canWrite && <AddDocument supplierId={id} />}>
        <div className="p-5">
          {docs.length === 0 && <p className="text-xs text-[#8f97a9]">No documents have been added for this supplier.</p>}
          {docs.map((d) => (
            <div key={d.id} className="flex items-center justify-between border-b border-[#f0f2f5] py-[11px] last:border-b-0">
              <div className="flex min-w-0 items-center">
                <span className="mr-[11px] inline-flex size-[34px] flex-none items-center justify-center rounded-lg bg-purple-soft text-purple"><Icon name={DOC_ICON[d.category] ?? "far fa-file"} /></span>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[#4f5870]">{d.name}</div>
                  <div className="mt-0.5 text-[9px] text-[#9ba2b0]">{d.category} • {d.fileName.split(".").pop()?.toUpperCase()} • Updated {fmt.date(d.updatedAt)}</div>
                </div>
              </div>
              <ButtonLink href={`/api/supplier-documents/${d.id}`} prefetch={false} variant="light" size="sm" aria-label={`Download ${d.name}`} className="[&_i]:p-0"><Icon name="fas fa-download" /></ButtonLink>
            </div>
          ))}
        </div>
      </Section>
      <Section className="mb-4 lg:col-span-5" icon={<Icon name="fas fa-check-double" />} iconTone="green" title="Compliance" description="Supplier onboarding compliance state">
        <div className="p-5">
          <DetailRows items={[
            ["Due Diligence", ok2(s.dueDiligence === "approved", "Approved", titleCase(s.dueDiligence))],
            ["Commercial Approval", ok2(s.commercialApproval === "approved", "Approved", titleCase(s.commercialApproval))],
            ["VSA", ok2(s.vsaStatus === "signed", "Signed", titleCase(s.vsaStatus))],
            ["API Certification", ok2(s.integrationStage === "ready", "Certified", titleCase(s.integrationStage))],
            ["Production Activation", ok2(s.environment === "production" && s.status === "active", "Completed", "Not yet")],
          ]} />
        </div>
      </Section>
    </div>
  );

  const history = (
    <div className="grid grid-cols-1 gap-x-[15px] lg:grid-cols-12">
      <div className="lg:col-span-5"><SupplierNotes supplierId={id} notes={s.notes} canEdit={canWrite} /></div>
      <Card className="mb-[10px] lg:col-span-7">
        <CardHeader icon={<Icon name="fas fa-history" />} title="Recent Supplier Activity" description="Business and configuration changes"
          actions={<ButtonLink href={`/suppliers/${id}/activity`} variant="light" size="sm">View All</ButtonLink>} />
        <div className="px-5 pb-5 pt-2"><ActivityList items={activity} /></div>
      </Card>
    </div>
  );

  return (
    <>
      <StatGrid at="xl">
        <StatCard label="Traffic (30 Days)" value={fmt.compact(traffic30)} hint={`${Math.abs(trafficChange).toFixed(1)}% vs previous 30d`}
          hintTone={trafficChange >= 0 ? "green" : "red"} hintIcon={trafficChange >= 0 ? "fas fa-arrow-up" : "fas fa-arrow-down"} tone="primary" icon={<Icon name="fas fa-sign-in-alt" />} />
        <StatCard label="Completes" value={fmt.num(completes)} hint={`${fmt.pct(conversion)} conversion`} tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Quality Score" value={s.qualityScore.toFixed(1)} hint={`${BAND_LABEL[band]} classification`} hintTone={band === "good" ? "green" : band === "watch" ? "yellow" : "red"} tone="purple" icon={<Icon name="fas fa-shield-alt" />} />
        <StatCard label="Gross Margin" value={fmt.pct(s.marginPct)} hint="Current supplier contribution" hintTone="plain" tone="warning" icon={<Icon name="fas fa-percentage" />} />
      </StatGrid>
      <ProfileTabs tabs={[
        { label: "Overview", content: overview },
        { label: "Contacts", content: contacts },
        { label: "Capabilities", content: capabilities },
        { label: "Commercials", content: commercials },
        { label: "Allocations", content: allocations },
        { label: "Quality", content: quality },
        { label: "Documents", content: documents },
        { label: "Notes & History", content: history },
      ]} />
    </>
  );
}
