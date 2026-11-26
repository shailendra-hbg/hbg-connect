/* audit-logs.php: categories, the sensitive ones, and where each entity type opens (client-safe). */

export const AUDIT_CATEGORIES = [
  "User Audit", "Admin Changes", "Configuration Changes", "API Credential Events", "Mapping Changes", "Pricing Changes",
  "Routing Rule Changes", "Supplier Status Changes", "Survey Status Changes", "Reconciliation Adjustments", "Entity Change History",
] as const;
export type AuditCategory = (typeof AUDIT_CATEGORIES)[number];
export const SENSITIVE: AuditCategory[] = ["Admin Changes", "Configuration Changes", "API Credential Events", "Pricing Changes", "Routing Rule Changes", "Supplier Status Changes", "Reconciliation Adjustments"];
export const AUDIT_PERIODS = [[1, "Today"], [7, "7 Days"], [30, "30 Days"], [120, "120 Days"]] as const;
export const SIGNIN_ACTIONS = ["login", "logout", "login_failed", "locked"];

export const ENTITY_LABEL: Record<string, string> = {
  user: "User", role: "Role", organization: "Organization", client: "Client", supplier: "Supplier", project: "Project", survey: "Survey",
  integration: "Integration", setting: "Setting", routing_rule: "Routing Rule", alert: "Alert", invoice: "Invoice",
};

/** the page an entry's entity opens */
export function entityHref(type: string, id: number | null): string | null {
  if (id == null) return null;
  const map: Record<string, string> = {
    user: `/admin/users?id=${id}`, role: "/admin/roles", organization: "/admin/organizations", client: `/clients/${id}`, supplier: `/suppliers/${id}`,
    project: `/projects/${id}`, survey: `/surveys/${id}`, integration: `/integrations/${id}`, setting: "/admin/settings",
  };
  return map[type] ?? null;
}

/** audit-logs.php category of an audit_logs row */
export function categoryOf(entityType: string, action: string, summary: string): AuditCategory {
  if (SIGNIN_ACTIONS.includes(action) || action.startsWith("viewed") && entityType === "user") return "User Audit";
  if (/credential|secret|api key|token/i.test(action) || /credential|secret|api key/i.test(summary)) return "API Credential Events";
  if (entityType === "role" || entityType === "user") return "Admin Changes";
  if (entityType === "setting") return "Configuration Changes";
  if (entityType === "routing_rule") return "Routing Rule Changes";
  if (/mapping/i.test(summary)) return "Mapping Changes";
  if (/reconcil/i.test(summary)) return "Reconciliation Adjustments";
  if (/\bcpi\b|pric|rate card|\brate\b/i.test(summary)) return "Pricing Changes";
  if (action === "status_changed" && (entityType === "supplier" || (entityType === "organization" && /supplier/i.test(summary)))) return "Supplier Status Changes";
  if (action === "status_changed" && entityType === "survey") return "Survey Status Changes";
  return "Entity Change History";
}

/** "…. Reason: x" or "…: note" → the reason */
export function reasonOf(summary: string): string {
  const r = summary.match(/Reason:\s*(.+)$/i) ?? summary.match(/(?:\)|\bto \w+)\s*:\s(.+)$/);
  return r ? r[1].trim() : "";
}
