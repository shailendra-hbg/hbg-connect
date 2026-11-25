export const opts = (vals: readonly string[]) => vals.map((v) => ({ value: v, label: v.replace(/[_-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) }));

export const CLIENT_TYPES = ["Demand Partner", "Research Client", "Sample Marketplace", "Research Technology"] as const;
export const SUPPLIER_TYPES = ["API Supplier", "Panel Provider", "Affiliate", "Publisher", "Sample Provider", "Network Partner", "HBG-Owned Panel", "Other Approved Source"] as const;
export const PARTNER_STATUSES = ["active", "pending", "inactive", "suspended"] as const;
export const INTEGRATION_KINDS = ["REST API", "Redirect", "Postback", "Manual"] as const;
export const API_HEALTH = ["healthy", "degraded", "down", "testing", "n/a"] as const;
export const REGIONS = ["North America", "Latin America", "Europe", "Middle East & Africa", "Asia Pacific"] as const;
export const CURRENCIES = ["USD", "EUR", "GBP", "INR", "CAD", "AUD"] as const;
export const INDUSTRIES = ["Market Research", "Technology", "Healthcare", "Retail", "Finance", "Education", "Other"] as const;
export const PAYMENT_TERMS = ["Net 30", "Net 15", "Net 45", "Net 60", "Prepaid"] as const;
export const API_ENVIRONMENTS = ["production", "sandbox", "both"] as const;
export const ENVIRONMENT_LABELS: Record<string, string> = { production: "Production", sandbox: "Sandbox", both: "Production + Sandbox" };
/** Country name → sales region (clients.region is derived from the country). */
export const COUNTRY_REGIONS: Record<string, (typeof REGIONS)[number]> = {
  "United States": "North America", Canada: "North America", Mexico: "Latin America", Brazil: "Latin America",
  "United Kingdom": "Europe", Germany: "Europe", France: "Europe", Spain: "Europe", Italy: "Europe", Netherlands: "Europe",
  "United Arab Emirates": "Middle East & Africa", "South Africa": "Middle East & Africa",
  India: "Asia Pacific", Australia: "Asia Pacific", Singapore: "Asia Pacific", Japan: "Asia Pacific",
};
export const COUNTRIES = Object.keys(COUNTRY_REGIONS).sort();

/* Suppliers */
export const MARKET_OPTIONS = [
  ["US", "United States"], ["UK", "United Kingdom"], ["IN", "India"], ["CA", "Canada"], ["AU", "Australia"], ["DE", "Germany"],
  ["FR", "France"], ["SG", "Singapore"], ["JP", "Japan"], ["MX", "Mexico"], ["BR", "Brazil"], ["Global", "Global"],
] as const;
export const SUPPLIER_INTEGRATION_KINDS = ["REST API", "Redirect", "Postback", "Internal", "Hybrid"] as const;
export const SOURCE_TYPES = ["Proprietary Panel", "Partner Panel", "Affiliate Traffic", "Publisher Traffic", "Mixed Network"] as const;
export const TRAFFIC_STATUSES = ["restricted", "enabled", "paused", "blocked"] as const;
export const PRIORITIES = ["normal", "high", "low"] as const;
export const SUPPLIER_AUTH_TYPES = ["API Key", "Bearer Token", "OAuth 2.0", "Basic Auth", "Signature", "Certificate"] as const;
export const INTEGRATION_STAGES = ["setup", "testing", "uat", "ready"] as const;
export const QUALITY_STATUSES = ["pending", "good", "watch", "risk"] as const;
export const RISK_CLASSES = ["not rated", "low", "medium", "high"] as const;
export const ONBOARDING_STAGES = ["Registration", "Due Diligence", "Commercial Approval", "API / Operational Setup", "Production Activation"] as const;
export const DUE_DILIGENCE_STATUSES = ["not started", "in review", "approved", "rejected"] as const;
export const COMMERCIAL_APPROVALS = ["pending", "approved", "rejected"] as const;
export const VSA_STATUSES = ["not sent", "sent", "signed", "expired"] as const;

/* create-project.php */
export const PROJECT_TYPES = ["Consumer Research", "B2B Research", "Healthcare", "Brand Tracking", "Ad Hoc", "Other"] as const;
export const PROJECT_COUNTRIES = ["United States", "United Kingdom", "Canada", "Australia", "Germany", "France", "India", "Singapore"] as const;
export const PROJECT_LANGUAGES = ["English", "German", "French", "Hindi", "Spanish"] as const;
export const PROJECT_CURRENCIES = [["USD", "USD — US Dollar"], ["GBP", "GBP — Pound Sterling"], ["EUR", "EUR — Euro"], ["CAD", "CAD — Canadian Dollar"], ["AUD", "AUD — Australian Dollar"]] as const;
export const PROJECT_STATUSES = ["draft", "setup", "live", "paused", "closed", "reconciliation", "archived"] as const;
export const SURVEY_STATUSES = ["draft", "testing", "ready", "live", "paused", "closed", "reconciliation", "archived"] as const;
export const SOURCES = ["api", "manual"] as const;
export const DEVICES = ["All devices", "Desktop only", "Mobile only", "Desktop & Tablet", "Desktop & Mobile", "Mobile & Tablet", "Tablet only"] as const;
/* survey-setup.php: Device Requirements checkboxes ↔ surveys.device */
export const DEVICE_TYPES = ["Desktop", "Mobile", "Tablet"] as const;
export function devicesOf(device: string): string[] {
  if (device === "All devices") return [...DEVICE_TYPES];
  return DEVICE_TYPES.filter((d) => device.includes(d));
}
export function deviceLabel(list: string[]): string {
  const set = DEVICE_TYPES.filter((d) => list.includes(d));
  if (set.length === 3 || !set.length) return "All devices";
  return set.length === 1 ? `${set[0]} only` : set.join(" & ");
}
export const SETUP_COUNTRIES = ["US", "UK", "CA", "AU", "DE", "IN"] as const;
export const SETUP_LANGUAGES = ["English", "German", "French", "Hindi"] as const;
export const QUAL_CATEGORIES = ["Demographic", "Technology", "Behavioral", "B2B", "Healthcare"] as const;
export const QUAL_CONDITIONS = ["In", "Not In", "Between", "Equals"] as const;
export const QUOTA_TYPES = ["Total", "Age", "Gender", "Region", "Household Income", "Device", "Custom", "Demographic", "Interlocked"] as const;
export const COUNTRY_CODES = ["US", "UK", "CA", "DE", "FR", "AU", "IN", "JP", "MX", "SG", "BR"] as const;

/** Allowed lifecycle moves for surveys. */
export const SURVEY_TRANSITIONS: Record<string, string[]> = {
  draft: ["testing"],
  testing: ["ready", "draft"],
  ready: ["live", "draft"],
  live: ["paused", "closed"],
  paused: ["live", "closed"],
  closed: ["reconciliation"],
  reconciliation: ["archived"],
  archived: [],
};

export const INTEGRATION_TYPES = ["demand", "supply"] as const;
export const ENVIRONMENTS = ["production", "sandbox"] as const;
export const AUTH_TYPES = ["API Key", "Token", "OAuth 2.0", "Basic Auth"] as const;
export const INTEGRATION_STATUSES = ["active", "testing", "inactive", "suspended"] as const;
export const INTEGRATION_HEALTH = ["healthy", "degraded", "down", "not monitored"] as const;

export const RULE_STATUSES = ["active", "paused", "draft"] as const;
export const BLOCK_TYPES = ["ip", "respondent", "device", "email_domain"] as const;
export const TXN_TYPES = ["client_billing", "supplier_payment", "adjustment"] as const;
export const TXN_STATUSES = ["pending", "completed", "failed", "cancelled"] as const;
export const INVOICE_STATUSES = ["draft", "sent", "paid", "overdue", "void"] as const;
export const ALERT_SEVERITIES = ["critical", "high", "medium", "low"] as const;
export const ALERT_CATEGORIES = ["system", "api_exception", "integration_failure", "allocation_exception"] as const;
export const ORG_TYPES = ["HBG Entity", "Client Group", "Supplier Group", "Partner"] as const;
export const USER_STATUSES = ["active", "inactive"] as const;

/* supplier-allocation.php */
export const ALLOCATION_STATUSES = ["pending", "active", "paused", "restricted"] as const;
export const PRIORITY_LABEL: Record<number, string> = { 1: "High", 2: "Medium", 3: "Low" };
