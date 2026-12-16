"use client";

/* survey-details.php client parts: the tab strip (with counts), copyable URL rows, the 14-day trend
   and the Activity & Version History filter (All / Status / Configuration / API / Pricing). */

import { useState, useSyncExternalStore } from "react";
import { Input } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { LineChartBox } from "@/components/charts";
import { cn } from "@/lib/utils";

export function DetailTabs({ tabs }: { tabs: { key: string; label: string; count?: number; content: React.ReactNode }[] }) {
  const [tab, setTab] = useState(tabs[0].key);
  return (
    <>
      <div role="tablist" className="scroll-thin flex gap-1 overflow-x-auto border-b border-black/[.125] px-5">
        {tabs.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
            className={cn("-mb-px whitespace-nowrap border-b-2 px-3 py-3 text-xs font-semibold transition-colors", tab === t.key ? "border-gold text-primary" : "border-transparent text-[#7b8497] hover:text-primary")}>
            {t.label}
            {t.count != null && <span className="ml-1.5 rounded-full bg-[#eef1f5] px-1.5 py-0.5 text-[10px] text-[#617088]">{t.count}</span>}
          </button>
        ))}
      </div>
      {tabs.map((t) => <div key={t.key} role="tabpanel" hidden={tab !== t.key}>{t.content}</div>)}
    </>
  );
}

const noop = () => () => {};

/** a read-only URL with a copy button; `path` is prefixed with this site's origin */
export function CopyField({ label, value, path }: { label: string; value?: string; path?: string }) {
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => "");
  const text = path ? `${origin}${path}` : value ?? "";
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); } catch { /* clipboard blocked: the field stays selectable */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };
  return (
    <div className="grid grid-cols-[90px_1fr] items-center gap-2">
      <span className="text-[11px] text-[#7b8497]">{label}</span>
      <div className="flex">
        <Input readOnly value={text || "—"} aria-label={label} className="h-8 rounded-r-none bg-[#f4f6f9] font-mono text-[11px]" onFocus={(e) => e.target.select()} />
        <button type="button" onClick={copy} disabled={!text} aria-label={`Copy ${label}`}
          className="grid w-9 shrink-0 place-items-center rounded-r-md border border-l-0 border-input bg-white text-primary hover:bg-[#f8f9fa] disabled:opacity-50">
          <Icon name={copied ? "fas fa-check" : "far fa-copy"} />
        </button>
      </div>
    </div>
  );
}

export function DailyTrend({ data }: { data: { label: string; starts: number; completes: number }[] }) {
  return <LineChartBox data={data} x="label" height={240} series={[{ key: "starts", label: "Starts", color: "#3f4bb0" }, { key: "completes", label: "Completes", color: "#2a9d88" }]} />;
}

export type ActivityEntry = { id: number; type: "status" | "config" | "api" | "pricing"; title: string; by: string; at: string; previous: string | null; next: string | null };
const FILTERS = [["", "All"], ["status", "Status"], ["config", "Configuration"], ["api", "API"], ["pricing", "Pricing"]] as const;
const TYPE_ICON: Record<ActivityEntry["type"], [string, string]> = {
  status: ["fas fa-exchange-alt", "bg-[#fff4df] text-[#e09a13]"], config: ["fas fa-sliders-h", "bg-[#edf5ff] text-[#1677ff]"],
  api: ["fas fa-cloud-download-alt", "bg-purple-soft text-purple"], pricing: ["fas fa-dollar-sign", "bg-[#e9f8f1] text-[#18a660]"],
};

export function ActivityPanel({ items }: { items: ActivityEntry[] }) {
  const [filter, setFilter] = useState("");
  const [limit, setLimit] = useState(10);
  const shown = items.filter((a) => !filter || a.type === filter);
  return (
    <>
      <div className="mb-3 inline-flex flex-wrap rounded-md border border-[#dce3eb]">
        {FILTERS.map(([k, label]) => (
          <button key={k} type="button" onClick={() => { setFilter(k); setLimit(10); }} aria-pressed={filter === k}
            className={cn("px-3 py-1.5 text-xs first:rounded-l-md last:rounded-r-md", filter === k ? "bg-primary text-white" : "text-[#657087] hover:bg-[#f7f9fc]")}>{label}</button>
        ))}
      </div>
      <ul className="space-y-3">
        {shown.length === 0 && <li className="text-xs text-muted">{filter ? "No activity of this type." : "No activity recorded for this survey yet."}</li>}
        {shown.slice(0, limit).map((a) => {
          const [icon, tone] = TYPE_ICON[a.type];
          return (
            <li key={a.id} className="flex gap-3">
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-full text-xs", tone)}><Icon name={icon} /></span>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-primary">{a.title}</div>
                <div className="text-[11px] text-[#8d95a7]">{a.by} · {new Date(a.at).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</div>
                {(a.previous || a.next) && <div className="mt-0.5 text-[11px]"><del className="text-[#c44242]">{a.previous ?? "—"}</del> → <ins className="text-[#17815b] no-underline">{a.next ?? "—"}</ins></div>}
              </div>
            </li>
          );
        })}
      </ul>
      {shown.length > limit && <button type="button" className="mt-3 text-xs font-semibold text-primary hover:text-gold" onClick={() => setLimit(limit + 10)}>Show more</button>}
    </>
  );
}
