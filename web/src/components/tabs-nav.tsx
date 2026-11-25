"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/* .detail-tabs: 13px links, 3px gold underline and navy semibold text on the active tab */
export function TabsNav({ tabs }: { tabs: { label: string; href: string; icon?: string }[] }) {
  const pathname = usePathname();
  const active = [...tabs].sort((a, b) => b.href.length - a.href.length).find((t) => pathname === t.href || pathname.startsWith(t.href + "/"));
  return (
    <nav className="scroll-thin mb-[10px] flex overflow-x-auto rounded-[6px] bg-white px-2 shadow-card" aria-label="Record sections">
      {tabs.map((t) => (
        <Link key={t.href} href={t.href} aria-current={active?.href === t.href ? "page" : undefined} className={cn(
          "whitespace-nowrap border-b-[3px] px-3.5 py-3 text-[13px]",
          active?.href === t.href ? "border-gold font-semibold text-primary" : "border-transparent text-[#545454] hover:text-primary",
        )}>
          {t.icon && <i className={cn(t.icon, "mr-1.5")} aria-hidden="true" />}{t.label}
        </Link>
      ))}
    </nav>
  );
}
