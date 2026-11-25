"use client";

/* Row actions from the original list pages: a 29px .action-btn with the eye icon that opens the
   record, and a split .dropdown-toggle next to it listing the related pages. */

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";

export type RowMenuItem = { label: string; href: string; icon?: string };
/** button below a .dropdown-divider, e.g. the red Deactivate item */
export type RowMenuAction = { label: string; icon?: string; onClick: () => void; danger?: boolean };

const ACTION = "inline-flex size-[29px] items-center justify-center rounded-[5px] border border-[#e1e3e7] bg-white align-middle text-primary hover:bg-[#f7f9fc]";

export function RowMenu({ items, viewHref = items[0]?.href, viewLabel = "View", actions = [] }: { items: RowMenuItem[]; viewHref?: string; viewLabel?: string; actions?: RowMenuAction[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

  return (
    <div ref={ref} className="relative inline-flex whitespace-nowrap text-left">
      {viewHref && (
        <Link href={viewHref} title={viewLabel} aria-label={viewLabel} className={`${ACTION} mr-[3px]`}>
          <Image src="/img/eye.png" alt="" width={12} height={12} className="w-3" />
        </Link>
      )}
      <button type="button" aria-label="More actions" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}
        className={`${ACTION} after:inline-block after:border-x-[.3em] after:border-t-[.3em] after:border-x-transparent after:border-t-current after:content-['']`} />
      {open && (
        /* .dropdown-menu.dropdown-menu-right */
        <div role="menu" className="absolute right-0 top-full z-[1000] mt-0.5 min-w-40 rounded-[.25rem] border border-black/15 bg-white py-2 text-xs shadow-[0_2px_3px_rgba(0,0,0,.2)]">
          {items.map((i) => (
            <Link key={i.href + i.label} role="menuitem" href={i.href} onClick={() => setOpen(false)}
              className="block whitespace-nowrap px-3.5 py-2 text-[#212529] hover:bg-[#f8f9fa] hover:text-[#16181b]">
              {i.icon && <Icon name={i.icon} className="mr-1.5 w-[17px] text-[#788196]" />}{i.label}
            </Link>
          ))}
          {actions.length > 0 && <div className="my-2 h-0 border-t border-[#e9ecef]" />}
          {actions.map((a) => (
            <button key={a.label} type="button" role="menuitem" onClick={() => { setOpen(false); a.onClick(); }}
              className={`block w-full whitespace-nowrap px-3.5 py-2 text-left hover:bg-[#f8f9fa] ${a.danger ? "text-[#dc3545]" : "text-[#212529]"}`}>
              {a.icon && <Icon name={a.icon} className={`mr-1.5 w-[17px] ${a.danger ? "" : "text-[#788196]"}`} />}{a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
