import type { Metadata } from "next";
import { and, eq, gt } from "drizzle-orm";
import { db, users } from "@/db";
import { AuthShell, AuthTitle, BackToLogin } from "@/components/auth";
import { getSettings } from "@/lib/settings";
import { tokenHash } from "@/lib/user-mail";
import { AcceptForm } from "./accept-form";

export const metadata: Metadata = { title: "Set your password" };

/* the page an invite or password-reset email links to */
export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [u] = await db.select({ name: users.name, email: users.email, purpose: users.actionTokenPurpose, status: users.status }).from(users)
    .where(and(eq(users.actionTokenHash, tokenHash(token)), gt(users.actionTokenExpires, new Date())));
  const { password_min_length } = await getSettings(["password_min_length"]);
  return (
    <AuthShell prompt="Already set up?" linkLabel="Log in" linkHref="/login">
      {!u || u.status === "inactive" ? <>
        <AuthTitle title="Link expired" sub="This link has expired or was already used. Ask an administrator for a new one." />
        <BackToLogin />
      </> : <>
        <AuthTitle title={u.purpose === "invite" ? `Welcome, ${u.name}` : "Reset your password"} sub={`${u.email} · choose a password of at least ${password_min_length} characters`} />
        <AcceptForm token={token} label={u.purpose === "invite" ? "Accept invite" : "Reset password"} />
      </>}
    </AuthShell>
  );
}
