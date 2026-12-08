"use client";

/* forgotpassword.php: email → a one-time link that opens /invite/[token] to set the new password. */

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { AuthInput, AuthShell, AuthSubmit, AuthTitle, BackToLogin } from "@/components/auth";
import { requestReset } from "./actions";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, start] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    start(async () => {
      try { await requestReset(email); setSent(true); }
      catch { toast.error("Could not send the link. Please try again."); }
    });
  };

  return (
    <AuthShell prompt="Don’t have an account?" linkLabel="Sign up" linkHref="/signup">
      <form onSubmit={onSubmit} autoComplete="off">
        {sent ? (
          <>
            <AuthTitle title="Check Your Email" sub="The link is valid for 1 hour." />
            <p className="mb-5 text-xs text-[#f8f9fa]">If an account exists for <strong>{email}</strong>, a reset link has been sent to it.</p>
          </>
        ) : (
          <>
            <AuthTitle title="We’ve Got You Covered!" sub="We’ll email you a link to reset your password." />
            <AuthInput icon="email" type="email" name="email" placeholder="Email ID" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <AuthSubmit>{pending ? "Sending..." : "Send Reset Link"}</AuthSubmit>
          </>
        )}
        <BackToLogin />
      </form>
    </AuthShell>
  );
}
