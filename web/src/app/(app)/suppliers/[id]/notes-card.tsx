"use client";

/* Operational Notes (supplier-details.php): note text, an icon-only edit button, and a textarea
   with Cancel / Save when editing. */

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Card, CardHeader } from "@/components/ui/card";
import { Textarea } from "@/components/ui/form";
import { updateSupplierNotes } from "../actions";

export function SupplierNotes({ supplierId, notes, canEdit }: { supplierId: number; notes: string | null; canEdit: boolean }) {
  const [editing, setEditing] = useState(false);
  const [state, action, pending] = useActionState(updateSupplierNotes.bind(null, supplierId), undefined);

  useEffect(() => {
    if (state?.ok) { toast.success("Notes saved"); setEditing(false); } // eslint-disable-line react-hooks/set-state-in-effect
    else if (state?.error) toast.error(state.error);
  }, [state]);

  return (
    <Card className="mb-[10px]">
      <CardHeader icon={<Icon name="far fa-sticky-note" />} iconTone="orange" title="Operational Notes" description="Internal HBG notes"
        actions={canEdit && !editing && <Button variant="light" size="sm" onClick={() => setEditing(true)} aria-label="Edit notes" className="[&_i]:pr-0"><Icon name="far fa-edit" /></Button>} />
      <div className="p-5">
        {editing ? (
          <form action={action}>
            <Textarea name="notes" rows={4} defaultValue={notes ?? ""} maxLength={2000} aria-label="Operational notes" autoFocus className="h-auto" />
            <div className="mt-2 text-right">
              <Button type="button" variant="light" size="sm" onClick={() => setEditing(false)}>Cancel</Button>
              <Button type="submit" size="sm" disabled={pending} className="ml-1">{pending && <Icon name="fas fa-spinner fa-spin" />}Save</Button>
            </div>
          </form>
        ) : (
          <div className="whitespace-pre-line text-xs text-[#212529]">{notes || "No operational notes yet."}</div>
        )}
      </div>
    </Card>
  );
}
