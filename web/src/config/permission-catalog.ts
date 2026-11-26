/* roles-permissions.php: the Module.Action permission catalog, privileged permissions, separation-of-duties
   rules and the system roles (client-safe: no db import). */

export const ACTIONS = ["View", "Create", "Edit", "Approve", "Activate", "Deactivate", "Delete", "Export", "Configure", "Administer"] as const;

/** [catalog module, label, actions, app module it unlocks] */
export const CATALOG: [string, string, string[], string][] = [
  ["Dashboard", "Dashboards", ["View"], "dashboard"],
  ["Client", "Clients", ["View", "Create", "Edit", "Deactivate", "Export"], "clients"],
  ["Supplier", "Suppliers", ["View", "Create", "Edit", "Configure", "Deactivate", "Export"], "suppliers"],
  ["Project", "Projects", ["View", "Create", "Edit", "Approve", "Export"], "projects"],
  ["Survey", "Surveys", ["View", "Create", "Edit", "Activate", "Deactivate", "Export"], "surveys"],
  ["Quota", "Quotas", ["View", "Edit", "Configure"], "surveys"],
  ["Routing", "Routing and allocation", ["View", "Edit", "Approve", "Configure"], "routing"],
  ["API.Integration", "API integrations", ["View", "Create", "Edit", "Activate", "Deactivate"], "integrations"],
  ["API.Credential", "API credentials", ["View", "Edit", "Administer"], "integrations"],
  ["API.Logs", "API logs and replays", ["View", "Export", "Configure"], "integrations"],
  ["Traffic", "Sessions and transactions", ["View", "Edit", "Export"], "routing"],
  ["Quality", "Quality and fraud", ["View", "Approve", "Configure", "Export"], "quality"],
  ["Report", "Reports and exports", ["View", "Export", "Configure"], "reports"],
  ["Finance.Revenue", "Revenue, cost and margin", ["View", "Export"], "finance"],
  ["Finance.Reconcile", "Reconciliation", ["View", "Edit", "Approve"], "finance"],
  ["Finance.Invoice", "Client invoices", ["View", "Create", "Approve", "Export"], "finance"],
  ["Finance.Payable", "Supplier payables", ["View", "Approve", "Export"], "finance"],
  ["Alert", "Alerts and alert rules", ["View", "Edit", "Configure"], "alerts"],
  ["User", "Users", ["View", "Create", "Edit", "Deactivate", "Administer"], "admin"],
  ["Role", "Roles and permissions", ["View", "Edit", "Administer"], "admin"],
  ["Settings", "API and system settings", ["View", "Configure"], "admin"],
  ["Audit", "Audit logs", ["View", "Export"], "admin"],
];

export const HINTS: Record<string, string> = {
  "Supplier.Configure": "CPI, caps and redirects", "Routing.Approve": "allocation changes over 20%", "API.Credential.View": "see keys and secrets", "API.Credential.Edit": "rotate keys",
  "API.Logs.Configure": "replay failed calls", "Traffic.Edit": "change a status", "Quality.Approve": "accept client rejections", "Survey.Edit": "includes test links",
  "Alert.Edit": "acknowledge, assign, resolve", "Alert.Configure": "alert rules", "User.Administer": "unlock, reset, certify", "Role.Administer": "change any role",
};

export const PERMS = CATALOG.flatMap(([m, , acts]) => acts.map((a) => `${m}.${a}`));
export const PRIV_PERMS = ["API.Credential.View", "API.Credential.Edit", "API.Credential.Administer", "User.Administer", "Role.Edit", "Role.Administer", "Settings.Configure", "Finance.Invoice.Approve", "Finance.Payable.Approve", "Audit.Export"];
/** Separation of Duties: [id, rule, permission, permission] */
export const SOD: [string, string, string, string][] = [
  ["SOD-01", "Who sets supplier rates should not approve what we pay them", "Supplier.Configure", "Finance.Payable.Approve"],
  ["SOD-02", "Who manages a supplier should not accept rejections against it", "Supplier.Configure", "Quality.Approve"],
  ["SOD-03", "Who can see API secrets should not be able to export the audit trail", "API.Credential.View", "Audit.Export"],
  ["SOD-04", "Who manages roles should not also export the audit trail", "Role.Administer", "Audit.Export"],
];
export const FINANCE_ACCESS = [["None", "Hidden"], ["View", "View only"], ["Full", "View, edit and approve"]] as const;
export const REVIEW_DAYS = [30, 90, 180] as const;
export const ADMIN_ROLE = "System Administrator";
export const VIEWER_ROLE = "Executive Viewer";

export const moduleOf = (p: string) => p.slice(0, p.lastIndexOf("."));
export const actionOf = (p: string) => p.slice(p.lastIndexOf(".") + 1);
/** "*" (System Administrator) means every permission */
export const permsOf = (stored: string[]) => (stored.includes("*") ? [...PERMS] : stored.filter((p) => PERMS.includes(p)));

/** "Survey.* -Survey.Delete *.View" → permission list */
export function expand(spec: string): string[] {
  let out: string[] = [];
  for (const s of spec.split(" ")) {
    if (s === "*") out = [...PERMS];
    else if (s === "*.View") out.push(...PERMS.filter((p) => p.endsWith(".View")));
    else if (s.endsWith(".*")) out.push(...PERMS.filter((p) => moduleOf(p) === s.slice(0, -2)));
    else if (s.startsWith("-")) out = out.filter((p) => p !== s.slice(1));
    else out.push(s);
  }
  return [...new Set(out)].filter((p) => PERMS.includes(p));
}

/** [name, code, type, status, spec, default finance, review days, MFA, description] */
export const DEFAULT_ROLES: [string, string, "System" | "Custom", "Active" | "Inactive", string, string, number, boolean, string][] = [
  ["System Administrator", "SA", "System", "Active", "*", "Full", 30, true, "Users, roles, API settings and system settings. Must sign in with SSO or MFA."],
  ["API Integration Manager", "API", "System", "Active", "Dashboard.View Client.View Supplier.View Project.View Survey.View API.Integration.* API.Credential.View API.Credential.Edit API.Logs.* Traffic.View Traffic.Export Report.View Report.Export Alert.View Alert.Edit Alert.Configure Settings.View Audit.View", "None", 90, true, "Set up and monitor client and supplier integrations, mappings and replays."],
  ["Project Manager", "PM", "System", "Active", "Dashboard.View Client.View Supplier.View Project.* Survey.* Quota.* Routing.View Routing.Edit API.Logs.View Traffic.View Traffic.Export Quality.View Report.View Report.Export Finance.Revenue.View Alert.View Alert.Edit", "View", 90, false, "Run surveys, quotas, allocation and supplier traffic for their clients."],
  ["Supply Manager", "SUP", "System", "Active", "Dashboard.View Supplier.* Project.View Survey.View Quota.View Routing.* Traffic.View Traffic.Export Quality.View Report.View Report.Export Finance.Revenue.View Alert.View Alert.Edit", "View", 90, false, "Supplier setup, allocation, CPI and supplier performance."],
  ["Quality Analyst", "QUA", "System", "Active", "Dashboard.View Supplier.View Survey.View Traffic.* Quality.* Report.View Report.Export Alert.View Alert.Edit", "None", 90, false, "Fraud and quality rules, respondent review and rejections."],
  ["Finance User", "FIN", "System", "Active", "Dashboard.View Client.View Supplier.View Project.View Finance.Revenue.* Finance.Reconcile.* Finance.Invoice.* Finance.Payable.* Report.* Alert.View Alert.Edit Audit.View", "Full", 90, true, "Reconciliation, invoices, supplier payables and finance reports."],
  ["Client Partnership", "CP", "System", "Active", "Dashboard.View Client.View Client.Create Client.Edit Client.Export Project.View Project.Create Survey.View Report.View Report.Export Finance.Revenue.View Alert.View", "View", 90, false, "Client accounts, bids and client reporting for their clients."],
  ["Executive Viewer", "EXE", "System", "Active", "*.View -API.Credential.View -User.View -Role.View -Settings.View Report.Export Finance.Revenue.Export", "View", 180, true, "Read-only dashboards and reports across the business."],
  ["QA / UAT", "QA", "System", "Active", "Dashboard.View Survey.View Survey.Edit Quota.View API.Logs.View Alert.View", "None", 90, false, "Test surveys and test links. No access to live respondent data."],
  ["Supply Coordinator", "SCO", "Custom", "Active", "Dashboard.View Supplier.View Supplier.Edit Supplier.Export Project.View Survey.View Quota.View Routing.View Routing.Edit Traffic.View Quality.View Report.View Alert.View Alert.Edit", "None", 90, false, "Day-to-day supplier traffic and allocation without changing rates or approving allocation changes."],
  ["Reconciliation Support (Temp)", "RST", "Custom", "Inactive", "Dashboard.View Client.View Project.View Finance.Reconcile.View Finance.Reconcile.Edit Report.View", "View", 30, true, "Temporary help for the Q3 close. Edit reconciliation lines; no approval or invoices."],
];

/** rule checks shared by the page and the save action */
export function roleErrors(name: string, perms: string[]): string[] {
  const e: string[] = [];
  if (!perms.length) e.push("Give the role at least one permission.");
  if (name === VIEWER_ROLE && perms.some((p) => !["View", "Export"].includes(actionOf(p)))) e.push("Executive Viewer can only hold View and Export permissions.");
  if (name !== ADMIN_ROLE && perms.some((p) => /^(User|Role)\.Administer$/.test(p))) e.push("User.Administer and Role.Administer are kept for System Administrator.");
  const sod = name === ADMIN_ROLE ? [] : SOD.filter(([, , a, b]) => perms.includes(a) && perms.includes(b));
  if (sod.length) e.push(`This would break ${sod.map(([id, , a, b]) => `${id} (${a} with ${b})`).join(", ")}. Remove one of the pair.`);
  return e;
}
