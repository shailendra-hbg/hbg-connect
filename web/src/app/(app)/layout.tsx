import { requireUser } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { NAV } from "@/config/nav";
import { AppShell } from "@/components/app-shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const nav = NAV.filter((g) => hasPermission(user.permissions, g.module, "read"));
  return <AppShell nav={nav} user={{ name: user.name, role: user.role, email: user.email }}>{children}</AppShell>;
}
