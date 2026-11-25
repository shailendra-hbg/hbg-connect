"use client";

/* Page frame from header.php / sidebar.php / footer.php:
   fixed sidebar, white navbar with the push-menu button and user dropdown,
   grey content area and the copyright footer. */

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Sidebar } from "@/components/sidebar";
import { Icon } from "@/components/ui/icon";
import type { NavGroup } from "@/config/nav";
import { logout } from "@/app/login/actions";
import { cn } from "@/lib/utils";

const DESKTOP = "(min-width: 992px)";
const PHOTO = "/img/user8-128x128.jpg";
/* .btn + .btn-primary / .btn-warning from custom.css */
const PILL = "inline-flex items-center gap-1 rounded-[30px] px-4 py-2 text-xs leading-[18px]";

type User = { name: string; role: string; email: string };

export function AppShell({ nav, user, children }: { nav: NavGroup[]; user: User; children: React.ReactNode }) {
  const [open, setOpen] = useState(false); // mobile drawer
  const [collapsed, setCollapsed] = useState(false); // desktop icon rail

  const toggle = () => {
    if (window.matchMedia(DESKTOP).matches) setCollapsed((c) => !c);
    else setOpen((o) => !o);
  };

  return (
    <div className="min-h-screen">
      <Sidebar nav={nav} open={open} collapsed={collapsed} onClose={() => setOpen(false)} />
      <div className={cn("flex min-h-screen flex-col transition-[margin] duration-300 ease-in-out", collapsed ? "lg:ml-[4.6rem]" : "lg:ml-[250px]")}>
        {/* .main-header.navbar-white */}
        <header className="sticky top-0 z-[1037] flex h-12 items-center justify-between border-b border-[#dee2e6] bg-white">
          <button type="button" onClick={toggle} aria-label="Toggle menu"
            className="mr-3 h-[46px] bg-white px-4 py-2 text-[18px] leading-[33px] text-[#1f2d3d]">
            <Icon name="fas fa-bars" />
          </button>
          <div className="ml-3 flex items-start self-start bg-white p-[2px]">
            <div className="flex items-start pt-1">
              <span className="block py-[5px] pl-[10px] pr-[5px] text-xs leading-[18px] text-black">{user.name}</span>
              <span className="block pl-[12.8px]">
                <Image src={PHOTO} alt="User Image" width={34} height={34} className="size-[33.6px] rounded-[4px]" />
              </span>
            </div>
            <UserMenu user={user} />
          </div>
        </header>
        <main className="flex-1 bg-[rgb(234_237_241/80%)] p-[15px]">{children}</main>
        {/* .main-footer */}
        <footer className="border-t border-[#dee2e6] bg-white p-4 text-center text-xs text-[#545454]">
          <p className="m-0">
            Copyright &copy; {new Date().getFullYear()}{" "}
            <a target="_blank" rel="noopener noreferrer" href="https://hbgknowledge.com/" className="text-primary hover:text-gold">HBG Connect</a>
            . All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}

/* the ⋮ dropdown: photo, name, role, Profile + Sign out */
function UserMenu({ user }: { user: User }) {
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setMenu(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [menu]);

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setMenu((m) => !m)} aria-label="Account menu" aria-expanded={menu}
        className="block px-4 py-2 text-[18px] leading-[27px] text-[#4e2f8e]">
        <Icon name="fas fa-ellipsis-v" />
      </button>
      {menu && (
        <div className="absolute right-[26px] top-[90%] z-[1000] mt-0.5 w-[280px] rounded-[6px] border border-black/15 bg-white p-4 text-xs shadow-card">
          <div className="p-[15px] text-center">
            <Image src={PHOTO} alt="User Image" width={80} height={80} className="mx-auto mb-[10px] size-20 rounded-full" />
            <p className="text-[17px] leading-[25.5px] text-[#212529]">
              {user.name}
              <small className="block text-xs">{user.role}</small>
            </p>
          </div>
          <div className="border-t border-[#e9ecef]" />
          <div className="flex items-center justify-between px-[2px] pt-[15px]">
            {/* no profile page yet: the original button is also href="#" */}
            <button type="button" onClick={() => setMenu(false)}
              className={cn(PILL, "bg-[linear-gradient(180deg,rgb(32_38_84/70%),var(--primary))] text-white shadow-btn")}>
              <Icon name="fa fa-user-circle" /> Profile
            </button>
            <form action={logout}>
              <button type="submit"
                className={cn(PILL, "bg-[linear-gradient(180deg,#ffd84d,#d9a800)] text-[#1f2d3d] shadow-[0_10px_30px_-8px_rgba(245,197,24,.6)]")}>
                <Icon name="fas fa-sign-in-alt" /> Sign out
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
