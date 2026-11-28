/* help-support.php: Knowledge Hub articles, FAQs, contact teams and release notes (client-safe content) */

export const AUDIENCES = ["Everyone", "Project Managers", "Finance", "Supply Team", "Integrations", "Administrators"];
export type Article = { id: string; title: string; cat: string; aud: string; updated: string; page: string; summary: string; steps: string[] };
const A = (id: string, title: string, cat: string, aud: string, updated: string, page: string, summary: string, steps: string[]): Article => ({ id, title, cat, aud, updated, page, summary, steps });

export const ARTICLES: Article[] = [
  A("KB-101", "HBG Connect API overview and authentication", "HBG API Documentation", "Integrations", "2026-10-02", "/admin/api-settings", "How partners authenticate with API keys, which base URLs to use for sandbox and live, and the rate limits that apply.",
    ["Request a key pair from API Settings. Sandbox keys work only against the sandbox URL.", "Send the key in the X-HBG-Key header and sign the body with the secret (HMAC SHA-256).", "Default limit is 600 requests a minute per integration. A 429 response includes Retry-After.", "Calls from IP addresses outside the allowed ranges are refused with 403."]),
  A("KB-102", "Webhooks: events, retries and signature checks", "HBG API Documentation", "Integrations", "2026-09-18", "/admin/api-settings", "Which events HBG sends, how retries back off, and how to verify the signature header.",
    ["Each webhook has its own signing secret. Verify X-HBG-Signature before trusting the payload.", "Failed deliveries retry 5 times over about 2 hours, then the webhook is flagged in Integration Failures.", "Answer with any 2xx within 10 seconds. Do slow work after you respond."]),
  A("KB-103", "Demand API: creating projects and surveys from a client system", "Demand API Docs", "Integrations", "2026-09-30", "/surveys/new", "How a client pushes a project, its surveys, quotas and qualifications into HBG.",
    ["POST /demand/projects creates the project. Surveys are created under it and start in Draft.", "Qualifications must use codes from the Qualification Dictionary or the survey stays in Testing.", "Quota changes are applied within one minute and are logged in Survey Activity."]),
  A("KB-104", "Supply API: fetching surveys and sending respondents", "Supply API Docs", "Supply Team", "2026-10-06", "/surveys/eligibility", "How suppliers list eligible surveys, build entry links and receive completes.",
    ["GET /supply/surveys returns only surveys the supplier is eligible for.", "Entry links carry the HBG respondent ID. Do not reuse IDs across surveys.", "Status callbacks follow the Status Dictionary. Unknown codes are raised as mapping exceptions."]),
  A("KB-105", "Onboarding a new supplier integration", "Partner Integration Guides", "Integrations", "2026-10-12", "/admin/organizations", "The eight supplier onboarding steps, from agreement to go-live.",
    ["Create the organisation and sign the VSA. The supplier gets a SUP- ID when it is activated.", "Issue sandbox keys and allow their IP ranges. A second admin must approve each range.", "Run 20 test completes, map every status code, then pass the go-live checklist."]),
  A("KB-106", "Onboarding a new client", "Partner Integration Guides", "Project Managers", "2026-08-27", "/admin/organizations", "The six client onboarding steps and who signs off each one.",
    ["Create the organisation and record the MSA. The client gets a CL- ID when it is activated.", "API steps are skipped when the client only uses the portal.", "Billing contact and currency are needed before the first invoice."]),
  A("KB-107", "Status mapping: how partner codes become HBG statuses", "Mapping Documentation", "Integrations", "2026-10-15", "/alerts/api", "Why an unmapped partner status raises an exception and how to add the mapping.",
    ["Every partner code must map to one HBG status: Complete, Terminate, Over Quota, Quality Term or Pending.", "An unmapped code puts the respondent in Pending and raises an API exception.", "Add the mapping in the integration, then reprocess the held respondents from the exception."]),
  A("KB-108", "Qualification Dictionary: standard question codes", "Qualification Dictionary", "Project Managers", "2026-09-09", "/surveys/targeting", "The standard codes for age, gender, region, income and B2B qualifications.",
    ["Use the standard code wherever one exists, so every supplier can target it.", "Custom qualifications need a precode list and go to the Supply Team for review.", "Ranges such as age are inclusive at both ends."]),
  A("KB-109", "Status Dictionary: what each respondent status means", "Status Dictionary", "Everyone", "2026-09-09", "/surveys/activity", "Complete, Terminate, Over Quota, Quality Term, Pending and Reversed, and which are paid.",
    ["Complete: paid to the supplier and billed to the client.", "Terminate and Over Quota: not paid unless the agreement says so.", "Quality Term and Reversed: removed in reconciliation and never paid."]),
  A("KB-110", "Termination Dictionary: reasons and who sets them", "Termination Dictionary", "Project Managers", "2026-08-14", "/quality/respondents", "Standard termination reasons, from screen-out to speeding and duplicates.",
    ["Screen-out reasons come from the survey. Quality reasons come from HBG checks.", "Speeding and duplicate terminations can be disputed by the supplier within 14 days."]),
  A("KB-111", "How routing picks a survey for a respondent", "Routing Documentation", "Supply Team", "2026-10-01", "/routing/rules", "The order routing rules run in, and how allocation and priority interact.",
    ["Eligibility first: qualifications, country and supplier blocks.", "Then rules in priority order, then the allocation split for the supplier.", "Every decision is kept in Routing History for 90 days."]),
  A("KB-112", "Changing supplier allocation without breaking quotas", "Routing Documentation", "Supply Team", "2026-09-22", "/routing/supplier-allocation", "Safe ways to rebalance traffic while a survey is live.",
    ["Allocation shares must add up to 100% per survey.", "Lowering a supplier below its current completes closes it to new entries only."]),
  A("KB-113", "Creating and launching a survey", "User Guides", "Project Managers", "2026-10-08", "/surveys/new", "From draft to live: configuration, quotas, testing and launch.",
    ["Create the survey, set the CPI and LOI, then add quotas and qualifications.", "Run test links until the survey passes all checks. It moves to Ready.", "Launch makes it Live and opens it to eligible suppliers."]),
  A("KB-114", "Reading survey performance", "User Guides", "Project Managers", "2026-09-03", "/surveys/performance", "Incidence, conversion, LOI and drop-off, and what normal looks like.",
    ["Incidence below the quoted figure for 2 hours raises an alert.", "Margin under 30% is flagged on the survey and in Critical Alerts."]),
  A("KB-115", "Running a reconciliation", "User Guides", "Finance", "2026-10-10", "/finance/reconciliation", "Upload the client file, review differences and lock the batch.",
    ["Upload the client ID list. HBG matches IDs and lists reversals.", "Reversed completes are taken off supplier payments in the next run.", "A locked batch can only be reopened by a Finance Manager."]),
  A("KB-116", "Invoices and supplier payments", "User Guides", "Finance", "2026-09-26", "/finance/invoices", "When invoices are raised, how payments are approved, and how to export them.",
    ["Invoices are raised after reconciliation is locked.", "Supplier payments need approval from someone other than the person who prepared them."]),
  A("KB-117", "Managing users, roles and access reviews", "Admin Guides", "Administrators", "2026-10-14", "/admin/users", "Inviting users, giving roles, data access and the 90-day access review.",
    ["Invites expire after 7 days. Resend from the user record.", "Accounts lock after 5 failed sign-ins. An admin unlocks them from the Security tab.", "Managers certify access every 90 days. A warning shows 14 days before."]),
  A("KB-118", "Separation of duties rules", "Admin Guides", "Administrators", "2026-10-14", "/admin/roles", "Which permissions must not sit with the same person, and how conflicts are shown.",
    ["Four rules (SOD-01 to SOD-04) are checked whenever roles change.", "A conflict can be accepted with a reason. It shows on the user and in Audit Logs."]),
  A("KB-119", "Reading and exporting audit logs", "Admin Guides", "Administrators", "2026-10-16", "/admin/audit-logs", "Filtering by actor or entity, following a correlation ID, and checking the log has not been changed.",
    ["Use the correlation ID to see every change made by one action.", "Verify Log checks the hash chain. Any break is shown on the entry.", "Exports are logged too."]),
  A("KB-120", "Runbook: partner API is degraded or down", "Technical Runbooks", "Integrations", "2026-10-17", "/alerts/integrations", "First checks and who to call when a partner API errors or slows down.",
    ["Check Integration Failures for the error rate and the first failed call.", "If over 25% of calls fail for 15 minutes, pause outbound traffic to that partner.", "Raise a P1 ticket with Integrations and contact the partner on their listed escalation line."]),
  A("KB-121", "Runbook: webhook postbacks failing", "Technical Runbooks", "Integrations", "2026-10-17", "/alerts/integrations", "What to do when postbacks to a supplier fail repeatedly.",
    ["Check the last response code. 401 usually means the supplier rotated their secret.", "Failed postbacks are kept and can be replayed once the endpoint recovers."]),
  A("KB-122", "Runbook: rotating a leaked API key", "Technical Runbooks", "Administrators", "2026-09-29", "/admin/api-settings", "Revoke, reissue and confirm, without breaking live traffic.",
    ["If the key is exposed, revoke it at once. Do not wait for a replacement.", "Issue a new key and share it through the partner portal, never by email.", "Check Audit Logs for calls made with the old key."]),
  A("KB-123", "Release 4.8: Alert History, rule names and CSV exports", "Release Notes", "Everyone", "2026-10-15", "/alerts/history", "What changed in the October release.",
    ["Alert History shows 90 days of alerts with charts by rule.", "Alert rule names now match across Critical Alerts, Alert History and System Settings."]),
  A("KB-124", "SOP: daily supply health check", "SOPs", "Supply Team", "2026-08-30", "/routing/traffic", "The 15-minute morning check the Supply Team runs every working day.",
    ["Check Critical Alerts, then Traffic Distribution for suppliers below 50% of their usual volume.", "Review overnight quality terminations above 15%."]),
  A("KB-125", "SOP: month-end finance close", "SOPs", "Finance", "2026-09-28", "/finance", "Order of steps for closing the month.",
    ["Lock all reconciliations for the month by the 3rd working day.", "Raise invoices, then approve supplier payments by the 5th working day."]),
  A("KB-126", "Troubleshooting: survey stuck in Testing", "FAQ / Troubleshooting", "Project Managers", "2026-10-09", "/surveys/configuration", "The checks a survey must pass before it can be launched.",
    ["A qualification code not in the dictionary keeps the survey in Testing.", "The complete and terminate redirects must both be tested."]),
  A("KB-127", "Troubleshooting: respondents marked Pending", "FAQ / Troubleshooting", "Supply Team", "2026-10-16", "/alerts/api", "Why respondents stay Pending and how they are released.",
    ["Usually an unmapped partner status. Check API Exceptions for the integration.", "Once mapped, reprocess from the exception and the statuses update."]),
  A("KB-128", "Troubleshooting: export takes too long", "FAQ / Troubleshooting", "Finance", "2026-10-13", "/reports/export", "Large exports run in the background. Where to find them.",
    ["Exports over 50,000 rows are queued and appear in Export Center.", "You get an in-app notice when the file is ready. Files are kept 7 days."]),
];
export const CATEGORIES = [...new Set(ARTICLES.map((a) => a.cat))];

/* [question, answer, link [href, text] | null, article] */
export const FAQS: [string, string, [string, string] | null, string][] = [
  ["My account is locked. What do I do?", "Accounts lock after 5 failed sign-ins. Ask an administrator to unlock it from Users, on the Security tab. If you use single sign-on, check with your own IT team first.", ["/admin/users", "Users"], "KB-117"],
  ["My invite link has expired.", "Invites last 7 days. An administrator can resend it from your user record in Users.", null, "KB-117"],
  ["How do I rotate an API key?", "Open the integration in API Settings, choose Rotate on the key, then give the new key to the partner before you revoke the old one. If the key leaked, revoke first.", ["/admin/api-settings", "API Settings"], "KB-122"],
  ["Why can't an integration go live?", "The go-live checklist needs live keys, approved IP ranges, every status code mapped and 20 passing test completes. The integration page shows which item is missing.", null, "KB-105"],
  ["Respondents are stuck in Pending.", "This is almost always a partner status with no mapping. Look in API Exceptions for the integration, add the mapping, then reprocess.", ["/alerts/api", "API Exceptions"], "KB-127"],
  ["What does \"Cleared by system\" mean on an alert?", "The condition that raised the alert went away by itself, for example error rates fell back under the threshold. Nobody had to resolve it, but it stays in Alert History.", ["/alerts/history", "Alert History"], "KB-123"],
  ["Why is my survey still in Testing?", "It has not passed every launch check. The usual causes are a qualification code that is not in the dictionary, or a redirect that was never tested.", null, "KB-126"],
  ["When are suppliers paid?", "After the month's reconciliation is locked. Payments are prepared and then approved by a second person, normally by the 5th working day.", null, "KB-125"],
  ["When does an agreement need renewing?", "MSAs and VSAs show a renewal warning 60 days before they end, on the organisation in Organizations.", ["/admin/organizations", "Organizations"], "KB-106"],
  ["Who sees the tickets I raise?", "The team for the category, plus administrators. Do not put API keys or passwords in a ticket. If you did, rotate the key.", null, ""],
];

/* [team, covers, hours, email, ticket categories] */
export const TEAMS: [string, string, string, string, string[]][] = [
  ["Platform Support", "Sign-in, accounts, bugs in the portal", "Mon to Fri, 08:00 to 20:00 IST", "support@hbgconnect.com", ["Account and access", "Bug or error"]],
  ["Integrations", "API keys, webhooks, partner mappings", "24/7 for P1, otherwise Mon to Fri", "integrations@hbgconnect.com", ["API and integrations"]],
  ["Supply Team", "Suppliers, routing and allocation", "Mon to Sat, 07:00 to 23:00 IST", "supply@hbgconnect.com", ["Supply and routing"]],
  ["Project Operations", "Surveys, quotas and targeting", "Mon to Fri, 08:00 to 20:00 IST", "projects@hbgconnect.com", ["Surveys and projects"]],
  ["Finance Operations", "Reconciliation, invoices and payments", "Mon to Fri, 09:00 to 18:00 IST", "finance@hbgconnect.com", ["Finance and billing"]],
  ["Product Team", "Ideas and feature requests", "Reviewed weekly", "product@hbgconnect.com", ["Feature request"]],
];
export const CATEGORY_TEAM: Record<string, string> = Object.fromEntries(TEAMS.flatMap((t) => t[4].map((c) => [c, t[0]])));
export const TICKET_CATS = Object.keys(CATEGORY_TEAM);
export const ESCALATE = { Critical: 30, High: 120 };

export const RELEASES: [string, string, string][] = [
  ["4.8", "2026-10-15", "Alert History with 90 days of charts. Alert rule names match everywhere. CSV export on all admin tables."],
  ["4.7", "2026-09-24", "Separation of duties checks on roles. Access reviews every 90 days with manager sign-off."],
  ["4.6", "2026-09-03", "Four-eyes approval for API IP ranges. Webhook signing secrets per endpoint."],
  ["4.5", "2026-08-13", "Supplier eligibility page. Speeding and duplicate detection moved to Quality."],
];

export const TICKET_STATUSES = ["Open", "In progress", "Waiting on you", "Resolved"];
export const PRIORITIES: [string, string][] = [["P1", "P1: work has stopped"], ["P2", "P2: work is slowed"], ["P3", "P3: question or minor issue"], ["P4", "P4: request or idea"]];
export const REF_RE = /^(INT-\d{3,6}|SUR-\d{6}|ALT-\d{6}|ERR-\d{6}|ORG-\d{4}|USR-\d{4}|REC-\d{4,6}|SUP-\d{3,6}|CL-\d{3,4}|INV-\d{4,6}(-\d+)?|TKT-\d{4}|PRJ-\d{4}-\d{6}|PAY-\d{6}-\d{3})$/;
export const MAX_FILE = 10 * 1024 * 1024, FILE_TYPES = ["png", "jpg", "jpeg", "pdf", "csv", "txt", "har"];
