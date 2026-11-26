/* system-settings.php: every platform setting (stored in the settings table), the module list and the save
   rules shared by the page and the action (client-safe). */

export type Area = "general" | "security" | "notify" | "modules";
export const AREAS: Record<Area | "master", string> = { general: "General", security: "Security & Sign-in", notify: "Notifications & Alert Rules", modules: "Modules & Workflows", master: "Master Data" };

type Field = { key: string; label: string; type: "text" | "number" | "select" | "time" | "bool"; def: string; options?: [string, string][] };
export const TIMEZONES: [string, string][] = [["Asia/Kolkata", "India (IST, UTC+5:30)"], ["Europe/London", "London (GMT/BST)"], ["America/New_York", "New York (ET)"], ["Europe/Berlin", "Berlin (CET)"], ["Asia/Singapore", "Singapore (SGT)"], ["UTC", "UTC"]];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export const FIELDS: Record<Area, Field[]> = {
  general: [
    { key: "platform_name", label: "Platform name", type: "text", def: "HBG Connect" },
    { key: "timezone", label: "Default time zone", type: "select", def: "Asia/Kolkata", options: TIMEZONES },
    { key: "default_language", label: "Default language", type: "select", def: "en", options: [["en", "English"], ["de", "German"], ["fr", "French"], ["es", "Spanish"], ["pt", "Portuguese"], ["nl", "Dutch"], ["ja", "Japanese"], ["hi", "Hindi"]] },
    { key: "date_format", label: "Date format", type: "select", def: "MMM d, yyyy", options: [["MMM d, yyyy", "Oct 19, 2026"], ["dd/MM/yyyy", "19/10/2026"], ["MM/dd/yyyy", "10/19/2026"], ["yyyy-MM-dd", "2026-10-19"]] },
    { key: "time_format", label: "Time format", type: "select", def: "24", options: [["24", "24-hour (14:00)"], ["12", "12-hour (2:00 PM)"]] },
    { key: "number_format", label: "Number format", type: "select", def: "en-US", options: [["en-US", "1,234,567.89"], ["de-DE", "1.234.567,89"], ["en-IN", "12,34,567.89"]] },
    { key: "week_start", label: "Week starts on", type: "select", def: "Monday", options: [["Monday", "Monday"], ["Sunday", "Sunday"]] },
    { key: "default_currency", label: "Reporting currency", type: "select", def: "USD", options: [["USD", "USD · US Dollar"], ["EUR", "EUR · Euro"], ["GBP", "GBP · British Pound"], ["INR", "INR · Indian Rupee"]] },
    { key: "fy_start", label: "Financial year starts", type: "select", def: "4", options: MONTHS.map((m, i) => [String(i + 1), m]) },
    { key: "alert_retention_days", label: "Keep resolved alerts in Critical Alerts for (days)", type: "number", def: "7" },
    { key: "stale_after_min", label: "Show data as stale after (minutes)", type: "number", def: "15" },
  ],
  security: [
    { key: "idle_timeout_min", label: "Sign out after inactivity (minutes)", type: "number", def: "30" },
    { key: "session_hours", label: "Longest session (hours)", type: "number", def: "12" },
    { key: "lock_after", label: "Lock account after failed sign-ins", type: "number", def: "5" },
    { key: "unlock_after", label: "Locked accounts unlock", type: "select", def: "admin", options: [["admin", "When an admin unlocks"], ["30m", "After 30 minutes"], ["1h", "After 1 hour"], ["24h", "After 24 hours"]] },
    { key: "password_min_length", label: "Minimum password length", type: "number", def: "14" },
    { key: "password_expiry_days", label: "Password expiry (days, 0 for never)", type: "number", def: "0" },
    { key: "mfa_policy", label: "Multi-factor authentication", type: "select", def: "all", options: [["all", "Required for everyone"], ["priv", "Required for privileged roles"]] },
    { key: "invite_days", label: "Invites valid for (days)", type: "number", def: "7" },
    { key: "review_days", label: "Access review every (days)", type: "number", def: "90" },
    { key: "review_warn_days", label: "Flag reviews due within (days)", type: "number", def: "14" },
    { key: "sso_domains", label: "Single sign-on domains", type: "text", def: "hbgknowledge.com, hbgconnect.test" },
    { key: "external_domains", label: "Allowed external domains (password sign-in)", type: "text", def: "nexadev.io" },
    { key: "block_breached", label: "Block passwords found in known breaches", type: "bool", def: "1" },
    { key: "allow_concurrent", label: "Allow more than one session per user", type: "bool", def: "1" },
  ],
  notify: [
    { key: "email_from", label: "Send emails from", type: "text", def: "alerts@hbgknowledge.com" },
    { key: "digest_at", label: "Daily digest at", type: "time", def: "08:30" },
    { key: "quiet_from", label: "Quiet hours from", type: "time", def: "21:00" },
    { key: "quiet_to", label: "Quiet hours until", type: "time", def: "07:00" },
    { key: "escalate_critical_min", label: "Escalate unacknowledged Critical after (minutes)", type: "number", def: "30" },
    { key: "escalate_high_min", label: "Escalate unacknowledged High after (minutes)", type: "number", def: "120" },
    { key: "notify_inapp", label: "In-app notifications", type: "bool", def: "1" },
    { key: "notify_email", label: "Email notifications", type: "bool", def: "1" },
  ],
  modules: [
    { key: "golive_approval", label: "Survey go-live needs approval from", type: "select", def: "none", options: [["none", "Nobody (the project manager goes live)"], ["lead", "An operations lead"]] },
    { key: "alloc_approval_pct", label: "Allocation changes need approval above (%)", type: "number", def: "20" },
    { key: "recon_tolerance_pct", label: "Reconciliation tolerance (%)", type: "number", def: "2" },
    { key: "min_margin_pct", label: "Minimum margin (%)", type: "number", def: "30" },
    { key: "client_reject_pct", label: "Client rejection threshold (%)", type: "number", def: "5" },
    { key: "invoice_reminder_days", label: "Remind about unpaid invoices (days before due)", type: "number", def: "5" },
  ],
};
export const fieldOf = (key: string) => Object.values(FIELDS).flat().find((f) => f.key === key);
export const show = (key: string, v: string) => {
  const f = fieldOf(key);
  if (f?.type === "bool") return v === "1" ? "On" : "Off";
  return f?.options?.find(([k]) => k === v)?.[1] ?? (v === "" ? "(empty)" : v);
};

/** [name, pages, default availability, Beta audience, always on] (PRD 11.3 navigation) */
export const MODULE_LIST: [string, string, "On" | "Beta" | "Off", string, boolean][] = [
  ["Dashboard", "Executive and operations dashboards", "On", "Everyone", true], ["Partners", "Clients, suppliers, onboarding", "On", "Everyone", false],
  ["Projects & Surveys", "Surveys, quotas, targeting, allocation", "On", "Everyone", false], ["Routing & Allocation", "Routing rules, traffic distribution", "On", "Everyone", false],
  ["API Management", "Integrations, logs, health", "On", "Everyone", false], ["Quality & Security", "Fraud, duplicates, blocklist", "On", "Everyone", false],
  ["Reports & Analytics", "Client, supplier, API, finance reports, exports", "On", "Everyone", false], ["Finance", "Reconciliation, invoices, payables", "On", "Everyone", false],
  ["Alerts & Exceptions", "Alert Center, history, exceptions", "On", "Everyone", false], ["Administration", "Users, roles, settings, audit", "On", "Everyone", true],
  ["Traffic & Operations", "Sessions, transactions, routing history", "Beta", "System Administrator, Quality Analyst", false],
  ["Documentation Hub", "API docs, mapping documents, test evidence", "Off", "-", false], ["CRM", "Future HBG CRM (PRD 5.13)", "Off", "-", false],
];
export const moduleKey = (name: string) => `module_${name.toLowerCase().replace(/[^a-z]+/g, "_").replace(/_$/, "")}`;
export const NOT_BUILT = ["CRM", "Documentation Hub"];

export const RULE_TYPES = ["API", "Project", "Quota", "Supplier", "Financial"] as const;
export const RULE_WINDOWS = ["5 minutes", "15 minutes", "30 minutes", "1 hour", "1 day", "7 days", "200 starts", "live", "each reconciliation", "month to date", "month close"];
export const SEVERITIES = ["Critical", "High", "Medium", "Low"] as const;
export const TEAMS = ["Integration Team", "Project Managers", "Supply Owners", "Finance", "Account Owners", "Operations Leads"];
/** Slack and Microsoft Teams are listed for later and stay off until approved as channels */
export const CHANNELS: [string, boolean][] = [["In-app", true], ["Email", true], ["Slack", false], ["Microsoft Teams", false]];
/** settings that also drive an alert rule's threshold */
export const RULES_BY_SETTING: Record<string, string> = { min_margin_pct: "AR-17", client_reject_pct: "AR-12" };

export type Rule = { id: number; code: string; type: string; name: string; what: string; threshold: number; unit: string; window: string; severity: string; teams: string[]; channels: string[]; cooldown: number; active: boolean };
export const thresholdText = (r: Pick<Rule, "threshold" | "unit">) => (r.unit.startsWith("x") ? `${r.threshold}${r.unit.replace(" average", "")} average` : `${r.threshold}${r.unit === "%" || r.unit === "s" ? "" : " "}${r.unit}`);

const domains = (v: string) => v.split(/[\s,]+/).filter(Boolean);
/** system-settings.php VALIDATE: field errors for one area */
export function settingErrors(area: Area, f: Record<string, string>, rules: Rule[]): Record<string, string> {
  const e: Record<string, string> = {};
  const n = (k: string) => Number(f[k]);
  const range = (k: string, lo: number, hi: number) => { if (!(Number.isFinite(n(k)) && n(k) >= lo && n(k) <= hi)) e[k] = `${fieldOf(k)!.label} must be ${lo} to ${hi}.`; };
  if (area === "general") {
    if (!f.platform_name?.trim()) e.platform_name = "Enter a platform name.";
    range("alert_retention_days", 1, 30); range("stale_after_min", 1, 120);
  }
  if (area === "security") {
    range("idle_timeout_min", 5, 480); range("session_hours", 1, 24); range("lock_after", 3, 10); range("password_min_length", 12, 64); range("invite_days", 1, 30); range("review_days", 30, 365); range("review_warn_days", 1, 60);
    if (!(n("password_expiry_days") === 0 || (n("password_expiry_days") >= 30 && n("password_expiry_days") <= 365))) e.password_expiry_days = "Password expiry must be 0 (never) or 30 to 365 days.";
    if (n("session_hours") * 60 < n("idle_timeout_min")) e.session_hours = "The longest session cannot be shorter than the inactivity timeout.";
    if (n("review_warn_days") >= n("review_days")) e.review_warn_days = "Must be shorter than the review cycle.";
    const re = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/i, sso = domains(f.sso_domains ?? ""), ext = domains(f.external_domains ?? "");
    if (!sso.length) e.sso_domains = "At least one single sign-on domain is needed.";
    for (const d of [...sso, ...ext]) if (!re.test(d)) e[sso.includes(d) ? "sso_domains" : "external_domains"] = `"${d}" is not a valid domain.`;
    if (!sso.includes("hbgknowledge.com")) e.sso_domains = "hbgknowledge.com must stay on single sign-on, or HBG staff could not sign in.";
    for (const d of ext) if (sso.includes(d)) e.external_domains = `${d} is already a single sign-on domain.`;
    if (["gmail.com", "outlook.com", "yahoo.com", "hotmail.com"].some((d) => ext.includes(d))) e.external_domains = "Personal email domains cannot be allowed.";
  }
  if (area === "notify") {
    if (!/^[^\s@]+@hbgknowledge\.com$/.test(f.email_from ?? "")) e.email_from = "Use an @hbgknowledge.com address so emails pass SPF and DKIM.";
    for (const k of ["digest_at", "quiet_from", "quiet_to"]) if (!/^\d{2}:\d{2}$/.test(f[k] ?? "")) e[k] = "Enter a time.";
    if (f.quiet_from === f.quiet_to) e.quiet_to = "Quiet hours need a start and end that differ.";
    range("escalate_critical_min", 5, 240); range("escalate_high_min", 15, 1440);
    if (n("escalate_high_min") <= n("escalate_critical_min")) e.escalate_high_min = "High should escalate later than Critical.";
    const emailOnly = rules.find((r) => r.active && r.channels.length === 1 && r.channels[0] === "Email");
    if (f.notify_email !== "1" && emailOnly) e.notify_email = `${emailOnly.name} only notifies by email. Add in-app to it before switching email off.`;
    if (f.notify_inapp !== "1" && rules.some((r) => r.active && r.channels.length === 1 && r.channels[0] === "In-app")) e.notify_inapp = "Some rules only notify in-app. Add email to them before switching in-app off.";
  }
  if (area === "modules") { range("alloc_approval_pct", 5, 100); range("recon_tolerance_pct", 0, 10); range("min_margin_pct", 0, 80); range("client_reject_pct", 1, 25); range("invoice_reminder_days", 1, 30); }
  return e;
}

/** a change that makes sign-in less strict for everyone (asks for confirmation) */
export const weakensSecurity = (from: Record<string, string>, to: Record<string, string>) =>
  Number(to.lock_after) > Number(from.lock_after) || Number(to.password_min_length) < Number(from.password_min_length) || Number(to.idle_timeout_min) > Number(from.idle_timeout_min) * 2 || to.mfa_policy !== from.mfa_policy;
