"use client";

/* PRD 11.6: Clone Project and Save as Template, each in a modal */

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, LayoutTemplate } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { Input, Label, Switch, Textarea } from "@/components/ui/form";
import { cloneProject, saveProjectTemplate, type CopyState } from "../actions";

type Kind = "clone" | "template";

function CopyModal({ kind, projectId, name, surveys, onClose }: { kind: Kind; projectId: number; name: string; surveys: number; onClose: () => void }) {
  const router = useRouter();
  const fn = kind === "clone" ? cloneProject : saveProjectTemplate;
  const [state, action, pending] = useActionState<CopyState, FormData>(fn.bind(null, projectId), undefined);
  useEffect(() => {
    if (state?.ok) { toast.success(kind === "clone" ? "Project cloned" : "Template saved"); onClose(); if (state.href) router.push(state.href); }
    else if (state?.error) toast.error(state.error);
  }, [state, kind, onClose, router]);
  return (
    <Modal open onClose={onClose} title={kind === "clone" ? "Clone Project" : "Save as Template"} icon={kind === "clone" ? <Icon name="far fa-copy" /> : <Icon name="far fa-clone" />}>
      <form action={action}>
        <div className="space-y-3 p-4">
          <p className="text-[#606980]">{kind === "clone"
            ? "Makes a new draft project with the same configuration. Counts, sync state and the external reference start again."
            : "Keeps this project's setup without its client, dates or counts, so new projects can start from it."}</p>
          <div><Label htmlFor="cp-name">{kind === "clone" ? "New project name" : "Template name"}</Label>
            <Input id="cp-name" name="name" required maxLength={kind === "clone" ? 200 : 160} defaultValue={kind === "clone" ? `Copy of ${name}` : name} autoFocus /></div>
          {kind === "template" && <div><Label htmlFor="cp-desc">Description</Label><Textarea id="cp-desc" name="description" maxLength={500} rows={2} placeholder="What kind of project this template is for" /></div>}
          <Switch name="surveys" defaultChecked label={`Include surveys, qualifications and quotas (${surveys})`} />
          <Switch name="supply" defaultChecked label="Include supplier allocation and exclusions" />
        </div>
        <div className="flex justify-end gap-1 border-t border-[#e9ecef] p-4">
          <Button type="button" variant="light" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" size="sm" disabled={pending}>{pending && <Icon name="fas fa-spinner fa-spin" />}{kind === "clone" ? "Clone Project" : "Save Template"}</Button>
        </div>
      </form>
    </Modal>
  );
}

export function CopyButtons({ projectId, name, surveys }: { projectId: number; name: string; surveys: number }) {
  const [open, setOpen] = useState<Kind | null>(null);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen("clone")}><Copy /> Clone</Button>
      <Button variant="secondary" onClick={() => setOpen("template")}><LayoutTemplate /> Save as Template</Button>
      {open && <CopyModal kind={open} projectId={projectId} name={name} surveys={surveys} onClose={() => setOpen(null)} />}
    </>
  );
}
