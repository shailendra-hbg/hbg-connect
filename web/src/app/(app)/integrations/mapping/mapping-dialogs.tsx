"use client";
import { createContext, useContext, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { FieldNote, Input, Label, Select, Textarea } from "@/components/ui/form";
import { useFormSubmit } from "@/lib/use-form-submit";
import { MAP_DIRECTIONS, MAP_TYPES, type HbgOption } from "@/config/mapping";
import { saveMapping, validateAllMappings } from "./actions";

export type EditRow = { id: number; ref: string; integrationId: number; mapType: string; externalKey: string; externalValue: string; hbgValue: string | null; direction: string; version: string; effectiveDate: string | null; status: string; validation: string };
const Ctx = createContext<(row: EditRow | null) => void>(() => {});

/* one Add / Edit Mapping dialog for the page; HBG options are sent once, not per row */
export function MappingProvider({ options, integrations, children }: { options: Record<string, HbgOption[]>; integrations: { id: number; name: string }[]; children: React.ReactNode }) {
  const [row, setRow] = useState<EditRow | null | undefined>(undefined);
  return (
    <Ctx.Provider value={setRow}>
      {children}
      {row !== undefined && <MappingDialog key={row?.id ?? "new"} row={row} options={options} integrations={integrations} onClose={() => setRow(undefined)} />}
    </Ctx.Provider>
  );
}

export function AddMappingButton() {
  const open = useContext(Ctx);
  return <Button size="sm" onClick={() => open(null)}><Icon name="fas fa-plus" className="mr-1" />Add Mapping</Button>;
}

export function EditMappingButton({ row }: { row: EditRow }) {
  const open = useContext(Ctx);
  const title = row.validation === "unmapped" ? "Resolve Mapping" : row.validation === "conflict" || row.validation === "invalid" ? "Resolve Conflict" : "Edit Mapping";
  return <button type="button" title={title} onClick={() => open(row)} className={`inline-grid size-[29px] place-items-center rounded-[5px] border border-[#e1e3e7] hover:bg-[#f8f9fa] ${title === "Edit Mapping" ? "text-primary" : "text-[#d9534f]"}`}><Icon name={title === "Edit Mapping" ? "fas fa-pen" : "fas fa-wrench"} /></button>;
}

function MappingDialog({ row, options, integrations, onClose }: { row: EditRow | null; options: Record<string, HbgOption[]>; integrations: { id: number; name: string }[]; onClose: () => void }) {
  const router = useRouter();
  const [type, setType] = useState(row?.mapType ?? "");
  const [hbg, setHbg] = useState(row?.hbgValue ?? "");
  const { errors, onSubmit, pending } = useFormSubmit(saveMapping.bind(null, row?.id ?? null), () => { toast.success(row ? `${row.ref} saved` : "Mapping added"); onClose(); router.refresh(); });
  const opts = options[type] ?? [];
  const entity = opts.find((o) => o.id === hbg)?.entity ?? "";
  const f = (name: string, label: string, el: React.ReactNode, req = false, cls = "") => <div className={cls}><Label htmlFor={`m-${name}`}>{label}{req && <span className="text-[#dc3545]"> *</span>}</Label>{el}<FieldNote error={errors?.[name]} /></div>;
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-exchange-alt" />} title={<>{row ? `Edit Mapping • ${row.ref}` : "Add Mapping"}<div className="text-[11px] font-normal text-[#8d95a7]">Configure external-to-HBG standardized value mapping</div></>}
      footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="submit" form="map-form" disabled={pending}>{pending ? "Saving…" : "Save Mapping"}</Button></>}>
      <form id="map-form" onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
        {f("integrationId", "Integration", <Select id="m-integrationId" name="integrationId" defaultValue={row?.integrationId ?? ""}><option value="">Select Integration</option>{integrations.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}</Select>, true)}
        {f("mapType", "Mapping Type", <Select id="m-mapType" name="mapType" value={type} onChange={(e) => { setType(e.target.value); setHbg(""); }}><option value="">Select Mapping Type</option>{MAP_TYPES.map((t) => <option key={t}>{t}</option>)}</Select>, true)}
        {f("externalKey", "External Key", <Input id="m-externalKey" name="externalKey" defaultValue={row?.externalKey} placeholder="country_code" spellCheck={false} />, true)}
        {f("externalValue", "External Value", <Input id="m-externalValue" name="externalValue" defaultValue={row?.externalValue} placeholder="US" spellCheck={false} />, true)}
        {f("hbgValue", "HBG Standard Value", <><Select id="m-hbgValue" name="hbgValue" value={hbg} onChange={(e) => setHbg(e.target.value)} disabled={!type}><option value="">Select HBG Value</option>{opts.map((o) => <option key={o.id} value={o.id}>{o.text} ({o.id})</option>)}</Select><p className="mt-1 text-[11px] text-[#8d95a7]">Options are based on the selected HBG master-data category.</p></>, true)}
        {f("hbgEntityId", "HBG Entity ID", <Input id="m-hbgEntityId" value={entity} readOnly className="bg-[#f7f9fc]" />)}
        {f("direction", "Direction", <Select id="m-direction" name="direction" defaultValue={row?.direction ?? "inbound"}>{MAP_DIRECTIONS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}</Select>, true)}
        {f("version", "Version", <Input id="m-version" value={row ? `${row.version} → next on save` : "v1.0"} readOnly className="bg-[#f7f9fc]" />)}
        {f("effectiveDate", "Effective Date", <Input id="m-effectiveDate" name="effectiveDate" type="date" defaultValue={row?.effectiveDate ?? ""} />)}
        {f("status", "Mapping Status", <Select id="m-status" name="status" defaultValue={row?.status ?? "active"}><option value="active">Active</option><option value="inactive">Inactive</option></Select>)}
        {f("validation", "Validation Status", <Input id="m-validation" value={row ? row.validation[0].toUpperCase() + row.validation.slice(1) : "Checked on save"} readOnly className="bg-[#f7f9fc]" />)}
        {f("changeReason", "Change Reason", <Textarea id="m-changeReason" name="changeReason" rows={2} maxLength={300} />, !!row, "sm:col-span-2")}
      </form>
      <p className="mt-3 rounded-md bg-[#fff8e6] p-2 text-[11px] text-[#8a6d1f]"><Icon name="fas fa-shield-alt" className="mr-1" />Mapping validation checks HBG master-data compatibility, duplicate mappings, conflicting direction rules and effective dates before activation.</p>
    </Modal>
  );
}

export function ValidateButton() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Button size="sm" variant="light" disabled={pending} onClick={() => start(async () => {
      const r = await validateAllMappings();
      if (r.error) toast.error(r.error); else { toast.success(r.message); router.refresh(); }
    })}><Icon name={pending ? "fas fa-spinner fa-spin" : "fas fa-check-double"} className="mr-1" />{pending ? "Validating…" : "Validate"}</Button>
  );
}
