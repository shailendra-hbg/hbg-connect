"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import { buttonVariants } from "@/components/ui/button";
import { SubmitButton } from "@/components/submit-button";
import { cn, toDateInput } from "@/lib/utils";
import type { ActionState } from "@/lib/actions";

export type FieldDef = {
  name: string;
  label: string;
  type?: "text" | "email" | "number" | "select" | "textarea" | "date" | "checkbox" | "password" | "url";
  options?: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
  step?: string;
  hint?: string;
  span?: 1 | 2 | 3;
  section?: string;
};

export function EntityForm({
  action, fields, defaults = {}, submitLabel = "Save", cancelHref, columns = 2, resetOnSuccess,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  fields: FieldDef[];
  defaults?: Record<string, unknown>;
  submitLabel?: string;
  cancelHref?: string;
  columns?: 1 | 2 | 3;
  /** clear the form after a successful (non-redirecting) save */
  resetOnSuccess?: boolean;
}) {
  const [state, formAction] = useActionState(action, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.ok) {
      toast.success("Saved");
      if (resetOnSuccess) formRef.current?.reset();
    }
  }, [state, resetOnSuccess]);

  const sections: { title?: string; fields: FieldDef[] }[] = [];
  for (const f of fields) {
    const last = sections[sections.length - 1];
    if (f.section || !last) sections.push({ title: f.section, fields: [f] });
    else last.fields.push(f);
  }
  const grid = { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3" }[columns];
  const span = (s?: number) => (s === 3 ? "md:col-span-3" : s === 2 ? "md:col-span-2" : "");

  return (
    <form ref={formRef} action={formAction} className="space-y-6" noValidate>
      {sections.map((sec, si) => (
        <fieldset key={si} className="space-y-4">
          {sec.title && <legend className="mb-1 text-[13px] font-semibold text-foreground">{sec.title}</legend>}
          <div className={cn("grid grid-cols-1 gap-4", grid)}>
            {sec.fields.map((f) => {
              const err = state?.fieldErrors?.[f.name];
              const raw = defaults[f.name];
              const dv = raw instanceof Date ? toDateInput(raw) : (raw as string | number | boolean | null | undefined);
              const common = { id: f.name, name: f.name, "aria-invalid": err ? true : undefined, required: f.required, placeholder: f.placeholder };
              return (
                <div key={f.name} className={span(f.span)}>
                  {f.type === "checkbox" ? (
                    <label className="mt-6 flex items-center gap-2 text-[13px]">
                      <input type="checkbox" name={f.name} defaultChecked={!!dv} className="size-4 accent-[var(--primary)]" />
                      {f.label}
                    </label>
                  ) : (
                    <>
                      <Label htmlFor={f.name}>
                        {f.label}
                        {f.required && <span className="text-danger"> *</span>}
                      </Label>
                      {f.type === "select" ? (
                        <Select {...common} defaultValue={dv == null ? "" : String(dv)}>
                          {!f.required && <option value="">—</option>}
                          {f.required && dv == null && <option value="" disabled>Select…</option>}
                          {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </Select>
                      ) : f.type === "textarea" ? (
                        <Textarea {...common} defaultValue={dv == null ? "" : String(dv)} rows={3} />
                      ) : (
                        <Input {...common} type={f.type ?? "text"} step={f.step} defaultValue={dv == null ? "" : String(dv)} autoComplete={f.type === "password" ? "new-password" : undefined} />
                      )}
                    </>
                  )}
                  {err ? <p className="mt-1 text-xs text-danger">{err}</p> : f.hint ? <p className="mt-1 text-xs text-muted">{f.hint}</p> : null}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}
      <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
        {cancelHref && <Link href={cancelHref} className={buttonVariants({ variant: "secondary" })}>Cancel</Link>}
        <SubmitButton>{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
