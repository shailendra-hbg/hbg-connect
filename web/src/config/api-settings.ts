/* api-settings.php: integration statuses, credential and webhook options, platform API defaults and rules
   shared by the page and the actions (client-safe). */

export const INT_STATUS: Record<string, string> = { active: "Live", paused: "Paused", testing: "Sandbox only", disabled: "Disabled", draft: "Draft", setup: "Setup" };
export const INT_STATUS_VALUES = ["active", "paused", "testing", "disabled", "draft", "setup"] as const;
export const AUTH_TYPES = ["API Key", "Bearer Token", "OAuth 2.0", "Basic Authentication", "HMAC / Signature", "Certificate", "Token", "Basic Auth", "Signed URLs + API key", "Hashed URLs (SHA-256)", "Internal service token"];
export const CRED_TYPES = ["API key", "OAuth client", "Signing secret", "Salt", "Service token", "Basic credentials"];
export const ON_LIMIT: [string, string][] = [["backoff", "Back off and retry"], ["queue", "Queue and send later"], ["drop", "Drop and log"]];
export const SIGNATURES = ["HMAC-SHA256", "SHA-256 hash", "HMAC-SHA1 (legacy)"];
export const WEBHOOK_SECURITY = ["HMAC-SHA256 signature", "Bearer token", "API key reference", "Mutual TLS", "Basic auth", "None"];
export const WEBHOOK_EVENTS = ["complete", "terminate", "overquota", "quality_fail", "survey.updated", "quota.updated"];

/** api-settings.php Defaults tab (settings table, group "api") */
export const API_DEFAULTS: { key: string; label: string; def: string; type: "number" | "select" | "bool"; options?: [string, string][]; min?: number; max?: number }[] = [
  { key: "api_timeout_ms", label: "Request timeout (ms)", def: "3000", type: "number", min: 500, max: 30000 },
  { key: "api_rate_limit", label: "Requests per minute", def: "120", type: "number", min: 1, max: 10000 },
  { key: "api_rph", label: "Requests per hour", def: "6000", type: "number", min: 1, max: 500000 },
  { key: "api_on_limit", label: "When a partner returns 429", def: "backoff", type: "select", options: ON_LIMIT },
  { key: "webhook_max_retries", label: "Retries", def: "5", type: "number", min: 0, max: 10 },
  { key: "api_first_retry_sec", label: "First retry after (seconds)", def: "30", type: "number", min: 1, max: 3600 },
  { key: "api_backoff", label: "Backoff multiplier", def: "2", type: "number", min: 1, max: 5 },
  { key: "api_max_delay_sec", label: "Longest wait between retries (seconds)", def: "3600", type: "number", min: 60, max: 86400 },
  { key: "api_rotate_days", label: "Rotate credentials every (days)", def: "180", type: "number", min: 30, max: 730 },
  { key: "api_warn_days", label: "Warn before expiry (days)", def: "30", type: "number", min: 1, max: 90 },
  { key: "api_log_retention_days", label: "Keep API logs (days)", def: "90", type: "number", min: 30, max: 730 },
  { key: "api_signature", label: "Redirect signature", def: "HMAC-SHA256", type: "select", options: SIGNATURES.map((s) => [s, s]) },
  { key: "api_ip_required", label: "Production supply calls must come from an allowed IP", def: "1", type: "bool" },
  { key: "api_reject_unsigned", label: "Reject unsigned redirects and webhooks", def: "1", type: "bool" },
];

/** retry delays: first, then × multiplier, capped at the longest wait */
export function retrySchedule(retries: number, first: number, backoff: number, max: number): string {
  const out: string[] = [];
  let d = first;
  for (let i = 0; i < retries; i++) {
    out.push(d < 60 ? `${d}s` : d < 3600 ? `${Math.round(d / 60)}m` : `${Math.round(d / 3600)}h`);
    d = Math.min(max, Math.round(d * backoff));
  }
  return out.join(", ") || "no retries";
}

/** Active / Expiring / Expired / Rotation due / Revoked */
export function credState(c: { status: string; expires: string; created: string }, today: string, warnDays: number, rotateDays: number): string {
  if (c.status !== "active") return c.status === "revoked" ? "Revoked" : c.status[0].toUpperCase() + c.status.slice(1);
  const days = (d: string) => (new Date(`${d}T00:00:00`).getTime() - new Date(`${today}T00:00:00`).getTime()) / 86_400_000;
  if (c.expires && c.expires < today) return "Expired";
  if (c.expires && days(c.expires) <= warnDays) return "Expiring";
  if (!c.expires && days(c.created) < -rotateDays) return "Rotation due";
  return "Active";
}

/** IPv4 address or CIDR range */
export function cidrError(v: string): string | null {
  const m = v.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\/(\d{1,2}))?$/);
  if (!m || m.slice(1, 5).some((o) => Number(o) > 255) || (m[5] && (Number(m[5]) < 8 || Number(m[5]) > 32))) return "Enter an IPv4 address or a CIDR range such as 203.0.113.16/28.";
  return null;
}
export const wideRange = (v: string) => Number(v.split("/")[1] ?? 32) < 24;
