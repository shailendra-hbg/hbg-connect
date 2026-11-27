/* add-integration.php: options, the form shape and the checks shared by the page and the action (client-safe). */

export const NEW_AUTH_TYPES = ["API Key", "Bearer Token", "OAuth 2.0", "Basic Authentication", "HMAC / Signature", "Certificate"] as const;
export const INITIAL_STATUSES: [string, string][] = [["draft", "Draft"], ["setup", "Setup"], ["testing", "Testing"]];
export const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;
export const RETRY_STRATEGIES: [string, string][] = [["Exponential", "Exponential Backoff"], ["Fixed", "Fixed Delay"], ["None", "None"]];
export const WEBHOOK_DIRECTIONS: [string, string][] = [["disabled", "Disabled"], ["incoming", "Incoming"], ["outgoing", "Outgoing"], ["bidirectional", "Bidirectional"]];
export const WEBHOOK_EVENT_TYPES: [string, string][] = [["complete", "Survey Outcome"], ["survey.updated", "Survey Status"], ["quota.updated", "Quota Update"], ["reconciliation", "Reconciliation"], ["other", "Other"]];
/** add-integration.php Mapping Readiness: field_mappings categories behind each area */
export const MAPPING_AREAS: [string, string[]][] = [["Country / Language", ["country", "language"]], ["Qualification / Answers", ["qualification", "answer"]], ["Status / Termination", ["status", "termination"]], ["Survey / Quota", ["field"]]];
export const ACTIVATION_STEPS = ["Sandbox integration tested", "Mapping validation passed", "Authentication verified", "UAT / certification approved", "Production approval recorded"];

export type Endpoint = { name: string; method: string; path: string; timeoutMs: string; active: boolean };
export type IntegrationForm = {
  name: string; direction: "" | "demand" | "supply"; partnerId: string; apiVersion: string; environment: "sandbox" | "production"; baseUrl: string; status: string; description: string;
  authType: string; credentialRef: string; credentialEnv: string; credentialExpires: string;
  endpoints: Endpoint[];
  rpm: string; rph: string; timeoutMs: string; retries: string; retryDelayMs: string; retryStrategy: string;
  webhookDirection: string; webhookEvent: string; webhookTimeoutMs: string; webhookUrl: string;
  ownerId: string; documentationUrl: string;
};

export const httpsUrl = (v: string) => { try { return new URL(v.trim()).protocol === "https:"; } catch { return false; } };
export const validEndpoint = (e: Endpoint) => !!e.name.trim() && e.path.trim().startsWith("/") && Number(e.timeoutMs) >= 100;

/** Configuration Readiness: [label, done] */
export function readiness(f: IntegrationForm): [string, boolean][] {
  return [
    ["Integration name", !!f.name.trim()], ["Direction and partner", !!f.direction && !!f.partnerId], ["API version", !!f.apiVersion.trim()],
    ["HTTPS base URL", httpsUrl(f.baseUrl)], ["Authentication method", !!f.authType], ["Technical owner", !!f.ownerId], ["At least one valid endpoint", f.endpoints.some(validEndpoint)],
  ];
}

/** field errors for Create Integration (full) or Save Draft (name, direction and partner only) */
export function integrationErrors(f: IntegrationForm, draft: boolean): Record<string, string> {
  const e: Record<string, string> = {};
  if (!f.name.trim()) e.name = "Enter the integration name.";
  if (!f.direction) e.direction = "Select a direction.";
  if (!f.partnerId) e.partnerId = "Select a partner.";
  if (draft) return e;
  if (!f.apiVersion.trim()) e.apiVersion = "Enter the API version.";
  if (!httpsUrl(f.baseUrl)) e.baseUrl = "Use an HTTPS URL.";
  if (!(NEW_AUTH_TYPES as readonly string[]).includes(f.authType)) e.authType = "Select an authentication type.";
  if (!f.ownerId) e.ownerId = "Select a technical owner.";
  if (!f.endpoints.some(validEndpoint)) e.endpoints = "Add at least one endpoint with a name, a path starting with / and a timeout of 100 ms or more.";
  const n = (v: string) => Number(v);
  if (!(n(f.rpm) >= 1 && n(f.rph) >= n(f.rpm))) e.rpm = "Requests per hour must be at least the per-minute limit.";
  if (!(n(f.timeoutMs) >= 100 && n(f.timeoutMs) <= 60000)) e.timeoutMs = "Timeout must be 100 to 60000 ms.";
  if (!(n(f.retries) >= 0 && n(f.retries) <= 10) || !(n(f.retryDelayMs) >= 0)) e.retries = "Retries 0 to 10 and a delay of 0 ms or more.";
  if (f.webhookDirection !== "disabled" && !httpsUrl(f.webhookUrl)) e.webhookUrl = "Use an HTTPS webhook URL.";
  if (f.credentialExpires && f.credentialExpires < new Date().toISOString().slice(0, 10)) e.credentialExpires = "Expiry must be in the future.";
  if (f.documentationUrl && !httpsUrl(f.documentationUrl)) e.documentationUrl = "Use an HTTPS URL.";
  return e;
}
