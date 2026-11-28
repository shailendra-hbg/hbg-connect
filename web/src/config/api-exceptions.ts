/* api-exceptions.php: error categories, HTTP codes and the retry policy (client-safe) */

/** api_logs.error_type → exception category */
export const LOG_CATEGORY: Record<string, string> = {
  "Timeout (504)": "Timeout", "Internal Error (500)": "Server error (5xx)", "Rate Limited (429)": "Rate limited (429)", "Unauthorized (401)": "Authentication", "Bad Request (400)": "Invalid payload", "Mapping Error": "Mapping failure",
};
/** api_errors.category → exception category */
export const ERROR_CATEGORY: Record<string, string> = { Timeout: "Timeout", System: "Server error (5xx)", "Rate Limit": "Rate limited (429)", Authentication: "Authentication", "Invalid Payload": "Invalid payload", Mapping: "Mapping failure", Webhook: "Webhook failure", Routing: "Server error (5xx)" };
export const HTTP: Record<string, string> = { Timeout: "504", "Server error (5xx)": "500", "Rate limited (429)": "429", Authentication: "401", "Invalid payload": "400", "Mapping failure": "422", "Webhook failure": "500" };
/** category → [attempts, delay and backoff, after the last attempt] */
export const RETRY_POLICY: Record<string, [number, string, string]> = {
  Timeout: [3, "30 s, then doubling (30 s, 60 s)", "Marked failed; replay by hand"],
  "Server error (5xx)": [3, "30 s, then doubling (30 s, 60 s)", "Marked failed; replay by hand"],
  "Rate limited (429)": [5, "Waits for the partner's Retry-After header, at least 60 s", "Marked failed; polling slows down"],
  Authentication: [1, "Refreshes the token once, then stops", "Integration paused and a Critical alert raised"],
  "Invalid payload": [0, "Not retried: the same request fails again", "Held until the payload or the partner data is fixed"],
  "Mapping failure": [0, "Not retried: needs a mapping change", "Held until the mapping is added, then replayed"],
  "Webhook failure": [6, "1, 2, 5, 15, 30 and 60 min (about 2 h in all)", "Marked failed; replay by hand"],
};
export const OUTCOMES = [{ value: "recovered", label: "Recovered" }, { value: "retrying", label: "Retrying" }, { value: "failed", label: "Failed" }, { value: "not_retried", label: "Not retried" }, { value: "replayed", label: "Replayed" }];
export const outcomeLabel = (v: string | null) => OUTCOMES.find((o) => o.value === v)?.label ?? "—";
export const needsReplay = (o: string | null) => o === "failed" || o === "not_retried";
export const EXC_STATUSES = [{ value: "open", label: "Open" }, { value: "investigating", label: "Investigating" }, { value: "monitoring", label: "Monitoring" }, { value: "resolved", label: "Resolved" }];
export const minsText = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`);
