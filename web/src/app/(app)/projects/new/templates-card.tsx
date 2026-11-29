"use client";

/* PRD 11.6: start a project from a saved template */

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Card, CardHeader } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { Input, Label, Select } from "@/components/ui/form";
import { createFromTemplate, deleteProjectTemplate, type CopyState } from "../actions";

type Opt = { value: string; label: string };
export type TemplateItem = { id: number; name: string; description: string | null; surveys: number; source: string | null; by: string | null; at: string };

function UseModal({ t, clients, users, onClose }: { t: TemplateItem; clients: Opt[]; users: Opt[]; onClose: () => void }) {
  const router = useRouter();
  const [state, action, pending] = useActionState<CopyState, FormData>(createFromTemplate, undefined);
  useEffect(() => {
    if (state?.ok) { toast.success("Project created from template"); if (state.href) router.push(state.href); }
    else if (state?.error) toast.error(state.error);
  }, [state, router]);
  return (
    <Modal open onClose={onClose} title={`New Project from “${t.name}”`} icon={<Icon name="far fa-clone" />}>
      <form action={action}>
        <input type="hidden" name="templateId" value={t.id} />
        <div className="grid grid-cols-2 gap-3 p-4">
          <div className="col-span-2"><Label htmlFor="tp-name">Project name</Label><Input id="tp-name" name="name" required maxLength={200} autoFocus /></div>
          <div className="col-span-2"><Label htmlFor="tp-client">Client</Label><Select id="tp-client" name="clientId" defaultValue="" required><option value="" disabled>Select a client</option>{clients.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</Select></div>
          <div className="col-span-2"><Label htmlFor="tp-pm">Project Manager</Label><Select id="tp-pm" name="managerId" defaultValue="" required><option value="" disabled>Select a manager</option>{users.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</Select></div>
          <div><Label htmlFor="tp-start">Start date</Label><Input id="tp-start" name="startDate" type="date" required /></div>
          <div><Label htmlFor="tp-end">End date</Label><Input id="tp-end" name="endDate" type="date" required /></div>
          <p className="col-span-2 text-[#8d95a7]">Creates a draft project with {t.surveys} survey{t.surveys === 1 ? "" : "s"} from the template. Surveys take the project dates.</p>
        </div>
        <div className="flex justify-end gap-1 border-t border-[#e9ecef] p-4">
          <Button type="button" variant="light" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" size="sm" disabled={pending}>{pending && <Icon name="fas fa-spinner fa-spin" />}Create Project</Button>
        </div>
      </form>
    </Modal>
  );
}

export function TemplatesCard({ templates, clients, users }: { templates: TemplateItem[]; clients: Opt[]; users: Opt[] }) {
  const [use, setUse] = useState<TemplateItem | null>(null);
  const [busy, start] = useTransition();
  if (!templates.length) return null;
  return (
    <Card className="mb-4">
      <CardHeader icon={<Icon name="far fa-clone" />} title="Start from a Template" description="Saved project setups. Use Save as Template on any project to add one." />
      <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">
        {templates.map((t) => (
          <div key={t.id} className="flex flex-col rounded-[7px] border border-[#e3e8ef] p-3 text-xs">
            <div className="font-semibold text-heading">{t.name}</div>
            {t.description && <div className="mt-1 text-[#606980]">{t.description}</div>}
            <div className="mt-1.5 text-[11px] text-[#8d95a7]">{t.surveys} survey{t.surveys === 1 ? "" : "s"}{t.source && <> • from {t.source}</>} • {t.by ?? "—"}, {t.at}</div>
            <div className="mt-3 flex justify-end gap-1">
              <Button type="button" variant="light" size="sm" disabled={busy} onClick={() => { if (confirm(`Delete the template “${t.name}”?`)) start(async () => { await deleteProjectTemplate(t.id); toast.success("Template deleted"); }); }}><Icon name="far fa-trash-alt" />Delete</Button>
              <Button type="button" size="sm" onClick={() => setUse(t)}>Use Template</Button>
            </div>
          </div>
        ))}
      </div>
      {use && <UseModal t={use} clients={clients} users={users} onClose={() => setUse(null)} />}
    </Card>
  );
}
