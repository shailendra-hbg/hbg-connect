"use client";

import { useActionState } from "react";
import { AuthError, AuthInput, AuthSubmit } from "@/components/auth";
import { acceptLink } from "./actions";

export function AcceptForm({ token, label }: { token: string; label: string }) {
  const [state, action, pending] = useActionState(acceptLink.bind(null, token), undefined);
  return (
    <form action={action} autoComplete="off">
      <AuthError>{state?.error}</AuthError>
      <AuthInput icon="pass" type="password" name="password" placeholder="New password" autoComplete="new-password" required />
      <AuthInput icon="pass" type="password" name="confirm" placeholder="Confirm password" autoComplete="new-password" required />
      <AuthSubmit pending={pending}>{label}</AuthSubmit>
    </form>
  );
}
