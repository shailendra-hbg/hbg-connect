import type { Metadata } from "next";
import { AuthShell, AuthTitle } from "@/components/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; done?: string; ended?: string }> }) {
  const { next, done, ended } = await searchParams;
  return (
    <AuthShell prompt="Don’t have an account?" linkLabel="Sign up" linkHref="/signup">
      <AuthTitle title="Log in" sub={done === "invite" ? "Your account is ready. Log in with your new password." : done === "reset" ? "Your password was changed. Log in with the new one." : ended ? "Your session ended. Please log in again." : undefined} />
      <LoginForm next={next} />
    </AuthShell>
  );
}
