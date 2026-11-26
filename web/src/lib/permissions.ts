import { CATALOG, actionOf, moduleOf } from "../config/permission-catalog";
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

/** catalog permissions (roles-permissions.php "Module.Action") → the app module they unlock */
const APP_MODULE = new Map(CATALOG.map(([m, , , app]) => [m, app]));
const READ_ONLY_ACTIONS = ["View", "Export"];

export function hasPermission(perms: string[], module: ModuleKey, access: Access = "read") {
  if (perms.includes("*")) return true;
  if (perms.includes(`${module}:write`)) return true; // legacy "module:write" implies read
  if (access === "read" && perms.includes(`${module}:read`)) return true;
  /* any action on the module gives read; anything beyond View / Export gives write */
  return perms.some((p) => APP_MODULE.get(moduleOf(p)) === module && (access === "read" || !READ_ONLY_ACTIONS.includes(actionOf(p))));
}

/** one catalog permission ("Role.Edit"); System Administrator ("*") holds every one */
export const canDo = (perms: string[], perm: string) => perms.includes("*") || perms.includes(perm);
