"use server";

/* Accept invite / reset password from the emailed one-time link: set a password and (for an invite) activate. */

import bcrypt from "bcryptjs";
import { and, eq, gt } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db, users } from "@/db";
import { audit } from "@/lib/audit";
import { getSettings } from "@/lib/settings";
import { tokenHash } from "@/lib/user-mail";

export type AcceptState = { error?: string } | undefined;

export async function acceptLink(token: string, _: AcceptState, fd: FormData): Promise<AcceptState> {
  const password = String(fd.get("password") ?? ""), confirm = String(fd.get("confirm") ?? "");
  const [u] = await db.select().from(users).where(and(eq(users.actionTokenHash, tokenHash(token)), gt(users.actionTokenExpires, new Date())));
  if (!u || u.status === "inactive") return { error: "This link has expired or was already used. Ask an administrator for a new one." };
  const min = Number((await getSettings(["password_min_length"])).password_min_length) || 12;
  if (password.length < min) return { error: `Use at least ${min} characters.` };
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return { error: "Use letters and numbers." };
  if (password !== confirm) return { error: "The two passwords do not match." };
  const invite = u.actionTokenPurpose === "invite";
  await db.update(users).set({
    passwordHash: await bcrypt.hash(password, 10), passwordChangedAt: new Date(), failedLogins: 0, actionTokenHash: null, actionTokenPurpose: null, actionTokenExpires: null,
    sessionVersion: u.sessionVersion + 1, ...(invite || u.status === "locked" ? { status: "active", statusNote: null } : {}),
  }).where(eq(users.id, u.id));
  await audit(u.id, invite ? "invite_accepted" : "password_reset", "user", u.id, invite ? `${u.name} accepted the invite and set a password` : `${u.name} reset their password from the emailed link`);
  redirect("/login?done=" + (invite ? "invite" : "reset"));
}
