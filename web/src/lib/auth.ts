import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gte, isNull, lte, or, sql } from "drizzle-orm";
import { db, users, roles, userRoles } from "@/db";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, signSession, verifySession } from "./session";
import { hasPermission, type Access, type ModuleKey } from "./permissions";
import { getSettings } from "./settings";

export type CurrentUser = {
  id: number;
  name: string;
  email: string;
  role: string;
  permissions: string[];
};

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const store = await cookies();
  const session = await verifySession(store.get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const [row] = await db
    .select({ id: users.id, name: users.name, email: users.email, status: users.status, sv: users.sessionVersion, role: roles.name, permissions: roles.permissions })
    .from(users)
    .innerJoin(roles, eq(users.roleId, roles.id))
    .where(eq(users.id, session.uid))
    .limit(1);
  if (!row || row.status !== "active" || (session.sv ?? 1) !== row.sv) return null;
  /* every live, active role the user holds (users.php Roles tab); the primary role is the fallback */
  const live = await db.select({ name: roles.name, permissions: roles.permissions }).from(userRoles).innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(and(eq(userRoles.userId, row.id), eq(roles.status, "Active"), lte(userRoles.fromDate, sql`curdate()`), or(isNull(userRoles.untilDate), gte(userRoles.untilDate, sql`curdate()`))));
  const permissions = live.length ? [...new Set(live.flatMap((r) => r.permissions))] : row.permissions;
  return { id: row.id, name: row.name, email: row.email, role: live.map((r) => r.name).join(", ") || row.role, permissions };
});

export async function requireUser() {
  const user = await getCurrentUser();
  /* a signed cookie the app no longer accepts goes to /login?expired so the proxy clears it (no redirect loop) */
  if (!user) redirect((await cookies()).get(SESSION_COOKIE) ? "/login?expired=1" : "/login");
  return user;
}

/** Use in pages: redirects to /forbidden when the user lacks access. */
export async function requirePermission(module: ModuleKey, access: Access = "read") {
  const user = await requireUser();
  if (!hasPermission(user.permissions, module, access)) redirect("/forbidden");
  return user;
}

/** Use in server actions: throws instead of redirecting. */
export async function assertPermission(module: ModuleKey, access: Access = "write") {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not signed in");
  if (!hasPermission(user.permissions, module, access)) throw new Error("You don't have permission to do that");
  return user;
}

export async function startSession(uid: number, sv = 1) {
  /* System Settings: Longest session (hours) */
  const { session_hours } = await getSettings(["session_hours"]);
  const ttl = (Number(session_hours) || SESSION_TTL_SECONDS / 3600) * 3600;
  const token = await signSession({ uid, sv }, ttl);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ttl,
  });
}

export async function endSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
