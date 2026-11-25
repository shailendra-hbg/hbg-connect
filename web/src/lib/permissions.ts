export const MODULES = [
  { key: "dashboard", label: "Dashboard" },
  { key: "clients", label: "Clients" },
  { key: "suppliers", label: "Suppliers" },
  { key: "projects", label: "Projects" },
  { key: "surveys", label: "Surveys" },
  { key: "integrations", label: "API Integrations" },
  { key: "routing", label: "Routing & Allocation" },
  { key: "quality", label: "Quality & Fraud" },
  { key: "finance", label: "Finance" },
  { key: "reports", label: "Reports" },
  { key: "alerts", label: "Alerts & Exceptions" },
  { key: "admin", label: "Administration" },
] as const;

export type ModuleKey = (typeof MODULES)[number]["key"];
export type Access = "read" | "write";

export function hasPermission(perms: string[], module: ModuleKey, access: Access = "read") {
  if (perms.includes("*")) return true;
  if (perms.includes(`${module}:write`)) return true; // write implies read
  return access === "read" && perms.includes(`${module}:read`);
}
