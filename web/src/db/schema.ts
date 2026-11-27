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
    keyPrefix: varchar("key_prefix", { length: 16 }).notNull(),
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
    correlationId: varchar("correlation_id", { length: 20 }), // traces one request across HBG and the partner
    createdAt: createdAt(),
  },
  (t) => [index("apilog_created_idx").on(t.createdAt), index("apilog_int_idx").on(t.integrationId, t.createdAt)],
);

/* ----------------------------------------------------------- Routing */

export const routingRules = mysqlTable("routing_rules", {
  id: id(),
  kind: varchar("kind", { length: 20 }).notNull(), // routing | allocation
  name: varchar("name", { length: 160 }).notNull(),
  priority: int("priority").notNull().default(100),
  conditions: varchar("conditions", { length: 500 }).notNull(),
  action: varchar("action", { length: 200 }).notNull(),
  targetSupplierId: int("target_supplier_id"),
  status: varchar("status", { length: 20 }).notNull().default("active"),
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
    createdAt: createdAt(),
  },
  (t) => [index("check_type_idx").on(t.checkType, t.createdAt)],
);

export const blocklist = mysqlTable("blocklist", {
  id: id(),
  type: varchar("type", { length: 20 }).notNull(), // ip | respondent | device | email_domain
  value: varchar("value", { length: 190 }).notNull(),
  reason: varchar("reason", { length: 300 }).notNull(),
  source: varchar("source", { length: 20 }).notNull().default("manual"),
  status: varchar("status", { length: 20 }).notNull().default("active"),
  expiresAt: datetime("expires_at", { mode: "date" }),
  createdById: int("created_by_id"),
  createdAt: createdAt(),
});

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
  clientId: int("client_id").notNull(),
  projectId: int("project_id"),
  amount: money("amount").notNull(),
  currency: varchar("currency", { length: 3 }).notNull().default("USD"),
  status: varchar("status", { length: 20 }).notNull().default("draft"),
  issueDate: date("issue_date", { mode: "date" }).notNull(),
  dueDate: date("due_date", { mode: "date" }).notNull(),
  paidAt: datetime("paid_at", { mode: "date" }),
  createdAt: createdAt(),
});

/* ------------------------------------------------------------ Alerts */

export const alerts = mysqlTable(
  "alerts",
  {
    id: id(),
    severity: varchar("severity", { length: 20 }).notNull(), // critical | high | medium | low
    category: varchar("category", { length: 30 }).notNull(), // system | api_exception | integration_failure | allocation_exception
    title: varchar("title", { length: 200 }).notNull(),
    message: varchar("message", { length: 500 }).notNull(),
    entityType: varchar("entity_type", { length: 40 }),
    entityId: int("entity_id"),
    status: varchar("status", { length: 20 }).notNull().default("open"), // open | acknowledged | resolved
    ownerId: int("owner_id"),
    resolvedAt: datetime("resolved_at", { mode: "date" }),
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

export type User = typeof users.$inferSelect;
export type Client = typeof clients.$inferSelect;
export type Supplier = typeof suppliers.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type Survey = typeof surveys.$inferSelect;
export type Integration = typeof integrations.$inferSelect;
export type Alert = typeof alerts.$inferSelect;
