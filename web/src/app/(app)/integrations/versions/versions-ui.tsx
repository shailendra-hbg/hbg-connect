"use client";

/* PRD 11.7: Add Version, Edit migration plan, Make Current and Deprecate controls */

import { useActionState, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import type { ActionState } from "@/lib/actions";
import { MIGRATION_STATUSES } from "@/config/api-versions";
import { addVersion, deprecateCurrent, makeCurrent, updateMigration } from "./actions";

type Opt = { value: string; label: string };
type Fn = (s: ActionState | undefined, fd: FormData) => Promise<ActionState | undefined>;

function FormModal({ title, fn, submit, onClose, children }: { title: string; fn: Fn; submit: string; onClose: () => void; children: React.ReactNode }) {
  const [state, action, pending] = useActionState(fn, undefined);
  useEffect(() => {
    if (state?.ok) { toast.success("Saved"); onClose(); }
    else if (state?.error) toast.error(state.error);
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Modal open onClose={onClose} title={title} icon={<Icon name="fas fa-code-branch" />}>
      <form action={action}>
        <div className="grid grid-cols-2 gap-3 p-4">{children}</div>
        <div className="flex justify-end gap-1 border-t border-[#e9ecef] p-4">
          <Button type="button" variant="light" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" size="sm" disabled={pending}>{pending && <Icon name="fas fa-spinner fa-spin" />}{submit}</Button>
        </div>
      </form>
    </Modal>
  );
}

const PlanFields = ({ users, due, status, owner, notes }: { users: Opt[]; due?: string | null; status?: string | null; owner?: number | null; notes?: string | null }) => <>
  <div><Label htmlFor="v-due">Migration due</Label><Input id="v-due" name="migrationDue" type="date" defaultValue={due ?? ""} /></div>
  <div><Label htmlFor="v-st">Migration status</Label><Select id="v-st" name="migrationStatus" defaultValue={status ?? "Not started"}>{MIGRATION_STATUSES.map((s) => <option key={s}>{s}</option>)}</Select></div>
  <div className="col-span-2"><Label htmlFor="v-own">Owner</Label><Select id="v-own" name="ownerId" defaultValue={owner ? String(owner) : ""}><option value="">Unassigned</option>{users.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}</Select></div>
  <div className="col-span-2"><Label htmlFor="v-log">What changes</Label><Textarea id="v-log" name="changelog" rows={3} maxLength={500} defaultValue={notes ?? ""} placeholder="Breaking changes, new fields, auth changes..." /></div>
</>;

export function AddVersionButton({ integrations, users }: { integrations: Opt[]; users: Opt[] }) {
  const [open, setOpen] = useState(false);
  return <>
    <Button size="sm" onClick={() => setOpen(true)}><Icon name="fas fa-plus" />Add Version</Button>
    {open && <FormModal title="Record a New API Version" fn={addVersion} submit="Add Version" onClose={() => setOpen(false)}>
      <div className="col-span-2"><Label htmlFor="v-int">Integration</Label><Select id="v-int" name="integrationId" defaultValue="" required><option value="" disabled>Select an integration</option>{integrations.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}</Select></div>
      <div><Label htmlFor="v-ver">Version</Label><Input id="v-ver" name="version" required placeholder="v2.5" maxLength={20} /></div>
      <div><Label htmlFor="v-rel">Released by partner</Label><Input id="v-rel" name="releasedOn" type="date" /></div>
      <PlanFields users={users} />
    </FormModal>}
  </>;
}

export function MigrationActions({ id, version, from, users, due, status, owner, notes }: { id: number; version: string; from: string; users: Opt[]; due: string | null; status: string | null; owner: number | null; notes: string | null }) {
  const [open, setOpen] = useState(false);
  const [busy, start] = useTransition();
  return <div className="flex justify-end gap-1">
    <Button variant="light" size="sm" onClick={() => setOpen(true)}><Icon name="far fa-edit" />Edit</Button>
    <Button size="sm" disabled={busy} onClick={() => { if (confirm(`Switch this integration from ${from} to ${version}? ${from} is kept as a previous version.`)) start(async () => { const r = await makeCurrent(id); if (r?.error) toast.error(r.error); else toast.success(`Now on ${version}`); }); }}>Make Current</Button>
    {open && <FormModal title={`Migration to ${version}`} fn={updateMigration.bind(null, id)} submit="Save Plan" onClose={() => setOpen(false)}><PlanFields users={users} due={due} status={status} owner={owner} notes={notes} /></FormModal>}
  </div>;
}

export function DeprecateButton({ id, version, sunset }: { id: number; version: string; sunset: string | null }) {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" className="text-[11px] font-semibold text-primary hover:text-gold" onClick={() => setOpen(true)}>{sunset ? "Change sunset" : "Mark deprecated"}</button>
    {open && <FormModal title={`${version} Deprecation`} fn={deprecateCurrent.bind(null, id)} submit="Save" onClose={() => setOpen(false)}>
      <p className="col-span-2 text-[#606980]">The partner stops serving {version} on the sunset date. Plan a migration before then.</p>
      <div className="col-span-2"><Label htmlFor="v-sun">Sunset date</Label><Input id="v-sun" name="sunsetOn" type="date" required defaultValue={sunset ?? ""} /></div>
    </FormModal>}
  </>;
}
