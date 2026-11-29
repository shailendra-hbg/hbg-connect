/* PRD 11.8 integration testing: the standard test cases for a demand or supply integration (client-safe) */
export const TEST_RESULTS: [string, string][] = [["not_run", "Not run"], ["passed", "Passed"], ["failed", "Failed"], ["blocked", "Blocked"]];
export const TEST_PRIORITIES = ["critical", "high", "medium"] as const;
export const TEST_SUITES = ["Authentication", "Surveys", "Quotas", "Status Mapping", "Redirects", "Postbacks", "Security", "Error Handling"] as const;

/* [code, suite, name, method, endpoint, expected status, expected response, priority] */
export type StdCase = [string, string, string, string, string, number, string, string];
export const STANDARD_CASES: Record<"demand" | "supply", StdCase[]> = {
  demand: [
    ["AUTH-01", "Authentication", "Valid API key returns an access token", "POST", "/auth/token", 200, "JSON with access_token and expires_in", "critical"],
    ["AUTH-02", "Authentication", "Wrong API key is rejected", "POST", "/auth/token", 401, "Error code AUTH_INVALID, no token", "critical"],
    ["SURV-01", "Surveys", "Survey list syncs", "GET", "/surveys?status=live", 200, "Array of surveys with id, status, cpi, loi, ir, country", "critical"],
    ["SURV-02", "Surveys", "Survey detail includes qualifications", "GET", "/surveys/{id}", 200, "Survey object with qualifications[] and entry_url", "high"],
    ["QUOTA-01", "Quotas", "Quotas sync with targets and achieved counts", "GET", "/surveys/{id}/quotas", 200, "quotas[] with id, criteria, target, achieved", "high"],
    ["STAT-01", "Status Mapping", "Partner complete code maps to Complete", "POST", "/hbg/status", 200, "Respondent shown as Complete in Traffic", "critical"],
    ["RED-01", "Redirects", "Complete redirect returns the respondent with rid", "GET", "{complete_url}?rid={rid}", 302, "Lands on the HBG end page; rid matches the session", "critical"],
    ["PB-01", "Postbacks", "Status webhook is accepted with a valid signature", "POST", "/webhooks/status", 200, "Webhook logged as delivered; signature valid", "high"],
    ["ERR-01", "Error Handling", "Rate limit returns 429 with Retry-After", "GET", "/surveys", 429, "Retry-After header present; HBG waits before retrying", "medium"],
    ["ERR-02", "Error Handling", "Entry to a closed survey is refused", "GET", "{entry_url}", 410, "Respondent sent to the Terminate redirect", "medium"],
  ],
  supply: [
    ["AUTH-01", "Authentication", "Valid API key returns an access token", "POST", "/auth/token", 200, "JSON with access_token and expires_in", "critical"],
    ["AUTH-02", "Authentication", "Wrong API key is rejected", "POST", "/auth/token", 401, "Error code AUTH_INVALID, no token", "critical"],
    ["ENTRY-01", "Redirects", "Entry link with supplier rid routes to a survey", "GET", "/entry?sid={sid}&rid={rid}", 302, "Redirect to a matched survey; session created", "critical"],
    ["PB-01", "Postbacks", "Complete postback reaches the supplier", "GET", "{postback_url}?status=complete&rid={rid}", 200, "Supplier returns 200; postback logged as delivered", "critical"],
    ["PB-02", "Postbacks", "Terminate postback reaches the supplier", "GET", "{postback_url}?status=terminate&rid={rid}", 200, "Supplier returns 200", "high"],
    ["PB-03", "Postbacks", "Quota full postback reaches the supplier", "GET", "{postback_url}?status=quotafull&rid={rid}", 200, "Supplier returns 200", "high"],
    ["PB-04", "Postbacks", "Security terminate postback reaches the supplier", "GET", "{postback_url}?status=security&rid={rid}", 200, "Supplier returns 200", "high"],
    ["SEC-01", "Security", "Duplicate rid is stopped", "GET", "/entry?sid={sid}&rid={same_rid}", 302, "Second entry ends as Security terminate", "critical"],
    ["SEC-02", "Security", "Call from an unapproved IP is refused", "GET", "/supply/surveys", 403, "Error code IP_NOT_ALLOWED", "high"],
    ["ERR-01", "Error Handling", "Rate limit returns 429 with Retry-After", "GET", "/supply/surveys", 429, "Retry-After header present", "medium"],
  ],
};
