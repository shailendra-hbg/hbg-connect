"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { CUSTOM, isoDate, rangeError, rangeLabel } from "@/lib/date-range";
import { cn } from "@/lib/utils";

export type RangeValue = { range: string; from?: string; to?: string };

/**
 * The Date Range select plus a "Custom Range" option. Picking it opens a small From / To panel;
 * Apply sends { range: "custom", from, to }. Once applied, the option shows the dates and the
 * calendar button next to the select reopens the panel.
 */
export function DateRangeSelect({ id, value, from, to, options, onChange, className, ariaLabel }: {
  id?: string; value: string; from?: string | null; to?: string | null;
  /** the preset options, in order (an "All Dates" option is just one with value "") */
  options: { value: string; label: string }[];
  onChange: (next: RangeValue) => void; className?: string; ariaLabel?: string;
}) {
  const applied = value === CUSTOM && from && to ? { from, to } : null;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(() => applied ?? { from: isoDate(new Date(Date.now() - 29 * 86400000)), to: isoDate(new Date()) });
  const [error, setError] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

  const openPanel = () => { if (applied) setDraft(applied); setError(null); setOpen(true); };
  const apply = () => {
    const err = rangeError(draft.from, draft.to);
    if (err) return setError(err);
    setOpen(false);
    onChange({ range: CUSTOM, ...draft });
  };

  return (
    <div ref={box} className={cn("relative", className)}>
      <div className="flex">
        <Select id={id} aria-label={ariaLabel} value={open ? CUSTOM : value} className={cn("custom-select", applied && "rounded-r-none")}
          onChange={(e) => (e.target.value === CUSTOM ? openPanel() : (setOpen(false), onChange({ range: e.target.value })))}>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          <option value={CUSTOM}>{applied ? rangeLabel(applied.from, applied.to) : "Custom Range"}</option>
        </Select>
        {applied && (
          <button type="button" onClick={openPanel} aria-label="Edit custom date range" title="Edit custom date range"
            className="-ml-px flex h-9 w-9 flex-none items-center justify-center rounded-r-[6px] border border-[#d9dce5] bg-white text-xs text-primary hover:bg-[#f8f9fa]">
            <Icon name="far fa-calendar-alt" />
          </button>
        )}
      </div>
      {open && (
        <div role="dialog" aria-label="Custom date range" className="absolute left-0 top-full z-30 mt-1 w-[280px] max-w-[calc(100vw-32px)] rounded-md border border-[#e3e6ec] bg-white p-3 shadow-lg">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label htmlFor={`${id ?? "range"}-from`} className="text-xs">From</Label>
              <Input id={`${id ?? "range"}-from`} type="date" value={draft.from} max={draft.to || undefined} className="px-2 text-xs"
                onChange={(e) => { setDraft({ ...draft, from: e.target.value }); setError(null); }} />
            </div>
            <div>
              <Label htmlFor={`${id ?? "range"}-to`} className="text-xs">To</Label>
              <Input id={`${id ?? "range"}-to`} type="date" value={draft.to} min={draft.from || undefined} max={isoDate(new Date())} className="px-2 text-xs"
                onChange={(e) => { setDraft({ ...draft, to: e.target.value }); setError(null); }} />
            </div>
          </div>
          {error && <p className="mt-2 text-[11px] text-[#dc3545]" role="alert">{error}</p>}
          <div className="mt-3 flex justify-end gap-2">
            <Button type="button" variant="light" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="button" size="sm" onClick={apply}>Apply</Button>
          </div>
        </div>
      )}
    </div>
  );
}
