"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { FieldNote, Input, Label, Select, Textarea } from "@/components/ui/form";
import { useFormSubmit } from "@/lib/use-form-submit";
import { AUTH_METHODS } from "@/config/authentication";
import { requestRotation, saveCredentialRef, saveIpRule } from "./actions";

type Opt = { id: number; name: string };
const iconBtn = "inline-grid size-[29px] place-items-center rounded-[5px] border border-[#e1e3e7] text-primary hover:bg-[#f8f9fa] disabled:opacity-40";
const Warn = ({ children }: { children: React.ReactNode }) => <p className="mt-3 rounded-md bg-[#fff8e6] p-2 text-[11px] text-[#8a6d1f]"><Icon name="fas fa-shield-alt" className="mr-1" />{children}</p>;
function useDialog(action: Parameters<typeof useFormSubmit>[0], ok: string) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const form = useFormSubmit(action, () => { toast.success(ok); setOpen(false); router.refresh(); });
  const field = (name: string, label: string, el: React.ReactNode, req = false, cls = "") => <div className={cls}><Label htmlFor={`a-${name}`}>{label}{req && <span className="text-[#dc3545]"> *</span>}</Label>{el}<FieldNote error={form.errors?.[name]} /></div>;
  return { open, setOpen, field, ...form };
}

export type CredRow = { id: number; ref: string; integrationId: number; authType: string; secretRef: string; environment: string; createdOn: string; expiresOn: string | null; nextRotationOn: string | null; ownerId: number | null };

/* Add Credential Reference / Edit Metadata: secure credential metadata only */
export function CredentialButton({ row, integrations, owners }: { row?: CredRow; integrations: Opt[]; owners: Opt[] }) {
  const d = useDialog(saveCredentialRef.bind(null, row?.id ?? null), row ? "Credential metadata updated" : "Credential reference saved");
  const fid = `cred-${row?.id ?? "new"}`;
  return (
    <>
      {row ? <button type="button" title="Edit Metadata" onClick={() => d.setOpen(true)} className={iconBtn}><Icon name="fas fa-pen" /></button>
        : <Button size="sm" onClick={() => d.setOpen(true)}><Icon name="fas fa-plus" className="mr-1" />Add Credential Reference</Button>}
      <Modal open={d.open} onClose={() => d.setOpen(false)} size="lg" icon={<Icon name="fas fa-key" />} title={<>{row ? `Edit Metadata • ${row.ref}` : "Add Credential Reference"}<div className="text-[11px] font-normal text-[#8d95a7]">Secure credential metadata only</div></>}
        footer={<><Button type="button" variant="light" onClick={() => d.setOpen(false)}>Cancel</Button><Button type="submit" form={fid} disabled={d.pending}>{d.pending ? "Saving…" : "Save Reference"}</Button></>}>
        <form id={fid} onSubmit={d.onSubmit} autoComplete="off" className="grid gap-3 sm:grid-cols-2">
          {d.field("integrationId", "Integration", <Select id="a-integrationId" name="integrationId" defaultValue={row?.integrationId ?? ""}><option value="">Select Integration</option>{integrations.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}</Select>, true)}
          {d.field("authType", "Authentication Type", <Select id="a-authType" name="authType" defaultValue={row?.authType ?? ""}><option value="">Select Type</option>{AUTH_METHODS.map((m) => <option key={m}>{m}</option>)}</Select>, true)}
          {d.field("secretRef", "Secure Secret Reference", <><Input id="a-secretRef" name="secretRef" defaultValue={row?.secretRef} placeholder="vault://integrations/int-000001/production/api-key" spellCheck={false} /><p className="mt-1 text-[11px] text-[#8d95a7]">Reference identifier only. Do not enter the secret itself.</p></>, true, "sm:col-span-2")}
          {d.field("environment", "Environment", <Select id="a-environment" name="environment" defaultValue={row?.environment ?? ""}><option value="">Select Environment</option><option value="production">Production</option><option value="sandbox">Sandbox</option></Select>, true)}
          {d.field("createdOn", "Created Date", <Input id="a-createdOn" name="createdOn" type="date" defaultValue={row?.createdOn} />)}
          {d.field("expiresOn", "Expiry Date", <Input id="a-expiresOn" name="expiresOn" type="date" defaultValue={row?.expiresOn ?? ""} />)}
          {d.field("nextRotationOn", "Next Rotation Date", <Input id="a-nextRotationOn" name="nextRotationOn" type="date" defaultValue={row?.nextRotationOn ?? ""} />)}
          {d.field("ownerId", "Technical Owner", <Select id="a-ownerId" name="ownerId" defaultValue={row?.ownerId ?? ""}><option value="">Unassigned</option>{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</Select>)}
          {d.field("changeReason", "Change Reason", <Textarea id="a-changeReason" name="changeReason" rows={2} maxLength={300} />, !!row, "sm:col-span-2")}
        </form>
        <Warn>This form must never accept actual secrets. Production credential creation, rotation and revocation must be authorized and audited server-side.</Warn>
      </Modal>
    </>
  );
}

/* Request Credential Rotation */
export function RotationButton({ id, refId, pending: queued, disabled }: { id: number; refId: string; pending: boolean; disabled: boolean }) {
  const d = useDialog(requestRotation.bind(null, id), "Rotation requested");
  return (
    <>
      <button type="button" title={queued ? "Rotation pending" : "Request Rotation"} disabled={disabled || queued} onClick={() => d.setOpen(true)} className={iconBtn}><Icon name="fas fa-sync-alt" /></button>
      <Modal open={d.open} onClose={() => d.setOpen(false)} icon={<Icon name="fas fa-sync-alt" />} title="Request Credential Rotation"
        footer={<><Button type="button" variant="light" onClick={() => d.setOpen(false)}>Cancel</Button><Button type="submit" form={`rot-${id}`} disabled={d.pending}>{d.pending ? "Sending…" : "Request Rotation"}</Button></>}>
        <form id={`rot-${id}`} onSubmit={d.onSubmit} className="grid gap-3">
          <div><Label>Credential Reference</Label><Input value={refId} readOnly className="bg-[#f7f9fc]" /></div>
          {d.field("reason", "Reason", <Textarea id="a-reason" name="reason" rows={3} maxLength={300} />, true)}
        </form>
        <Warn>Rotation must be executed by an authorized backend service using secure secret-management infrastructure.</Warn>
      </Modal>
    </>
  );
}

export type IpRow = { id: number; ref: string; integrationId: number; environment: string; cidr: string; purpose: string; status: string };

/* Add IP Rule / Edit Rule */
export function IpRuleButton({ row, integrations }: { row?: IpRow; integrations: Opt[] }) {
  const d = useDialog(saveIpRule.bind(null, row?.id ?? null), row ? "IP rule updated" : "IP rule submitted for approval");
  const fid = `ip-${row?.id ?? "new"}`;
  return (
    <>
      {row ? <button type="button" title="Edit Rule" onClick={() => d.setOpen(true)} className={iconBtn}><Icon name="fas fa-pen" /></button>
        : <Button size="sm" variant="light" onClick={() => d.setOpen(true)}><Icon name="fas fa-plus" className="mr-1" />Add IP Rule</Button>}
      <Modal open={d.open} onClose={() => d.setOpen(false)} icon={<Icon name="fas fa-network-wired" />} title={row ? `Edit IP Rule • ${row.ref}` : "Add IP Rule"}
        footer={<><Button type="button" variant="light" onClick={() => d.setOpen(false)}>Cancel</Button><Button type="submit" form={fid} disabled={d.pending}>{d.pending ? "Saving…" : "Save Rule"}</Button></>}>
        <form id={fid} onSubmit={d.onSubmit} className="grid gap-3 sm:grid-cols-2">
          {d.field("integrationId", "Integration", <Select id="a-integrationId" name="integrationId" defaultValue={row?.integrationId ?? ""}><option value="">Select Integration</option>{integrations.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}</Select>, true)}
          {d.field("environment", "Environment", <Select id="a-environment" name="environment" defaultValue={row?.environment ?? "production"}><option value="sandbox">Sandbox</option><option value="production">Production</option></Select>)}
          {d.field("cidr", "IP Address / CIDR", <Input id="a-cidr" name="cidr" defaultValue={row?.cidr} placeholder="203.0.113.16/28" spellCheck={false} />, true)}
          {d.field("purpose", "Purpose", <Input id="a-purpose" name="purpose" defaultValue={row?.purpose} maxLength={120} />)}
          {d.field("status", "Status", <Select id="a-status" name="status" defaultValue={row?.status === "disabled" || row?.status === "rejected" ? "inactive" : "active"}><option value="active">Active</option><option value="inactive">Inactive</option></Select>)}
          {d.field("reason", "Change Reason", <Textarea id="a-reason" name="reason" rows={2} maxLength={255} />, !!row, "sm:col-span-2")}
        </form>
        <Warn>CIDR validation, overlapping-rule checks, approvals and audit logging must be enforced by the backend before changing network access. New or re-enabled rules become active once a second System Administrator approves them in API Settings.</Warn>
      </Modal>
    </>
  );
}
