"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, users } from "@/db";
import { startSession, endSession, getCurrentUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { getSettings } from "@/lib/settings";

export type LoginState = { error?: string } | undefined;

const schema = z.object({ email: z.email(), password: z.string().min(1), next: z.string().optional() });

export async function login(_: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Enter your email and password." };
  const { email, password, next } = parsed.data;

  const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  // compare even when the user is missing to keep timing similar
  const ok = await bcrypt.compare(password, user?.passwordHash ?? "$2b$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv");
  if (user?.status === "locked") return { error: "This account is locked after too many failed sign-ins. Contact an administrator." };
  if (!user || !ok) {
    /* an account locks after the System Settings number of failed sign-ins */
    if (user && user.status === "active") {
      const limit = Number((await getSettings(["lock_after"])).lock_after) || 5;
      const failed = user.failedLogins + 1;
      await db.update(users).set({ failedLogins: failed, ...(failed >= limit ? { status: "locked", statusNote: `Locked after ${limit} failed sign-ins` } : {}) }).where(eq(users.id, user.id));
      await audit(null, failed >= limit ? "locked" : "login_failed", "user", user.id, `Failed sign-in ${failed} of ${limit} (wrong password)${failed >= limit ? ". Account locked." : ""}`);
    }
    return { error: "Invalid email or password." };
  }
  if (user.status !== "active") return { error: user.status === "invited" ? "Accept your invite email to finish setting up your account." : "This account is inactive. Contact an administrator." };

  await db.update(users).set({ lastLoginAt: new Date(), failedLogins: 0 }).where(eq(users.id, user.id));
  await startSession(user.id, user.sessionVersion);
  await audit(user.id, "login", "user", user.id, `${user.name} signed in`);
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  redirect(safeNext);
}

export async function logout() {
  const user = await getCurrentUser();
  if (user) await audit(user.id, "logout", "user", user.id, `${user.name} signed out`);
  await endSession();
  redirect("/login");
}
