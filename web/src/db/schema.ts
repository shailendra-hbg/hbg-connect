import {
  mysqlTable,
  int,
  varchar,
  text,
  boolean,
  decimal,
  datetime,
  date,
  index,
  uniqueIndex,
  customType,
} from "drizzle-orm/mysql-core";
import { sql } from "drizzle-orm";
import type { SurveyControls } from "../config/survey-config";
import type { ClientQualMap, QualProfile } from "../config/targeting";
import type { QuotaSettings } from "../config/quotas";
import type { AllocationRules } from "../config/eligibility";

const id = () => int("id").autoincrement().primaryKey();
const createdAt = () =>
  datetime("created_at", { mode: "date" }).notNull().default(sql`CURRENT_TIMESTAMP`);
const updatedAt = () =>
  datetime("updated_at", { mode: "date" })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`)
    .$onUpdate(() => new Date());
/** JSON stored in a TEXT column: MariaDB returns it as a string, so parse on read */
const jsonText = <T>(name: string) => customType<{ data: T; driverData: string }>({
  dataType: () => "text",
  toDriver: (v) => JSON.stringify(v),
  fromDriver: (v) => (typeof v === "string" ? JSON.parse(v) : v) as T,
})(name);
const money = (name: string) => decimal(name, { precision: 12, scale: 2, mode: "number" });

/* ---------------------------------------------------------------- Admin */

export const roles = mysqlTable("roles", {
  id: id(),
  name: varchar("name", { length: 64 }).notNull().unique(),
  code: varchar("code", { length: 8 }),
  description: varchar("description", { length: 255 }),
  type: varchar("type", { length: 10 }).notNull().default("Custom"), // System | Custom
  status: varchar("status", { length: 10 }).notNull().default("Active"), // Active | Inactive
  /** catalog permissions ("Survey.Edit"; see config/permission-catalog) or ["*"] for System Administrator */
  permissions: jsonText<string[]>("permissions").notNull(),
  defaultFinance: varchar("default_finance", { length: 10 }).notNull().default("None"), // None | View | Full
  reviewDays: int("review_days").notNull().default(90),
  mfaRequired: boolean("mfa_required").notNull().default(false),
  updatedBy: int("updated_by"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const users = mysqlTable("users", {
  id: id(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 190 }).notNull().unique(),
  department: varchar("department", { length: 40 }),
  team: varchar("team", { length: 60 }),
  managerId: int("manager_id"),
  passwordHash: varchar("password_hash", { length: 100 }).notNull(),
  /** primary role (first of user_roles); permissions come from every live user_roles row */
  roleId: int("role_id").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("active"), // active | invited | locked | inactive
  authMethod: varchar("auth_method", { length: 10 }).notNull().default("SSO"), // SSO | Password
  mfaEnabled: boolean("mfa_enabled").notNull().default(true),
  failedLogins: int("failed_logins").notNull().default(0),
  /** bumped by End All Sessions; sessions signed with an older version are rejected */
  sessionVersion: int("session_version").notNull().default(1),
  lastLoginAt: datetime("last_login_at", { mode: "date" }),
  createdAt: createdAt(),
  /* users.php Data Access: "*" = all, else ids */
  dataClients: jsonText<"*" | number[]>("data_clients"),
  dataSuppliers: jsonText<"*" | number[]>("data_suppliers"),
  dataProjects: jsonText<"*" | number[]>("data_projects"),
  financeAccess: varchar("finance_access", { length: 10 }).notNull().default("None"), // None | View | Full
  reviewDue: date("review_due", { mode: "date" }),
  invitedAt: datetime("invited_at", { mode: "date" }),
  statusNote: varchar("status_note", { length: 160 }),
  passwordChangedAt: datetime("password_changed_at", { mode: "date" }),
  /* one-time link sent by email (invite or password reset): only its SHA-256 hash is kept */
  actionTokenHash: varchar("action_token_hash", { length: 64 }),
  actionTokenPurpose: varchar("action_token_purpose", { length: 10 }), // invite | reset
  actionTokenExpires: datetime("action_token_expires", { mode: "date" }),
});

/** users.php Roles tab: a user holds every role listed here between From and Until */
export const userRoles = mysqlTable("user_roles", {
  id: id(),
  userId: int("user_id").notNull(),
  roleId: int("role_id").notNull(),
  fromDate: date("from_date", { mode: "date" }).notNull(),
  untilDate: date("until_date", { mode: "date" }),
}, (t) => [uniqueIndex("user_role_uq").on(t.userId, t.roleId)]);

/** system-settings.php Notifications & Alert Rules */
export const alertRules = mysqlTable("alert_rules", {
  id: id(),
  code: varchar("code", { length: 10 }).notNull().unique(),
  type: varchar("type", { length: 20 }).notNull(), // API | Project | Quota | Supplier | Financial
  name: varchar("name", { length: 120 }).notNull(),
  what: varchar("what", { length: 200 }).notNull(),
  threshold: decimal("threshold", { precision: 10, scale: 2, mode: "number" }).notNull(),
  unit: varchar("unit", { length: 20 }).notNull(),
  window: varchar("window", { length: 30 }).notNull(),
  severity: varchar("severity", { length: 10 }).notNull(),
  teams: jsonText<string[]>("teams").notNull(),
  channels: jsonText<string[]>("channels").notNull(),
  cooldownMin: int("cooldown_min").notNull().default(60),
  active: boolean("active").notNull().default(true),
});

/** system-settings.php Master Data (PRD 11.18): one row per value of a list */
export const masterData = mysqlTable("master_data", {
  id: id(),
  listKey: varchar("list_key", { length: 20 }).notNull(),
  code: varchar("code", { length: 30 }).notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  extra: varchar("extra", { length: 160 }),
  usedCount: int("used_count").notNull().default(0),
  active: boolean("active").notNull().default(true),
}, (t) => [uniqueIndex("master_uq").on(t.listKey, t.code)]);

/** organizations.php: every client and supplier organization (linked to its client / supplier record) */
export const organizations = mysqlTable("organizations", {
  id: id(),
  code: varchar("code", { length: 12 }),
  name: varchar("name", { length: 160 }).notNull(),
  legalName: varchar("legal_name", { length: 190 }),
  taxId: varchar("tax_id", { length: 40 }),
  type: varchar("type", { length: 40 }), // Client | Supplier | Client and Supplier
  country: varchar("country", { length: 80 }),
  status: varchar("status", { length: 20 }).notNull().default("Onboarding"), // Active | Onboarding | Suspended | Inactive
  createdAt: createdAt(),
  clientId: int("client_id"),
  supplierId: int("supplier_id"),
  clientType: varchar("client_type", { length: 60 }),
  supplierType: varchar("supplier_type", { length: 60 }),
  currency: varchar("currency", { length: 3 }).notNull().default("USD"),
  paymentTerms: varchar("payment_terms", { length: 10 }).notNull().default("Net 30"),
  entityId: int("entity_id"),
  website: varchar("website", { length: 255 }),
  ownerId: int("owner_id"),
  apiConnected: boolean("api_connected").notNull().default(false),
  address: varchar("address", { length: 255 }),
  statusNote: varchar("status_note", { length: 255 }),
  updatedAt: updatedAt(),
});

/** the HBG company that signs the agreement, invoices the client or pays the supplier */
export const hbgEntities = mysqlTable("hbg_entities", {
  id: id(),
  code: varchar("code", { length: 10 }).notNull().unique(),
  name: varchar("name", { length: 160 }).notNull(),
  country: varchar("country", { length: 80 }).notNull(),
  taxId: varchar("tax_id", { length: 40 }).notNull(),
  currency: varchar("currency", { length: 3 }).notNull(),
});

export const orgContacts = mysqlTable("org_contacts", {
  id: id(),
  orgId: int("org_id").notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  title: varchar("title", { length: 120 }),
  type: varchar("type", { length: 20 }).notNull(), // Business | Technical | Finance | Legal | Quality | Operations
  email: varchar("email", { length: 190 }).notNull(),
  phone: varchar("phone", { length: 40 }),
  isPrimary: boolean("is_primary").notNull().default(false),
  active: boolean("active").notNull().default(true),
}, (t) => [index("org_contacts_org_idx").on(t.orgId)]);

export const orgDocuments = mysqlTable("org_documents", {
  id: id(),
  orgId: int("org_id").notNull(),
  type: varchar("type", { length: 40 }).notNull(), // MSA | VSA | NDA | DPA | …
  reference: varchar("reference", { length: 190 }).notNull(),
  signedOn: date("signed_on", { mode: "date" }),
  expiresOn: date("expires_on", { mode: "date" }),
  createdBy: int("created_by"),
  createdAt: createdAt(),
}, (t) => [index("org_docs_org_idx").on(t.orgId)]);

/** completed onboarding steps (CLIENT_STEPS / SUPPLIER_STEPS by index) */
export const orgOnboarding = mysqlTable("org_onboarding", {
  id: id(),
  orgId: int("org_id").notNull(),
  stepIndex: int("step_index").notNull(),
  doneBy: int("done_by"),
  doneAt: datetime("done_at", { mode: "date" }).notNull(),
  note: varchar("note", { length: 255 }),
}, (t) => [uniqueIndex("org_step_uq").on(t.orgId, t.stepIndex)]);

export const settings = mysqlTable("settings", {
  key: varchar("key", { length: 100 }).primaryKey(),
  value: text("value").notNull(),
  group: varchar("group", { length: 40 }).notNull(),
  label: varchar("label", { length: 160 }).notNull(),
});

export const auditLogs = mysqlTable(
  "audit_logs",
  {
    id: id(),
    userId: int("user_id"),
    action: varchar("action", { length: 40 }).notNull(),
    entityType: varchar("entity_type", { length: 40 }).notNull(),
    entityId: int("entity_id"),
    summary: varchar("summary", { length: 500 }).notNull(),
    /* before / after values for configuration changes (Integration Change Log) */
    previousValue: varchar("previous_value", { length: 300 }),
    newValue: varchar("new_value", { length: 300 }),
    ipAddress: varchar("ip_address", { length: 45 }),
    /* hash chain (audit-logs.php Log Integrity; see lib/audit-chain) */
    prevHash: varchar("prev_hash", { length: 16 }),
    hash: varchar("hash", { length: 16 }),
    createdAt: createdAt(),
  },
  (t) => [index("audit_entity_idx").on(t.entityType, t.entityId), index("audit_created_idx").on(t.createdAt)],
);

/* ------------------------------------------------------------- Partners */

export const clients = mysqlTable("clients", {
  id: id(),
  code: varchar("code", { length: 20 }).notNull().unique(),
  name: varchar("name", { length: 160 }).notNull(),
  type: varchar("type", { length: 40 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  country: varchar("country", { length: 80 }).notNull(),
  qualMap: jsonText<ClientQualMap>("qual_map"), // client API question IDs per HBG qualification code
  region: varchar("region", { length: 60 }),
  apiEnabled: boolean("api_enabled").notNull().default(false),
  integrationType: varchar("integration_type", { length: 30 }).notNull().default("REST API"),
  apiHealth: varchar("api_health", { length: 20 }).notNull().default("n/a"),
  accountOwnerId: int("account_owner_id"),
  contactName: varchar("contact_name", { length: 120 }),
  contactEmail: varchar("contact_email", { length: 190 }),
  contactTitle: varchar("contact_title", { length: 120 }),
  contactPhone: varchar("contact_phone", { length: 40 }),
  industry: varchar("industry", { length: 60 }),
  website: varchar("website", { length: 255 }),
  addressLine: varchar("address_line", { length: 255 }),
  state: varchar("state", { length: 80 }),
  city: varchar("city", { length: 80 }),
  postalCode: varchar("postal_code", { length: 20 }),
  environment: varchar("environment", { length: 20 }).notNull().default("production"),
  webhooksEnabled: boolean("webhooks_enabled").notNull().default(false),
  ipRestriction: boolean("ip_restriction").notNull().default(false),
  /** one IP / CIDR per line */
  ipWhitelist: text("ip_whitelist"),
  /** JSON { "203.0.113.10": "Production server" }: descriptions shown on the API Credentials page */
  ipNotes: text("ip_notes"),
  rateLimitPerMin: int("rate_limit_per_min").notNull().default(1000),
  /** 0 = unlimited */
  monthlyRequestLimit: int("monthly_request_limit").notNull().default(1000000),
  callbackUrl: varchar("callback_url", { length: 255 }),
  /** bcrypt hash of the webhook signing secret (the secret itself is shown once when rotated) */
  webhookSecretHash: varchar("webhook_secret_hash", { length: 100 }),
  webhookSecretRotatedAt: datetime("webhook_secret_rotated_at", { mode: "date" }),
  currency: varchar("currency", { length: 3 }).notNull().default("USD"),
  paymentTerms: varchar("payment_terms", { length: 20 }).notNull().default("Net 30"),
  taxId: varchar("tax_id", { length: 60 }),
  creditLimit: money("credit_limit").notNull().default(10000),
  billingEmail: varchar("billing_email", { length: 190 }),
  poRequired: boolean("po_required").notNull().default(false),
  redirectRules: jsonText<Record<string, string>>("redirect_rules"),
  qualityRequirements: jsonText<Record<string, unknown>>("quality_requirements"),
  notes: text("notes"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const suppliers = mysqlTable("suppliers", {
  id: id(),
  code: varchar("code", { length: 20 }).notNull().unique(),
  name: varchar("name", { length: 160 }).notNull(),
  type: varchar("type", { length: 40 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  markets: varchar("markets", { length: 255 }).notNull().default(""),
  integrationType: varchar("integration_type", { length: 30 }).notNull().default("REST API"),
  apiHealth: varchar("api_health", { length: 20 }).notNull().default("n/a"),
  defaultCpi: money("default_cpi").notNull().default(0),
  currency: varchar("currency", { length: 3 }).notNull().default("USD"),
  marginPct: decimal("margin_pct", { precision: 5, scale: 2, mode: "number" }).notNull().default(0),
  qualityScore: decimal("quality_score", { precision: 5, scale: 1, mode: "number" }).notNull().default(90),
  fraudRate: decimal("fraud_rate", { precision: 4, scale: 1, mode: "number" }).notNull().default(2), // % of entries flagged as fraud
  conversionPct: decimal("conversion_pct", { precision: 5, scale: 2, mode: "number" }).notNull().default(0),
  dailyCapacity: int("daily_capacity").notNull().default(0),
  supplyManagerId: int("supply_manager_id"),
  legalName: varchar("legal_name", { length: 190 }),
  country: varchar("country", { length: 80 }),
  website: varchar("website", { length: 255 }),
  accountRef: varchar("account_ref", { length: 60 }),
  contactName: varchar("contact_name", { length: 120 }),
  contactEmail: varchar("contact_email", { length: 190 }),
  contactPhone: varchar("contact_phone", { length: 40 }),
  techContactName: varchar("tech_contact_name", { length: 120 }),
  techContactEmail: varchar("tech_contact_email", { length: 190 }),
  techDepartment: varchar("tech_department", { length: 120 }),
  financeContactName: varchar("finance_contact_name", { length: 120 }),
  financeContactEmail: varchar("finance_contact_email", { length: 190 }),
  financeTitle: varchar("finance_title", { length: 120 }),
  qualityContactName: varchar("quality_contact_name", { length: 120 }),
  qualityContactEmail: varchar("quality_contact_email", { length: 190 }),
  qualityContactTitle: varchar("quality_contact_title", { length: 120 }),
  qualityOwnerId: int("quality_owner_id"),
  financeOwnerId: int("finance_owner_id"),
  escalationOwnerId: int("escalation_owner_id"),
  languages: varchar("languages", { length: 255 }),
  sourceType: varchar("source_type", { length: 40 }),
  desktop: boolean("desktop").notNull().default(true),
  mobile: boolean("mobile").notNull().default(true),
  tablet: boolean("tablet").notNull().default(true),
  audienceSegments: varchar("audience_segments", { length: 255 }),
  b2c: boolean("b2c").notNull().default(true),
  b2b: boolean("b2b").notNull().default(false),
  paymentTerms: varchar("payment_terms", { length: 20 }).notNull().default("Net 30"),
  commercialEffectiveDate: date("commercial_effective_date", { mode: "date" }),
  qualProfile: jsonText<QualProfile>("qual_profile"), // qualifications it pre-screens + value-level mapping problems
  trafficStatus: varchar("traffic_status", { length: 20 }).notNull().default("restricted"),
  dailyTrafficCap: int("daily_traffic_cap").notNull().default(10000),
  hourlyTrafficCap: int("hourly_traffic_cap").notNull().default(1000),
  defaultPriority: varchar("default_priority", { length: 10 }).notNull().default("normal"),
  apiEnabled: boolean("api_enabled").notNull().default(true),
  postbacksEnabled: boolean("postbacks_enabled").notNull().default(true),
  ipRestriction: boolean("ip_restriction").notNull().default(false),
  /** JSON [{ "ip": "203.0.113.10", "description": "Production Gateway" }] */
  ipWhitelist: text("ip_whitelist"),
  environment: varchar("environment", { length: 20 }).notNull().default("sandbox"),
  apiVersion: varchar("api_version", { length: 20 }).notNull().default("v1"),
  baseUrl: varchar("base_url", { length: 255 }),
  authType: varchar("auth_type", { length: 30 }).notNull().default("API Key"),
  integrationStage: varchar("integration_stage", { length: 20 }).notNull().default("setup"),
  qualityStatus: varchar("quality_status", { length: 20 }).notNull().default("pending"),
  riskClass: varchar("risk_class", { length: 20 }).notNull().default("not rated"),
  qualityThreshold: int("quality_threshold").notNull().default(85),
  rejectionAlertPct: decimal("rejection_alert_pct", { precision: 4, scale: 1, mode: "number" }).notNull().default(5),
  onboardingStage: varchar("onboarding_stage", { length: 40 }).notNull().default("Registration"),
  dueDiligence: varchar("due_diligence", { length: 20 }).notNull().default("not started"),
  commercialApproval: varchar("commercial_approval", { length: 20 }).notNull().default("pending"),
  vsaStatus: varchar("vsa_status", { length: 20 }).notNull().default("not sent"),
  goLiveDate: date("go_live_date", { mode: "date" }),
  notes: text("notes"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
  /* Respondent Links (api-service): redirect + postback URLs as JSON, and the entry-link signing secret.
     entry_secret must never be sent to the browser. */
  redirectUrls: text("redirect_urls"),
  entrySecret: varchar("entry_secret", { length: 64 }),
  requireSignedEntry: boolean("require_signed_entry").notNull().default(false),
});

export const apiCredentials = mysqlTable(
  "api_credentials",
  {
    id: id(),
    ownerType: varchar("owner_type", { length: 20 }).notNull(), // client | supplier
    ownerId: int("owner_id").notNull(),
    integrationId: int("integration_id"), // api-settings.php: the integration it belongs to
    label: varchar("label", { length: 120 }).notNull(),
    credType: varchar("cred_type", { length: 30 }).notNull().default("API key"),
    keyPrefix: varchar("key_prefix", { length: 40 }).notNull(),
    keyHash: varchar("key_hash", { length: 100 }).notNull(),
    environment: varchar("environment", { length: 20 }).notNull().default("production"),
    status: varchar("status", { length: 20 }).notNull().default("active"),
    lastUsedAt: datetime("last_used_at", { mode: "date" }),
    expiresAt: datetime("expires_at", { mode: "date" }),
    revokedReason: varchar("revoked_reason", { length: 255 }),
    createdAt: createdAt(),
  },
  (t) => [index("cred_owner_idx").on(t.ownerType, t.ownerId)],
);

/* ---------------------------------------------------- Projects & surveys */

export const projects = mysqlTable("projects", {
  id: id(),
  code: varchar("code", { length: 24 }).notNull().unique(),
  externalRef: varchar("external_ref", { length: 60 }),
  name: varchar("name", { length: 200 }).notNull(),
  projectType: varchar("project_type", { length: 40 }),
  clientId: int("client_id").notNull(),
  /** one market or a comma-separated list (create-project.php "Countries") */
  country: varchar("country", { length: 300 }).notNull(),
  language: varchar("language", { length: 200 }).notNull().default("English"),
  source: varchar("source", { length: 20 }).notNull().default("manual"),
  status: varchar("status", { length: 20 }).notNull().default("draft"),
  requiredCompletes: int("required_completes").notNull().default(0),
  expectedIr: int("expected_ir"),
  expectedLoi: int("expected_loi"),
  startDate: date("start_date", { mode: "date" }),
  endDate: date("end_date", { mode: "date" }),
  managerId: int("manager_id"),
  accountOwnerId: int("account_owner_id"),
  supplyOwnerId: int("supply_owner_id"),
  apiOwnerId: int("api_owner_id"),
  qualityOwnerId: int("quality_owner_id"),
  revenue: money("revenue").notNull().default(0),
  cost: money("cost").notNull().default(0),
  currency: varchar("currency", { length: 3 }).notNull().default("USD"),
  commercialNotes: varchar("commercial_notes", { length: 300 }),
  minTargetMargin: decimal("min_target_margin", { precision: 5, scale: 2, mode: "number" }),
  /* API synchronization switches (project-configuration.php) */
  syncProject: boolean("sync_project").notNull().default(true),
  syncSurveys: boolean("sync_surveys").notNull().default(true),
  syncCommercial: boolean("sync_commercial").notNull().default(false),
  syncStatus: boolean("sync_status").notNull().default(true),
  description: text("description"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const surveys = mysqlTable(
  "surveys",
  {
    id: id(),
    code: varchar("code", { length: 24 }).notNull().unique(),
    externalRef: varchar("external_ref", { length: 60 }),
    name: varchar("name", { length: 200 }).notNull(),
    projectId: int("project_id").notNull(),
    clientId: int("client_id").notNull(),
    country: varchar("country", { length: 8 }).notNull(),
    language: varchar("language", { length: 60 }).notNull().default("English"),
    status: varchar("status", { length: 20 }).notNull().default("draft"),
    source: varchar("source", { length: 20 }).notNull().default("manual"),
    integrationId: int("integration_id"), // API ingestion: the demand integration it came from
    cpi: money("cpi").notNull().default(0),
    currency: varchar("currency", { length: 3 }).notNull().default("USD"),
    loi: int("loi").notNull().default(10),
    ir: int("ir").notNull().default(50),
    requiredCompletes: int("required_completes").notNull().default(0),
    completes: int("completes").notNull().default(0),
    device: varchar("device", { length: 30 }).notNull().default("All devices"),
    excludedSuppliers: varchar("excluded_suppliers", { length: 500 }), // comma-separated supplier ids
    targetAudience: varchar("target_audience", { length: 500 }),
    startDate: date("start_date", { mode: "date" }),
    endDate: date("end_date", { mode: "date" }),
    surveyUrl: varchar("survey_url", { length: 500 }),
    entryParam: varchar("entry_param", { length: 60 }).notNull().default("rid"),
    entryParams: varchar("entry_params", { length: 500 }), // name=value&… appended to the client URL
    testUrl: varchar("test_url", { length: 500 }),
    lastTestedAt: datetime("last_tested_at", { mode: "date" }),
    lastSyncedAt: datetime("last_synced_at", { mode: "date" }), // API surveys: last successful ingestion sync
    configVersion: int("config_version").notNull().default(1), // survey-configuration.php: each save is a new version
    configSettings: jsonText<Partial<SurveyControls>>("config_settings"), // field controls, quality & security, API sync
    targetingVersion: int("targeting_version").notNull().default(1), // targeting-qualifications.php saves
    quotaSettings: jsonText<QuotaSettings>("quota_settings"), // quota-management.php: pacing, alerts, interlock
    quotaVersion: int("quota_version").notNull().default(1),
    allocationRules: jsonText<AllocationRules>("allocation_rules"), // supplier-eligibility.php: splitting, minimum margin, quality
    allocationVersion: int("allocation_version").notNull().default(1),
    allocationPolicyId: int("allocation_policy_id"), // allocation-rules.php: the policy applied (null = default policy)
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("survey_project_idx").on(t.projectId)],
);

export const surveyQualifications = mysqlTable("survey_qualifications", {
  id: id(),
  surveyId: int("survey_id").notNull(),
  sortOrder: int("sort_order").notNull().default(0), // screener order
  code: varchar("code", { length: 40 }),
  question: varchar("question", { length: 160 }).notNull(),
  /* custom questions only: the text, answer type and every answer option */
  questionText: varchar("question_text", { length: 255 }),
  category: varchar("category", { length: 40 }).notNull().default("Demographic"),
  conditionOp: varchar("condition_op", { length: 20 }).notNull().default("In"),
  answerType: varchar("answer_type", { length: 10 }),
  answers: varchar("answers", { length: 500 }).notNull(),
  answerOptions: varchar("answer_options", { length: 500 }),
  isRequired: boolean("is_required").notNull().default(true),
  source: varchar("source", { length: 20 }).notNull().default("HBG"),
  createdAt: createdAt(),
});

export const surveyQuotas = mysqlTable("survey_quotas", {
  id: id(),
  surveyId: int("survey_id").notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  quotaType: varchar("quota_type", { length: 20 }).notNull().default("Demographic"),
  criteria: varchar("criteria", { length: 255 }).notNull(),
  target: int("target").notNull(),
  achieved: int("achieved").notNull().default(0),
  status: varchar("status", { length: 20 }).notNull().default("open"),
  enforcement: varchar("enforcement", { length: 10 }).notNull().default("hard"),
  warnPct: int("warn_pct").notNull().default(90), // "Nearing full" from this % of target
  source: varchar("source", { length: 20 }).notNull().default("HBG"), // HBG | API
  externalId: varchar("external_id", { length: 40 }), // client API quota id
  syncedAt: datetime("synced_at", { mode: "date" }),
  createdAt: createdAt(),
});

/** Supplier eligibility + allocation for a survey. */
export const surveySuppliers = mysqlTable(
  "survey_suppliers",
  {
    id: id(),
    surveyId: int("survey_id").notNull(),
    supplierId: int("supplier_id").notNull(),
    allocationPct: int("allocation_pct").notNull().default(0),
    cpi: money("cpi").notNull().default(0),
    maxCompletes: int("max_completes").notNull().default(0),
    trafficCap: int("traffic_cap"), // total entries allowed (null = no cap)
    completes: int("completes").notNull().default(0),
    entrants: int("entrants").notNull().default(0),
    dailyCap: int("daily_cap").notNull().default(0),
    priority: int("priority").notNull().default(1), // 1 High, 2 Medium, 3 Low
    qualityThreshold: decimal("quality_threshold", { precision: 5, scale: 1, mode: "number" }).notNull().default(90),
    startDate: date("start_date", { mode: "date" }),
    endDate: date("end_date", { mode: "date" }),
    notes: varchar("notes", { length: 500 }),
    status: varchar("status", { length: 20 }).notNull().default("active"), // active | paused | restricted | pending
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("survey_supplier_uq").on(t.surveyId, t.supplierId)],
);

/** targeting-qualifications.php: custom questions saved to the shared qualification library */
export const customQualifications = mysqlTable("custom_qualifications", {
  id: id(),
  code: varchar("code", { length: 40 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  questionText: varchar("question_text", { length: 255 }).notNull(),
  answerType: varchar("answer_type", { length: 10 }).notNull().default("single"),
  answers: varchar("answers", { length: 500 }).notNull(), // one per line
  createdBy: int("created_by"),
  createdAt: createdAt(),
});

/** survey-configuration.php: client CPI is effective-dated (completes before keep the old CPI) */
export const surveyCpiHistory = mysqlTable("survey_cpi_history", {
  id: id(),
  surveyId: int("survey_id").notNull(),
  cpi: money("cpi").notNull(),
  currency: varchar("currency", { length: 3 }).notNull().default("USD"),
  effectiveFrom: datetime("effective_from", { mode: "date" }).notNull(),
  createdBy: int("created_by"),
  createdAt: createdAt(),
}, (t) => [index("cpi_hist_survey_idx").on(t.surveyId)]);

/** supplier-eligibility.php: suppliers blocked from one survey (surveys.excluded_suppliers keeps the id list) */
export const surveySupplierExclusions = mysqlTable("survey_supplier_exclusions", {
  id: id(),
  surveyId: int("survey_id").notNull(),
  supplierId: int("supplier_id").notNull(),
  reason: varchar("reason", { length: 300 }).notNull(),
  createdBy: int("created_by"),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("survey_excl_uq").on(t.surveyId, t.supplierId)]);

/** supplier-allocation.php → Recent Allocation Changes */
export const allocationChanges = mysqlTable(
  "allocation_changes",
  {
    id: id(),
    allocationId: int("allocation_id").notNull(),
    surveyId: int("survey_id").notNull(),
    supplierId: int("supplier_id").notNull(),
    field: varchar("field", { length: 40 }).notNull(),
    previousValue: varchar("previous_value", { length: 60 }),
    newValue: varchar("new_value", { length: 60 }),
    userId: int("user_id"),
    reason: varchar("reason", { length: 300 }),
    createdAt: createdAt(),
  },
  (t) => [index("alloc_change_survey_idx").on(t.surveyId)],
);

/** Supplier commercial rates: the default CPI and country CPIs, with history (expired rows). */
export const supplierRates = mysqlTable(
  "supplier_rates",
  {
    id: id(),
    supplierId: int("supplier_id").notNull(),
    rateType: varchar("rate_type", { length: 20 }).notNull(), // default_cpi | country_cpi
    scope: varchar("scope", { length: 80 }).notNull().default("Global"), // "Global" or a market code
    rate: money("rate").notNull(),
    currency: varchar("currency", { length: 3 }).notNull().default("USD"),
    effectiveFrom: date("effective_from", { mode: "date" }).notNull(),
    effectiveTo: date("effective_to", { mode: "date" }),
    status: varchar("status", { length: 20 }).notNull().default("active"), // active | expired | scheduled
    updatedById: int("updated_by_id"),
    createdAt: createdAt(),
  },
  (t) => [index("supplier_rate_idx").on(t.supplierId, t.status)],
);

/** Files attached to a supplier (VSA, RFI, API documentation, compliance). Stored outside public/. */
export const supplierDocuments = mysqlTable(
  "supplier_documents",
  {
    id: id(),
    supplierId: int("supplier_id").notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    category: varchar("category", { length: 40 }).notNull(), // VSA | RFI | API Documentation | Compliance | Other
    fileName: varchar("file_name", { length: 200 }).notNull(),
    mimeType: varchar("mime_type", { length: 100 }).notNull(),
    sizeBytes: int("size_bytes").notNull(),
    storagePath: varchar("storage_path", { length: 300 }).notNull(),
    uploadedById: int("uploaded_by_id"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("supplier_doc_idx").on(t.supplierId)],
);

/** Supplier feasibility requests and the capacity response (supplier-feasibility.php). */
export const feasibilityRequests = mysqlTable(
  "feasibility_requests",
  {
    id: id(),
    supplierId: int("supplier_id").notNull(),
    projectId: int("project_id").notNull(),
    surveyId: int("survey_id"),
    country: varchar("country", { length: 8 }).notNull(),
    language: varchar("language", { length: 40 }).notNull().default("English"),
    device: varchar("device", { length: 20 }).notNull().default("Any"),
    requiredN: int("required_n").notNull(),
    ir: int("ir").notNull(),
    loi: int("loi").notNull(),
    clientCpi: money("client_cpi").notNull().default(0),
    /** JSON [{ "qualification": "Age", "operator": "Between", "value": "25 - 44" }] */
    criteria: text("criteria"),
    requestedById: int("requested_by_id"),
    validityHours: int("validity_hours").notNull().default(4),
    status: varchar("status", { length: 20 }).notNull().default("pending"), // feasible | partial | not feasible | pending | expired
    availableN: int("available_n"),
    supplierCpi: money("supplier_cpi"),
    estConversion: decimal("est_conversion", { precision: 5, scale: 2, mode: "number" }),
    confidence: varchar("confidence", { length: 10 }), // High | Medium | Low
    responseMs: int("response_ms"),
    expiresAt: datetime("expires_at", { mode: "date" }),
    createdAt: createdAt(),
  },
  (t) => [index("feas_supplier_idx").on(t.supplierId, t.createdAt)],
);

/** Supplier activity timeline: system, API, quality, commercial and escalation events (supplier-activity.php).
    User changes made in the app are read from audit_logs and merged in. */
export const supplierActivities = mysqlTable(
  "supplier_activities",
  {
    id: id(),
    supplierId: int("supplier_id").notNull(),
    category: varchar("category", { length: 20 }).notNull(), // allocation | api | commercial | quality | status | reconciliation | note
    actorType: varchar("actor_type", { length: 10 }).notNull().default("user"), // user | system | api
    actorName: varchar("actor_name", { length: 80 }).notNull(),
    severity: varchar("severity", { length: 10 }).notNull().default("normal"), // normal | warning | critical
    title: varchar("title", { length: 160 }).notNull(),
    description: varchar("description", { length: 500 }).notNull(),
    reference: varchar("reference", { length: 60 }),
    referenceLabel: varchar("reference_label", { length: 160 }),
    previousValue: varchar("previous_value", { length: 120 }),
    newValue: varchar("new_value", { length: 120 }),
    source: varchar("source", { length: 40 }).notNull().default("Web UI"), // Web UI | System | API | Secure Credential Service
    correlationId: varchar("correlation_id", { length: 24 }).notNull(),
    /** escalations and quality events: open | monitoring | resolved */
    itemStatus: varchar("item_status", { length: 12 }),
    priority: varchar("priority", { length: 10 }),
    createdAt: createdAt(),
  },
  (t) => [index("sa_supplier_idx").on(t.supplierId, t.createdAt)],
);

/** Daily supplier delivery roll-up per allocated survey (supplier-performance.php). Dropouts = starts minus every other outcome. */
export const supplierPerformanceDaily = mysqlTable(
  "supplier_performance_daily",
  {
    id: id(),
    day: date("day", { mode: "date" }).notNull(),
    supplierId: int("supplier_id").notNull(),
    surveyId: int("survey_id").notNull(),
    traffic: int("traffic").notNull().default(0),
    starts: int("starts").notNull().default(0),
    qualified: int("qualified").notNull().default(0),
    completes: int("completes").notNull().default(0),
    terminates: int("terminates").notNull().default(0),
    quotaFull: int("quota_full").notNull().default(0),
    securityTerms: int("security_terms").notNull().default(0),
    fraud: int("fraud").notNull().default(0),
    duplicates: int("duplicates").notNull().default(0),
    /* the rest of security_terms by reason (survey-performance.php Quality Terminations) */
    speeders: int("speeders").notNull().default(0),
    straightliners: int("straightliners").notNull().default(0),
    geoMismatch: int("geo_mismatch").notNull().default(0),
    rejected: int("rejected").notNull().default(0),
    /** total interview minutes of the day’s completes (LOI = loiMinutes / completes) */
    loiMinutes: decimal("loi_minutes", { precision: 12, scale: 1, mode: "number" }).notNull().default(0),
    cost: money("cost").notNull().default(0),
    revenue: money("revenue").notNull().default(0),
  },
  (t) => [uniqueIndex("spd_day_uq").on(t.supplierId, t.surveyId, t.day), index("spd_supplier_day_idx").on(t.supplierId, t.day)],
);

/* ------------------------------------------------------- Integrations */

export const integrations = mysqlTable("integrations", {
  id: id(),
  code: varchar("code", { length: 20 }).notNull().unique(),
  name: varchar("name", { length: 160 }).notNull(),
  type: varchar("type", { length: 20 }).notNull(), // demand | supply
  clientId: int("client_id"),
  supplierId: int("supplier_id"),
  environment: varchar("environment", { length: 20 }).notNull().default("sandbox"),
  apiVersion: varchar("api_version", { length: 20 }).notNull().default("v1.0"),
  authType: varchar("auth_type", { length: 30 }).notNull().default("API Key"),
  baseUrl: varchar("base_url", { length: 300 }),
  sandboxBaseUrl: varchar("sandbox_base_url", { length: 300 }),
  status: varchar("status", { length: 20 }).notNull().default("testing"),
  health: varchar("health", { length: 20 }).notNull().default("not monitored"),
  tokenExpiresAt: datetime("token_expires_at", { mode: "date" }),
  ownerId: int("owner_id"),
  /* Rate Limit & Retry */
  requestsPerMinute: int("requests_per_minute").notNull().default(1000),
  requestsPerHour: int("requests_per_hour").notNull().default(40000),
  timeoutSec: int("timeout_sec").notNull().default(5),
  retryCount: int("retry_count").notNull().default(3),
  retryDelaySec: int("retry_delay_sec").notNull().default(2),
  backoff: varchar("backoff", { length: 20 }).notNull().default("Exponential"),
  rateLimitHandling: varchar("rate_limit_handling", { length: 40 }).notNull().default("Respect Retry-After"),
  /* Testing & Production Lifecycle: sandbox | integration_test | uat | certification | production */
  lifecycleStage: varchar("lifecycle_stage", { length: 20 }).notNull().default("sandbox"),
  lastTestAt: datetime("last_test_at", { mode: "date" }),
  lastTestResult: varchar("last_test_result", { length: 300 }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
  /* api-settings.php: UAT certification (needed before Live), platform defaults, longest retry wait */
  uatCertifiedAt: date("uat_certified_at", { mode: "date" }),
  useDefaults: boolean("use_defaults").notNull().default(true),
  maxDelaySec: int("max_delay_sec").notNull().default(3600),
  /* add-integration.php: scope notes, documentation and the secret-manager reference (never the secret) */
  description: varchar("description", { length: 500 }),
  documentationUrl: varchar("documentation_url", { length: 300 }),
  credentialRef: varchar("credential_ref", { length: 200 }),
  credentialEnv: varchar("credential_env", { length: 20 }),
});

/** api-settings.php IP Allowlist: a second System Administrator approves each range */
export const ipAllowlist = mysqlTable("ip_allowlist", {
  id: id(),
  integrationId: int("integration_id").notNull(),
  environment: varchar("environment", { length: 20 }).notNull().default("production"),
  cidr: varchar("cidr", { length: 43 }).notNull(),
  label: varchar("label", { length: 120 }).notNull(),
  reason: varchar("reason", { length: 255 }),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // pending | active | rejected | disabled
  requestedBy: int("requested_by"),
  approvedBy: int("approved_by"),
  approvedAt: datetime("approved_at", { mode: "date" }),
  createdAt: createdAt(),
  updatedAt: datetime("updated_at", { mode: "date" }), // authentication.php Last Modified
});

/** api-settings.php Webhooks: where HBG sends (or receives) status and outcome events */
export const webhookConfigs = mysqlTable("webhook_configs", {
  id: id(),
  integrationId: int("integration_id").notNull(),
  name: varchar("name", { length: 120 }),
  direction: varchar("direction", { length: 15 }).notNull().default("outgoing"), // incoming | outgoing | bidirectional
  eventType: varchar("event_type", { length: 30 }).notNull().default("Survey Outcome"), // Survey Outcome | Survey Status | Quota Update | Reconciliation
  url: varchar("url", { length: 300 }).notNull(),
  security: varchar("security", { length: 30 }).notNull().default("HMAC-SHA256 signature"),
  retries: int("retries").notNull().default(5),
  retryStrategy: varchar("retry_strategy", { length: 15 }).notNull().default("exponential"), // exponential | fixed | none
  firstRetrySec: int("first_retry_sec").notNull().default(30),
  timeoutMs: int("timeout_ms").notNull().default(5000),
  events: jsonText<string[]>("events").notNull(),
  active: boolean("active").notNull().default(true),
  status: varchar("status", { length: 15 }).notNull().default("active"), // active | inactive | testing (active = status != inactive)
  credentialRef: varchar("credential_ref", { length: 120 }), // secret-manager reference only, never the secret
  effectiveDate: date("effective_date", { mode: "string" }),
  changeReason: varchar("change_reason", { length: 300 }),
});

/** Callable interfaces of an integration (API Endpoints table). */
export const integrationEndpoints = mysqlTable(
  "integration_endpoints",
  {
    id: id(),
    integrationId: int("integration_id").notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    method: varchar("method", { length: 8 }).notNull(),
    path: varchar("path", { length: 200 }).notNull(),
    timeoutSec: int("timeout_sec").notNull().default(5),
    rateLimitPerMin: int("rate_limit_per_min").notNull().default(500),
    status: varchar("status", { length: 20 }).notNull().default("testing"),
    createdAt: createdAt(),
  },
  (t) => [index("endpoint_int_idx").on(t.integrationId)],
);

export const fieldMappings = mysqlTable("field_mappings", {
  id: id(),
  integrationId: int("integration_id").notNull(),
  /** field | country | language | qualification | answer | status | termination | device */
  category: varchar("category", { length: 20 }).notNull().default("field"),
  sourceField: varchar("source_field", { length: 120 }).notNull(),
  targetField: varchar("target_field", { length: 120 }).notNull(),
  transform: varchar("transform", { length: 120 }),
  status: varchar("status", { length: 20 }).notNull().default("mapped"),
  createdAt: createdAt(),
});

export const webhooks = mysqlTable(
  "webhooks",
  {
    id: id(),
    integrationId: int("integration_id").notNull(),
    configId: int("config_id"), // webhook_configs row that made the delivery
    event: varchar("event", { length: 60 }).notNull(),
    url: varchar("url", { length: 300 }).notNull(),
    status: varchar("status", { length: 20 }).notNull(), // delivered | failed | pending
    attempts: int("attempts").notNull().default(1),
    responseCode: int("response_code"),
    latencyMs: int("latency_ms"),
    correlationId: varchar("correlation_id", { length: 20 }),
    createdAt: createdAt(),
  },
  (t) => [index("webhook_created_idx").on(t.createdAt)],
);

export const apiLogs = mysqlTable(
  "api_logs",
  {
    id: id(),
    integrationId: int("integration_id").notNull(),
    endpoint: varchar("endpoint", { length: 160 }).notNull(),
    method: varchar("method", { length: 8 }).notNull(),
    statusCode: int("status_code").notNull(),
    latencyMs: int("latency_ms").notNull(),
    errorType: varchar("error_type", { length: 60 }),
    retryCount: int("retry_count").notNull().default(0),
    retryOutcome: varchar("retry_outcome", { length: 15 }), // recovered | retrying | failed | not_retried | replayed (failed calls only)
    replayedAt: datetime("replayed_at", { mode: "date" }),
    replayedBy: int("replayed_by"),
    correlationId: varchar("correlation_id", { length: 20 }), // traces one request across HBG and the partner
    createdAt: createdAt(),
  },
  (t) => [index("apilog_created_idx").on(t.createdAt), index("apilog_int_idx").on(t.integrationId, t.createdAt, t.statusCode, t.latencyMs, t.errorType, t.endpoint, t.method)],
);

/* ----------------------------------------------------------- Routing */

export type RuleCond = [string, string, string];
export type RuleScope = { clients: number[]; surveys: number[]; suppliers: number[] };
export type RuleSettings = { boost?: number; mode?: string; cap?: number; per?: string; margin?: number; quality?: number; then?: string; tries?: number; survey?: number | null };
export const routingRules = mysqlTable("routing_rules", {
  id: id(),
  code: varchar("code", { length: 12 }), // routing-rules.php: RR-0001
  kind: varchar("kind", { length: 20 }).notNull(), // routing | allocation | exclusion
  ruleType: varchar("rule_type", { length: 20 }), // routing: Eligibility | Exclusion | Priority | Allocation | Traffic Cap | Commercial | Quality | Fallback
  name: varchar("name", { length: 160 }).notNull(),
  priority: int("priority").notNull().default(100),
  conditions: varchar("conditions", { length: 500 }).notNull(),
  action: varchar("action", { length: 200 }).notNull(),
  conds: jsonText<RuleCond[]>("conds"),
  settings: jsonText<RuleSettings>("settings"),
  scope: jsonText<RuleScope>("scope"),
  startDate: date("start_date", { mode: "string" }),
  endDate: date("end_date", { mode: "string" }),
  version: int("version").notNull().default(1),
  updatedBy: int("updated_by"),
  targetSupplierId: int("target_supplier_id"),
  status: varchar("status", { length: 20 }).notNull().default("active"), // routing: active | inactive | deleted
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const routingEvents = mysqlTable(
  "routing_events",
  {
    id: id(),
    surveyId: int("survey_id").notNull(),
    supplierId: int("supplier_id").notNull(),
    ruleId: int("rule_id"),
    outcome: varchar("outcome", { length: 30 }).notNull(), // routed | complete | terminate | overquota | blocked
    loiSeconds: int("loi_seconds"),
    terminationReason: varchar("termination_reason", { length: 60 }),
    reconciliation: varchar("reconciliation", { length: 20 }), // completes: Pending | Approved | Rejected
    createdAt: createdAt(),
  },
  (t) => [index("routing_created_idx").on(t.createdAt)],
);

/* ----------------------------------------------------------- Quality */

export const respondentChecks = mysqlTable(
  "respondent_checks",
  {
    id: id(),
    respondentId: varchar("respondent_id", { length: 40 }).notNull(),
    surveyId: int("survey_id").notNull(),
    supplierId: int("supplier_id").notNull(),
    checkType: varchar("check_type", { length: 20 }).notNull(), // quality | duplicate | speeding | suspicious
    score: int("score").notNull(),
    result: varchar("result", { length: 20 }).notNull(), // pass | flag | block
    details: varchar("details", { length: 300 }),
    ipAddress: varchar("ip_address", { length: 45 }),
    country: varchar("country", { length: 8 }),
    reviewStatus: varchar("review_status", { length: 20 }), // quality review queue: Pending | Confirmed | Cleared (null = passed)
    reviewedBy: int("reviewed_by"),
    reviewedAt: datetime("reviewed_at", { mode: "date" }),
    createdAt: createdAt(),
  },
  (t) => [index("check_type_idx").on(t.checkType, t.createdAt)],
);

export const blocklist = mysqlTable("blocklist", {
  id: id(),
  type: varchar("type", { length: 20 }).notNull(), // ip | range | asn | device | respondent | pid | email_domain
  value: varchar("value", { length: 190 }).notNull(),
  reason: varchar("reason", { length: 300 }).notNull(),
  source: varchar("source", { length: 20 }).notNull().default("manual"),
  status: varchar("status", { length: 20 }).notNull().default("active"), // active | expired | removed
  expiresAt: datetime("expires_at", { mode: "date" }),
  createdById: int("created_by_id"),
  createdAt: createdAt(),
  /* blocklist.php: block or allow list, scope, allowlist skips and removal */
  list: varchar("list", { length: 10 }).notNull().default("block"), // block | allow
  label: varchar("label", { length: 120 }),
  scope: varchar("scope", { length: 10 }).notNull().default("global"), // global | supplier | client
  supplierId: int("supplier_id"),
  clientId: int("client_id"),
  skips: varchar("skips", { length: 20 }), // allowlist: all | ip | velocity | device
  removedAt: datetime("removed_at", { mode: "date" }),
  removedBy: int("removed_by"),
  removalReason: varchar("removal_reason", { length: 300 }),
});
export const blocklistHistory = mysqlTable("blocklist_history", {
  id: id(),
  entryId: int("entry_id").notNull(),
  at: datetime("at", { mode: "date" }).notNull(),
  userId: int("user_id"),
  text: varchar("text", { length: 300 }).notNull(),
}, (t) => [index("bh_entry_idx").on(t.entryId)]);
export const blocklistHits = mysqlTable("blocklist_hits", {
  id: id(),
  entryId: int("entry_id").notNull(),
  day: date("day", { mode: "string" }).notNull(),
  hits: int("hits").notNull(),
  supplierId: int("supplier_id"),
}, (t) => [index("bhit_day_idx").on(t.day), index("bhit_entry_idx").on(t.entryId)]);

/* ----------------------------------------------------------- Finance */

export const transactions = mysqlTable(
  "transactions",
  {
    id: id(),
    code: varchar("code", { length: 24 }).notNull().unique(),
    type: varchar("type", { length: 30 }).notNull(), // client_billing | supplier_payment | adjustment
    clientId: int("client_id"),
    supplierId: int("supplier_id"),
    projectId: int("project_id"),
    amount: money("amount").notNull(),
    currency: varchar("currency", { length: 3 }).notNull().default("USD"),
    status: varchar("status", { length: 20 }).notNull().default("pending"),
    reference: varchar("reference", { length: 120 }),
    createdAt: createdAt(),
  },
  (t) => [index("txn_created_idx").on(t.createdAt)],
);

export const invoices = mysqlTable("invoices", {
  id: id(),
  number: varchar("number", { length: 24 }).notNull().unique(),
  clientId: int("client_id"), // null on supplier invoices
  projectId: int("project_id"),
  amount: money("amount").notNull(),
  currency: varchar("currency", { length: 3 }).notNull().default("USD"),
  status: varchar("status", { length: 20 }).notNull().default("draft"), // draft | sent | overdue | paid
  issueDate: date("issue_date", { mode: "date" }).notNull(),
  dueDate: date("due_date", { mode: "date" }).notNull(),
  paidAt: datetime("paid_at", { mode: "date" }),
  createdAt: createdAt(),
  /* invoices.php: client invoices, supplier invoices and credit notes */
  kind: varchar("kind", { length: 10 }).notNull().default("client"), // client | supplier | credit
  supplierId: int("supplier_id"),
  period: varchar("period", { length: 7 }), // YYYY-MM
  poNumber: varchar("po_number", { length: 40 }),
  paidAmount: money("paid_amount").notNull().default(0),
  matchStatus: varchar("match_status", { length: 20 }), // supplier invoices: Matched | Mismatch
  accounting: varchar("accounting", { length: 20 }).notNull().default("Waiting"), // Waiting | Sent | Held
  accountingAt: datetime("accounting_at", { mode: "date" }),
  relatedInvoiceId: int("related_invoice_id"),
  payableId: int("payable_id"),
  completes: int("completes"),
});

/* ------------------------------------------------------------ Alerts */

export const alerts = mysqlTable(
  "alerts",
  {
    id: id(),
    severity: varchar("severity", { length: 20 }).notNull(), // critical | high | medium | low
    category: varchar("category", { length: 30 }).notNull(), // system | api_exception | integration_failure | allocation_exception
    alertType: varchar("alert_type", { length: 20 }).notNull().default("API"), // API | Project | Quota | Supplier | Financial
    ruleId: int("rule_id"), // alert_rules row that raised it
    title: varchar("title", { length: 200 }).notNull(),
    message: varchar("message", { length: 500 }).notNull(),
    entityType: varchar("entity_type", { length: 40 }),
    entityId: int("entity_id"),
    status: varchar("status", { length: 20 }).notNull().default("open"), // open | acknowledged | resolved
    ownerId: int("owner_id"),
    resolvedAt: datetime("resolved_at", { mode: "date" }),
    acknowledgedBy: int("acknowledged_by"),
    acknowledgedAt: datetime("acknowledged_at", { mode: "date" }),
    resolvedBy: int("resolved_by"),
    resolutionNote: varchar("resolution_note", { length: 500 }),
    escalations: int("escalations").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [index("alert_status_idx").on(t.status, t.category)],
);

/** api-errors.php: one error record per integration + error code, with its occurrences and resolution workflow */
export const apiErrors = mysqlTable(
  "api_errors",
  {
    id: id(),
    integrationId: int("integration_id").notNull(),
    category: varchar("category", { length: 30 }).notNull(), // Authentication | Timeout | Mapping | Webhook | Routing | Rate Limit | Invalid Payload | System
    severity: varchar("severity", { length: 20 }).notNull(), // critical | high | medium | low
    errorCode: varchar("error_code", { length: 60 }).notNull(),
    message: varchar("message", { length: 300 }).notNull(),
    logErrorType: varchar("log_error_type", { length: 60 }), // api_logs.error_type this record groups
    occurrences: int("occurrences").notNull().default(0),
    firstAt: datetime("first_at", { mode: "date" }).notNull(),
    lastAt: datetime("last_at", { mode: "date" }).notNull(),
    status: varchar("status", { length: 20 }).notNull().default("open"), // open | investigating | monitoring | resolved
    ownerId: int("owner_id"),
    resolvedAt: date("resolved_at", { mode: "string" }),
    notes: text("notes"),
    updatedAt: datetime("updated_at", { mode: "date" }).notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (t) => [index("apierr_last_idx").on(t.lastAt), uniqueIndex("apierr_group").on(t.integrationId, t.errorCode)],
);

/** authentication.php: a credential reference (pointer into the secret manager) and its lifecycle; the secret is never stored */
export const credentialRefs = mysqlTable(
  "credential_refs",
  {
    id: id(),
    integrationId: int("integration_id").notNull(),
    label: varchar("label", { length: 120 }).notNull(),
    authType: varchar("auth_type", { length: 30 }).notNull(), // API Key | Bearer Token | OAuth 2.0 | Basic Auth | HMAC Signature | Certificate
    secretRef: varchar("secret_ref", { length: 200 }).notNull(),
    environment: varchar("environment", { length: 20 }).notNull().default("production"),
    createdOn: date("created_on", { mode: "string" }).notNull(),
    expiresOn: date("expires_on", { mode: "string" }),
    lastRotatedOn: date("last_rotated_on", { mode: "string" }),
    nextRotationOn: date("next_rotation_on", { mode: "string" }),
    version: int("version").notNull().default(1),
    revoked: boolean("revoked").notNull().default(false),
    ownerId: int("owner_id"),
    changeReason: varchar("change_reason", { length: 300 }),
    rotationRequestedAt: datetime("rotation_requested_at", { mode: "date" }),
    rotationReason: varchar("rotation_reason", { length: 300 }),
    updatedAt: datetime("updated_at", { mode: "date" }).notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (t) => [uniqueIndex("credref_ref").on(t.secretRef)],
);

/** mapping.php: a partner value (external key + value) translated to an HBG master-data value, versioned and validated */
export const valueMappings = mysqlTable(
  "value_mappings",
  {
    id: id(),
    integrationId: int("integration_id").notNull(),
    mapType: varchar("map_type", { length: 30 }).notNull(), // Country | Language | Qualification | Answer | Device | Status | Termination Reason | Survey | Quota | Currency
    externalKey: varchar("external_key", { length: 80 }).notNull(),
    externalValue: varchar("external_value", { length: 120 }).notNull(),
    hbgValue: varchar("hbg_value", { length: 80 }), // null = unmapped
    hbgEntityId: varchar("hbg_entity_id", { length: 40 }),
    direction: varchar("direction", { length: 15 }).notNull().default("inbound"), // inbound | outbound | bidirectional
    version: varchar("version", { length: 10 }).notNull().default("v1.0"),
    effectiveDate: date("effective_date", { mode: "string" }),
    status: varchar("status", { length: 10 }).notNull().default("active"), // active | inactive
    validation: varchar("validation", { length: 12 }).notNull().default("valid"), // valid | unmapped | conflict | invalid
    modifiedBy: int("modified_by"),
    changeReason: varchar("change_reason", { length: 300 }),
    updatedAt: datetime("updated_at", { mode: "date" }).notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (t) => [index("vmap_lookup").on(t.integrationId, t.mapType, t.externalKey, t.externalValue)],
);

/** critical-alerts.php Activity: notes, assignments and escalations on an alert (null user = System) */
export const alertEvents = mysqlTable(
  "alert_events",
  {
    id: id(),
    alertId: int("alert_id").notNull(),
    userId: int("user_id"),
    note: varchar("note", { length: 600 }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("alertev_alert_idx").on(t.alertId)],
);

/** integration-failures.php Outages: times an integration could not be reached at all (ended_at null = ongoing) */
export const integrationOutages = mysqlTable(
  "integration_outages",
  {
    id: id(),
    integrationId: int("integration_id").notNull(),
    startedAt: datetime("started_at", { mode: "date" }).notNull(),
    endedAt: datetime("ended_at", { mode: "date" }),
    callsFailed: int("calls_failed").notNull().default(0),
    cause: varchar("cause", { length: 300 }).notNull(),
    apiErrorId: int("api_error_id"),
  },
  (t) => [index("outage_started_idx").on(t.startedAt)],
);

/** integration-failures.php Sync Jobs: scheduled survey / quota / status syncs and supplier pushes */
export const syncJobs = mysqlTable("sync_jobs", {
  id: id(),
  integrationId: int("integration_id").notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  endpoint: varchar("endpoint", { length: 200 }).notNull(),
  schedule: varchar("schedule", { length: 60 }).notNull(),
  everyMin: int("every_min").notNull(),
  lastRunAt: datetime("last_run_at", { mode: "date" }),
  lastRunBy: int("last_run_by"), // set when run by hand
  lastNote: varchar("last_note", { length: 300 }),
});

/** allocation-exceptions.php: respondent sessions and allocations that need a decision */
export const allocationExceptions = mysqlTable(
  "allocation_exceptions",
  {
    id: id(),
    code: varchar("code", { length: 20 }).notNull().unique(),
    category: varchar("category", { length: 40 }).notNull(),
    severity: varchar("severity", { length: 10 }).notNull(),
    surveyId: int("survey_id"),
    supplierId: int("supplier_id"),
    title: varchar("title", { length: 200 }).notNull(),
    message: varchar("message", { length: 600 }).notNull(),
    sessionRef: varchar("session_ref", { length: 30 }),
    txnRef: varchar("txn_ref", { length: 30 }),
    respondentRef: varchar("respondent_ref", { length: 40 }),
    device: varchar("device", { length: 20 }),
    country: varchar("country", { length: 8 }),
    attempt: int("attempt").notNull().default(1), // 2 = routed by fallback
    enteredAt: datetime("entered_at", { mode: "date" }),
    trace: jsonText<[number, string][]>("trace"), // [minutes after entry, step]
    ownerId: int("owner_id"),
    status: varchar("status", { length: 20 }).notNull().default("Open"), // Open | Waiting on Client | Resolved
    finalStatus: varchar("final_status", { length: 30 }),
    decision: varchar("decision", { length: 60 }),
    resolvedBy: int("resolved_by"),
    resolvedAt: datetime("resolved_at", { mode: "date" }),
    raisedAt: datetime("raised_at", { mode: "date" }).notNull(),
  },
  (t) => [index("aex_raised_idx").on(t.raisedAt)],
);

export const allocationExceptionEvents = mysqlTable(
  "allocation_exception_events",
  {
    id: id(),
    exceptionId: int("exception_id").notNull(),
    userId: int("user_id"), // null = System
    note: varchar("note", { length: 600 }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("aex_event_idx").on(t.exceptionId)],
);

/** routing-rules.php Rule History: every version of a routing rule */
export const routingRuleVersions = mysqlTable(
  "routing_rule_versions",
  {
    id: id(),
    ruleId: int("rule_id").notNull(),
    version: int("version").notNull(),
    userId: int("user_id"),
    changeText: varchar("change_text", { length: 600 }).notNull(),
    note: varchar("note", { length: 500 }),
    createdAt: createdAt(),
  },
  (t) => [index("rrv_rule_idx").on(t.ruleId)],
);

/** allocation-rules.php: reusable traffic-split policies with guardrails and pacing */
export type PolicySplit = { sup: number; pct: number; priority: number; cap: number | null };
export type PolicyPerf = { conv: number; window: number; min: number; floor: number; ceil: number };
export type PolicyCommercial = { margin: number; maxCpi: number; cost: number | null };
export type PolicyPacing = { mode: string; hourly: number | null; supplier: boolean };
export type PolicyScope = { clients: number[]; countries: string[] };
export const allocationPolicies = mysqlTable("allocation_policies", {
  id: id(),
  code: varchar("code", { length: 12 }).notNull().unique(),
  name: varchar("name", { length: 160 }).notNull(),
  method: varchar("method", { length: 20 }).notNull(), // fixed | priority | even | performance
  isDefault: boolean("is_default").notNull().default(false),
  splits: jsonText<PolicySplit[]>("splits").notNull(),
  perf: jsonText<PolicyPerf>("perf").notNull(),
  commercial: jsonText<PolicyCommercial>("commercial").notNull(),
  pacing: jsonText<PolicyPacing>("pacing").notNull(),
  scope: jsonText<PolicyScope>("scope").notNull(),
  startDate: date("start_date", { mode: "string" }),
  endDate: date("end_date", { mode: "string" }),
  status: varchar("status", { length: 20 }).notNull().default("active"), // active | inactive | deleted
  version: int("version").notNull().default(1),
  updatedBy: int("updated_by"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

/** routing-history.php: one routing decision per respondent session, with its rule trace and survey attempts */
export type DecisionStep = { stage: string; text: string; rule: string; res: string };
export type DecisionAttempt = { surveyId: number; code: string; name: string; client: string; score: number; ok: boolean; text: string };
export const routingDecisions = mysqlTable(
  "routing_decisions",
  {
    id: id(),
    sessionRef: varchar("session_ref", { length: 30 }).notNull(),
    txnRef: varchar("txn_ref", { length: 30 }).notNull(),
    respondentRef: varchar("respondent_ref", { length: 40 }).notNull(),
    supplierId: int("supplier_id").notNull(),
    country: varchar("country", { length: 8 }).notNull(),
    language: varchar("language", { length: 60 }).notNull(),
    device: varchar("device", { length: 20 }).notNull(),
    outcome: varchar("outcome", { length: 20 }).notNull(), // Routed | Fallback | No Match | Blocked
    finalStatus: varchar("final_status", { length: 30 }).notNull(),
    surveyId: int("survey_id"),
    loiMin: int("loi_min"),
    ms: int("ms").notNull(),
    steps: jsonText<DecisionStep[]>("steps").notNull(),
    attempts: jsonText<DecisionAttempt[]>("attempts").notNull(),
    reasons: jsonText<string[]>("reasons").notNull(),
    createdAt: datetime("created_at", { mode: "date" }).notNull(),
  },
  (t) => [index("rd_created_idx").on(t.createdAt), index("rd_session_idx").on(t.sessionRef)],
);

/** quality-dashboard.php: quality actions on a supplier; the latest one is its current state */
export const supplierQualityActions = mysqlTable(
  "supplier_quality_actions",
  {
    id: id(),
    supplierId: int("supplier_id").notNull(),
    action: varchar("action", { length: 20 }).notNull(), // Warning | Capped | Suspended | Escalated | Normal
    cap: int("cap"),
    reason: varchar("reason", { length: 500 }).notNull(),
    userId: int("user_id"),
    createdAt: createdAt(),
  },
  (t) => [index("sqa_supplier_idx").on(t.supplierId, t.createdAt)],
);

/** fraud-dashboard.php: detection rules, their daily hits per supplier, top risk sources and security partners */
export const fraudRules = mysqlTable("fraud_rules", {
  id: id(),
  code: varchar("code", { length: 12 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  layer: varchar("layer", { length: 20 }).notNull(), // duplicate | ip | device | velocity | bot | partner
  severity: varchar("severity", { length: 10 }).notNull(),
  action: varchar("action", { length: 10 }).notNull(), // Block | Flag | Score
  param: decimal("param", { precision: 10, scale: 1, mode: "number" }),
  unit: varchar("unit", { length: 20 }),
  minValue: int("min_value"),
  maxValue: int("max_value"),
  text: varchar("text", { length: 200 }).notNull(), // {p} = threshold
  share: decimal("share", { precision: 4, scale: 2, mode: "number" }).notNull().default(1),
  fpPct: decimal("fp_pct", { precision: 5, scale: 1, mode: "number" }).notNull().default(0),
  active: boolean("active").notNull().default(true),
  offSince: date("off_since", { mode: "string" }),
  version: int("version").notNull().default(1),
  updatedBy: int("updated_by"),
  updatedAt: datetime("updated_at", { mode: "date" }).notNull().default(sql`CURRENT_TIMESTAMP`),
});
export const fraudRuleDaily = mysqlTable(
  "fraud_rule_daily",
  {
    id: id(),
    day: date("day", { mode: "string" }).notNull(),
    ruleId: int("rule_id").notNull(),
    supplierId: int("supplier_id").notNull(),
    hits: int("hits").notNull().default(0),
    cleared: int("cleared").notNull().default(0), // flagged cases cleared on review (false positives)
  },
  (t) => [index("frd_day_idx").on(t.day, t.ruleId)],
);
export const fraudSources = mysqlTable("fraud_sources", {
  id: id(),
  type: varchar("type", { length: 20 }).notNull(),
  value: varchar("value", { length: 120 }).notNull(),
  supplierId: int("supplier_id").notNull(),
  layer: varchar("layer", { length: 20 }).notNull(),
  attempts7d: int("attempts_7d").notNull(),
  avgRisk: int("avg_risk").notNull(),
  blocklistType: varchar("blocklist_type", { length: 20 }).notNull(),
});
export const fraudPartners = mysqlTable("fraud_partners", {
  id: id(),
  name: varchar("name", { length: 120 }).notNull(),
  role: varchar("role", { length: 200 }).notNull(),
  status: varchar("status", { length: 20 }).notNull(),
  latencyMs: int("latency_ms").notNull(),
  failPct: decimal("fail_pct", { precision: 4, scale: 1, mode: "number" }).notNull(),
  mode: varchar("mode", { length: 20 }).notNull(),
  note: varchar("note", { length: 300 }).notNull(),
});

/** respondent-quality.php: respondents and their survey sessions; the quality score comes from the session signals */
export const respondents = mysqlTable(
  "respondents",
  {
    id: id(),
    code: varchar("code", { length: 20 }).notNull().unique(),
    pid: varchar("pid", { length: 40 }).notNull(),
    supplierId: int("supplier_id").notNull(),
    country: varchar("country", { length: 8 }).notNull(),
    device: varchar("device", { length: 20 }).notNull(),
    firstSeen: date("first_seen", { mode: "string" }).notNull(),
    status: varchar("status", { length: 20 }).notNull().default("Active"), // Active | Watch | Excluded
    statusScope: varchar("status_scope", { length: 160 }),
    excludedUntil: date("excluded_until", { mode: "string" }),
    statusBy: int("status_by"),
    statusAt: datetime("status_at", { mode: "date" }),
    blocklistId: int("blocklist_id"),
  },
  (t) => [index("resp_supplier_idx").on(t.supplierId)],
);
export const respondentSessions = mysqlTable(
  "respondent_sessions",
  {
    id: id(),
    respondentId: int("respondent_id").notNull(),
    surveyId: int("survey_id").notNull(),
    day: date("day", { mode: "string" }).notNull(),
    outcome: varchar("outcome", { length: 20 }).notNull(),
    loiMin: int("loi_min"),
    medianLoi: int("median_loi").notNull(),
    flags: varchar("flags", { length: 120 }).notNull().default(""), // speeding,straight,attention,openend,rejection,security
  },
  (t) => [index("rs_resp_idx").on(t.respondentId), index("rs_day_idx").on(t.day)],
);

/** duplicate-detection.php: entries linked by the same respondent, PID, device, IP or session */
export const duplicateClusters = mysqlTable("duplicate_clusters", {
  id: id(),
  code: varchar("code", { length: 12 }).notNull().unique(),
  matchType: varchar("match_type", { length: 20 }).notNull(), // respondent | pid | device | ip | session
  matchKey: varchar("match_key", { length: 80 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("Open"), // Open | Reviewed | Blocklisted
  statusBy: int("status_by"),
  statusAt: datetime("status_at", { mode: "date" }),
  statusReason: varchar("status_reason", { length: 300 }),
  blocklistId: int("blocklist_id"),
});
export const duplicateAttempts = mysqlTable(
  "duplicate_attempts",
  {
    id: id(),
    clusterId: int("cluster_id").notNull(),
    at: datetime("at", { mode: "date" }).notNull(),
    supplierId: int("supplier_id").notNull(),
    surveyId: int("survey_id").notNull(),
    pid: varchar("pid", { length: 40 }).notNull(),
    ip: varchar("ip", { length: 45 }).notNull(),
    device: varchar("device", { length: 60 }).notNull(),
    result: varchar("result", { length: 20 }).notNull(), // Allowed | Blocked | Flagged
  },
  (t) => [index("da_cluster_idx").on(t.clusterId), index("da_at_idx").on(t.at)],
);

/** speeding-detection.php: per-survey speeding limits (else the defaults in settings) and the completes that sped */
export const speedingOverrides = mysqlTable("speeding_overrides", {
  surveyId: int("survey_id").primaryKey(),
  flagPct: int("flag_pct").notNull(),
  rejectPct: int("reject_pct").notNull(),
  setBy: int("set_by"),
  setAt: datetime("set_at", { mode: "date" }).notNull().default(sql`CURRENT_TIMESTAMP`),
});
export const speedingCompletes = mysqlTable(
  "speeding_completes",
  {
    id: id(),
    respondentRef: varchar("respondent_ref", { length: 20 }).notNull(),
    surveyId: int("survey_id").notNull(),
    supplierId: int("supplier_id").notNull(),
    day: date("day", { mode: "string" }).notNull(),
    atTime: varchar("at_time", { length: 5 }).notNull(),
    loiMin: decimal("loi_min", { precision: 5, scale: 1, mode: "number" }).notNull(),
    medianLoi: decimal("median_loi", { precision: 5, scale: 1, mode: "number" }).notNull(),
    ratio: decimal("ratio", { precision: 5, scale: 3, mode: "number" }).notNull(),
    straightlined: boolean("straightlined").notNull().default(false),
    action: varchar("action", { length: 20 }).notNull(), // Rejected | Flagged
    review: varchar("review", { length: 20 }).notNull(), // Pending | Upheld | Overturned
    reviewBy: int("review_by"),
    reviewAt: datetime("review_at", { mode: "date" }),
    reviewReason: varchar("review_reason", { length: 300 }),
  },
  (t) => [index("sc_day_idx").on(t.day), index("sc_survey_idx").on(t.surveyId)],
);

/** suspicious-activity.php: quality and fraud events with the manual review queue for flagged ones */
export const qualityEvents = mysqlTable(
  "quality_events",
  {
    id: id(),
    code: varchar("code", { length: 12 }).notNull().unique(),
    type: varchar("type", { length: 20 }).notNull(),
    action: varchar("action", { length: 10 }).notNull(), // Blocked | Flagged (at entry)
    at: datetime("at", { mode: "date" }).notNull(),
    sessionRef: varchar("session_ref", { length: 30 }).notNull(),
    surveyId: int("survey_id").notNull(),
    supplierId: int("supplier_id").notNull(),
    respondentRef: varchar("respondent_ref", { length: 20 }).notNull(),
    device: varchar("device", { length: 40 }).notNull(),
    ip: varchar("ip", { length: 45 }).notNull(),
    score: int("score").notNull(),
    status: varchar("status", { length: 20 }).notNull(), // Pending | In Review | Confirmed | Cleared
    assigneeId: int("assignee_id"),
    autoDecided: boolean("auto_decided").notNull().default(false),
    reviewedBy: int("reviewed_by"),
    reviewedAt: datetime("reviewed_at", { mode: "date" }),
    decisionNote: varchar("decision_note", { length: 300 }),
  },
  (t) => [index("qe_at_idx").on(t.at), index("qe_status_idx").on(t.status)],
);

/** reconciliation.php: one record per survey per month, one line per supplier */
export const reconRecords = mysqlTable("recon_records", {
  id: id(),
  code: varchar("code", { length: 12 }).notNull().unique(),
  surveyId: int("survey_id").notNull(),
  clientId: int("client_id").notNull(),
  month: varchar("month", { length: 7 }).notNull(),
  status: varchar("status", { length: 20 }).notNull(), // In Field | Open | In Progress | Discrepancy | Reconciled
  openedAt: datetime("opened_at", { mode: "date" }),
  reconciledAt: datetime("reconciled_at", { mode: "date" }),
  reconciledBy: int("reconciled_by"),
  note: varchar("note", { length: 300 }),
  ownerId: int("owner_id"),
  fileAt: datetime("file_at", { mode: "date" }),
}, (t) => [index("rr_month_idx").on(t.month), index("rr_client_idx").on(t.clientId)]);
export const reconLines = mysqlTable("recon_lines", {
  id: id(),
  recordId: int("record_id").notNull(),
  supplierId: int("supplier_id").notNull(),
  hbgCompletes: int("hbg_completes").notNull(),
  clientApproved: int("client_approved"),
  rejectedSupplier: int("rejected_supplier").notNull().default(0),
  rejectedOther: int("rejected_other").notNull().default(0),
  supplierClaimed: int("supplier_claimed"),
  clientCpi: money("client_cpi").notNull(),
  supplierCpi: money("supplier_cpi").notNull(),
  reasons: varchar("reasons", { length: 200 }),
}, (t) => [index("rl_record_idx").on(t.recordId)]);
export const financeAdjustments = mysqlTable("finance_adjustments", {
  id: id(),
  code: varchar("code", { length: 12 }).notNull().unique(),
  recordId: int("record_id").notNull(),
  target: varchar("target", { length: 10 }).notNull(), // revenue | cost
  supplierId: int("supplier_id"),
  amount: money("amount").notNull(),
  reason: varchar("reason", { length: 300 }).notNull(),
  raisedBy: int("raised_by"),
  raisedAt: datetime("raised_at", { mode: "date" }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("Pending"), // Pending | Approved | Rejected
  approvedBy: int("approved_by"),
  dispute: boolean("dispute").notNull().default(false),
  decision: varchar("decision", { length: 300 }),
  approvedAt: datetime("approved_at", { mode: "date" }),
});
/** supplier-payments.php: one payable per supplier per month */
export const supplierPayables = mysqlTable("supplier_payables", {
  id: id(),
  code: varchar("code", { length: 20 }).notNull().unique(),
  supplierId: int("supplier_id").notNull(),
  month: varchar("month", { length: 7 }).notNull(),
  completes: int("completes").notNull(),
  rejected: int("rejected").notNull(),
  amount: money("amount").notNull(),
  status: varchar("status", { length: 20 }).notNull(), // Pending | Approved | Scheduled | On Hold | Paid
  dueDate: date("due_date", { mode: "string" }),
  supplierInvoiceId: int("supplier_invoice_id"),
  scheduledFor: date("scheduled_for", { mode: "string" }),
  paidAt: datetime("paid_at", { mode: "date" }),
  method: varchar("method", { length: 30 }),
  reference: varchar("reference", { length: 60 }),
  holdReason: varchar("hold_reason", { length: 300 }),
  paidAmount: money("paid_amount").notNull().default(0),
  scheduledAmount: money("scheduled_amount"),
}, (t) => [index("sp_month_idx").on(t.month)]);
export const invoicePayments = mysqlTable("invoice_payments", {
  id: id(),
  invoiceId: int("invoice_id").notNull(),
  amount: money("amount").notNull(),
  paidOn: date("paid_on", { mode: "string" }).notNull(),
  reference: varchar("reference", { length: 60 }).notNull(),
  note: varchar("note", { length: 300 }),
  userId: int("user_id"),
  createdAt: datetime("created_at", { mode: "date" }).notNull(),
}, (t) => [index("ip_invoice_idx").on(t.invoiceId)]);
export const financeHistory = mysqlTable("finance_history", {
  id: id(),
  entity: varchar("entity", { length: 10 }).notNull(), // record | invoice | payable
  entityId: int("entity_id").notNull(),
  at: datetime("at", { mode: "date" }).notNull(),
  userId: int("user_id"),
  text: varchar("text", { length: 300 }).notNull(),
}, (t) => [index("fh_entity_idx").on(t.entity, t.entityId)]);

/** transactions.php: one row per complete (last three months); recon, invoice and payment state come from the joins */
export const financeTransactions = mysqlTable("finance_transactions", {
  id: id(),
  code: varchar("code", { length: 14 }).notNull(),
  completedAt: datetime("completed_at", { mode: "date" }).notNull(),
  month: varchar("month", { length: 7 }).notNull(),
  surveyId: int("survey_id").notNull(),
  supplierId: int("supplier_id").notNull(),
  clientId: int("client_id").notNull(),
  respondentRef: varchar("respondent_ref", { length: 20 }).notNull(),
  clientCpi: money("client_cpi").notNull(),
  supplierCpi: money("supplier_cpi").notNull(),
  review: varchar("review", { length: 10 }).notNull(), // Approved | Pending | Rejected
  fault: varchar("fault", { length: 10 }), // rejected: supplier | other
  reason: varchar("reason", { length: 60 }),
}, (t) => [index("ft_month_idx").on(t.month), index("ft_sc_idx").on(t.surveyId, t.month), index("ft_sup_idx").on(t.supplierId, t.month), index("ft_client_idx").on(t.clientId, t.month)]);
export const transactionAdjustments = mysqlTable("transaction_adjustments", {
  id: id(),
  transactionId: int("transaction_id").notNull(),
  side: varchar("side", { length: 10 }).notNull(), // rev | cost
  amount: money("amount").notNull(),
  reason: varchar("reason", { length: 300 }).notNull(),
  userId: int("user_id"),
  createdAt: datetime("created_at", { mode: "date" }).notNull(),
}, (t) => [index("ta_txn_idx").on(t.transactionId)]);

export type User = typeof users.$inferSelect;
export type Client = typeof clients.$inferSelect;
export type Supplier = typeof suppliers.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type Survey = typeof surveys.$inferSelect;
export type Integration = typeof integrations.$inferSelect;
export type Alert = typeof alerts.$inferSelect;
export const reportSchedules = mysqlTable("report_schedules", {
  id: id(),
  code: varchar("code", { length: 12 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  page: varchar("page", { length: 20 }).notNull(), // projects | clients | suppliers | api | finance | template
  templateCode: varchar("template_code", { length: 12 }),
  freq: varchar("freq", { length: 10 }).notNull(), // daily | weekly | monthly
  day: int("day").notNull().default(1),
  time: varchar("time", { length: 5 }).notNull(),
  groups: varchar("groups", { length: 300 }).notNull().default(""),
  emails: varchar("emails", { length: 500 }).notNull().default(""),
  format: varchar("format", { length: 10 }).notNull(),
  filters: varchar("filters", { length: 500 }).notNull().default("{}"),
  rowsSent: int("rows_sent"),
  active: boolean("active").notNull().default(true),
  createdBy: int("created_by"),
  lastRunAt: datetime("last_run_at", { mode: "date" }),
  createdAt: datetime("created_at", { mode: "date" }).notNull(),
}, (t) => [index("rs_page_idx").on(t.page)]);
export const exportTemplates = mysqlTable("export_templates", {
  id: id(),
  code: varchar("code", { length: 12 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  format: varchar("format", { length: 10 }).notNull(),
  spec: varchar("spec", { length: 1000 }).notNull(),
  createdBy: int("created_by"),
  lastExportedAt: datetime("last_exported_at", { mode: "date" }),
  createdAt: datetime("created_at", { mode: "date" }).notNull(),
});
export const exportHistory = mysqlTable("export_history", {
  id: id(),
  code: varchar("code", { length: 12 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  templateCode: varchar("template_code", { length: 12 }),
  scheduleCode: varchar("schedule_code", { length: 12 }),
  page: varchar("page", { length: 20 }),
  spec: varchar("spec", { length: 1000 }),
  format: varchar("format", { length: 10 }).notNull(),
  rowsCount: int("rows_count"),
  status: varchar("status", { length: 12 }).notNull(), // Ready | Processing | Emailed | Failed
  error: varchar("error", { length: 300 }),
  recipients: varchar("recipients", { length: 500 }),
  requestedBy: int("requested_by"),
  requestedAt: datetime("requested_at", { mode: "date" }).notNull(),
}, (t) => [index("eh_at_idx").on(t.requestedAt)]);
export const supportTickets = mysqlTable("support_tickets", {
  id: id(),
  code: varchar("code", { length: 12 }).notNull().unique(),
  subject: varchar("subject", { length: 160 }).notNull(),
  category: varchar("category", { length: 40 }).notNull(),
  priority: varchar("priority", { length: 2 }).notNull(),
  raisedBy: int("raised_by"),
  raisedByName: varchar("raised_by_name", { length: 80 }).notNull(),
  assignee: varchar("assignee", { length: 80 }).notNull(),
  ref: varchar("ref", { length: 40 }),
  impact: varchar("impact", { length: 300 }),
  status: varchar("status", { length: 20 }).notNull(), // Open | In progress | Waiting on you | Resolved
  createdAt: datetime("created_at", { mode: "date" }).notNull(),
  updatedAt: datetime("updated_at", { mode: "date" }).notNull(),
}, (t) => [index("st_status_idx").on(t.status)]);
export const supportTicketMessages = mysqlTable("support_ticket_messages", {
  id: id(),
  ticketId: int("ticket_id").notNull(),
  authorId: int("author_id"),
  authorName: varchar("author_name", { length: 80 }).notNull(),
  body: text("body").notNull(),
  fileName: varchar("file_name", { length: 200 }),
  filePath: varchar("file_path", { length: 300 }),
  fileMime: varchar("file_mime", { length: 100 }),
  fileSize: int("file_size"),
  createdAt: datetime("created_at", { mode: "date" }).notNull(),
}, (t) => [index("stm_ticket_idx").on(t.ticketId)]);
export const helpArticleVotes = mysqlTable("help_article_votes", {
  id: id(),
  article: varchar("article", { length: 10 }).notNull(),
  userId: int("user_id").notNull(),
  helpful: boolean("helpful").notNull(),
  createdAt: datetime("created_at", { mode: "date" }).notNull(),
}, (t) => [uniqueIndex("hav_unique").on(t.article, t.userId)]);
export const trafficTransactions = mysqlTable("traffic_transactions", {
  id: id(),
  code: varchar("code", { length: 24 }).notNull().unique(),
  sessionRef: varchar("session_ref", { length: 24 }).notNull(),
  decisionId: int("decision_id").notNull(),
  attemptNo: int("attempt_no").notNull(),
  surveyId: int("survey_id"),
  projectId: int("project_id"),
  clientId: int("client_id"),
  supplierId: int("supplier_id").notNull(),
  integrationId: int("integration_id"),
  respondentRef: varchar("respondent_ref", { length: 40 }).notNull(),
  country: varchar("country", { length: 2 }),
  device: varchar("device", { length: 10 }),
  entryAt: datetime("entry_at", { mode: "date" }).notNull(),
  clientEntryAt: datetime("client_entry_at", { mode: "date" }),
  exitAt: datetime("exit_at", { mode: "date" }),
  loiSec: int("loi_sec"),
  clientStatus: varchar("client_status", { length: 20 }),
  hbgStatus: varchar("hbg_status", { length: 24 }).notNull(), // Complete | Terminate | Quota Full | Security Terminate | Dropout | In Survey | Pending
  supplierStatus: varchar("supplier_status", { length: 20 }),
  terminationReason: varchar("termination_reason", { length: 40 }),
  terminationDetail: varchar("termination_detail", { length: 160 }),
  redirectUrl: varchar("redirect_url", { length: 255 }),
  redirectStatus: varchar("redirect_status", { length: 12 }).notNull(),
  postbackStatus: varchar("postback_status", { length: 16 }).notNull(),
  clientCpi: decimal("client_cpi", { precision: 8, scale: 2, mode: "number" }),
  supplierCpi: decimal("supplier_cpi", { precision: 8, scale: 2, mode: "number" }),
  exceptionType: varchar("exception_type", { length: 30 }),
  exceptionAt: datetime("exception_at", { mode: "date" }),
  resolvedAt: datetime("resolved_at", { mode: "date" }),
  resolvedBy: int("resolved_by"),
  resolution: varchar("resolution", { length: 300 }),
}, (t) => [index("tt_session_idx").on(t.sessionRef), index("tt_entry_idx").on(t.entryAt), index("tt_status_idx").on(t.hbgStatus), index("tt_exc_idx").on(t.exceptionType)]);
export const trafficEvents = mysqlTable("traffic_events", {
  id: id(),
  transactionId: int("transaction_id").notNull(),
  at: datetime("at", { mode: "date" }).notNull(),
  stage: varchar("stage", { length: 24 }).notNull(),
  detail: varchar("detail", { length: 300 }).notNull(),
  result: varchar("result", { length: 8 }).notNull(),
  userId: int("user_id"),
}, (t) => [index("te_txn_idx").on(t.transactionId)]);

/* PRD 11.6: reusable project setups (the project record plus its surveys, qualifications, quotas and supply) */
export const projectTemplates = mysqlTable("project_templates", {
  id: id(),
  name: varchar("name", { length: 160 }).notNull(),
  description: varchar("description", { length: 500 }),
  sourceProjectId: int("source_project_id"),
  config: text("config").notNull(),
  surveys: int("surveys").notNull().default(0),
  createdBy: int("created_by"),
  createdAt: createdAt(),
});

/* PRD 11.7 API version management: each integration's partner API versions, the one in use, deprecations and
   planned migrations */
export const integrationVersions = mysqlTable("integration_versions", {
  id: id(),
  integrationId: int("integration_id").notNull(),
  version: varchar("version", { length: 20 }).notNull(),
  /** upcoming (not adopted yet), current (in use), previous (replaced) */
  stage: varchar("stage", { length: 12 }).notNull(),
  releasedOn: date("released_on", { mode: "string" }),
  deprecatedOn: date("deprecated_on", { mode: "string" }),
  sunsetOn: date("sunset_on", { mode: "string" }),
  migrationDue: date("migration_due", { mode: "string" }),
  migrationStatus: varchar("migration_status", { length: 20 }),
  ownerId: int("owner_id"),
  changelog: varchar("changelog", { length: 500 }),
  createdAt: createdAt(),
});

/* PRD 11.8 integration testing: test cases per integration with the expected and actual response and evidence */
export const integrationTestCases = mysqlTable("integration_test_cases", {
  id: id(),
  integrationId: int("integration_id").notNull(),
  code: varchar("code", { length: 20 }).notNull(),
  suite: varchar("suite", { length: 40 }).notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  method: varchar("method", { length: 8 }).notNull(),
  endpoint: varchar("endpoint", { length: 300 }).notNull(),
  expectedStatus: int("expected_status").notNull(),
  expectedResponse: varchar("expected_response", { length: 500 }).notNull(),
  priority: varchar("priority", { length: 10 }).notNull().default("high"),
  environment: varchar("environment", { length: 12 }).notNull().default("sandbox"),
  /** not_run | passed | failed | blocked */
  result: varchar("result", { length: 10 }).notNull().default("not_run"),
  actualStatus: int("actual_status"),
  actualResponse: varchar("actual_response", { length: 1000 }),
  evidence: varchar("evidence", { length: 1000 }),
  runBy: int("run_by"),
  runAt: datetime("run_at", { mode: "date" }),
  createdAt: createdAt(),
});

/* PRD 11.9 quota sync: each run of the quota sync for a survey, what changed, and errors with their resolution */
export const quotaSyncLog = mysqlTable("quota_sync_log", {
  id: id(),
  surveyId: int("survey_id").notNull(),
  integrationId: int("integration_id"),
  runAt: datetime("run_at", { mode: "date" }).notNull(),
  /** success | failed */
  outcome: varchar("outcome", { length: 10 }).notNull(),
  quotasChecked: int("quotas_checked").notNull().default(0),
  quotasUpdated: int("quotas_updated").notNull().default(0),
  changes: text("changes"),
  errorCode: varchar("error_code", { length: 30 }),
  errorMessage: varchar("error_message", { length: 300 }),
  ms: int("ms").notNull().default(0),
  resolvedAt: datetime("resolved_at", { mode: "date" }),
  resolvedBy: int("resolved_by"),
  resolution: varchar("resolution", { length: 300 }),
  retryQueuedAt: datetime("retry_queued_at", { mode: "date" }),
});
