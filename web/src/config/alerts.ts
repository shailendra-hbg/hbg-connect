/* Alerts & Exceptions: shared labels (client-safe) */
export const ALERT_SEVERITIES = ["critical", "high", "medium", "low"];
export const SEV_LABEL: Record<string, string> = { critical: "Critical", high: "High", medium: "Medium", low: "Low" };
export const ALERT_TYPES = ["API", "Project", "Quota", "Supplier", "Financial"];
export const STATUS_LABEL: Record<string, string> = { open: "Open", acknowledged: "Acknowledged", resolved: "Resolved" };
export const ALERT_STATUS_FILTER = [{ value: "open", label: "Open" }, { value: "acknowledged", label: "Acknowledged" }, { value: "resolved7", label: "Resolved, last 7 days" }, { value: "all", label: "All" }];
export const alertRef = (id: number) => `ALT-${String(id).padStart(6, "0")}`;
/** role → the team that owns its alerts */
export const TEAM_OF_ROLE: Record<string, string> = { "API Integration Manager": "Integration Team", "Project Manager": "Project Managers", "Finance User": "Finance", "System Administrator": "Administration", "QA / UAT": "Quality", "Executive Viewer": "Leadership" };
