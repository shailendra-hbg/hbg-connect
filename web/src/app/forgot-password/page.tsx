"use client";

/* forgotpassword.php: email → 6-digit OTP → new password. UI only for now: no OTP email is sent
   and the password is not changed yet. */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AuthError, AuthInput, AuthShell, AuthSubmit, AuthTitle, BackToLogin, OtpInput } from "@/components/auth";

type Step = "email" | "otp" | "password";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (!f.reportValidity()) return;
    if (step === "email") { setStep("otp"); return; }
    if (step === "otp") {
      if (otp.length !== 6) { setError("Please enter the 6-digit OTP."); return; }
      setError(""); setStep("password"); return;
    }
    const fd = new FormData(f);
    if (fd.get("password") !== fd.get("confirm_password")) { setError("Passwords do not match."); return; }
    toast.info("Password reset is not connected yet. Please ask an administrator to reset it.");
    router.push("/login");
  };

  return (
    <AuthShell prompt="Don’t have an account?" linkLabel="Sign up" linkHref="/signup">
      <form onSubmit={onSubmit} autoComplete="off">
        {step === "email" && (
          <>
            <AuthTitle title="We’ve Got You Covered!" sub="We’ll email you a link to reset your password." />
            <AuthInput icon="email" type="email" name="email" placeholder="Email ID" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <AuthSubmit>Send OTP</AuthSubmit>
            <BackToLogin />
          </>
        )}

        {step === "otp" && (
          <>
            <AuthTitle title="Verify Your Email" sub="Enter the 6-digit OTP sent to your email." />
            <p className="mb-5 text-xs text-[#f8f9fa]">OTP sent to <strong>{email}</strong></p>
            <OtpInput value={otp} onChange={(v) => { setOtp(v); setError(""); }} />
            <AuthError>{error}</AuthError>
            <AuthSubmit>Verify OTP</AuthSubmit>
            <div className="mt-4">
              <button type="button" className="py-2 text-xs text-[#f8f9fa] hover:underline" onClick={() => { setStep("email"); setOtp(""); setError(""); }}>Change Email</button>
            </div>
          </>
        )}

        {step === "password" && (
          <>
            <AuthTitle title="Create New Password" sub="Enter your new password below." />
            <AuthInput icon="pass" type="password" name="password" placeholder="New Password" minLength={8} required autoFocus />
            <AuthInput icon="pass" type="password" name="confirm_password" placeholder="Confirm Password" minLength={8} required />
            <AuthError>{error}</AuthError>
            <AuthSubmit>Reset Password</AuthSubmit>
            <BackToLogin />
          </>
        )}
      </form>
    </AuthShell>
  );
}
