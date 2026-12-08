"use server";

/* Emails the one-time reset link that /invite/[token] accepts. The answer is the same whether or not the account exists. */

import { eq } from "drizzle-orm";
import { after } from "next/server";
import { z } from "zod";
import { db, users } from "@/db";
import { audit } from "@/lib/audit";
import { emailUserLink } from "@/lib/user-mail";

export async function requestReset(email: string) {
  const parsed = z.email().safeParse(email);
  if (!parsed.success) return;
  const [u] = await db.select().from(users).where(eq(users.email, parsed.data.toLowerCase())).limit(1);
  /* locked, invited and inactive accounts stay with an administrator */
  if (!u || u.status !== "active") return;
  /* one mail per 5 minutes: a reset link lasts 1 hour, so more than 55 minutes left means it was just sent */
  if (u.actionTokenPurpose === "reset" && u.actionTokenExpires && u.actionTokenExpires.getTime() - Date.now() > 55 * 60_000) return;
  /* sent after the response, so its timing does not reveal that the account exists */
  after(async () => {
    const sent = await emailUserLink(u, "reset");
    if (!sent.ok) console.error(`Password reset email for user ${u.id} failed: ${sent.error}`);
    await audit(null, "password_reset_requested", "user", u.id, sent.ok ? "Reset link emailed from Forgot Password" : `Reset email failed: ${sent.error}`);
  });
}
