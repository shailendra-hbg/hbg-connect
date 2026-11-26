import type { Metadata } from "next";
import { asc, desc, eq } from "drizzle-orm";
import { db, auditLogs, roles, userRoles, users } from "@/db";
import { toDateInput } from "@/lib/utils";
import { liveGrant } from "@/config/users";
import { requirePermission } from "@/lib/auth";
import { redirect } from "next/navigation";
import { canDo } from "@/lib/permissions";
import { permsOf } from "@/config/permission-catalog";
import { PageHeader } from "@/components/page-header";
import { RolesView } from "./roles-view";

export const metadata: Metadata = { title: "Roles & Permissions" };

export default async function RolesPage() {
  const user = await requirePermission("admin");
  if (!canDo(user.permissions, "Role.View")) redirect("/forbidden");
  const [roleRows, userRows, history, grants] = await Promise.all([
    db.select({ r: roles, by: users.name }).from(roles).leftJoin(users, eq(roles.updatedBy, users.id)).orderBy(asc(roles.id)),
    db.select({ id: users.id, name: users.name, email: users.email, department: users.department, roleId: users.roleId, status: users.status, createdAt: users.createdAt }).from(users).orderBy(asc(users.name)),
    db.select({ a: auditLogs, by: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id)).where(eq(auditLogs.entityType, "role")).orderBy(desc(auditLogs.createdAt), desc(auditLogs.id)),
    db.select().from(userRoles),
  ]);
  const today = toDateInput(new Date());
  /* a user holds every role granted in user_roles; "live" ones count today */
  const grantsOf = (uid: number) => grants.filter((g) => g.userId === uid).map((g) => ({ roleId: g.roleId, from: toDateInput(g.fromDate), until: toDateInput(g.untilDate) }));
  return (
    <>
      <PageHeader title="Roles & Permissions" description="What each role can do across HBG Connect." crumbs={[{ label: "Administration" }, { label: "Roles & Permissions" }]} />
      <RolesView
        canEdit={canDo(user.permissions, "Role.Edit")}
        roles={roleRows.map(({ r, by }) => ({
          id: r.id, name: r.name, code: r.code ?? "", description: r.description ?? "", type: r.type as "System" | "Custom", status: r.status as "Active" | "Inactive",
          perms: permsOf(r.permissions as string[]), finance: r.defaultFinance, review: r.reviewDays, mfa: r.mfaRequired,
          changedAt: r.updatedAt.toISOString(), changedBy: by ?? "System",
        }))}
        users={userRows.map((u) => ({ ...u, createdAt: u.createdAt.toISOString(), grants: grantsOf(u.id), roleIds: grantsOf(u.id).filter((g) => liveGrant(g, today)).map((g) => g.roleId) }))}
        history={history.map(({ a, by }) => ({ roleId: a.entityId!, at: a.createdAt.toISOString(), by: by ?? "System", text: a.summary }))}
      />
    </>
  );
}
