"use client";

/* PRD 11.9: Retry and Resolve on an open quota sync error */

import { useActionState, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { Label, Textarea } from "@/components/ui/form";
import { resolveQuotaSync, retryQuotaSync } from "./sync-actions";

export function SyncErrorActions({ surveyId, code, queued }: { surveyId: number; code: string; queued: boolean }) {
  const [open, setOpen] = useState(false);
  const [busy, start] = useTransition();
  const [state, action, pending] = useActionState(resolveQuotaSync.bind(null, surveyId), undefined);
  useEffect(() => {
    if (state?.ok) { toast.success("Marked resolved"); setOpen(false); } // eslint-disable-line react-hooks/set-state-in-effect
    else if (state?.error) toast.error(state.error);
  }, [state]);
  return <div className="flex justify-end gap-1">
    <Button variant="light" size="sm" disabled={busy || queued} onClick={() => start(async () => { const r = await retryQuotaSync(surveyId); if (r?.error) toast.error(r.error); else toast.success("Retry queued for the next sync cycle"); })}>
      <Icon name="fas fa-redo" />{queued ? "Retry queued" : "Retry"}</Button>
    <Button size="sm" onClick={() => setOpen(true)}><Icon name="fas fa-check" />Resolve</Button>
    {open && <Modal open onClose={() => setOpen(false)} title={`Resolve Quota Sync Error • ${code}`} icon={<Icon name="fas fa-sync-alt" />}>
      <form action={action}>
        <div className="p-4"><Label htmlFor="qs-res">How was it resolved?</Label>
          <Textarea id="qs-res" name="resolution" required minLength={5} maxLength={300} rows={3} placeholder="e.g. Partner fixed the region mapping; next sync succeeded" autoFocus /></div>
        <div className="flex justify-end gap-1 border-t border-[#e9ecef] p-4">
          <Button type="button" variant="light" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
          <Button type="submit" size="sm" disabled={pending}>{pending && <Icon name="fas fa-spinner fa-spin" />}Mark Resolved</Button>
        </div>
      </form>
    </Modal>}
  </div>;
}
