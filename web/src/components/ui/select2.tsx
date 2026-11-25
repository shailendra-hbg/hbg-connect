"use client";

/* Looks and works like the jQuery Select2 boxes on the original pages (select2-container--default
   with the custom.css overrides): search box in the dropdown, navy highlight, navy chips for
   multi-select, optional clear "×". Submits through hidden inputs, so it works in plain forms. */

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type Select2Option = { value: string; label: string };

type Props = {
  name: string;
  options: Select2Option[];
  placeholder?: string;
  multiple?: boolean;
  allowClear?: boolean;
  defaultValue?: string | string[];
  invalid?: boolean;
  disabled?: boolean;
  onChange?: (value: string[]) => void;
  className?: string;
  id?: string;
};

export function Select2({ name, options, placeholder = "", multiple, allowClear, defaultValue, invalid, disabled, onChange, className, id }: Props) {
  // "" is a real choice when an option has it (e.g. "All Partners")
  const [value, setValue] = useState<string[]>(() => [defaultValue ?? []].flat().filter((v) => v !== "" || options.some((o) => o.value === "")));
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const [hi, setHi] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const listId = useId();

  const shown = options.filter((o) => o.label.toLowerCase().includes(term.toLowerCase()));
  const labelOf = (v: string) => options.find((o) => o.value === v)?.label ?? v;

  useEffect(() => {
    if (!open) return;
    search.current?.focus();
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const commit = (next: string[]) => { setValue(next); onChange?.(next); };
  const pick = (v: string) => {
    if (multiple) commit(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
    else { commit([v]); setOpen(false); }
    setTerm("");
  };
  const openList = () => { if (!disabled) { setOpen(true); setHi(0); } };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); if (!open) openList(); else setHi((h) => Math.min(h + 1, shown.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
    else if (e.key === "Enter" && open) { e.preventDefault(); if (shown[hi]) pick(shown[hi].value); }
    else if (e.key === "Escape") setOpen(false);
    else if (e.key === "Backspace" && multiple && !term && value.length) commit(value.slice(0, -1));
  };

  const border = invalid ? "border-[#dc5964]" : open ? "border-[#80bdff]" : "border-[#ced4da]";
  const searchInput = (
    <input ref={search} value={term} onChange={(e) => { setTerm(e.target.value); setHi(0); if (!open) openList(); }} onKeyDown={onKey}
      role="combobox" aria-expanded={open} aria-controls={listId} aria-autocomplete="list"
      className="w-full border-0 bg-transparent p-0 text-xs outline-none" />
  );

  return (
    <div ref={box} className={cn("relative w-full text-xs", className)}>
      {value.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
      {!value.length && <input type="hidden" name={name} value="" />}

      {multiple ? (
        <div id={id} onClick={openList}
          className={cn("min-h-[calc(2.13rem+2px)] cursor-text rounded-[4px] border bg-white px-1.5 pb-1.5 pt-[3px] shadow-[inset_0_1px_2px_rgba(0,0,0,.075)]", border, disabled && "bg-[#eee]")}>
          <ul className="flex flex-wrap items-center gap-x-[5px]">
            {value.map((v) => (
              <li key={v} className="mt-[5px] flex items-center rounded-[4px] border border-primary bg-primary px-1.5 text-xs leading-[20px] text-white">
                <button type="button" aria-label={`Remove ${labelOf(v)}`} className="mr-1 font-bold text-white/70 hover:text-white" onClick={(e) => { e.stopPropagation(); commit(value.filter((x) => x !== v)); }}>×</button>
                {labelOf(v)}
              </li>
            ))}
            <li className="mt-[5px] min-w-[4em] flex-1">{open ? searchInput : <span className="text-[#999]">{value.length ? "" : placeholder}</span>}</li>
          </ul>
        </div>
      ) : (
        <button type="button" id={id} disabled={disabled} onClick={() => (open ? setOpen(false) : openList())} onKeyDown={onKey}
          aria-haspopup="listbox" aria-expanded={open}
          className={cn("relative flex h-[calc(2.1rem+2px)] w-full items-center rounded-[4px] border bg-white px-3 py-[.35rem] text-left shadow-[inset_0_1px_2px_rgba(0,0,0,.075)]", border, open && "rounded-b-none", disabled && "bg-[#eee]")}>
          <span className={cn("block flex-1 truncate pr-5 leading-[28px]", value.length ? "text-[#444]" : "text-[#999]")}>{value.length ? labelOf(value[0]) : placeholder}</span>
          {allowClear && value.length > 0 && (
            <span role="button" aria-label="Clear" onClick={(e) => { e.stopPropagation(); commit([]); }} className="absolute right-[26px] font-bold text-[#999] hover:text-[#333]">×</span>
          )}
          {/* select2-selection__arrow <b> */}
          <span className={cn("absolute right-[14px] top-1/2 -mt-[2px] border-x-4 border-x-transparent", open ? "border-b-[5px] border-b-[#888]" : "border-t-[5px] border-t-[#888]")} />
        </button>
      )}

      {open && (
        <div className="absolute left-0 right-0 top-full z-[1051] rounded-b-[4px] border border-t-0 border-[#aaa] bg-white">
          {!multiple && <div className="p-1"><div className="rounded-none border border-[#aaa] px-1 py-1">{searchInput}</div></div>}
          <ul id={listId} role="listbox" aria-multiselectable={multiple || undefined} className="scroll-thin max-h-[200px] overflow-y-auto">
            {shown.length === 0 && <li className="px-3 py-1.5 text-[#999]">No results found</li>}
            {shown.map((o, i) => {
              const selected = value.includes(o.value);
              return (
                <li key={o.value} role="option" aria-selected={selected} onMouseEnter={() => setHi(i)} onMouseDown={(e) => { e.preventDefault(); pick(o.value); }}
                  className={cn("cursor-pointer select-none px-3 py-1.5 leading-[18px]", i === hi ? "bg-primary text-white" : selected ? "bg-[#ddd]" : "")}>
                  {o.label}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
