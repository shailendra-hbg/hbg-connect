import type { ModuleKey } from "@/lib/permissions";

/** match: regex source for the record pages this item stands for (e.g. /clients/12 for "Client Details"); wins over a
    plain prefix match. A string, not a RegExp, because the nav is passed from the server layout to the client sidebar. */
export type NavItem = { label: string; href: string; match?: string };
/** icon: path of the original HBG sidebar icon under /public/icons */
/** iconWidth: a few original icons are drawn wider than the default 16px (e.g. salary.svg at 19px) */
export type NavGroup = { label: string; icon: string; iconWidth?: number; module: ModuleKey; href?: string; items?: NavItem[] };

export const NAV: NavGroup[] = [
  { label: "Dashboard", icon: "/icons/home.svg", module: "dashboard", href: "/dashboard" },
  {
    label: "Clients", icon: "/icons/engage.svg", module: "clients",
    items: [
      { label: "Client List", href: "/clients" },
      { label: "Add Client", href: "/clients/new" },
      { label: "Client Details", href: "/clients/details", match: "^/clients/[0-9]+(/|$)" },
      { label: "API Credentials", href: "/clients/credentials" },
      { label: "API Usage", href: "/clients/usage" },
      { label: "Client Activity", href: "/clients/activity" },
    ],
  },
  {
    label: "Suppliers", icon: "/icons/people.svg", module: "suppliers",
    items: [
      { label: "Supplier List", href: "/suppliers" },
      { label: "Add Supplier", href: "/suppliers/new" },
      { label: "Supplier Details", href: "/suppliers/details", match: "^/suppliers/[0-9]+(/|$)" },
      { label: "API Configuration", href: "/suppliers/api-configuration", match: "^/suppliers/[0-9]+/credentials$" },
      { label: "Feasibility", href: "/suppliers/feasibility", match: "^/suppliers/[0-9]+/feasibility$" },
      { label: "Performance", href: "/suppliers/performance", match: "^/suppliers/[0-9]+/performance$" },
      { label: "Supplier Activity", href: "/suppliers/activity", match: "^/suppliers/[0-9]+/activity$" },
    ],
  },
  {
    label: "Projects", icon: "/icons/request.svg", module: "projects",
    items: [
      { label: "Projects List", href: "/projects" },
      { label: "Create Project", href: "/projects/new" },
      { label: "Project Details", href: "/projects/details", match: "^/projects/[0-9]+$" },
      { label: "Project Configuration", href: "/projects/configuration", match: "^/projects/[0-9]+/edit$" },
      { label: "Survey Setup", href: "/projects/survey-setup", match: "^/projects/[0-9]+/surveys$" },
      { label: "Supplier Allocation", href: "/projects/allocation", match: "^/projects/[0-9]+/allocation$" },
      { label: "Project Reports", href: "/projects/project-reports", match: "^/projects/[0-9]+/report$" },
    ],
  },
  {
    label: "Surveys", icon: "/icons/todo.svg", module: "surveys",
    items: [
      { label: "Survey List", href: "/surveys" },
      { label: "Create Survey", href: "/surveys/new" },
      { label: "Survey Details", href: "/surveys/details", match: "^/surveys/[0-9]+$" },
      { label: "Survey Configuration", href: "/surveys/configuration", match: "^/surveys/[0-9]+/edit$" },
      { label: "Targeting & Qualifications", href: "/surveys/targeting", match: "^/surveys/[0-9]+/targeting$" },
      { label: "Quota Management", href: "/surveys/quotas", match: "^/surveys/[0-9]+/quotas$" },
      { label: "Supplier Eligibility", href: "/surveys/eligibility", match: "^/surveys/[0-9]+/suppliers$" },
      { label: "Survey Performance", href: "/surveys/performance", match: "^/surveys/[0-9]+/performance$" },
      { label: "Survey Activity", href: "/surveys/activity", match: "^/surveys/[0-9]+/activity$" },
    ],
  },
  {
    label: "API Integrations", icon: "/icons/workflow.svg", module: "integrations",
    items: [
      { label: "Integration List", href: "/integrations" },
      { label: "Add Integration", href: "/integrations/new" },
      { label: "Integration Health", href: "/integrations/health" },
      { label: "API Activity", href: "/integrations/activity" },
      { label: "API Errors", href: "/integrations/errors" },
      { label: "API Latency", href: "/integrations/latency" },
      { label: "Webhooks & Postbacks", href: "/integrations/webhooks" },
      { label: "Authentication", href: "/integrations/authentication" },
      { label: "Mapping", href: "/integrations/mapping" },
      { label: "API Versions", href: "/integrations/versions" },
      { label: "Integration Testing", href: "/integrations/testing" },
      { label: "Partner Inventory", href: "/integrations/partner-inventory" },
    ],
  },
  {
    label: "Routing & Allocation", icon: "/icons/routing.svg", module: "routing",
    items: [
      { label: "Routing Rules", href: "/routing/rules" },
      { label: "Allocation Rules", href: "/routing/allocation-rules" },
      { label: "Supplier Allocation", href: "/routing/supplier-allocation" },
      { label: "Traffic Distribution", href: "/routing/traffic" },
      { label: "Routing History", href: "/routing/history" },
    ],
  },
  {
    label: "Traffic & Operations", icon: "/icons/workflow.svg", module: "routing",
    items: [
      { label: "Traffic Overview", href: "/traffic" },
      { label: "Respondent Sessions", href: "/traffic/sessions" },
      { label: "Transactions", href: "/traffic/transactions", match: "^/traffic/transactions/" },
      { label: "Operational Exceptions", href: "/traffic/exceptions" },
    ],
  },
  {
    label: "Quality & Fraud", icon: "/icons/salary.svg", iconWidth: 19, module: "quality",
    items: [
      { label: "Quality Dashboard", href: "/quality" },
      { label: "Fraud Dashboard", href: "/quality/fraud" },
      { label: "Respondent Quality", href: "/quality/respondents" },
      { label: "Duplicate Detection", href: "/quality/duplicates" },
      { label: "Speeding Detection", href: "/quality/speeding" },
      { label: "Suspicious Activity", href: "/quality/suspicious" },
      { label: "Blocklist", href: "/quality/blocklist" },
    ],
  },
  {
    label: "Finance", icon: "/icons/attendance.svg", module: "finance",
    items: [
      { label: "Finance Dashboard", href: "/finance" },
      { label: "Transactions", href: "/finance/transactions" },
      { label: "Supplier Payments", href: "/finance/supplier-payments" },
      { label: "Client Billing", href: "/finance/client-billing" },
      { label: "Invoices", href: "/finance/invoices" },
      { label: "Reconciliation", href: "/finance/reconciliation" },
    ],
  },
  {
    label: "Reports", icon: "/icons/claim.svg", module: "reports",
    items: [
      { label: "Executive Reports", href: "/reports/executive" },
      { label: "Project Reports", href: "/reports/projects" },
      { label: "Survey Reports", href: "/reports/surveys" },
      { label: "Client Reports", href: "/reports/clients" },
      { label: "Supplier Reports", href: "/reports/suppliers" },
      { label: "API Reports", href: "/reports/api" },
      { label: "Routing Reports", href: "/reports/routing" },
      { label: "Quality Reports", href: "/reports/quality" },
      { label: "Finance Reports", href: "/reports/finance" },
      { label: "Export Center", href: "/reports/export" },
    ],
  },
  {
    label: "Alerts & Exceptions", icon: "/icons/engage.svg", module: "alerts",
    items: [
      { label: "Critical Alerts", href: "/alerts/critical" },
      { label: "API Exceptions", href: "/alerts/api" },
      { label: "Integration Failures", href: "/alerts/integrations" },
      { label: "Allocation Exceptions", href: "/alerts/allocation" },
      { label: "Alert History", href: "/alerts/history" },
    ],
  },
  {
    label: "Administration", icon: "/icons/attendance.svg", module: "admin",
    items: [
      { label: "Users", href: "/admin/users" },
      { label: "Roles & Permissions", href: "/admin/roles" },
      { label: "Organizations", href: "/admin/organizations" },
      { label: "API Settings", href: "/admin/api-settings" },
      { label: "System Settings", href: "/admin/settings" },
      { label: "Audit Logs", href: "/admin/audit-logs" },
    ],
  },
  { label: "Help & Support", icon: "/icons/question.png", module: "dashboard", href: "/help" },
];

/** the catalog permission(s) a sidebar item needs (any of them); items not listed only need read on their module */
export const NAV_PERMS: Record<string, string | string[]> = {
  "/clients/new": "Client.Create", "/clients/credentials": "API.Credential.View",
  "/suppliers/new": "Supplier.Create", "/suppliers/api-configuration": "Supplier.Configure",
  "/projects/new": "Project.Create", "/projects/configuration": "Project.Edit", "/projects/allocation": ["Routing.View", "Project.Edit"],
  "/surveys/new": "Survey.Create", "/surveys/configuration": "Survey.Edit", "/surveys/quotas": "Quota.View", "/surveys/eligibility": ["Survey.Edit", "Routing.View"],
  "/integrations": "API.Integration.View", "/integrations/health": "API.Integration.View", "/integrations/webhooks": "API.Integration.View",
  "/integrations/new": "API.Integration.Create", "/integrations/activity": "API.Logs.View", "/integrations/errors": "API.Logs.View", "/integrations/latency": "API.Logs.View",
  "/integrations/authentication": "API.Credential.View", "/integrations/mapping": "API.Integration.Edit", "/integrations/versions": "API.Integration.View", "/integrations/testing": "API.Integration.View", "/integrations/partner-inventory": "API.Integration.View",
  "/routing/rules": "Routing.View", "/routing/allocation-rules": "Routing.View", "/routing/supplier-allocation": "Routing.View", "/routing/traffic": "Traffic.View", "/routing/history": "Traffic.View",
  "/finance": "Finance.Revenue.View", "/finance/transactions": ["Finance.Revenue.View", "Traffic.View"], "/finance/supplier-payments": "Finance.Payable.View",
  "/finance/client-billing": "Finance.Invoice.View", "/finance/invoices": "Finance.Invoice.View", "/finance/reconciliation": "Finance.Reconcile.View",
  "/reports/api": ["API.Logs.View", "Report.View"], "/reports/finance": "Finance.Revenue.View", "/reports/export": "Report.Export",
  "/admin/users": "User.View", "/admin/roles": "Role.View", "/admin/organizations": ["Client.View", "Supplier.View"],
  "/admin/api-settings": ["Settings.View", "API.Integration.View"], "/admin/settings": "Settings.View", "/admin/audit-logs": "Audit.View",
};
