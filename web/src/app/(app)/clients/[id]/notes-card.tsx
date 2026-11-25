"use client";

/* Internal Notes card (client-details.php): text with an Edit button that swaps in a textarea
   with Cancel / Save Notes. */

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Card, CardHeader } from "@/components/ui/card";
import { updateClientNotes } from "../actions";

export function NotesCard({ clientId, notes, canEdit, footer }: { clientId: number; notes: string | null; canEdit: boolean; footer: React.ReactNode }) {
  const [editing, setEditing] = useState(false);
  const [state, action, pending] = useActionState(updateClientNotes.bind(null, clientId), undefined);

  useEffect(() => {
    if (state?.ok) { toast.success("Notes saved"); setEditing(false); } // eslint-disable-line react-hooks/set-state-in-effect
    else if (state?.error) toast.error(state.error);
  }, [state]);

  return (
    <Card className="h-full">
      <CardHeader icon={<Icon name="far fa-sticky-note" />} iconTone="orange" title="Internal Notes" description="Visible to administrators only"
        actions={canEdit && !editing && <Button variant="light" size="sm" onClick={() => setEditing(true)}><Icon name="far fa-edit" />Edit</Button>} />
      <div className="p-5">
        {editing ? (
          <form action={action}>
            <textarea name="notes" defaultValue={notes ?? ""} maxLength={2000} aria-label="Internal notes" autoFocus
              className="block h-[120px] w-full rounded-[6px] border border-input px-3 py-1.5 text-[13px] text-[#495057] shadow-[inset_0_1px_2px_rgba(0,0,0,.075)] focus:border-focus focus:outline-none focus:ring-[0.15rem] focus:ring-focus/15" />
            <div className="mt-2 text-right">
              <Button type="button" variant="light" size="sm" onClick={() => setEditing(false)}>Cancel</Button>
              <Button type="submit" size="sm" disabled={pending} className="ml-1 rounded-[7px]">{pending && <Icon name="fas fa-spinner fa-spin" />}Save Notes</Button>
            </div>
          </form>
        ) : (
          <p className="whitespace-pre-line text-xs leading-[1.7] text-[#606980]">{notes || "No internal notes yet."}</p>
        )}
        <hr className="my-4 border-black/10" />
        {footer}
      </div>
    </Card>
  );
}
