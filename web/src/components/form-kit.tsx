"use client";

/* Building blocks for the long "add / edit record" forms (old .form-card pages):
   labelled fields, option switches, info notes, the sticky summary, the sticky
   footer, the success dialog and a localStorage draft. */

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { toast } from "sonner";
import { FieldNote, Label, Switch } from "@/components/ui/form";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn, initialsOf } from "@/lib/utils";

export function Field({ name, label, required, error, hint, className, children }: {
  name: string; label: string; required?: boolean; error?: string; hint?: React.ReactNode; className?: string; children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <Label htmlFor={name}>{label}{required && <span className="text-[#e83d50]"> *</span>}</Label>
      {children}
      <FieldNote error={error} hint={hint} />
    </div>
  );
}

/* .option-box: a switch with a short description */
export function OptionBox({ name, title, description, defaultChecked }: { name: string; title: string; description: string; defaultChecked: boolean }) {
  return (
    <div className="rounded-lg border border-[#e3e8ef] bg-[#fafbfd] p-3">
      <Switch name={name} label={title} defaultChecked={defaultChecked} />
      <p className="mt-1.5 text-[11px] text-muted">{description}</p>
    </div>
  );
}

/* .selection-box with an uppercase .selection-title */
export function SelectionBox({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("rounded-lg border border-[#e3e8ef] bg-[#fafbfd] p-3", className)}>
      <div className="mb-3 text-[10px] font-bold tracking-[.4px] text-[#7a8296]">{title}</div>
      {children}
    </div>
  );
}

/* .info-note (blue) / .alert-warning (gold) */
export function Note({ icon, tone = "info", className, children }: { icon: React.ReactNode; tone?: "info" | "warning"; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn(
      "flex gap-2 rounded-lg border px-2 py-1.5 text-xs [&>svg]:mt-0.5 [&>svg]:size-3.5 [&>svg]:shrink-0 [&>i]:mt-0.5 [&>i]:shrink-0",
      tone === "info" ? "border-[#d9e9ff] bg-[#f0f6ff] text-[#536783]" : "border-[#ffe4a8] bg-warning-soft text-[#7a5a12]",
      className,
    )}>
      {icon}<div>{children}</div>
    </div>
  );
}

export const initials = (name: string, fallback: string) => initialsOf(name, fallback);

/* .summary-avatar / .summary-name block at the top of the summary card */
export function SummaryHead({ name, fallbackName, fallbackInitials, sub }: { name: string; fallbackName: string; fallbackInitials: string; sub: React.ReactNode }) {
  return (
    <div className="mb-3 text-center">
      <div className="mx-auto grid size-[62px] place-items-center rounded-[14px] bg-[#e9f2ff] text-[21px] font-bold text-primary">{initials(name, fallbackInitials)}</div>
      <div className="mt-2.5 break-words text-[16px] font-bold text-primary">{name.trim() || fallbackName}</div>
      <div className="break-words text-[11px] text-muted">{sub}</div>
    </div>
  );
}

/* .summary-line */
export function SummaryLine({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-2 border-b border-[#f0f2f5] py-[9px] last:border-0">
      <dt className="shrink-0 text-muted">{label}</dt><dd className="min-w-0 break-words text-right font-medium text-heading">{children}</dd>
    </div>
  );
}

export function OnOff({ on }: { on: boolean }) {
  return <span className={on ? "text-success" : "text-muted"}>{on ? "Enabled" : "Disabled"}</span>;
}

/* .footer-actions: sticky bar under the form */
export function FormFooter({ formId, cancelHref, pending, submitLabel, submitIcon, onSaveDraft, draftSaved }: {
  formId: string; cancelHref: string; pending: boolean; submitLabel: string; submitIcon: React.ReactNode;
  onSaveDraft?: () => void; draftSaved?: boolean;
}) {
  return (
    <div className="sticky bottom-0 z-10 -mx-[15px] -mb-[15px] mt-[15px] flex flex-wrap items-center justify-between gap-2 border-t border-[#e5eaf0] bg-white/95 px-6 py-3.5 shadow-[0_-4px_12px_rgba(40,50,80,.04)]">
      <Link href={cancelHref} className={buttonVariants({ variant: "secondary" })}><Icon name="fas fa-arrow-left" /> Cancel</Link>
      <div className="flex gap-2">
        {onSaveDraft && (
          <Button type="button" variant="gold" onClick={onSaveDraft}>{draftSaved ? <><Icon name="fas fa-check" /> Draft Saved</> : <><Icon name="fas fa-save" /> Save Draft</>}</Button>
        )}
        <Button type="submit" form={formId} disabled={pending}>
          {pending ? <Icon name="fas fa-spinner fa-spin" /> : submitIcon}
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}

export function SuccessDialog({ title, children, actions }: { title: string; children: React.ReactNode; actions: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="success-title">
      <div className="w-full max-w-md rounded-xl bg-white p-6 text-center shadow-xl">
        <div className="mx-auto mb-4 grid size-[62px] place-items-center rounded-full bg-[#e7f8ef] text-[#19a963]"><Icon name="fas fa-check" className="text-[26px]" /></div>
        <h3 id="success-title" className="text-[17px] font-bold text-primary">{title}</h3>
        <p className="mt-2 text-[13px] text-muted">{children}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">{actions}</div>
      </div>
    </div>
  );
}

export function DraftBanner({ savedAt, label, onRestore, onDiscard }: { savedAt: string; label: string; onRestore: () => void; onDiscard: () => void }) {
  return (
    <div className="mb-[15px] flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#d9e9ff] bg-[#f0f6ff] px-3 py-2 text-xs text-[#536783]">
      <span className="flex items-center gap-2"><Icon name="fas fa-save" /> You have an unsaved {label} draft from {new Date(savedAt).toLocaleString()}.</span>
      <span className="flex gap-2">
        <Button size="sm" variant="secondary" type="button" onClick={onDiscard}>Discard</Button>
        <Button size="sm" type="button" onClick={onRestore}>Restore Draft</Button>
      </span>
    </div>
  );
}

/* ---------------- localStorage draft ---------------- */

export type DraftValues = Record<string, string | boolean>;
const DRAFT_EVENT = "hbg-form-draft";

function subscribeDraft(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(DRAFT_EVENT, cb);
  return () => { window.removeEventListener("storage", cb); window.removeEventListener(DRAFT_EVENT, cb); };
}
function writeDraft(key: string, v: string | null) {
  try { if (v === null) localStorage.removeItem(key); else localStorage.setItem(key, v); } catch { /* storage unavailable */ }
  window.dispatchEvent(new Event(DRAFT_EVENT));
}

/**
 * Saves every named field of the form to localStorage and offers it back on the next visit.
 * Checkboxes are stored as booleans; hidden inputs (joined lists) are stored too and handed to
 * `onRestore` so the form can rebuild its own state from them.
 */
export function useFormDraft(key: string, formRef: React.RefObject<HTMLFormElement | null>, { enabled, onRestore }: {
  enabled: boolean; onRestore: (values: DraftValues) => void;
}) {
  const json = useSyncExternalStore(subscribeDraft, () => { try { return localStorage.getItem(key); } catch { return null; } }, () => null);
  const [handled, setHandled] = useState(false);
  const [saved, setSaved] = useState(false);
  let draft: { savedAt: string; values: DraftValues } | null = null;
  if (enabled && !handled && json) { try { draft = JSON.parse(json); } catch { draft = null; } }

  const save = () => {
    const f = formRef.current;
    if (!f) return;
    const values: DraftValues = {};
    for (const el of Array.from(f.elements)) {
      if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement)) continue;
      if (!el.name || el.name.startsWith("$") || el.disabled) continue; // skip React's $ACTION fields
      values[el.name] = el instanceof HTMLInputElement && el.type === "checkbox" ? el.checked : el.value;
    }
    writeDraft(key, JSON.stringify({ savedAt: new Date().toISOString(), values }));
    setHandled(true);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };
  const restore = () => {
    const f = formRef.current;
    if (!f || !draft) return;
    for (const [k, val] of Object.entries(draft.values)) {
      const el = f.elements.namedItem(k);
      if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement)) continue;
      if (el instanceof HTMLInputElement && el.type === "checkbox") el.checked = !!val;
      else if (el.type !== "hidden") el.value = String(val);
    }
    onRestore(draft.values);
    setHandled(true);
    toast.success("Draft restored");
  };
  const discard = () => { writeDraft(key, null); setHandled(true); };
  const clear = () => writeDraft(key, null);

  return { draft, saved, save, restore, discard, clear };
}

/** Read the current value of a named control (checkboxes → boolean). */
export function readField(form: HTMLFormElement | null, name: string): string | boolean {
  const el = form?.elements.namedItem(name);
  if (el instanceof HTMLInputElement && el.type === "checkbox") return el.checked;
  return el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement ? el.value : "";
}
