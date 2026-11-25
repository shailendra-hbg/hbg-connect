"use client";

/* Bootstrap 4 .modal as used on the original pages: dark backdrop, fade + slide-down, header with
   the round outlined close button from custom.css, body and right-aligned footer. */

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

const SIZES = { sm: "max-w-[300px]", md: "max-w-[500px]", lg: "max-w-[800px]", xl: "max-w-[1140px]" };

export function Modal({ open, onClose, title, icon, size = "md", footer, children, className, centered }: {
  open: boolean; onClose: () => void; title: React.ReactNode; icon?: React.ReactNode;
  size?: keyof typeof SIZES; footer?: React.ReactNode; children: React.ReactNode; className?: string;
  /** .modal-dialog-centered */ centered?: boolean;
}) {
  const titleId = useId();
  const [shown, setShown] = useState(false); // drives the .fade/.show transition

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => setShown(true));
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", esc);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // .modal-open
    return () => { cancelAnimationFrame(raf); setShown(false); document.removeEventListener("keydown", esc); document.body.style.overflow = overflow; };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[1050] overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div className={cn("fixed inset-0 bg-black transition-opacity duration-150", shown ? "opacity-50" : "opacity-0")} onClick={onClose} />
      <div className={cn("relative mx-2 my-7 sm:mx-auto", centered && "flex min-h-[calc(100%-3.5rem)] items-center [&>div]:w-full", SIZES[size], "transition-[transform,opacity] duration-300 ease-out", shown ? "translate-y-0 opacity-100" : "-translate-y-[50px] opacity-0")}>
        <div className={cn("relative flex flex-col rounded-[.3rem] border border-black/20 bg-white text-xs", className)}>
          <div className="flex items-center justify-between gap-3 border-b border-[#e9ecef] p-4">
            <h5 id={titleId} className="flex items-center gap-2 text-[16px] font-semibold leading-[1.5] text-primary">{icon}{title}</h5>
            <button type="button" onClick={onClose} aria-label="Close"
              className="grid size-8 shrink-0 place-items-center rounded-full border border-primary text-[18px] font-medium leading-none text-[#000] hover:bg-primary hover:text-white cursor-pointer">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div className="p-4">{children}</div>
          {footer && <div className="flex flex-wrap items-center justify-end gap-1 border-t border-[#e9ecef] p-3">{footer}</div>}
        </div>
      </div>
    </div>,
    document.body,
  );
}
