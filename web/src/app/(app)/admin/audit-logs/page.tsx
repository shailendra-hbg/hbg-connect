import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { desc, eq, gte } from "drizzle-orm";
import { db, auditLogs, clients, integrations, organizations, projects, roles, suppliers, surveys, users } from "@/db";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { verifyChain } from "@/lib/audit-chain";
import { SENSITIVE, categoryOf, reasonOf } from "@/config/audit";
import { PageHeader } from "@/components/page-header";
import { AuditView } from "./audit-view";

export const metadata: Metadata = { title: "Audit Logs" };
const DAY = 86_400_000;

/* audit-logs.php: the last 120 days of audit entries (the longest period filter); older ones stay in the table */
export default async function AuditLogsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const me = await requirePermission("admin");
  if (!canDo(me.permissions, "Audit.View")) redirect("/forbidden");
  const sp = flat(await searchParams);
  const since = new Date(new Date().setHours(0, 0, 0, 0) - 119 * DAY);
  const [rows, chain, ...names] = await Promise.all([
    db.select({ a: auditLogs, who: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id)).where(gte(auditLogs.createdAt, since)).orderBy(desc(auditLogs.id)),
    verifyChain(db),
    db.select({ id: users.id, name: users.name }).from(users), db.select({ id: roles.id, name: roles.name }).from(roles),
    db.select({ id: organizations.id, name: organizations.name }).from(organizations), db.select({ id: clients.id, name: clients.name }).from(clients),
    db.select({ id: suppliers.id, name: suppliers.name }).from(suppliers), db.select({ id: projects.id, name: projects.name }).from(projects),
    db.select({ id: surveys.id, name: surveys.name }).from(surveys), db.select({ id: integrations.id, name: integrations.name }).from(integrations),
  ]);
  const types = ["user", "role", "organization", "client", "supplier", "project", "survey", "integration"];
  const lookup = new Map(types.flatMap((t, i) => names[i].map((n) => [`${t}:${n.id}`, n.name] as const)));
  return (
    <>
      <PageHeader title="Audit Logs" description="Every change to users, settings, partners, pricing and alerts. Kept for 7 years." crumbs={[{ label: "Administration" }, { label: "Audit Logs" }]} />
      <AuditView
        today={new Date().setHours(0, 0, 0, 0)} chain={chain} canExport={canDo(me.permissions, "Audit.Export")} initialEntity={sp.entity ?? ""}
        rows={rows.map(({ a, who }) => {
          const category = categoryOf(a.entityType, a.action, a.summary);
          return {
            id: a.id, at: a.createdAt.toISOString(), who: who ?? "System", system: !a.userId, category, sensitive: SENSITIVE.includes(category),
            entityType: a.entityType, entityId: a.entityId, entityName: a.entityId != null ? lookup.get(`${a.entityType}:${a.entityId}`) ?? `#${a.entityId}` : "—",
            action: a.action, summary: a.summary, previous: a.previousValue, next: a.newValue, reason: reasonOf(a.summary), ip: a.ipAddress ?? "", hash: a.hash ?? "", prevHash: a.prevHash ?? "",
          };
        })}
      />
    </>
  );
}
