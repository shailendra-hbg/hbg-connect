import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { and, asc, desc, eq, ne } from "drizzle-orm";
import { db, alerts, auditLogs, clients, projects, roles, suppliers, userRoles, users } from "@/db";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { toDateInput } from "@/lib/utils";
import { PRIV_PERMS, permsOf } from "@/config/permission-catalog";
import { PageHeader } from "@/components/page-header";
import { UsersView } from "./users-view";

export const metadata: Metadata = { title: "Users" };
const ymd = (d: Date | null) => toDateInput(d);

export default async function UsersPage({ searchParams }: { searchParams: Promise<SP> }) {
  const me = await requirePermission("admin");
  if (!canDo(me.permissions, "User.View")) redirect("/forbidden");
  const [sp, userRows, grants, roleRows, clientRows, supplierRows, projectRows, logs, openAlerts] = await Promise.all([
    searchParams.then(flat),
    db.select().from(users).orderBy(asc(users.name)),
    db.select().from(userRoles),
    db.select({ id: roles.id, name: roles.name, status: roles.status, permissions: roles.permissions, finance: roles.defaultFinance }).from(roles).orderBy(asc(roles.id)),
    db.select({ id: clients.id, name: clients.name }).from(clients).orderBy(asc(clients.name)),
    db.select({ id: suppliers.id, name: suppliers.name }).from(suppliers).orderBy(asc(suppliers.name)),
    db.select({ id: projects.id, name: projects.name, code: projects.code }).from(projects).orderBy(desc(projects.id)),
    db.select({ a: auditLogs, by: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id)).where(eq(auditLogs.entityType, "user")).orderBy(desc(auditLogs.createdAt), desc(auditLogs.id)).limit(1000),
    db.select({ id: alerts.id, title: alerts.title, ownerId: alerts.ownerId }).from(alerts).where(and(ne(alerts.status, "resolved"))),
  ]);
  return (
    <>
      <PageHeader title="Users" description="Internal users, roles and data access." crumbs={[{ label: "Administration" }, { label: "Users" }]} />
      <UsersView
        meId={me.id} today={ymd(new Date())}
        can={{ create: canDo(me.permissions, "User.Create"), edit: canDo(me.permissions, "User.Edit"), deactivate: canDo(me.permissions, "User.Deactivate"), administer: canDo(me.permissions, "User.Administer") }}
        initial={{ role: sp.role ?? "", id: Number(sp.id) || null }}
        users={userRows.map((u) => ({
          id: u.id, name: u.name, email: u.email, department: u.department ?? "", team: u.team ?? "", managerId: u.managerId, status: u.status, auth: u.authMethod as "SSO" | "Password",
          mfa: u.mfaEnabled, failed: u.failedLogins, last: u.lastLoginAt?.toISOString() ?? null, created: u.createdAt.toISOString(), invited: u.invitedAt?.toISOString() ?? null,
          review: ymd(u.reviewDue), note: u.statusNote ?? "", pwd: u.passwordChangedAt?.toISOString() ?? null,
          clients: u.dataClients ?? "*", suppliers: u.dataSuppliers ?? "*", projects: u.dataProjects ?? "*", finance: u.financeAccess,
          roles: grants.filter((g) => g.userId === u.id).map((g) => ({ roleId: g.roleId, from: ymd(g.fromDate), until: ymd(g.untilDate) })),
        }))}
        roles={roleRows.map((r) => ({ id: r.id, name: r.name, status: r.status, finance: r.finance, privileged: permsOf(r.permissions).some((p) => PRIV_PERMS.includes(p)) }))}
        clients={clientRows} suppliers={supplierRows} projects={projectRows.map((p) => ({ id: p.id, name: `${p.code} · ${p.name}` }))}
        logs={logs.map(({ a, by }) => ({ userId: a.entityId!, at: a.createdAt.toISOString(), by: by ?? "System", text: a.summary }))}
        alerts={openAlerts}
      />
    </>
  );
}
