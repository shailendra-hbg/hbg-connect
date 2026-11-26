"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Icon } from "@/components/ui/icon";
import { buttonVariants } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import { DateRangeSelect } from "@/components/date-range-select";

export type FilterDef = {
  name: string; label: string; options: { value: string; label: string }[]; placeholder?: string;
  /** a Date Range filter: adds "Custom Range" (writes ?range=custom&from=…&to=…) */
  dateRange?: boolean;
};

/**
 * variant "row": unlabeled filter row inside a table card (.filter-row)
 * variant "card": labeled filters in their own card (.filter-card)
 */
export function FilterBar({
  filters = [], search = "Search…", searchLabel = "Search", variant = "row", resetTone = "light",
}: { filters?: FilterDef[]; search?: string | false; searchLabel?: string; variant?: "row" | "card"; /** row Reset: btn-light-custom or btn-primary pill */ resetTone?: "light" | "primary" }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(params.get("q") ?? "");

  const update = (key: string, value: string) => updateMany({ [key]: value });
  const updateMany = (values: Record<string, string | undefined>) => {
    const sp = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(values)) {
      if (value) sp.set(key, value);
      else sp.delete(key);
    }
    sp.delete("page");
    startTransition(() => router.replace(`${pathname}?${sp.toString()}`, { scroll: false }));
  };

  useEffect(() => {
    if (q === (params.get("q") ?? "")) return;
    const t = setTimeout(() => update("q", q), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const reset = () => { setQ(""); startTransition(() => router.replace(pathname)); };
  const hasAny = filters.some((f) => params.get(f.name)) || !!params.get("q");

  const searchBox = search !== false && (
    <div className="relative">
      <Input id="filter-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={search} className="pr-9" aria-label={variant === "row" ? searchLabel : undefined} />
      <Icon name="fas fa-search" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-heading" />
    </div>
  );
  const select = (f: FilterDef) => f.dateRange ? (
    <DateRangeSelect id={`filter-${f.name}`} ariaLabel={variant === "row" ? f.label : undefined} value={params.get(f.name) ?? ""} from={params.get("from")} to={params.get("to")}
      options={[{ value: "", label: f.placeholder ?? f.label }, ...f.options]}
      onChange={(r) => updateMany({ [f.name]: r.range, from: r.from, to: r.to })} />
  ) : (
    <Select id={`filter-${f.name}`} value={params.get(f.name) ?? ""} onChange={(e) => update(f.name, e.target.value)} aria-label={variant === "row" ? f.label : undefined} className="custom-select">
      <option value="">{f.placeholder ?? f.label}</option>
      {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </Select>
  );

  if (variant === "card") {
    return (
      <div className={cn("mb-[15px] rounded-md bg-surface p-4 shadow-card", pending && "opacity-70")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
          {search !== false && (
            <div className="sm:col-span-2 lg:col-span-1 xl:col-span-1">
              <Label htmlFor="filter-q">{searchLabel}</Label>
              {searchBox}
            </div>
          )}
          {filters.map((f) => (
            <div key={f.name}>
              <Label htmlFor={`filter-${f.name}`}>{f.label}</Label>
              {select(f)}
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-[#eceef2] pt-3 text-[10px] text-foreground">
          <span className="flex items-center gap-1.5"><Icon name="fas fa-filter" /> Use filters to narrow the list.</span>
          <button type="button" onClick={reset} disabled={!hasAny} className="flex items-center gap-1.5 text-heading hover:text-gold disabled:opacity-50">
            <Icon name="fas fa-redo" /> Reset Filters
          </button>
        </div>
      </div>
    );
  }

  /* .filter-row: search input-group (col-lg-4), custom-selects and Reset (col-lg-2 / col-md-3) */
  return (
    <div className={cn("border-b border-[#eceef2] px-4 py-3.5", pending && "opacity-70")}>
      <div className="grid grid-cols-1 gap-x-[15px] gap-y-2 md:grid-cols-4 lg:grid-cols-12 lg:gap-y-2">
        {search !== false && (
          <div className="flex md:col-span-3 lg:col-span-3">
            <Input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && update("q", q)} placeholder={search}
              aria-label={searchLabel} className="min-w-0 rounded-r-none" />
            <button type="button" onClick={() => update("q", q)} aria-label="Search"
              className="-ml-px h-9 w-[44.6px] flex-none rounded-r-[6px] border border-[#d9dce5] bg-white text-xs font-semibold text-primary hover:bg-[#f8f9fa]">
              <Icon name="fas fa-search" />
            </button>
          </div>
        )}
        {filters.map((f) => <div key={f.name} className="lg:col-span-2">{select(f)}</div>)}
        <div className="lg:col-span-1">
          <button type="button" onClick={reset}
            className={resetTone === "primary"
              ? cn(buttonVariants(), "w-full [&_i]:pr-0")
              : "inline-flex items-center justify-center whitespace-nowrap border-transparent text-xs font-normal leading-[18px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-65 [&_svg]:mr-[5px] [&_svg]:size-3.5 [&_svg]:shrink-0 rounded-[7px] border-0 bg-[linear-gradient(180deg,rgb(32_38_84/70%),var(--primary))] text-white shadow-[0_10px_30px_-8px_rgba(32,38,84,.6)] cursor-pointer px-4 py-2 w-full [&_i]:pr-0"}>
            <Icon name="fas fa-redo" className="mr-1" /> Reset
          </button>
        </div>
      </div>
    </div>
  );
}
