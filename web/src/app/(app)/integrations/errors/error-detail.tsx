"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { FieldNote, Label, Select, Input, Textarea } from "@/components/ui/form";
import { useFormSubmit } from "@/lib/use-form-submit";
import { saveResolution } from "./actions";

export type ErrorDetail = {
  id: number; ref: string; integration: string; category: string; severity: string; count: string; first: string; last: string; message: string; errorCode: string;
  status: string; ownerId: number | null; resolvedAt: string | null; notes: string;
};

/* api-errors.php → API Error Details modal with Investigation & Resolution */
export function ErrorDetailButton({ e, owners, canEdit }: { e: ErrorDetail; owners: { id: number; name: string }[]; canEdit: boolean }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(e.status);
  const { errors, onSubmit, pending } = useFormSubmit(saveResolution.bind(null, e.id), () => { toast.success(`${e.ref} updated`); setOpen(false); });
  const item = (k: string, v: React.ReactNode) => <div><div className="text-[11px] text-[#8d95a7]">{k}</div><div className="font-semibold text-primary">{v}</div></div>;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} title="View Details" className="inline-grid size-[29px] place-items-center rounded-[5px] border border-[#e1e3e7] text-primary hover:bg-[#f8f9fa]"><Icon name="far fa-eye" /></button>
      <Modal open={open} onClose={() => setOpen(false)} title={<>API Error Details <span className="ml-1 text-xs text-[#8d95a7]">{e.ref}</span></>} icon={<Icon name="fas fa-bug" />} size="lg"
        footer={<><Button type="button" variant="light" onClick={() => setOpen(false)}>Cancel</Button>{canEdit && <Button type="submit" form={`err-${e.id}`} disabled={pending}>{pending ? "Saving…" : "Save Resolution"}</Button>}</>}>
        <div className="grid gap-3 text-xs sm:grid-cols-3">
          {item("Integration", e.integration)}{item("Category", e.category)}{item("Severity", <span className="capitalize">{e.severity}</span>)}
          {item("Occurrences", e.count)}{item("First Occurrence", e.first)}{item("Latest Occurrence", e.last)}
        </div>
        <div className="mt-3 text-xs">{item("Error Message", <>{e.message} <span className="ml-1 font-mono text-[11px] text-[#8d95a7]">{e.errorCode}</span></>)}</div>
        <form id={`err-${e.id}`} onSubmit={onSubmit} className="mt-4 border-t border-[#eef1f5] pt-3">
          <div className="mb-2 text-xs font-semibold text-primary"><Icon name="fas fa-tools" className="mr-1" />Investigation &amp; Resolution</div>
          <fieldset disabled={!canEdit} className="grid gap-3 sm:grid-cols-3">
            <div><Label>Status</Label><Select name="status" value={status} onChange={(ev) => setStatus(ev.target.value)}>
              <option value="open">Open</option><option value="investigating">Investigating</option><option value="monitoring">Monitoring</option><option value="resolved">Resolved</option></Select></div>
            <div><Label>Assigned Owner</Label><Select name="ownerId" defaultValue={e.ownerId ?? ""}><option value="">Unassigned</option>{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</Select></div>
            <div><Label>Resolution Date</Label><Input type="date" name="resolvedAt" defaultValue={e.resolvedAt ?? ""} disabled={status !== "resolved"} /></div>
            <div className="sm:col-span-3"><Label>Investigation Notes / Resolution</Label><Textarea name="notes" rows={3} defaultValue={e.notes} /><FieldNote error={errors?.notes} /></div>
          </fieldset>
        </form>
        <p className="mt-3 rounded-md bg-[#fff8e6] p-2 text-[11px] text-[#8a6d1f]"><Icon name="fas fa-shield-alt" className="mr-1" />Error investigation must use sanitized logs. Credentials, tokens, authentication secrets and sensitive respondent data must not be exposed through error messages or audit records.</p>
      </Modal>
    </>
  );
}
