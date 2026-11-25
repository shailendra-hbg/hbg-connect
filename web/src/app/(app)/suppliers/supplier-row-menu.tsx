"use client";

/* suppliers.php row actions: eye button, split dropdown, and the Activate / Deactivate item that
   opens #statusModal (reason required, audited). */

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { RowMenu, type RowMenuItem } from "@/components/row-menu";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { changeSupplierStatus } from "./actions";

export function SupplierRowMenu({ id, name, active, items, canWrite }: { id: number; name: string; active: boolean; items: RowMenuItem[]; canWrite: boolean }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState(false);
  const [pending, start] = useTransition();
  const verb = active ? "deactivate" : "activate";

  const confirm = () => {
    if (!reason.trim()) { setError(true); document.getElementById(`status-reason-${id}`)?.focus(); return; }
    start(async () => {
      const res = await changeSupplierStatus(id, active ? "inactive" : "active", reason);
      if (res.error) { toast.error(res.error); return; }
      toast.success(`${name} ${active ? "deactivated" : "activated"}`);
      setOpen(false);
    });
  };

  return (
    <>
      <RowMenu viewHref={`/suppliers/${id}`} viewLabel="View" items={items}
        actions={canWrite ? [{
          label: active ? "Deactivate" : "Activate", icon: active ? "fas fa-ban" : "fas fa-check-circle", danger: active,
          onClick: () => { setReason(""); setError(false); setOpen(true); },
        }] : []} />
      <Modal open={open} onClose={() => setOpen(false)} centered
        title={<span>{active ? "Deactivate Supplier" : "Activate Supplier"}<small className="block text-xs font-normal text-[#6c757d]">Supplier lifecycle changes are audited.</small></span>}
        footer={<>
          <Button variant="light" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={confirm} disabled={pending}>{pending ? "Saving…" : "Confirm"}</Button>
        </>}>
        <p className="mb-4 whitespace-normal">Are you sure you want to <strong>{verb}</strong> <strong>{name}</strong>?</p>
        <div className="mb-4">
          <label htmlFor={`status-reason-${id}`} className="mb-2 inline-block text-xs text-[#59637a]">Reason</label>
          <Textarea id={`status-reason-${id}`} rows={3} value={reason} aria-invalid={error || undefined}
            onChange={(e) => { setReason(e.target.value); setError(false); }} placeholder="Enter reason for this status change..." />
        </div>
        <div className="whitespace-normal rounded-[.25rem] border border-[#e5eaf0] bg-[#fff3cd] px-5 py-3 text-[11px] text-[#856404]">
          <Icon name="fas fa-info-circle" className="mr-1" /> This action requires the <strong>Suppliers</strong> write permission and is recorded in the audit log.
        </div>
      </Modal>
    </>
  );
}
