import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { db, users } from "@/db";
import { getSettings } from "@/lib/settings";
import { mailLayout, sendMail, type MailResult } from "@/lib/mail";

export const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex");
const appUrl = () => (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");

/** issue a one-time link (only its hash is stored) and email it; invites last the System Settings invite days, resets 1 hour */
export async function emailUserLink(user: { id: number; name: string; email: string }, purpose: "invite" | "reset"): Promise<MailResult> {
  const token = randomBytes(32).toString("base64url");
  const { invite_days, platform_name } = await getSettings(["invite_days", "platform_name"]);
  const hours = purpose === "invite" ? (Number(invite_days) || 7) * 24 : 1;
  await db.update(users).set({ actionTokenHash: tokenHash(token), actionTokenPurpose: purpose, actionTokenExpires: new Date(Date.now() + hours * 3_600_000) }).where(eq(users.id, user.id));
  const link = `${appUrl()}/invite/${token}`;
  const name = platform_name || "HBG Connect";
  const firstName = user.name.trim().split(/\s+/)[0] || user.name;
  return purpose === "invite"
    ? sendMail(user.email, `You're invited to ${name}`, mailLayout({ firstName, heading: `You're invited to ${name}`, intro: `An administrator has given you access to ${name}. Set your password to finish setting up your account.`, button: "Accept invite", link, footer: `This invite is valid for ${hours / 24} days. If you weren't expecting it, you can ignore this email.` }))
    : sendMail(user.email, `Reset your ${name} password`, mailLayout({ firstName, heading: "Reset your password", intro: `Use the button below to choose a new password for ${name}.`, button: "Reset password", link, footer: "This link is valid for 1 hour. If you didn't ask for a reset, you can ignore this email." }));
}
