/* Seed script: `npm run db:seed` (wipes and refills all tables). */
import { readFileSync } from "node:fs";
import { refuseInProduction } from "./guard";
import { config } from "dotenv";
config({ path: ".env.local" });

import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import * as s from "./schema";
import { utcSessions } from "./utc";
import { seedRoutingDecisions } from "./routing-decisions";
import { seedTraffic } from "./traffic";
import { seedRespondents } from "./respondents";
import { seedDuplicates } from "./duplicates";
import { seedQualityEvents } from "./quality-events";
import { seedBlocklistExtra } from "./blocklist-extra";
import { seedFinance } from "./finance";
import { estimateFeasibility } from "../lib/feasibility";
import { buildPerformanceRows } from "./seed-performance";
import { DEMO_CLIENT_MAPS, DEMO_SUPPLIER_PROFILES } from "../config/targeting";
import { DEFAULT_ROLES, expand } from "../config/permission-catalog";
import { ORGANIZATION_SEED_SQL } from "./seed-organizations";
import { rechain } from "../lib/audit-chain";
import { seedSystemSettings } from "./seed-settings";
import { API_SETTINGS_SEED_SQL } from "./seed-api-settings";
import { buildActivityRows, type ActAllocation } from "./seed-activity";
import { seedExportCenter } from "./export-center";
import { seedHelp } from "./help";
import { seedClientRules } from "./client-rules";
import { seedApiVersions } from "./api-versions";
import { seedIntegrationTests } from "./integration-tests";
import { seedQuotaSync } from "./quota-sync";

/** Local dev password for every seeded user (override with SEED_PASSWORD). */
const PASSWORD = process.env.SEED_PASSWORD ?? "HbgConnect@2026";

let seed = 42;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const ri = (a: number, b: number) => Math.floor(rand() * (b - a + 1)) + a;
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];
const daysAgo = (d: number, h = 0) => new Date(Date.now() - d * 86400000 - h * 3600000);
const daysFromNow = (d: number) => new Date(Date.now() + d * 86400000);
const pad = (n: number, w = 6) => String(n).padStart(w, "0");

async function main() {
  refuseInProduction("db:seed");
  const pool = utcSessions(mysql.createPool({ uri: process.env.DATABASE_URL!, connectionLimit: 4 }));
  const db = drizzle(pool, { schema: s, mode: "default" });

  const tables = [
    "roles", "users", "organizations", "ip_allowlist", "webhook_configs", "alert_rules", "master_data", "hbg_entities", "org_contacts", "org_documents", "org_onboarding", "settings", "audit_logs", "clients", "suppliers", "supplier_rates", "supplier_documents", "feasibility_requests", "supplier_performance_daily", "supplier_activities", "api_credentials",
    "projects", "surveys", "survey_qualifications", "survey_quotas", "survey_suppliers", "allocation_changes", "survey_cpi_history", "user_roles", "survey_supplier_exclusions", "custom_qualifications", "integrations",
    "field_mappings", "integration_endpoints", "webhooks", "api_logs", "routing_rules", "routing_events", "respondent_checks",
    "blocklist", "transactions", "invoices", "alerts", "alert_events", "routing_rule_versions", "allocation_policies", "supplier_quality_actions", "allocation_exceptions", "allocation_exception_events",
  ];
  await db.execute(sql`SET FOREIGN_KEY_CHECKS = 0`);
  for (const t of tables) await db.execute(sql.raw(`TRUNCATE TABLE \`${t}\``));
  await db.execute(sql`SET FOREIGN_KEY_CHECKS = 1`);

  /* Roles & users */
  /* roles-permissions.php roles; the first five keep ids 1-5 (Administrator, Operations, Integration, Finance, Viewer) */
  const roleOrder = ["System Administrator", "Project Manager", "API Integration Manager", "Finance User", "Executive Viewer"];
  await db.insert(s.roles).values([...DEFAULT_ROLES].sort((x, y) => (roleOrder.indexOf(x[0]) + 1 || 99) - (roleOrder.indexOf(y[0]) + 1 || 99))
    .map(([name, code, type, status, spec, defaultFinance, reviewDays, mfaRequired, description]) => ({
      name, code, type, status, description, defaultFinance, reviewDays, mfaRequired, permissions: spec === "*" ? ["*"] : expand(spec),
    })));
  const hash = await bcrypt.hash(PASSWORD, 10);
  const people: [string, string, number][] = [
    ["Admin User", "admin@hbgconnect.test", 1],
    ["Alex Morgan", "alex.morgan@hbgconnect.test", 2],
    ["Priya Kapoor", "priya.kapoor@hbgconnect.test", 2],
    ["Mark Taylor", "mark.taylor@hbgconnect.test", 2],
    ["Sarah Lee", "sarah.lee@hbgconnect.test", 2],
    ["Ryan Brooks", "ryan.brooks@hbgconnect.test", 3],
    ["Maya Singh", "maya.singh@hbgconnect.test", 3],
    ["Daniel Kim", "daniel.kim@hbgconnect.test", 4],
    ["Viewer Account", "viewer@hbgconnect.test", 5],
  ];
  /* users.php profile: department, team, manager, sign-in and financial data */
  const profile: [string, string, number | null, string][] = [["Technology", "Platform", null, "Full"], ...Array(4).fill(["Operations", "Project Managers", 1, "View"]),
    ["Technology", "Integration Team", 1, "None"], ["Technology", "Integration Team", 1, "None"], ["Finance", "Finance", 1, "Full"], ["Management", "Leadership", null, "View"]];
  const review = (d: number) => new Date(Date.now() + d * 86400000);
  await db.insert(s.users).values(people.map(([name, email, roleId], i) => ({
    name, email, roleId, passwordHash: hash, lastLoginAt: i < 6 ? daysAgo(0, i) : null, department: profile[i][0], team: profile[i][1], managerId: profile[i][2], financeAccess: profile[i][3],
    dataClients: "*" as const, dataSuppliers: "*" as const, dataProjects: "*" as const, reviewDue: i === 6 ? null : review(i === 0 ? 20 : i === 3 ? 5 : 60),
    status: i === 6 ? "invited" : "active", invitedAt: i === 6 ? daysAgo(2) : null, ...(i === 8 ? { authMethod: "Password", mfaEnabled: false, passwordChangedAt: daysAgo(120) } : {}),
  })));
  await db.insert(s.userRoles).values([...people.map(([, , roleId], i) => ({ userId: i + 1, roleId, fromDate: daysAgo(30) })), { userId: 5, roleId: 9, fromDate: daysAgo(10), untilDate: review(30) }]);
  const ops = [2, 3, 4, 5];
  const eng = [6, 7];


  await db.insert(s.settings).values([
    { key: "platform_name", value: "HBG Connect", group: "general", label: "Platform name" },
    { key: "default_currency", value: "USD", group: "general", label: "Default currency" },
    { key: "timezone", value: "Asia/Kolkata", group: "general", label: "Timezone" },
    { key: "session_hours", value: "8", group: "security", label: "Session length (hours)" },
    { key: "min_quality_score", value: "80", group: "quality", label: "Minimum respondent quality score" },
    { key: "speeding_threshold_pct", value: "33", group: "quality", label: "Speeding threshold (% of median LOI)" },
    { key: "api_rate_limit", value: "120", group: "api", label: "Requests per minute" },
    { key: "api_timeout_ms", value: "3000", group: "api", label: "Request timeout (ms)" },
    { key: "webhook_max_retries", value: "5", group: "api", label: "Retries" },
    { key: "error_rate_alert_pct", value: "2", group: "api", label: "Error-rate alert threshold (%)" },
    { key: "latency_alert_ms", value: "800", group: "api", label: "P95 latency alert threshold (ms)" },
  ]);

  /* Clients */
  const clientSeed: [string, string, string, string, string, boolean, string][] = [
    ["Acme Corporation", "Demand Partner", "active", "United States", "North America", true, "healthy"],
    ["Global Research Ltd", "Sample Marketplace", "active", "United Kingdom", "Europe", true, "healthy"],
    ["Market Survey Inc.", "Research Client", "active", "United States", "North America", true, "degraded"],
    ["DataTrack Solutions", "Research Technology", "pending", "Canada", "North America", true, "testing"],
    ["Insight Network", "Demand Partner", "inactive", "Germany", "Europe", false, "n/a"],
    ["Survey Exchange Europe", "Sample Marketplace", "active", "France", "Europe", true, "healthy"],
    ["Insight Research Group", "Research Client", "active", "United States", "North America", true, "healthy"],
    ["Global Consumer Insights", "Demand Partner", "active", "United Kingdom", "Europe", true, "degraded"],
    ["NorthStar Research", "Research Client", "active", "Germany", "Europe", true, "down"],
    ["MarketEdge Analytics", "Research Technology", "active", "India", "Asia Pacific", true, "healthy"],
    ["Digital Research Co", "Demand Partner", "pending", "Australia", "Asia Pacific", true, "testing"],
    ["Kantar", "Research Client", "active", "United Kingdom", "Europe", true, "healthy"],
    ["Ipsos", "Research Client", "active", "France", "Europe", true, "healthy"],
    ["Toluna", "Sample Marketplace", "active", "United States", "North America", true, "healthy"],
    ["PureSpectrum", "Sample Marketplace", "active", "United States", "North America", true, "healthy"],
    ["Dynata", "Sample Marketplace", "suspended", "United States", "North America", true, "degraded"],
  ];
  const CITY: Record<string, string> = { "United States": "New York", "United Kingdom": "London", Canada: "Toronto", Germany: "Berlin", France: "Paris", India: "Bengaluru", Australia: "Sydney" };
  const CUR: Record<string, string> = { "United Kingdom": "GBP", Germany: "EUR", France: "EUR" };
  await db.insert(s.clients).values(
    clientSeed.map(([name, type, status, country, region, apiEnabled, apiHealth], i) => {
      const domain = `${name.toLowerCase().replace(/[^a-z]/g, "")}.example`;
      return {
        code: `CL-${pad(i + 1)}`, name, type, status, country, region, apiEnabled,
        integrationType: apiEnabled ? "REST API" : "Manual", apiHealth,
        accountOwnerId: pick(ops), contactName: `${pick(["Jordan", "Emma", "Liam", "Olivia", "Noah", "Ava"])} ${pick(["Smith", "Patel", "Müller", "Dubois", "Chen"])}`,
        contactEmail: `partners@${domain}`,
        contactTitle: pick(["Integration Manager", "Head of Sampling", "Partnerships Director"]),
        contactPhone: `+1 555 01${String(i + 1).padStart(2, "0")}`,
        industry: type === "Research Technology" ? "Technology" : "Market Research",
        website: `https://www.${domain}`, billingEmail: `billing@${domain}`, city: CITY[country],
        environment: status === "pending" ? "sandbox" : "production", webhooksEnabled: apiEnabled,
        currency: CUR[country] ?? "USD",
        createdAt: daysAgo(ri(40, 500)),
      };
    }),
  );

  /* Suppliers */
  const supSeed: [string, string, string, string, string, string, number, string][] = [
    ["Panel Network Global", "API Supplier", "active", "US, UK, CA, AU, DE", "REST API", "healthy", 2.85, "USD"],
    ["Insight Supply Ltd.", "Panel Provider", "active", "US, CA, AU", "REST API", "healthy", 3.1, "USD"],
    ["Audience Hub", "API Supplier", "active", "IN, SG, JP", "REST API", "degraded", 2.25, "USD"],
    ["Research Panel Co.", "Panel Provider", "active", "UK, DE, FR", "Redirect", "n/a", 2.9, "EUR"],
    ["Mobile Pulse", "Affiliate", "active", "US, BR, MX", "Postback", "healthy", 2.1, "USD"],
    ["Digital Sample Network", "Network Partner", "suspended", "Global", "REST API", "down", 1.95, "USD"],
    ["SampleConnect", "API Supplier", "active", "US, UK, DE, FR, IN", "REST API", "healthy", 2.6, "USD"],
    ["HBG Panel India", "HBG-Owned Panel", "active", "IN", "REST API", "healthy", 1.4, "USD"],
    ["Opinion Outpost Partners", "Publisher", "pending", "US, CA", "Redirect", "testing", 2.4, "USD"],
    ["EuroSample", "Sample Provider", "active", "DE, FR, UK", "REST API", "healthy", 3.3, "EUR"],
  ];
  await db.insert(s.suppliers).values(
    supSeed.map(([name, type, status, markets, integrationType, apiHealth, defaultCpi, currency], i) => ({
      code: `SUP-${pad(i + 1)}`, name, type, status, markets, integrationType, apiHealth, defaultCpi, currency,
      marginPct: ri(150, 350) / 10, qualityScore: ri(840, 985) / 10, fraudRate: [1.2, 1.8, 2.6, 2.0, 6.8, 3.4, 1.5, 1.1, 2.2, 1.9][i] ?? 2, conversionPct: ri(180, 380) / 10,
      dailyCapacity: ri(4, 40) * 100, supplyManagerId: pick(ops),
      contactEmail: `supply@${name.toLowerCase().replace(/[^a-z]/g, "")}.example`, createdAt: daysAgo(ri(60, 600)),
    })).map((r) => {
      const domain = r.contactEmail.split("@")[1];
      const band = r.qualityScore >= 92 ? 0 : r.qualityScore >= 85 ? 1 : 2;
      const pending = r.status === "pending";
      return {
        ...r, legalName: `${r.name} LLC`, contactName: "Supply Partnerships", website: `https://www.${domain}`,
        country: r.markets.startsWith("IN") ? "India" : /^(UK|DE)/.test(r.markets) ? "United Kingdom" : "United States",
        techContactEmail: `tech@${domain}`, financeContactEmail: `finance@${domain}`, languages: "English",
        sourceType: ({ Affiliate: "Affiliate Traffic", Publisher: "Publisher Traffic", "Network Partner": "Mixed Network", "Panel Provider": "Partner Panel" } as Record<string, string>)[r.type] ?? "Proprietary Panel",
        apiEnabled: r.integrationType === "REST API" || r.integrationType === "Postback",
        baseUrl: r.integrationType === "REST API" ? `https://api.${domain}/v1` : null,
        environment: pending ? "sandbox" : "production",
        trafficStatus: r.status === "active" ? "enabled" : r.status === "suspended" ? "blocked" : "restricted",
        integrationStage: pending ? "testing" : "ready",
        qualityStatus: ["good", "watch", "risk"][band], riskClass: ["low", "medium", "high"][band],
        onboardingStage: pending ? "API / Operational Setup" : "Production Activation", dueDiligence: pending ? "in review" : "approved",
        commercialApproval: pending ? "pending" : "approved", vsaStatus: pending ? "sent" : "signed",
        commercialEffectiveDate: new Date("2026-07-01"),
        ipWhitelist: r.integrationType === "REST API" || r.integrationType === "Postback" ? JSON.stringify([{ ip: `203.0.113.${ri(10, 99)}`, description: "Production Gateway" }, { ip: `198.51.100.${ri(10, 99)}`, description: "Backup Gateway" }]) : null,
        techContactName: pick(["Sophia Lee", "Daniel Ortiz", "Hannah Park", "Lucas Meyer"]), techDepartment: "Integration Lead",
        financeContactName: pick(["Robert Brown", "Olivia Chen", "Marco Rossi", "Emily Clarke"]), financeTitle: "Finance Manager",
        qualityContactName: pick(["Emma Morris", "Noah Fischer", "Grace Kim", "Arjun Mehta"]), qualityContactEmail: `quality@${domain}`, qualityContactTitle: "Quality Director",
        qualityOwnerId: pick(ops), financeOwnerId: 8, escalationOwnerId: r.supplyManagerId,
        audienceSegments: pick(["Consumer, Healthcare, Technology", "Consumer, Business Decision Makers", "Consumer, Technology"]),
      };
    }),
  );

  /* Supplier rates: previous and current default CPI, plus country CPIs for the first two markets */
  const rates: (typeof s.supplierRates.$inferInsert)[] = [];
  supSeed.forEach(([, , , markets, , , cpi, currency], i) => {
    const supplierId = i + 1;
    rates.push({ supplierId, rateType: "default_cpi", scope: "Global", rate: Math.round(cpi * 93) / 100, currency, effectiveFrom: new Date("2026-01-01"), effectiveTo: new Date("2026-06-30"), status: "expired" });
    rates.push({ supplierId, rateType: "default_cpi", scope: "Global", rate: cpi, currency, effectiveFrom: new Date("2026-07-01"), status: "active" });
    markets.split(/\s*,\s*/).filter((m) => m !== "Global").slice(0, 2).forEach((m, k) =>
      rates.push({ supplierId, rateType: "country_cpi", scope: m, rate: Math.round(cpi * (k ? 107 : 112)) / 100, currency, effectiveFrom: new Date("2026-08-01"), status: "active" }));
  });
  await db.insert(s.supplierRates).values(rates);

  /* API credentials */
  const creds = [];
  for (let c = 1; c <= clientSeed.length; c++) {
    if (!clientSeed[c - 1][5]) continue;
    creds.push({ ownerType: "client", ownerId: c, label: "Production key", keyPrefix: `hbg_live_${pad(c, 4)}`, keyHash: hash, environment: "production", lastUsedAt: daysAgo(0, ri(0, 30)), expiresAt: daysFromNow(ri(-5, 300)) });
    if (rand() > 0.5) creds.push({ ownerType: "client", ownerId: c, label: "Sandbox key", keyPrefix: `hbg_test_${pad(c, 4)}`, keyHash: hash, environment: "sandbox", lastUsedAt: daysAgo(ri(1, 20)) });
  }
  for (let sp = 1; sp <= supSeed.length; sp++) creds.push({ ownerType: "supplier", ownerId: sp, label: "Supply key", keyPrefix: `hbg_sup_${pad(sp, 4)}`, keyHash: hash, environment: "production", lastUsedAt: daysAgo(0, ri(0, 48)), expiresAt: daysFromNow(ri(3, 365)) });
  await db.insert(s.apiCredentials).values(creds);

  /* Projects */
  const projectNames = [
    "Consumer Technology Q4", "Global Brand Awareness", "Auto Ownership 2026", "Retail Purchase Behavior", "Healthcare Professionals Pulse",
    "SMB Payroll Software", "Retail Media Study", "Pharma Patient Journey", "Travel Recovery", "Streaming Habits Tracker",
    "Fintech Adoption Index", "Grocery Delivery U&A", "EV Purchase Intent", "Gen Z Social Media", "Home Insurance Switching",
    "Quick Service Restaurants", "B2B Cloud Decision Makers", "Back to School 2026",
  ];
  const countries = [["United States", "English", "US"], ["United Kingdom", "English", "UK"], ["Germany", "German", "DE"], ["India", "English", "IN"], ["Canada", "French", "CA"], ["France", "French", "FR"], ["Australia", "English", "AU"], ["Japan", "Japanese", "JP"]] as const;
  const projectRows = projectNames.map((name, i) => {
    const [country, language] = pick(countries);
    const status = i < 9 ? "live" : pick(["setup", "draft", "paused", "closed", "reconciliation", "live"]);
    const required = ri(10, 120) * 50;
    const revenue = required * ri(25, 90) / 10;
    return {
      code: `PRJ-2026-${pad(i + 1)}`, name, clientId: ri(1, clientSeed.length), country, language,
      source: rand() > 0.4 ? "api" : "manual", status, requiredCompletes: required,
      startDate: daysAgo(ri(5, 60)), endDate: daysFromNow(ri(-5, 50)), managerId: pick(ops),
      projectType: pick(["Consumer Research", "B2B Research", "Healthcare", "Brand Tracking", "Ad Hoc"]), expectedIr: ri(20, 80), expectedLoi: ri(8, 20),
      revenue, cost: Math.round(revenue * (ri(62, 80) / 100)), description: `${name} fieldwork for client deliverable.`,
      createdAt: daysAgo(ri(10, 90)),
    };
  });
  await db.insert(s.projects).values(projectRows);

  /* Surveys (1-3 per project) */
  const surveyRows: (typeof s.surveys.$inferInsert)[] = [];
  projectRows.forEach((p, pi) => {
    const n = ri(1, 3);
    for (let k = 0; k < n; k++) {
      const [cname, language, cc] = pick(countries);
      const required = ri(2, 20) * 50;
      const st = p.status === "live" ? pick(["live", "live", "live", "paused", "testing", "closed"]) : p.status === "draft" || p.status === "setup" ? pick(["draft", "testing", "ready"]) : p.status === "reconciliation" ? "reconciliation" : "closed";
      const completes = st === "draft" || st === "testing" || st === "ready" ? 0 : st === "closed" || st === "reconciliation" ? required : Math.floor(required * rand());
      surveyRows.push({
        code: `SUR-${pad(surveyRows.length + 1)}`, externalRef: p.source === "api" ? `EXT-${ri(1000, 9999)}-${ri(10, 99)}` : null,
        name: k === 0 ? p.name : `${p.name} – Wave ${k + 1}`, projectId: pi + 1, clientId: p.clientId, country: cc, language,
        status: st, source: p.source, cpi: ri(15, 220) / 10, loi: ri(5, 25), ir: ri(5, 70), requiredCompletes: required, completes,
        device: pick(["All devices", "All devices", "Desktop only", "Mobile only"]), startDate: p.startDate, endDate: p.endDate,
        surveyUrl: `https://survey.example.com/s/${ri(100000, 999999)}?rid={RID}`, entryParams: "rid=[RID]&psid=[SUPPLIER_ID]", createdAt: p.createdAt,
        targetAudience: `Adults 18+ in ${cname} matching the survey qualifications`, lastSyncedAt: p.source === "api" ? new Date(Date.now() - ri(1, 600) * 60000) : null, lastTestedAt: st === "draft" ? null : new Date(Date.now() - ri(1, 15) * 86400000),
      });
    }
  });
  await db.insert(s.surveys).values(surveyRows);

  const quals: (typeof s.surveyQualifications.$inferInsert)[] = [];
  const quotas: (typeof s.surveyQuotas.$inferInsert)[] = [];
  const allocs: (typeof s.surveySuppliers.$inferInsert)[] = [];
  surveyRows.forEach((sv, i) => {
    const sid = i + 1;
    const req = sv.requiredCompletes ?? 0;
    const done = sv.completes ?? 0;
    const qsrc = sv.source === "api" ? "Client API" : "HBG";
    quals.push({ surveyId: sid, sortOrder: 1, code: "QUAL_AGE", question: "Age", answers: "18-24, 25-34, 35-44, 45-54, 55+", source: qsrc });
    quals.push({ surveyId: sid, sortOrder: 2, code: "QUAL_GENDER", question: "Gender", answers: "Male, Female", source: qsrc });
    if (rand() > 0.5) quals.push({ surveyId: sid, sortOrder: 3, code: "QUAL_HH_INCOME", question: "Household Income", answers: "$50K–$74K, $75K–$99K, $100K–$149K, $150K+", source: qsrc });
    const synced = sv.source === "api" ? new Date(Date.now() - ri(1, 240) * 60000) : null;
    quotas.push({ surveyId: sid, name: "Total Completes", quotaType: "Total", criteria: "All respondents", target: req, achieved: done, syncedAt: synced });
    const qsrc2 = sv.source === "api" ? { source: "API", externalId: `EXT-Q-${55000 + quotas.length + 1}` } : {};
    quotas.push({ surveyId: sid, name: "Male", quotaType: "Gender", criteria: "Gender is Male", ...qsrc2, syncedAt: synced, target: Math.round(req / 2), achieved: Math.min(Math.round(req / 2), Math.round(done * 0.52)) });
    quotas.push({ surveyId: sid, name: "Female", quotaType: "Gender", criteria: "Gender is Female", ...qsrc2, syncedAt: synced, enforcement: "soft", target: Math.round(req / 2), achieved: Math.min(Math.round(req / 2), Math.round(done * 0.48)) });
    quotas.push({ surveyId: sid, name: "18–34", quotaType: "Age", criteria: "Age 18–34", syncedAt: synced, target: Math.round(req * 0.4), achieved: Math.min(Math.round(req * 0.4), Math.round(done * 0.41)) });
    quotas.push({ surveyId: sid, name: "35+", quotaType: "Age", criteria: "Age 35+", enforcement: "soft", syncedAt: synced, target: req - Math.round(req * 0.4), achieved: Math.min(req - Math.round(req * 0.4), done - Math.min(Math.round(req * 0.4), Math.round(done * 0.41))) });
    const used = new Set<number>();
    const nsup = ri(2, 4);
    let remainingPct = 100;
    let remainingCompletes = done;
    for (let k = 0; k < nsup; k++) {
      let sup = ri(1, supSeed.length);
      while (used.has(sup)) sup = ri(1, supSeed.length);
      used.add(sup);
      const last = k === nsup - 1;
      const pct = last ? remainingPct : Math.min(remainingPct - (nsup - k - 1) * 10, ri(15, 50));
      remainingPct -= pct;
      const comp = last ? remainingCompletes : Math.floor(remainingCompletes * pct / 100);
      remainingCompletes -= comp;
      allocs.push({ surveyId: sid, supplierId: sup, allocationPct: pct, cpi: Math.round((sv.cpi ?? 2) * 0.7 * 100) / 100, maxCompletes: Math.ceil(req * pct / 100), dailyCap: Math.max(100, Math.ceil(req * pct / 100 / 5 / 50) * 50), priority: Math.min(k + 1, 3), qualityThreshold: ri(85, 96), startDate: sv.startDate, endDate: sv.endDate, completes: comp, entrants: Math.round(comp / Math.max(0.05, (sv.ir ?? 30) / 100)), status: rand() > 0.9 ? pick(["paused", "restricted"]) : "active" });
    }
  });
  await db.insert(s.surveyQualifications).values(quals);
  /* targeting-qualifications.php: supplier profiling and client question IDs */
  for (const [code, qualProfile] of Object.entries(DEMO_SUPPLIER_PROFILES)) await db.update(s.suppliers).set({ qualProfile }).where(sql`code = ${code}`);
  for (const [name, qualMap] of Object.entries(DEMO_CLIENT_MAPS)) await db.update(s.clients).set({ qualMap }).where(sql`name = ${name}`);
  await db.insert(s.surveyQuotas).values(quotas.map((q) => ({ ...q, status: (q.achieved ?? 0) >= q.target ? "full" : "open" })));
  await db.insert(s.surveySuppliers).values(allocs);
  const REASONS = [["Allocation %", "Improved conversion performance"], ["Daily Cap", "Additional supply capacity approved"], ["Allocation Status", "Quality threshold review"]] as const;
  await db.insert(s.allocationChanges).values(allocs.flatMap((a, i) => {
    if (i % 2) return [];
    const [field, reason] = REASONS[i % 3];
    const [prev, next] = field === "Allocation %" ? [`${Math.max((a.allocationPct ?? 0) - 10, 0)}%`, `${a.allocationPct}%`] : field === "Daily Cap" ? [String(Math.max((a.dailyCap ?? 0) - 1000, 100)), String(a.dailyCap)] : ["Active", a.status === "active" ? "Active" : a.status === "paused" ? "Paused" : "Restricted"];
    return [{ allocationId: i + 1, surveyId: a.surveyId, supplierId: a.supplierId, field, previousValue: prev, newValue: next, userId: ri(2, 5), reason, createdAt: new Date(Date.now() - ri(1, 20 * 24 * 60) * 60000) }];
  }));

  /* Integrations */
  const intSeed: [string, "demand" | "supply", number, string, string, string, string, string][] = [
    ["Insight Research API", "demand", 7, "production", "v2.4", "API Key", "active", "healthy"],
    ["Global Consumer Exchange", "demand", 8, "production", "v3.1", "OAuth 2.0", "active", "degraded"],
    ["NorthStar Demand API", "demand", 9, "production", "v1.8", "Basic Auth", "active", "down"],
    ["Digital Research Sandbox", "demand", 11, "sandbox", "v2.0", "OAuth 2.0", "testing", "not monitored"],
    ["Acme Demand API", "demand", 1, "production", "v2.4", "API Key", "active", "healthy"],
    ["Kantar Sample API", "demand", 12, "production", "v3.0", "OAuth 2.0", "active", "healthy"],
    ["Toluna Marketplace", "demand", 14, "production", "v2.2", "Token", "active", "healthy"],
    ["PureSpectrum Buyer API", "demand", 15, "production", "v2.1", "API Key", "active", "healthy"],
    ["Panel Network Supply API", "supply", 1, "production", "v2.4", "Token", "active", "healthy"],
    ["SampleConnect API", "supply", 7, "production", "v2.2", "API Key", "active", "healthy"],
    ["Audience Hub API", "supply", 3, "production", "v1.9", "API Key", "active", "degraded"],
    ["Mobile Pulse Postback", "supply", 5, "production", "v1.0", "Token", "active", "healthy"],
    ["Digital Sample Network API", "supply", 6, "production", "v2.0", "OAuth 2.0", "suspended", "down"],
    ["HBG Panel India API", "supply", 8, "production", "v3.0", "API Key", "active", "healthy"],
    ["EuroSample API", "supply", 10, "sandbox", "v2.0", "API Key", "testing", "not monitored"],
  ];
  await db.insert(s.integrations).values(
    intSeed.map(([name, type, partner, environment, apiVersion, authType, status, health], i) => ({
      code: `INT-${pad(i + 1)}`, name, type, clientId: type === "demand" ? partner : null, supplierId: type === "supply" ? partner : null,
      environment, apiVersion, authType, status, health, baseUrl: `https://api.${name.split(" ")[0].toLowerCase()}.example/${apiVersion}`,
      tokenExpiresAt: authType === "OAuth 2.0" || authType === "Token" ? daysFromNow(ri(-2, 40)) : null, ownerId: pick(eng), createdAt: daysAgo(ri(30, 400)),
      lifecycleStage: status === "active" && environment === "production" ? "production" : status === "testing" ? "uat" : "integration_test",
      requestsPerMinute: i % 3 === 2 ? 750 : 1000, requestsPerHour: i % 3 === 2 ? 30000 : 40000,
    })),
  );

  /* supply integrations: callable endpoints */
  const endpointSeed = [["Survey Inventory", "GET", "/opportunities", 5, 1000], ["Respondent Entry", "POST", "/entry", 5, 1000], ["Status", "GET", "/status", 5, 800], ["Outcome", "POST", "/postback", 8, 600]] as const;
  await db.insert(s.integrationEndpoints).values(intSeed.flatMap(([, type, , , , , status], i) => type !== "supply" ? [] :
    endpointSeed.map(([name, method, path, timeoutSec, rateLimitPerMin]) => ({ integrationId: i + 1, name, method, path, timeoutSec, rateLimitPerMin, status: status === "active" ? "active" : "testing" }))));

  const maps: (typeof s.fieldMappings.$inferInsert)[] = [];
  const mapPairs = [["survey_id", "externalRef"], ["cpi", "cpi"], ["loi", "loi"], ["incidence", "ir"], ["country_code", "country"], ["quota_total", "requiredCompletes"], ["status", "status"], ["live_url", "surveyUrl"], ["gender_code", "qual.gender"], ["age_range", "qual.age"]];
  intSeed.forEach((_, i) => mapPairs.forEach(([a, b], k) => maps.push({ integrationId: i + 1, sourceField: a, targetField: b, transform: k === 1 ? "toDecimal(2)" : k === 4 ? "iso2Upper" : null, status: rand() > 0.94 ? "error" : rand() > 0.95 ? "unmapped" : "mapped" })));
  const category = (t: string) => (t === "country" ? "country" : t.startsWith("qual.") ? "qualification" : t === "status" ? "status" : "field");
  maps.forEach((m) => { m.category = category(m.targetField); });
  /* value mappings for supply integrations (languages, answers, terminations, devices) */
  const valueMaps = [["language", "lang_en", "English"], ["language", "lang_de", "German"], ["language", "lang_fr", "French"], ["answer", "gender:1", "Male"], ["answer", "gender:2", "Female"],
    ["answer", "age:1", "18-24"], ["answer", "age:2", "25-34"], ["answer", "age:3", "35-44"], ["answer", "income:9", "$50k+"], ["termination", "term:10", "SCREEN_OUT"],
    ["termination", "term:20", "QUOTA_FULL"], ["termination", "term:30", "SECURITY"], ["device", "dev:d", "DESKTOP"], ["device", "dev:m", "MOBILE"], ["device", "dev:t", "TABLET"]];
  intSeed.forEach(([, type], i) => { if (type === "supply") valueMaps.forEach(([c, a, b], k) => maps.push({ integrationId: i + 1, category: c, sourceField: a, targetField: b, status: k === 8 ? "unmapped" : "mapped" })); });
  await db.insert(s.fieldMappings).values(maps);

  /* API logs: 14 days, weighted by health */
  const endpoints = { demand: ["/surveys", "/surveys/{id}", "/quotas", "/feasibility", "/reconciliation"], supply: ["/opportunities", "/entry", "/postback", "/status"] };
  const logs: (typeof s.apiLogs.$inferInsert)[] = [];
  for (let d = 13; d >= 0; d--) {
    for (let h = 0; h < 24; h++) {
      for (let i = 0; i < intSeed.length; i++) {
        const [, type, , env, , , status, health] = intSeed[i];
        if (status === "suspended" && d < 3) continue;
        const n = env === "sandbox" ? ri(0, 1) : ri(2, 5);
        for (let k = 0; k < n; k++) {
          const failP = health === "down" ? 0.25 : health === "degraded" ? 0.06 : 0.008;
          const fail = rand() < failP;
          const base = health === "degraded" ? 650 : health === "down" ? 1100 : 200;
          const errorType = fail ? pick(["Timeout (504)", "Timeout (504)", "Bad Request (400)", "Unauthorized (401)", "Mapping Error", "Internal Error (500)", "Rate Limited (429)"]) : null;
          const code = !errorType ? 200 : errorType.includes("504") ? 504 : errorType.includes("400") ? 400 : errorType.includes("401") ? 401 : errorType.includes("429") ? 429 : errorType === "Mapping Error" ? 422 : 500;
          const at = new Date(daysAgo(d).setHours(h, ri(0, 59), ri(0, 59)));
          if (at.getTime() > Date.now()) continue;
          logs.push({ integrationId: i + 1, endpoint: pick(endpoints[type]), method: rand() > 0.6 ? "POST" : "GET", statusCode: code, latencyMs: Math.round(base * (0.5 + rand()) + (rand() > 0.95 ? 900 : 0)), errorType, createdAt: at });
        }
      }
    }
  }
  for (let i = 0; i < logs.length; i += 1000) await db.insert(s.apiLogs).values(logs.slice(i, i + 1000));

  const hooks: (typeof s.webhooks.$inferInsert)[] = [];
  for (let k = 0; k < 400; k++) {
    const r = rand();
    const status = r > 0.08 ? "delivered" : r > 0.03 ? "failed" : "pending";
    hooks.push({ integrationId: pick([9, 10, 11, 12, 14, 1, 5]), event: pick(["complete", "terminate", "overquota", "quality_fail", "survey.updated"]), url: "https://hooks.partner.example/postback", status, attempts: status === "delivered" ? 1 : ri(2, 5), responseCode: status === "delivered" ? 200 : status === "failed" ? pick([500, 502, 404, 408]) : null, createdAt: daysAgo(ri(0, 6), ri(0, 23)) });
  }
  await db.insert(s.webhooks).values(hooks);

  /* Routing */
  /* organizations.php: built from the clients and suppliers above */
  for (const q of ORGANIZATION_SEED_SQL) await db.execute(sql.raw(q));
  await db.execute(sql`UPDATE organizations SET code = CONCAT('ORG-', LPAD(id, 4, '0'))`);

  await db.insert(s.routingRules).values([
    { kind: "exclusion", name: "Acme Corporation blocks Mobile Pulse", priority: 50, conditions: "client = Acme Corporation", action: "Commercial agreement: Acme Corporation does not accept Mobile Pulse traffic", targetSupplierId: 5, status: "active" },
    { kind: "exclusion", name: "Insight Research Group blocks Opinion Outpost Partners", priority: 50, conditions: "client = Insight Research Group", action: "Client blocks panels without double opt-in", targetSupplierId: 9, status: "active" },
    { kind: "allocation", name: "Cap any supplier at 50%", priority: 10, conditions: "all live surveys", action: "Max allocation 50%", status: "active" },
    { kind: "allocation", name: "Margin guard", priority: 20, conditions: "supplier.cpi > survey.cpi * 0.75", action: "Exclude supplier", status: "active" },
    { kind: "allocation", name: "Rebalance on low conversion", priority: 30, conditions: "supplier.conversion < 15% (last 2h)", action: "Reduce allocation by 50%", status: "active" },
    { kind: "allocation", name: "EU traffic to EuroSample", priority: 40, conditions: "survey.country in DE, FR", action: "Min allocation 25%", targetSupplierId: 10, status: "draft" },
  ]);
  const events: (typeof s.routingEvents.$inferInsert)[] = [];
  for (let k = 0; k < 1500; k++) {
    const a = pick(allocs);
    const outcome = pick(["routed", "routed", "complete", "terminate", "terminate", "overquota", "blocked"]);
    const loi = (surveyRows[a.surveyId - 1].loi ?? 10) * 60;
    events.push({
      surveyId: a.surveyId, supplierId: a.supplierId, ruleId: rand() > 0.7 ? ri(1, 9) : null, outcome, createdAt: daysAgo(ri(0, 13), ri(0, 23)),
      loiSeconds: outcome === "complete" ? loi + ri(-90, 90) : outcome === "terminate" ? ri(60, 240) : outcome === "overquota" ? ri(30, 120) : outcome === "blocked" ? ri(10, 60) : null,
      terminationReason: outcome === "terminate" ? pick(["Qualification Failure", "Screen-out", "Quality Check Failed"]) : outcome === "overquota" ? "Quota Closed" : outcome === "blocked" ? pick(["Duplicate Respondent", "Fraud Score", "Speeding"]) : null,
      reconciliation: outcome === "complete" ? pick(["Approved", "Approved", "Approved", "Pending", "Rejected"]) : null,
    });
  }
  await db.insert(s.routingEvents).values(events);

  /* Quality */
  const checks: (typeof s.respondentChecks.$inferInsert)[] = [];
  const types = ["quality", "quality", "duplicate", "speeding", "suspicious"] as const;
  for (let k = 0; k < 1800; k++) {
    const t = pick(types);
    const a = pick(allocs);
    const score = t === "quality" ? ri(40, 100) : ri(0, 100);
    const result = score >= 80 ? "pass" : score >= 55 ? "flag" : "block";
    const details: Record<string, string> = { quality: "Attention check & open-end review", duplicate: pick(["Same device fingerprint", "Same IP within 24h", "Matching respondent hash"]), speeding: `Completed in ${ri(15, 45)}% of median LOI`, suspicious: pick(["VPN / proxy detected", "Bot-like mouse pattern", "Geo-IP mismatch", "Straight-lining answers"]) };
    checks.push({ respondentId: `R-${ri(100000, 999999)}`, surveyId: a.surveyId, supplierId: a.supplierId, checkType: t, score: t === "quality" ? score : result === "pass" ? ri(80, 100) : score, result, details: details[t], ipAddress: `${ri(11, 223)}.${ri(0, 255)}.${ri(0, 255)}.${ri(1, 254)}`, country: pick(["US", "UK", "IN", "DE", "CA", "FR"]), createdAt: daysAgo(ri(0, 13), ri(0, 23)) });
  }
  for (let i = 0; i < checks.length; i += 1000) await db.insert(s.respondentChecks).values(checks.slice(i, i + 1000));
  await db.insert(s.blocklist).values([
    { type: "ip", value: "185.220.101.42", reason: "Known TOR exit node", source: "automatic", createdById: null },
    { type: "ip", value: "45.142.120.0/24", reason: "Datacenter range used by bot farm", source: "automatic" },
    { type: "respondent", value: "R-448120", reason: "Repeated speeding across 6 surveys", source: "manual", createdById: 3 },
    { type: "device", value: "fp_9a8c71e2b0", reason: "Device linked to 40+ duplicate entries", source: "automatic" },
    { type: "email_domain", value: "mailinator.com", reason: "Disposable email provider", source: "manual", createdById: 1 },
    { type: "respondent", value: "R-771203", reason: "Client reconciliation reject", source: "manual", createdById: 2, status: "expired", expiresAt: daysAgo(3) },
  ]);

  /* Finance */
  const txns: (typeof s.transactions.$inferInsert)[] = [];
  const invs: (typeof s.invoices.$inferInsert)[] = [];
  projectRows.forEach((p, i) => {
    const issued = daysAgo(ri(0, 60));
    const st = pick(["paid", "paid", "sent", "overdue", "draft"]);
    invs.push({ number: `INV-2026-${pad(i + 1, 4)}`, clientId: p.clientId, projectId: i + 1, amount: Math.round(p.revenue * 0.6), status: st, issueDate: issued, dueDate: new Date(issued.getTime() + 30 * 86400000), paidAt: st === "paid" ? new Date(issued.getTime() + ri(5, 28) * 86400000) : null });
  });
  for (let k = 0; k < 120; k++) {
    const type = pick(["client_billing", "supplier_payment", "supplier_payment", "adjustment"]);
    const p = ri(1, projectRows.length);
    txns.push({ code: `TXN-${pad(k + 1, 7)}`, type, clientId: type !== "supplier_payment" ? projectRows[p - 1].clientId : null, supplierId: type === "supplier_payment" ? ri(1, supSeed.length) : null, projectId: p, amount: type === "adjustment" ? -ri(50, 900) : ri(300, 18000), status: pick(["completed", "completed", "completed", "pending", "failed"]), reference: type === "client_billing" ? `INV-2026-${pad(p, 4)}` : type === "supplier_payment" ? `PO-${ri(10000, 99999)}` : "Reconciliation credit", createdAt: daysAgo(ri(0, 89), ri(0, 23)) });
  }
  await db.insert(s.invoices).values(invs);
  await db.insert(s.transactions).values(txns);

  /* Alerts */
  await db.insert(s.alerts).values([
    { severity: "critical", category: "system", title: "Production credentials invalid", message: "NorthStar Demand API rejected credentials 412 times in the last hour.", entityType: "integration", entityId: 3, ownerId: 6, createdAt: daysAgo(0, 1) },
    { severity: "critical", category: "integration_failure", title: "Integration down: NorthStar Demand API", message: "No successful calls for 2h 30m. Health check failing.", entityType: "integration", entityId: 3, ownerId: 6, createdAt: daysAgo(0, 2) },
    { severity: "high", category: "api_exception", title: "Elevated error rate on Global Consumer Exchange", message: "Error rate 2.8% exceeds 2% threshold (Timeout 504).", entityType: "integration", entityId: 2, ownerId: 7, createdAt: daysAgo(0, 3) },
    { severity: "high", category: "api_exception", title: "P95 latency above threshold", message: "Audience Hub API P95 latency 920 ms (threshold 800 ms).", entityType: "integration", entityId: 11, ownerId: 7, status: "acknowledged", createdAt: daysAgo(0, 5) },
    { severity: "critical", category: "integration_failure", title: "Supplier API suspended", message: "Digital Sample Network API suspended after repeated auth failures.", entityType: "integration", entityId: 13, ownerId: 6, createdAt: daysAgo(1) },
    { severity: "medium", category: "allocation_exception", title: "Allocation exceeds 100%", message: "Survey SUR-000004 supplier allocations total 110%.", entityType: "survey", entityId: 4, ownerId: 2, createdAt: daysAgo(0, 6) },
    { severity: "high", category: "allocation_exception", title: "Supplier quota exhausted", message: "Panel Network Global reached max completes on SUR-000002 while survey is live.", entityType: "survey", entityId: 2, ownerId: 3, createdAt: daysAgo(0, 8) },
    { severity: "medium", category: "api_exception", title: "Mapping errors after schema change", message: "34 mapping errors on field 'incidence' from Kantar Sample API.", entityType: "integration", entityId: 6, ownerId: 7, createdAt: daysAgo(0, 10) },
    { severity: "low", category: "system", title: "Token expiring soon", message: "OAuth token for Global Consumer Exchange expires in 3 days.", entityType: "integration", entityId: 2, ownerId: 6, createdAt: daysAgo(1, 2) },
    { severity: "medium", category: "integration_failure", title: "Webhook delivery failures", message: "54 postbacks failed delivery to Mobile Pulse in 24h.", entityType: "integration", entityId: 12, ownerId: 7, status: "resolved", resolvedAt: daysAgo(1), createdAt: daysAgo(2) },
    { severity: "high", category: "system", title: "Fraud spike detected", message: "Suspicious activity flags up 47% on Audience Hub traffic.", entityType: "supplier", entityId: 3, ownerId: 4, createdAt: daysAgo(0, 4) },
    { severity: "low", category: "allocation_exception", title: "Supplier paused mid-field", message: "Allocation for paused supplier redistributed on SUR-000009.", entityType: "survey", entityId: 9, ownerId: 5, status: "resolved", resolvedAt: daysAgo(2), createdAt: daysAgo(3) },
  ]);

  /* Audit */
  const audits: (typeof s.auditLogs.$inferInsert)[] = [];
  const ent = [["client", clientSeed.length, (i: number) => clientSeed[i - 1][0]], ["supplier", supSeed.length, (i: number) => supSeed[i - 1][0]], ["project", projectRows.length, (i: number) => projectRows[i - 1].name], ["survey", surveyRows.length, (i: number) => surveyRows[i - 1].name], ["integration", intSeed.length, (i: number) => intSeed[i - 1][0]]] as const;
  for (let k = 0; k < 160; k++) {
    const [type, n, nameOf] = pick(ent);
    const eid = ri(1, n);
    const action = pick(["created", "updated", "updated", "updated", "status_changed", "viewed_credentials"]);
    audits.push({ userId: ri(1, 7), action, entityType: type, entityId: eid, summary: `${action.replace("_", " ")} ${type} “${nameOf(eid)}”`, createdAt: daysAgo(ri(0, 20), ri(0, 23)) });
  }
  await db.insert(s.auditLogs).values(audits);

  /* Feasibility history: 7 requests per supplier, answered by the capacity model */
  const feas: (typeof s.feasibilityRequests.$inferInsert)[] = [];
  supSeed.forEach(([, , , markets, , apiHealth, cpi], i) => {
    for (let k = 0; k < 7; k++) {
      const list = markets.split(/\s*,\s*/).filter((m) => m !== "Global");
      const r = { requiredN: pick([300, 500, 800, 1000, 1500, 2500]), ir: pick([15, 25, 40, 60, 75]), loi: pick([8, 10, 12, 15, 20, 25]),
        country: rand() > 0.2 && list.length ? pick(list) : pick(["US", "UK", "DE", "IN", "CA"]), device: pick(["Any", "Any", "Mobile", "Desktop"]), criteriaCount: pick([1, 2, 2, 3]) };
      const res = estimateFeasibility({ dailyCapacity: ri(4, 40) * 100, markets, desktop: true, mobile: true, tablet: true, qualityScore: ri(840, 985) / 10, apiHealth, conversionPct: ri(180, 380) / 10, baseCpi: cpi }, r);
      const createdAt = daysAgo(ri(0, 28), ri(0, 23));
      const pending = k === 6 && i % 3 === 0;
      feas.push({ supplierId: i + 1, projectId: ri(1, projectRows.length), country: r.country, device: r.device, requiredN: r.requiredN, ir: r.ir, loi: r.loi,
        clientCpi: Math.round(res.supplierCpi * 145) / 100, requestedById: pick(ops), validityHours: 4, createdAt,
        criteria: JSON.stringify([{ qualification: "Age", operator: "Between", value: "25 - 44" }, { qualification: "Gender", operator: "Any Of", value: "Male, Female" }, { qualification: "Income", operator: "In", value: "$50k+" }].slice(0, r.criteriaCount)),
        ...(pending ? { status: "pending" } : { ...res, responseMs: ri(250, 750), expiresAt: new Date(createdAt.getTime() + 4 * 3600000) }) });
    }
  });
  await db.insert(s.feasibilityRequests).values(feas);

  /* Supplier performance: daily delivery roll-up per allocation */
  const perf = buildPerformanceRows(
    await db.select({ supplierId: s.surveySuppliers.supplierId, surveyId: s.surveySuppliers.surveyId, cpi: s.surveySuppliers.cpi }).from(s.surveySuppliers),
    await db.select({ id: s.surveys.id, ir: s.surveys.ir, loi: s.surveys.loi, cpi: s.surveys.cpi }).from(s.surveys),
    await db.select({ id: s.suppliers.id, qualityScore: s.suppliers.qualityScore, dailyCapacity: s.suppliers.dailyCapacity }).from(s.suppliers),
  );
  for (let i = 0; i < perf.length; i += 1000) await db.insert(s.supplierPerformanceDaily).values(perf.slice(i, i + 1000));

  /* Supplier activity timeline */
  const actAllocs: ActAllocation[] = await db.select({ supplierId: s.surveySuppliers.supplierId, code: s.surveys.code, name: s.surveys.name, country: s.surveys.country, cpi: s.surveySuppliers.cpi })
    .from(s.surveySuppliers).innerJoin(s.surveys, sql`${s.surveys.id} = ${s.surveySuppliers.surveyId}`);
  const acts = buildActivityRows(
    await db.select({ id: s.suppliers.id }).from(s.suppliers), actAllocs,
    (await db.select({ supplierId: s.integrations.supplierId, code: s.integrations.code }).from(s.integrations)).filter((i): i is { supplierId: number; code: string } => i.supplierId != null),
  );
  for (let i = 0; i < acts.length; i += 1000) await db.insert(s.supplierActivities).values(acts.slice(i, i + 1000));

  console.log(`Seeded: ${clientSeed.length} clients, ${supSeed.length} suppliers, ${projectRows.length} projects, ${surveyRows.length} surveys, ${logs.length} API logs.`);
  /* system-settings.php: setting defaults, alert rules, master data */
  await seedSystemSettings(db);
  /* api-settings.php: integration extras, IP allowlist, webhook configurations */
  for (const q of API_SETTINGS_SEED_SQL) await db.execute(sql.raw(q));
  /* webhooks-postbacks.php: webhook names, event types, retry strategy and delivery latency / correlation ids */
  for (const q of readFileSync(new URL("./webhooks.sql", import.meta.url), "utf8").split(/;\s*\n/).map((x) => x.trim()).filter((x) => x && !x.startsWith("SELECT") && !x.startsWith("ALTER"))) await db.execute(sql.raw(q));
  /* authentication.php: credential references per integration and webhook, IP rule Last Modified */
  for (const q of readFileSync(new URL("./credential-refs.sql", import.meta.url), "utf8").split(/;\s*\n/).map((x) => x.trim()).filter((x) => x && !x.startsWith("SELECT") && !x.startsWith("ALTER"))) await db.execute(sql.raw(q));
  /* mapping.php: partner value mappings per integration (with seeded unmapped / conflict / invalid examples) */
  for (const q of readFileSync(new URL("./value-mappings.sql", import.meta.url), "utf8").split(/;\s*\n/).map((x) => x.trim()).filter((x) => x && !x.startsWith("SELECT"))) await db.execute(sql.raw(q));
  /* critical-alerts.php: alert types, rules, acknowledgement / resolution details, more sample alerts and their activity */
  for (const q of readFileSync(new URL("./alerts.sql", import.meta.url), "utf8").split(/;\s*\n/).map((x) => x.trim()).filter((x) => x && !x.startsWith("SELECT") && !x.startsWith("ALTER"))) await db.execute(sql.raw(q));
  /* alert-history.php: 90 days of closed alerts */
  for (const q of readFileSync(new URL("./alert-history.sql", import.meta.url), "utf8").split(/;\s*\n/).map((x) => x.trim()).filter(Boolean)) await db.execute(sql.raw(q));
  /* report-schedules: scheduled deliveries shared by the Reports pages and the Export Center */
  for (const q of readFileSync(new URL("./report-schedules.sql", import.meta.url), "utf8").split(/;\s*\n/).map((x) => x.trim()).filter(Boolean)) await db.execute(sql.raw(q));
  await seedExportCenter(db);
  await seedHelp(db);
  /* api-exceptions.php: retry attempts and outcome of each failed call, by error category retry policy */
  for (const q of readFileSync(new URL("./api-retries.sql", import.meta.url), "utf8").split(/;\s*\n/).map((x) => x.trim()).filter((x) => x && !x.startsWith("SELECT") && !x.startsWith("ALTER"))) await db.execute(sql.raw(q));
  /* integration-failures.php: outages and sync jobs (after api_errors, which outages link to) */
  const integrationFailuresSql = readFileSync(new URL("./integration-failures.sql", import.meta.url), "utf8");
  /* api-errors.php: error records grouped by integration and error code, built from api_logs and failed webhooks */
  for (const q of readFileSync(new URL("./api-errors.sql", import.meta.url), "utf8").split(/;\s*\n/).map((x) => x.trim()).filter((x) => x && !x.startsWith("SELECT"))) await db.execute(sql.raw(q));
  for (const q of integrationFailuresSql.split(/;\s*\n/).map((x) => x.trim()).filter((x) => x && !x.startsWith("SELECT"))) await db.execute(sql.raw(q));
  /* traffic-distribution.php: 30 days of routing events on live and paused allocations, relative to now */
  await db.execute(sql.raw(readFileSync(new URL("./routing-traffic.sql", import.meta.url), "utf8").trim().replace(/;$/, "")));
  /* routing-rules.php: typed routing rules with conditions, scope, schedule and versions */
  for (const q of readFileSync(new URL("./routing-rules.sql", import.meta.url), "utf8").split(/;\s*\n/).map((x) => x.trim()).filter(Boolean)) await db.execute(sql.raw(q));
  /* allocation-rules.php: allocation policies and the surveys they apply to */
  for (const q of readFileSync(new URL("./allocation-policies.sql", import.meta.url), "utf8").split(/;\s*\n/).map((x) => x.trim()).filter(Boolean)) await db.execute(sql.raw(q));
  /* finance: reconciliation, invoices and payables from the performance data */
  await seedClientRules(db);
  await seedApiVersions(db);
  await seedIntegrationTests(db);
  await seedQuotaSync(db);
  await seedFinance(db);
  /* routing-history.php: 7 days of routing decisions from the live surveys, allocations and rules above */
  await seedRoutingDecisions(db);
  await seedTraffic(db);
  /* quality-dashboard.php: supplier quality actions and the review state of respondent checks */
  for (const q of readFileSync(new URL("./quality.sql", import.meta.url), "utf8").split(/;\s*\n/).map((x) => x.trim()).filter(Boolean)) await db.execute(sql.raw(q));
  /* fraud-dashboard.php: fraud rules with 60 days of hits from the performance data, risk sources and partners */
  for (const q of readFileSync(new URL("./fraud.sql", import.meta.url), "utf8").split(/;\s*\n/).map((x) => x.trim()).filter(Boolean)) await db.execute(sql.raw(q));
  /* respondent-quality.php: respondents with 60 days of sessions (after the blocklist, which exclusions are added to) */
  await seedRespondents(db);
  /* duplicate-detection.php: 30 days of duplicate clusters and their attempts */
  await seedDuplicates(db);
  /* suspicious-activity.php: 30 days of quality events and the review queue */
  await seedQualityEvents(db);
  /* blocklist.php: list and scope columns, more entries, allowlist, history and 60 days of hits (after every page that adds entries) */
  await seedBlocklistExtra(db);
  /* speeding-detection.php: speeding rules and 90 days of speeding completes from the performance data */
  for (const q of readFileSync(new URL("./speeding.sql", import.meta.url), "utf8").split(/;\s*\n/).map((x) => x.trim()).filter(Boolean)) await db.execute(sql.raw(q));
  /* allocation-exceptions.php: session and allocation exceptions with their activity */
  for (const q of readFileSync(new URL("./allocation-exceptions.sql", import.meta.url), "utf8").split(/;\s*\n/).map((x) => x.trim()).filter(Boolean)) await db.execute(sql.raw(q));
  /* audit-logs.php Log Integrity: chain the seeded audit entries */
  await rechain(db);
  console.log(`Sign in with admin@hbgconnect.test (password from SEED_PASSWORD or the default in src/db/seed.ts).`);
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
