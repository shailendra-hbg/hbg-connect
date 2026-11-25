"use client";

/* signup.php: name + email → 6-digit OTP → password. UI only for now: no email is sent and no
   account is created yet (the original page also only switches steps in the browser). */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AuthError, AuthInput, AuthShell, AuthSubmit, AuthTitle, OtpInput } from "@/components/auth";

type Step = "email" | "otp" | "password";

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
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
    toast.info("Sign-up is not connected yet. Please ask an administrator for an account.");
    router.push("/login");
  };

  return (
    <AuthShell prompt="Already have an account?" linkLabel="Log in" linkHref="/login">
      <AuthTitle title="Create an account" />
      <form onSubmit={onSubmit} autoComplete="off" noValidate={false}>
        {/* step 1 stays mounted (hidden) so its values are kept, like the original */}
        <div hidden={step !== "email"}>
          <AuthInput icon="user" name="full_name" placeholder="Full name" required={step === "email"} />
          <AuthInput icon="email" type="email" name="email" placeholder="Sign up with email" required={step === "email"} />
          <AuthSubmit>Verify Email</AuthSubmit>
        </div>

        {step === "otp" && (
          <div>
            <div className="mb-4">
              <h5 className="mb-2 text-[16px] font-semibold text-white">Enter verification code</h5>
              <p className="text-xs text-[#f8f9fa]">Enter the 6-digit OTP sent to your email.</p>
            </div>
            <OtpInput value={otp} onChange={(v) => { setOtp(v); setError(""); }} />
            <AuthError>{error}</AuthError>
            <AuthSubmit>Verify OTP</AuthSubmit>
            <div className="mt-4">
              <button type="button" className="auth-link py-2 text-xs font-normal" onClick={() => { setStep("email"); setOtp(""); setError(""); }}>Change email</button>
            </div>
          </div>
        )}

        {step === "password" && (
          <div>
            <div className="mb-4">
              <h5 className="mb-2 text-[16px] font-semibold text-white">Create your password</h5>
              <p className="text-xs text-[#f8f9fa]">Set a password for your HBG Connect account.</p>
            </div>
            <AuthInput icon="pass" type="password" name="password" placeholder="Password" minLength={8} required autoFocus />
            <AuthInput icon="pass" type="password" name="confirm_password" placeholder="Confirm password" minLength={8} required />
            <AuthError>{error}</AuthError>
            <AuthSubmit>Create Account</AuthSubmit>
          </div>
        )}
      </form>
    </AuthShell>
  );
}
