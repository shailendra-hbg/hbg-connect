/* webhooks-postbacks.php: options and validation shared by the page and its server actions */

export const WH_DIRECTIONS = [{ value: "incoming", label: "Incoming" }, { value: "outgoing", label: "Outgoing" }];
export const WH_EVENTS = ["Survey Outcome", "Survey Status", "Quota Update", "Reconciliation"];
export const WH_STATUSES = [{ value: "testing", label: "Testing" }, { value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }];
/** Add Webhook → Authentication Type (label → webhook_configs.security) */
export const WH_AUTH: [string, string][] = [["HMAC Signature", "HMAC-SHA256 signature"], ["Bearer Token", "Bearer token"], ["API Key Reference", "API key reference"], ["Mutual TLS", "Mutual TLS"]];
export const WH_STRATEGIES = [{ value: "exponential", label: "Exponential Backoff" }, { value: "fixed", label: "Fixed Delay" }, { value: "none", label: "None" }];
export const authLabel = (security: string) => WH_AUTH.find(([, v]) => v === security)?.[0] ?? security;
/** webhooks.event (delivery) → Event Type */
export const deliveryEventType = (e: string) => (e === "survey.updated" ? "Survey Status" : e === "quota.updated" ? "Quota Update" : e.startsWith("reconcil") ? "Reconciliation" : "Survey Outcome");

export type WebhookForm = {
  name: string; integrationId: string; direction: string; eventType: string; status: string; url: string; security: string; credentialRef: string;
  retries: string; retryStrategy: string; timeoutSec: string; effectiveDate: string; changeReason: string;
};

/** private, loopback and link-local hosts are never valid destinations (no unsafe outbound requests) */
export function unsafeHost(host: string) {
  const h = host.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal") || h === "::1" || h.startsWith("fe80:") || h.startsWith("fc") || h.startsWith("fd")) return true;
  const m = h.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (!m) return false;
  const [a, b] = [Number(m[1]), Number(m[2])];
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
}

export function webhookErrors(f: WebhookForm): Record<string, string> {
  const e: Record<string, string> = {};
  if (f.name.trim().length < 3) e.name = "Enter a webhook name.";
  if (!f.integrationId) e.integrationId = "Select an integration.";
  if (!WH_DIRECTIONS.some((d) => d.value === f.direction)) e.direction = "Select a direction.";
  if (!WH_EVENTS.includes(f.eventType)) e.eventType = "Select an event.";
  if (!WH_STATUSES.some((s) => s.value === f.status)) e.status = "Select a status.";
  try {
    const u = new URL(f.url.trim());
    if (u.protocol !== "https:") e.url = "Webhook URLs must use HTTPS.";
    else if (unsafeHost(u.hostname)) e.url = "Private, local or internal hosts are not allowed.";
    else if (u.username || u.password) e.url = "Do not put credentials in the URL; use a credential reference.";
  } catch { e.url = "Enter a valid URL."; }
  if (!WH_AUTH.some(([, v]) => v === f.security)) e.security = "Select an authentication type.";
  if (f.credentialRef && !/^[a-z][a-z0-9+.-]*:\/\/\S+$/i.test(f.credentialRef.trim())) e.credentialRef = "Use a secret-manager reference, e.g. vault://webhooks/partner/key.";
  const r = Number(f.retries), t = Number(f.timeoutSec);
  if (!Number.isInteger(r) || r < 0 || r > 10) e.retries = "0–10 attempts.";
  if (!WH_STRATEGIES.some((s) => s.value === f.retryStrategy)) e.retryStrategy = "Select a retry strategy.";
  if (!Number.isInteger(t) || t < 1 || t > 60) e.timeoutSec = "1–60 seconds.";
  if (f.effectiveDate && !/^\d{4}-\d{2}-\d{2}$/.test(f.effectiveDate)) e.effectiveDate = "Enter a valid date.";
  if (f.changeReason.length > 300) e.changeReason = "Keep it under 300 characters.";
  return e;
}
