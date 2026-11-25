"use client";

/* survey-list.php row Actions: the seven survey pages, Clone Survey and the lifecycle "Move to …" items,
   which open the Change Survey Status modal (reason required, audited). Also the Create Survey split button. */

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { RowMenu } from "@/components/row-menu";
import { Modal } from "@/components/ui/modal";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Field } from "@/components/form-kit";
import { useFormSubmit } from "@/lib/use-form-submit";
import { cn, titleCase } from "@/lib/utils";
import { cloneSurvey, moveSurvey } from "./actions";

const MOVE_ICON: Record<string, string> = {
  draft: "fas fa-pencil-alt", testing: "fas fa-vial", ready: "fas fa-check", live: "fas fa-play", paused: "fas fa-pause",
  closed: "fas fa-stop", reconciliation: "fas fa-balance-scale", archived: "fas fa-archive",
};

export function SurveyRowActions({ id, code, name, moves, canWrite }: { id: number; code: string; name: string; moves: string[]; canWrite: boolean }) {
  const [to, setTo] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const base = `/surveys/${id}`;
  return (
    <>
      <RowMenu viewLabel="Survey Details" items={[
        { label: "Survey Details", href: base, icon: "far fa-eye" },
        ...(canWrite ? [{ label: "Survey Configuration", href: `${base}/edit`, icon: "fas fa-cog" }] : []),
        { label: "Targeting & Qualifications", href: `${base}/targeting`, icon: "fas fa-bullseye" },
        { label: "Quota Management", href: `${base}/quotas`, icon: "fas fa-chart-pie" },
        { label: "Supplier Eligibility", href: `${base}/suppliers`, icon: "fas fa-user-check" },
        { label: "Survey Performance", href: `${base}/performance`, icon: "fas fa-chart-line" },
        { label: "Survey Activity", href: `${base}/activity`, icon: "fas fa-history" },
      ]} actions={canWrite ? [
        { label: "Clone Survey", icon: "far fa-copy", onClick: () => startTransition(() => cloneSurvey(id)) },
        ...moves.map((m) => ({ label: `Move to ${titleCase(m)}`, icon: MOVE_ICON[m], danger: m === "archived" || m === "closed", onClick: () => setTo(m) })),
      ] : []} />
      {to && <StatusModal id={id} code={code} name={name} to={to} onClose={() => setTo(null)} />}
    </>
  );
}

function StatusModal({ id, code, name, to, onClose }: { id: number; code: string; name: string; to: string; onClose: () => void }) {
  const router = useRouter();
  const { errors, onSubmit, pending } = useFormSubmit(moveSurvey.bind(null, id), () => {
    toast.success(`${name} moved to ${titleCase(to)}.`);
    onClose();
    router.refresh();
  });
  return (
    <Modal open centered onClose={onClose} title={<span>Move Survey to {titleCase(to)}<span className="block text-[11px] font-normal text-[#969daf]">Survey lifecycle changes are audited.</span></span>}
      footer={<>
        <Button type="button" variant="light" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="status-form" disabled={pending}>{pending ? "Saving..." : "Confirm"}</Button>
      </>}>
      <form id="status-form" onSubmit={onSubmit} noValidate>
        <input type="hidden" name="to" value={to} />
        <p className="mb-3 text-xs">Are you sure you want to move <b>{name}</b> ({code}) to <b>{titleCase(to)}</b>?</p>
        <Field name="status-reason" label="Reason" error={errors?.reason}>
          <Textarea id="status-reason" name="reason" rows={3} maxLength={300} placeholder="Enter reason for this status change..." aria-invalid={!!errors?.reason} autoFocus />
        </Field>
        <p className="mt-2 text-[11px] text-[#8d95a7]"><Icon name="fas fa-shield-alt" className="mr-1" />Status changes check survey edit permissions and write an audit record.</p>
      </form>
    </Modal>
  );
}

/* survey-details.php header: Change Status dropdown with the lifecycle moves */
export function ChangeStatusMenu({ id, code, name, moves }: { id: number; code: string; name: string; moves: string[] }) {
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState<string | null>(null);
  if (!moves.length) return null;
  return (
    <div className="relative inline-flex" onMouseLeave={() => setOpen(false)}>
      <button type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} className={buttonVariants({ variant: "light", size: "sm" })}>
        <Icon name="fas fa-exchange-alt" className="mr-1" />Change Status <Icon name="fas fa-caret-down" className="ml-1" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-[1000] mt-0.5 min-w-44 rounded-[.25rem] border border-black/15 bg-white py-2 text-xs shadow-[0_2px_3px_rgba(0,0,0,.2)]">
          {moves.map((m) => (
            <button key={m} type="button" role="menuitem" onClick={() => { setOpen(false); setTo(m); }}
              className={cn("block w-full px-3.5 py-2 text-left hover:bg-[#f8f9fa]", m === "archived" || m === "closed" ? "text-[#dc3545]" : "text-[#212529]")}>
              <Icon name={MOVE_ICON[m]} className="mr-1.5 w-[17px]" />Move to {titleCase(m)}
            </button>
          ))}
        </div>
      )}
      {to && <StatusModal id={id} code={code} name={name} to={to} onClose={() => setTo(null)} />}
    </div>
  );
}

const CREATE_OPTIONS = [["manual", "Manual", "fas fa-pen"], ["api", "API Ingestion", "fas fa-cloud-download-alt"], ["clone", "Clone Existing", "far fa-copy"], ["template", "From Template", "far fa-file-alt"]] as const;

export function CreateSurveyButton() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative inline-flex" onMouseLeave={() => setOpen(false)}>
      <Link href="/surveys/new" className={cn(buttonVariants(), "rounded-r-none")}><Icon name="fas fa-plus" className="mr-1" />Create Survey</Link>
      <button type="button" aria-label="More create options" aria-expanded={open} onClick={() => setOpen(!open)}
        className={cn(buttonVariants(), "rounded-l-none border-l border-white/20 px-2.5")}><Icon name="fas fa-caret-down" /></button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-[1000] mt-0.5 min-w-44 rounded-[.25rem] border border-black/15 bg-white py-2 text-xs shadow-[0_2px_3px_rgba(0,0,0,.2)]">
          {CREATE_OPTIONS.map(([mode, label, icon]) => (
            <Link key={mode} role="menuitem" href={`/surveys/new?mode=${mode}`} className="block px-3.5 py-2 text-[#212529] hover:bg-[#f8f9fa]">
              <Icon name={icon} className="mr-1.5 w-[17px] text-[#788196]" />{label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
