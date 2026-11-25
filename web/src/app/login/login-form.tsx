"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AuthError, AuthInput, AuthSubmit } from "@/components/auth";
import { login } from "./actions";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} autoComplete="off">
      <input type="hidden" name="next" value={next ?? ""} />
      <AuthError>{state?.error}</AuthError>
      <AuthInput icon="user" type="email" name="email" placeholder="Login ID" autoComplete="username" required />
      <AuthInput icon="pass" type="password" name="password" placeholder="Password" autoComplete="current-password" required />
      <div className="text-right text-xs">
        <Link href="/forgot-password" className="auth-link">Forgot Password?</Link>
      </div>
      <AuthSubmit pending={pending}>Login</AuthSubmit>
    </form>
  );
}
