import type { Metadata } from "next";
import { AuthShell, AuthTitle } from "@/components/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthShell prompt="Don’t have an account?" linkLabel="Sign up" linkHref="/signup">
      <AuthTitle title="Log in" />
      <LoginForm next={next} />
    </AuthShell>
  );
}
