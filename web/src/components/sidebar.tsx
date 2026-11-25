"use client";

/* AdminLTE .main-sidebar from sidebar.php: brand logo, image icons, treeview menus that
   slide open (several can be open at once, data-accordion="false"), and the icon rail
   that expands again on hover when the sidebar is collapsed. */

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { NavGroup, NavItem } from "@/config/nav";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  return pathname === href || (href !== "/dashboard" && pathname.startsWith(href + "/"));
}

/* how well a sub-item fits the current page: its record pattern beats any prefix match, then the longest href wins */
function itemScore(pathname: string, i: NavItem) {
  if (i.match && new RegExp(i.match).test(pathname)) return 10000 + i.match.length; // the more specific pattern wins
  return isActive(pathname, i.href) ? i.href.length : 0;
}

export function Sidebar({ nav, open, collapsed, onClose }: { nav: NavGroup[]; open: boolean; collapsed: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const groupActive = (g: NavGroup) => (g.href ? isActive(pathname, g.href) : g.items!.some((i) => itemScore(pathname, i) > 0));
  const activeGroup = nav.find((g) => !g.href && groupActive(g))?.label;

  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(activeGroup ? [activeGroup] : []));
  // like the original page load: moving into another module opens its menu
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    if (activeGroup && !expanded.has(activeGroup)) setExpanded(new Set(expanded).add(activeGroup));
  }
  const toggleGroup = (label: string) => {
    const next = new Set(expanded);
    if (next.has(label)) next.delete(label); else next.add(label);
    setExpanded(next);
  };

  // only the best-fitting sub-item highlights
  const bestHref = nav.flatMap((g) => g.items ?? []).map((i) => [i.href, itemScore(pathname, i)] as const)
    .filter(([, score]) => score > 0).sort((a, b) => b[1] - a[1])[0]?.[0];

  return (
    <>
      {/* .sidebar-overlay (mobile) */}
      <div className={cn("fixed inset-0 z-[1037] bg-black/10 lg:hidden", open ? "block" : "hidden")} onClick={onClose} />
      <aside
        data-mini={collapsed}
        className={cn("hbg-sidebar fixed inset-y-0 left-0 z-[1038] flex flex-col lg:ml-0", open ? "ml-0" : "-ml-[250px]")}
      >
        <Link href="/dashboard" className="brand-link block h-12 shrink-0 border-b border-white px-2 py-[8.2px] text-center">
          <Image src="/logo.png" alt="HBG Logo" width={140} height={29} priority
            className={cn("mt-[1.8px] inline-block h-auto w-[140px]", collapsed && "lg:hidden")} />
          <Image src="/logo-mark.png" alt="HBG Logo" width={40} height={24} priority
            className={cn("hidden h-auto w-10", collapsed && "lg:inline-block")} />
        </Link>
        <div className="scroll-thin mt-px flex-1 overflow-y-auto overflow-x-hidden px-3 py-[15px]">
          <nav className="mt-2" aria-label="Main">
            <ul className="pb-5">
              {nav.map((g) => {
                const active = groupActive(g);
                const icon = (
                  <Image src={g.icon} alt="" width={16} height={16} className="nav-icon h-auto"
                    style={g.iconWidth ? { width: g.iconWidth } : undefined} />
                );
                if (g.href) {
                  return (
                    <li key={g.label} className="mb-2">
                      <Link href={g.href} onClick={onClose} data-active={active} className="hbg-nav-link">
                        {icon}<p className="nav-text">{g.label}</p>
                      </Link>
                    </li>
                  );
                }
                const isOpen = expanded.has(g.label);
                return (
                  <li key={g.label} className="mb-2">
                    <button type="button" aria-expanded={isOpen} data-active={isOpen || active} onClick={() => toggleGroup(g.label)} className="hbg-nav-link">
                      {icon}<p className="nav-text">{g.label}</p>
                      <Icon name="fas fa-angle-left" className="nav-angle" />
                    </button>
                    <div className="hbg-tree" data-open={isOpen}>
                      <ul>
                        {g.items!.map((i) => (
                          <li key={i.href} className="mt-2">
                            <Link href={i.href} onClick={onClose} data-active={bestHref === i.href} tabIndex={isOpen ? undefined : -1} className="hbg-nav-link is-sub">
                              <Icon name="fas fa-angle-right" /><p className="nav-text !ml-0">{i.label}</p>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </aside>
    </>
  );
}
