import "server-only";
import { db, users } from "@/db";
import { integrationStats } from "@/lib/metrics";

/* integration-list.php: the Integration Directory with its filters (?q, type, env, status, health).
   Metrics cover the last 30 days of API logs. */

export const LIST_WINDOW_HOURS = 24 * 30;
/** integrations.status → the original's Active / Testing / Suspended / Inactive */
export const STATUS_LABEL: Record<string, string> = { active: "Active", testing: "Testing", paused: "Suspended", disabled: "Inactive", draft: "Draft", setup: "Setup" };
export const HEALTH_LABEL: Record<string, string> = { healthy: "Healthy", degraded: "Degraded", down: "Down", "not monitored": "Not Monitored" };

export async function loadIntegrationList(sp: Record<string, string | undefined>) {
  const [stats, people] = await Promise.all([integrationStats(LIST_WINDOW_HOURS), db.select({ id: users.id, name: users.name }).from(users)]);
  const all = stats.map((s) => ({ ...s, owner: people.find((p) => p.id === s.ownerId)?.name ?? "—" }));
  const q = sp.q?.trim().toLowerCase();
  const rows = all.filter((r) =>
    (!sp.type || r.type === sp.type) && (!sp.env || r.environment === sp.env) && (!sp.status || r.status === sp.status) && (!sp.health || r.health === sp.health) &&
    (!q || `${r.name} ${r.code} ${r.partner} ${r.partnerCode} ${r.owner}`.toLowerCase().includes(q)));
  return { all, rows };
}
