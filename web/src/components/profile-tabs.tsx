"use client";

/* .profile-tabs: white pill bar of section buttons (active = navy) that shows one .profile-section
   at a time. All sections are rendered on the server; switching only toggles visibility. */

import { useState } from "react";
import { cn } from "@/lib/utils";

export function ProfileTabs({ tabs }: { tabs: { label: string; content: React.ReactNode }[] }) {
  const [active, setActive] = useState(0);
  return (
    <>
      <div role="tablist" className="mb-[18px] flex overflow-x-auto rounded-[9px] border border-[#e7ebf0] bg-white p-[5px]">
        {tabs.map((t, i) => (
          <button key={t.label} type="button" role="tab" aria-selected={i === active} onClick={() => setActive(i)}
            className={cn("flex-none rounded-[6px] px-3.5 py-2 text-[11px] font-bold", i === active ? "bg-primary text-white" : "text-[#7b8498] hover:text-primary")}>
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => <div key={t.label} role="tabpanel" hidden={i !== active}>{t.content}</div>)}
    </>
  );
}
