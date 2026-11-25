import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, users, roles } from "@/db";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, signSession, verifySession } from "./session";
import { hasPermission, type Access, type ModuleKey } from "./permissions";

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
    .select({ id: users.id, name: users.name, email: users.email, status: users.status, role: roles.name, permissions: roles.permissions })
    .from(users)
    .innerJoin(roles, eq(users.roleId, roles.id))
    .where(eq(users.id, session.uid))
    .limit(1);
  if (!row || row.status !== "active") return null;
  return { id: row.id, name: row.name, email: row.email, role: row.role, permissions: row.permissions };
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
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

export async function startSession(uid: number) {
  const token = await signSession({ uid });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function endSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
