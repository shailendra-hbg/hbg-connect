"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, users } from "@/db";
import { startSession, endSession, getCurrentUser } from "@/lib/auth";
import { audit } from "@/lib/audit";

export type LoginState = { error?: string } | undefined;

const schema = z.object({ email: z.email(), password: z.string().min(1), next: z.string().optional() });

export async function login(_: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Enter your email and password." };
  const { email, password, next } = parsed.data;

  const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  // compare even when the user is missing to keep timing similar
  const ok = await bcrypt.compare(password, user?.passwordHash ?? "$2b$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv");
  if (!user || !ok) return { error: "Invalid email or password." };
  if (user.status !== "active") return { error: "This account is inactive. Contact an administrator." };

  await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));
  await startSession(user.id);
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
