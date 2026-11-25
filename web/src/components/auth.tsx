"use client";

/* Shared pieces of the three auth pages (index.php, signup.php, forgotpassword.php):
   navy page with the faded grid, top bar with logo + "Sign up / Log in" link, the glass card,
   icon inputs with the eye toggle, the 6-box OTP input and the gold submit button. */

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";

export function AuthShell({ prompt, linkLabel, linkHref, children }: { prompt: string; linkLabel: string; linkHref: string; children: React.ReactNode }) {
  return (
    <div className="relative h-screen min-h-[600px] bg-primary">
      <div className="auth-fx" aria-hidden="true"><div /></div>
      {/* .header_login */}
      <div className="absolute z-10 w-full py-5">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-[7.5px]">
          <Link href="/login"><Image src="/logo.png" alt="HBG Connect" width={200} height={42} priority className="h-auto w-[120px] sm:w-[200px]" /></Link>
          <div>
            <span className="mr-2 hidden text-[15px] text-white sm:inline">{prompt}</span>
            <Link href={linkHref} className="inline-block rounded-[30px] border border-[#f8f9fa] px-[13px] py-1.5 text-xs leading-[18px] text-[#f8f9fa] transition-colors hover:bg-[#f8f9fa] hover:text-[#1f2d3d]">
              {linkLabel}
            </Link>
          </div>
        </div>
      </div>
      {/* .login_box */}
      <div className="flex h-full w-full items-center justify-center px-4 text-center">
        <div className="auth-card">{children}</div>
      </div>
    </div>
  );
}

export function AuthTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="auth-title">
      <h2>{title}{sub && <span>{sub}</span>}</h2>
    </div>
  );
}

const ICONS = { user: "/img/user.png", pass: "/img/password.png", email: "/img/email.png" };

/** .form-group.has-feedback: 52px input with the left icon and, for passwords, the eye toggle */
export function AuthInput({ icon, type = "text", ...props }: { icon: keyof typeof ICONS } & React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  const isPass = type === "password";
  return (
    <div className="auth-group">
      <input type={isPass && show ? "text" : type} aria-label={props.placeholder} {...props} />
      <span className="auth-icon" style={{ backgroundImage: `url(${ICONS[icon]})` }} aria-hidden="true" />
      {isPass && (
        <button type="button" className="toggle-password" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}>
          <Icon name={show ? "fa fa-fw fa-eye" : "fa fa-fw fa-eye-slash"} />
        </button>
      )}
    </div>
  );
}

export function AuthSubmit({ children, pending, type = "submit", onClick }: { children: React.ReactNode; pending?: boolean; type?: "submit" | "button"; onClick?: () => void }) {
  return (
    <div className="auth-submit">
      <button type={type} disabled={pending} onClick={onClick}>
        {pending && <Icon name="fas fa-spinner fa-spin" className="mr-2" />}{children}
      </button>
    </div>
  );
}

/** the yellow .text-warning line used for "Passwords do not match." */
export function AuthError({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return <div role="alert" className="mb-[15px] text-left text-xs text-[#e3b10e]">{children}</div>;
}

export function BackToLogin() {
  return (
    <div className="pt-4 text-center text-xs">
      <Link href="/login" className="auth-link"><Icon name="fa fa-angle-left" />&nbsp;&nbsp;&nbsp;Back To Login</Link>
    </div>
  );
}

/** six single-digit boxes: auto-advance, backspace to previous, paste fills all */
export function OtpInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? "");
  /* typed digits fill this box and the ones after it, so fast typing never drops a digit */
  const fill = (i: number, typed: string) => {
    const next = digits.slice();
    if (!typed) next[i] = "";
    typed.split("").forEach((d, k) => { if (i + k < 6) next[i + k] = d; });
    onChange(next.join("").slice(0, 6));
    if (typed) refs.current[Math.min(i + typed.length, 5)]?.focus();
  };
  return (
    <div className="otp-container">
      {digits.map((d, i) => (
        <input key={i} ref={(el) => { refs.current[i] = el; }} className="otp-input" inputMode="numeric" value={d}
          aria-label={`Digit ${i + 1}`} autoFocus={i === 0} onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "");
            fill(i, d && v.length > 1 && v.startsWith(d) ? v.slice(1) : v); // typed after an existing digit
          }}
          onKeyDown={(e) => { if (e.key === "Backspace" && !d) refs.current[i - 1]?.focus(); }}
          onPaste={(e) => { e.preventDefault(); const p = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6); onChange(p); refs.current[Math.min(p.length, 5)]?.focus(); }} />
      ))}
    </div>
  );
}
