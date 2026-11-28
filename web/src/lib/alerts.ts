import "server-only";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db, alertEvents, alertRules, alerts, clients, integrations, roles, suppliers, surveys, userRoles, users } from "@/db";
import { TEAM_OF_ROLE, alertRef } from "@/config/alerts";

/* critical-alerts.php: Alert Center data (entities, owners with their team, activity) */

type Sp = Record<string, string | undefined>;
export type AlertRow = Awaited<ReturnType<typeof loadAlerts>>["rows"][number];

export async function ownersWithTeams() {
  const rows = await db.select({ id: users.id, name: users.name, email: users.email, status: users.status, role: roles.name }).from(users)
    .leftJoin(userRoles, eq(userRoles.userId, users.id)).leftJoin(roles, eq(roles.id, userRoles.roleId)).orderBy(asc(users.name));
  const map = new Map<number, { id: number; name: string; email: string; active: boolean; team: string }>();
  for (const r of rows) if (!map.has(r.id) || (r.role && TEAM_OF_ROLE[r.role] && map.get(r.id)!.team === "—")) map.set(r.id, { id: r.id, name: r.name, email: r.email, active: r.status === "active", team: (r.role && TEAM_OF_ROLE[r.role]) || "—" });
  return [...map.values()];
}

/** entity name, reference and page for each alert entity */
async function entities(list: { entityType: string | null; entityId: number | null }[]) {
  const ids = (t: string) => [...new Set(list.filter((a) => a.entityType === t && a.entityId).map((a) => a.entityId!))];
  const [i, s, sup, c] = await Promise.all([
    ids("integration").length ? db.select({ id: integrations.id, name: integrations.name, code: integrations.code }).from(integrations).where(inArray(integrations.id, ids("integration"))) : [],
    ids("survey").length ? db.select({ id: surveys.id, name: surveys.name, code: surveys.code }).from(surveys).where(inArray(surveys.id, ids("survey"))) : [],
    ids("supplier").length ? db.select({ id: suppliers.id, name: suppliers.name, code: suppliers.code }).from(suppliers).where(inArray(suppliers.id, ids("supplier"))) : [],
    ids("client").length ? db.select({ id: clients.id, name: clients.name, code: clients.code }).from(clients).where(inArray(clients.id, ids("client"))) : [],
  ]);
  const href: Record<string, (id: number) => string> = { integration: (id) => `/integrations/health?id=${id}`, survey: (id) => `/surveys/${id}`, supplier: (id) => `/suppliers/${id}`, client: (id) => `/clients/${id}` };
  const by: Record<string, { id: number; name: string; code: string }[]> = { integration: i, survey: s, supplier: sup, client: c };
  return (type: string | null, id: number | null) => {
    const e = type && id ? by[type]?.find((x) => x.id === id) : undefined;
    return e ? { name: e.name, ref: e.code, link: href[type!](id!) } : { name: type ? `${type} #${id ?? "—"}` : "Platform", ref: "—", link: null as string | null };
  };
}

export async function loadAlerts(sp: Sp, scope?: { categories?: string[] }) {
  const [rows, owners, rules] = await Promise.all([
    db.select().from(alerts).where(scope?.categories ? inArray(alerts.category, scope.categories) : undefined).orderBy(desc(alerts.createdAt)),
    ownersWithTeams(),
    db.select({ id: alertRules.id, name: alertRules.name, channels: alertRules.channels }).from(alertRules),
  ]);
  const entityOf = await entities(rows);
  const owner = new Map(owners.map((o) => [o.id, o]));
  const rule = new Map(rules.map((r) => [r.id, r]));
  const week = Date.now() - 7 * 86_400_000;
  const status = sp.status || "active";
  const SEV = ["critical", "high", "medium", "low"];
  const all = rows.map((a) => {
    const e = entityOf(a.entityType, a.entityId), r = a.ruleId ? rule.get(a.ruleId) : undefined, o = a.ownerId ? owner.get(a.ownerId) : undefined;
    return {
      id: a.id, ref: alertRef(a.id), severity: a.severity, type: a.alertType, category: a.category, rule: r?.name ?? a.category.replace(/_/g, " "), channels: r?.channels ?? ["In-app"],
      title: a.title, message: a.message, entity: e.name, entityRef: e.ref, link: e.link, raised: a.createdAt, ownerId: a.ownerId, owner: o?.name ?? "Unassigned", team: o?.team ?? "—",
      status: a.status, ackBy: a.acknowledgedBy ? owner.get(a.acknowledgedBy)?.name ?? "—" : null, ackAt: a.acknowledgedAt,
      resolvedBy: a.resolvedAt ? (a.resolvedBy ? owner.get(a.resolvedBy)?.name ?? "—" : "System") : null, resolvedAt: a.resolvedAt, resolution: a.resolutionNote, escalations: a.escalations,
    };
  });
  const list = all.filter((a) => {
    if (status === "active" ? a.status === "resolved" : status === "resolved7" ? a.status !== "resolved" || !a.resolvedAt || a.resolvedAt.getTime() < week : status !== "all" && a.status !== status) return false;
    return (!sp.severity || a.severity === sp.severity) && (!sp.type || a.type === sp.type) && (!sp.owner || String(a.ownerId) === sp.owner);
  }).sort((x, y) => (x.status === "resolved" ? 4 : 0) + SEV.indexOf(x.severity) - ((y.status === "resolved" ? 4 : 0) + SEV.indexOf(y.severity)) || y.raised.getTime() - x.raised.getTime());

  const events = list.length ? await db.select().from(alertEvents).where(inArray(alertEvents.alertId, list.map((a) => a.id))).orderBy(asc(alertEvents.createdAt)) : [];
  const activity = (a: (typeof all)[number]) => [
    { at: a.raised, by: "System", note: `Raised by the rule "${a.rule}". ${a.team !== "—" ? a.team : a.owner} notified ${a.channels.join(" and ").toLowerCase()}.` },
    ...(a.ackAt ? [{ at: a.ackAt, by: a.ackBy ?? "—", note: "Acknowledged" }] : []),
    ...events.filter((e) => e.alertId === a.id).map((e) => ({ at: e.createdAt, by: e.userId ? owner.get(e.userId)?.name ?? "—" : "System", note: e.note })),
    ...(a.resolvedAt ? [{ at: a.resolvedAt, by: a.resolvedBy ?? "System", note: `Resolved: ${a.resolution ?? ""}` }] : []),
  ].sort((x, y) => x.at.getTime() - y.at.getTime());

  const active = all.filter((a) => a.status !== "resolved");
  return {
    rows: list.map((a) => ({ ...a, activity: activity(a) })),
    owners: owners.filter((o) => o.active).map((o) => ({ id: o.id, name: o.name, team: o.team })),
    kpi: {
      critical: active.filter((a) => a.severity === "critical").length, high: active.filter((a) => a.severity === "high").length,
      notAck: all.filter((a) => a.status === "open").length, resolved7: all.filter((a) => a.status === "resolved" && a.resolvedAt && a.resolvedAt.getTime() >= week).length,
    },
  };
}
