/* users.php: directory constants and the save rules shared by the page and the actions (client-safe). */

export const DEPARTMENTS = ["Technology", "Operations", "Supply", "Quality", "Finance", "Client Partnership", "Management", "QA"] as const;
/** company domains: single sign-on and System Administrator are for these emails only */
export const HBG_DOMAINS = ["hbgknowledge.com", "hbgconnect.test"];
export const LOCK_AFTER = 5, INVITE_DAYS = 7, REVIEW_DAYS = 90, REVIEW_WARN = 14;
export const DEACTIVATE_REASONS = ["Left HBG", "Contract ended", "Moved to a role without platform access", "Security concern", "Other"] as const;
export const USER_FINANCE = [["None", "Hidden (no CPI, cost, margin or invoices)"], ["View", "View only"], ["Full", "View, edit and approve"]] as const;

export type Scope = "*" | number[];
export type RoleGrant = { roleId: number; from: string; until: string };
export type UserForm = {
  name: string; email: string; department: string; team: string; managerId: number | null; auth: "SSO" | "Password"; mfa: boolean;
  roles: RoleGrant[]; clients: Scope; suppliers: Scope; projects: Scope; finance: string;
};

export const isHbgEmail = (email: string) => HBG_DOMAINS.some((d) => email.toLowerCase().endsWith(`@${d}`));
export const liveGrant = (g: RoleGrant, today: string) => g.from <= today && (!g.until || g.until >= today);

/** users.php validate(): returns field errors (key "form" for the rest) */
export function userErrors(f: UserForm, roleName: (id: number) => string | undefined): Record<string, string> {
  const e: Record<string, string> = {};
  const has = (n: string) => f.roles.some((g) => roleName(g.roleId) === n);
  if (!f.name.trim()) e.name = "Enter the person's name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Enter a valid email.";
  else if (f.auth === "SSO" && !isHbgEmail(f.email)) e.auth = "Single sign-on works only for HBG emails. Use email and password for external users.";
  if (!f.roles.length) e.roles = "Give the user at least one role.";
  else if (f.roles.some((g) => !g.from || (g.until && g.until < g.from))) e.roles = "Each role needs a start date, and Until must be after From.";
  if (has("System Administrator") && f.auth === "Password" && !f.mfa) e.mfa = "System Administrators must use single sign-on or MFA.";
  if (has("System Administrator") && !isHbgEmail(f.email)) e.roles = "System Administrator is only for HBG staff.";
  if (has("Finance User") && f.finance !== "Full") e.finance = 'Finance User needs "View, edit and approve" on financial data.';
  if (has("QA / UAT") && f.roles.length === 1 && f.finance !== "None") e.finance = "QA / UAT on its own should not see financial data. Set to Hidden.";
  if (f.clients !== "*" && !f.clients.length && (has("Project Manager") || has("Client Partnership"))) e.clients = "Project Managers and Client Partnership need at least one client.";
  return e;
}
