import { requireUser } from "@/lib/auth";
import { canDo, hasPermission } from "@/lib/permissions";
import { NAV, NAV_PERMS } from "@/config/nav";
import { AppShell } from "@/components/app-shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  /* a module shows only when the user can read it, and each item only when they hold its permission (NAV_PERMS) */
  const allowed = (href: string) => { const need = NAV_PERMS[href]; return !need || [need].flat().some((p) => canDo(user.permissions, p)); };
  const nav = NAV.filter((g) => g.href === "/help" || hasPermission(user.permissions, g.module, "read"))
    .map((g) => (g.items ? { ...g, items: g.items.filter((i) => allowed(i.href)) } : g))
    .filter((g) => (g.items ? g.items.length > 0 : allowed(g.href!)));
  return <AppShell nav={nav} user={{ name: user.name, role: user.role, email: user.email }}>{children}</AppShell>;
}
