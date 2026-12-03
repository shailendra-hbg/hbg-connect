"use client";

/* project-configuration.php: General, Markets & Timeline, Delivery, Team, Commercial on the left;
   Lifecycle, API Synchronization, Change Governance and Related Configuration on the right. */

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Button, ButtonLink, buttonVariants } from "@/components/ui/button";
import { Input, Select, Switch, Textarea } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { StatusBadge } from "@/components/ui/badge";
import { Field, Note } from "@/components/form-kit";
import { PROJECT_COUNTRIES, PROJECT_CURRENCIES, PROJECT_LANGUAGES, PROJECT_STATUSES, PROJECT_TYPES } from "@/config/options";
import type { ActionState } from "@/lib/actions";
import { titleCase } from "@/lib/utils";
import { Chips, Suffix } from "../../new/project-create-form";

type Opt = { value: string; label: string };
export type ProjectConfig = {
  id: number; code: string; status: string; source: string; clientId: number; externalRef: string; name: string; projectType: string;
  description: string; countries: string[]; languages: string[]; startDate: string; endDate: string; requiredCompletes: number;
  expectedIr: string; expectedLoi: string; currency: string; revenue: number; minTargetMargin: string;
  managerId: string; accountOwnerId: string; supplyOwnerId: string; apiOwnerId: string; qualityOwnerId: string;
  syncProject: boolean; syncSurveys: boolean; syncCommercial: boolean; syncStatus: boolean;
};
export type SyncInfo = { lastSync: string; integration: string; health: string } | null;

const STATUS_HELP: Record<string, string> = {
  draft: "Draft projects are not visible to suppliers and cannot receive traffic.",
  setup: "Setup projects are being configured; surveys and allocations can be prepared before launch.",
  live: "Live projects may contain active surveys and receive traffic through configured supplier allocations.",
  paused: "Paused projects keep their configuration but do not receive new traffic.",
  closed: "Closed projects no longer receive traffic; reporting remains available.",
  reconciliation: "Projects in reconciliation are closed to traffic while client and supplier counts are finalised.",
  archived: "Archived projects are read-only and kept for history and reporting.",
};
const GOVERNANCE = [
  ["fas fa-history", "Change History", "Previous and new values retained"], ["fas fa-user-check", "User Attribution", "User or system actor recorded"],
  ["far fa-calendar-check", "Effective Dating", "Commercial changes preserve history"], ["fas fa-lock", "Audit Protection", "Audit records are not editable"],
];
const SYNC = [
  ["syncProject", "Project Synchronization", "Accept updates from client API"], ["syncSurveys", "Survey Synchronization", "Synchronize linked surveys"],
  ["syncCommercial", "Commercial Auto-Update", "Accept commercial changes automatically"], ["syncStatus", "Status Auto-Update", "Accept client lifecycle changes"],
] as const;

export function ProjectConfigForm({ action, project: p, clients, users, sync }: {
  action: (state: ActionState, fd: FormData) => Promise<ActionState>; project: ProjectConfig; clients: Opt[]; users: Opt[]; sync: SyncInfo;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const formRef = useRef<HTMLFormElement>(null);
  const [countries, setCountries] = useState(p.countries);
  const [languages, setLanguages] = useState(p.languages);
  const [status, setStatus] = useState(p.status);
  const err = (k: string) => state?.fieldErrors?.[k];
  const toggle = (set: React.Dispatch<React.SetStateAction<string[]>>) => (v: string) => set((cur) => (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]));
  /* markets the project had that are not in the standard list stay selectable */
  const countryOptions = [...new Set([...PROJECT_COUNTRIES, ...p.countries])];
  const languageOptions = [...new Set([...PROJECT_LANGUAGES, ...p.languages])];

  useEffect(() => {
    if (state?.ok) toast.success("Project configuration saved.");
    else if (state?.error) toast.error(state.error);
  }, [state]);

  const reset = () => { formRef.current?.reset(); setCountries(p.countries); setLanguages(p.languages); setStatus(p.status); };
  const userSelect = (name: keyof ProjectConfig, placeholder: string) => (
    <Select id={name} name={name} defaultValue={String(p[name] ?? "")} aria-invalid={!!err(name)}>
      <option value="">{placeholder}</option>
      {users.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
    </Select>
  );

  return (
    <>
      <form id="projectConfigForm" ref={formRef} action={formAction} noValidate
        onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => formAction(fd)); }}>
        <input type="hidden" name="country" value={countries.join(", ")} />
        <input type="hidden" name="language" value={languages.join(", ")} />
        <div className="grid grid-cols-1 gap-x-[15px] xl:grid-cols-12">
          <div className="space-y-[15px] xl:col-span-8">
            {p.status === "live" && (
              <Note icon={<Icon name="fas fa-exclamation-triangle" />} tone="warning">
                <strong>Live Project Configuration</strong><br />
                This project is currently Live. Configuration changes may affect active surveys, routing, delivery and reporting. Material changes are recorded in the project audit history.
              </Note>
            )}

            <Card>
              <CardHeader icon={<Icon name="fas fa-sliders-h" />} title="General Configuration" description="Core project identification and client association" />
              <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field name="code" label="HBG Project ID" hint="HBG-controlled immutable identifier."><Input id="code" value={p.code} readOnly className="bg-surface-2" /></Field>
                <Field name="externalRef" label="External Client Project ID" error={err("externalRef")}><Input id="externalRef" name="externalRef" defaultValue={p.externalRef} /></Field>
                <Field name="name" label="Project Name" required error={err("name")}><Input id="name" name="name" defaultValue={p.name} aria-invalid={!!err("name")} /></Field>
                <Field name="projectType" label="Project Type" error={err("projectType")}>
                  <Select id="projectType" name="projectType" defaultValue={p.projectType} aria-invalid={!!err("projectType")}>
                    <option value="">Select Type</option>
                    {PROJECT_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </Select>
                </Field>
                <Field name="clientId" label="Client" error={err("clientId")} hint={p.status === "live" ? "Changing the client of a live project should require controlled approval." : undefined}>
                  <Select id="clientId" name="clientId" defaultValue={String(p.clientId)}>
                    {clients.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </Select>
                </Field>
                <Field name="source" label="Created Source" hint="Original record source is preserved."><Input id="source" value={p.source === "api" ? "API" : "Manual"} readOnly className="bg-surface-2" /></Field>
                <Field className="md:col-span-2" name="description" label="Project Description" error={err("description")}>
                  <Textarea id="description" name="description" rows={3} defaultValue={p.description} />
                </Field>
              </CardBody>
            </Card>

            <Card>
              <CardHeader icon={<Icon name="fas fa-globe-americas" />} iconTone="green" title="Markets & Timeline" description="Project geography and lifecycle dates" />
              <CardBody>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Field name="country" label="Countries" error={err("country")}><Chips options={countryOptions} value={countries} onToggle={toggle(setCountries)} /></Field>
                  <Field name="language" label="Languages" error={err("language")}><Chips options={languageOptions} value={languages} onToggle={toggle(setLanguages)} /></Field>
                  <Field name="startDate" label="Start Date" error={err("startDate")}><Input id="startDate" name="startDate" type="date" defaultValue={p.startDate} /></Field>
                  <Field name="endDate" label="End Date" error={err("endDate")}><Input id="endDate" name="endDate" type="date" defaultValue={p.endDate} /></Field>
                </div>
                <Note icon={<Icon name="fas fa-exclamation-triangle" />} tone="warning" className="mt-2">
                  Removing a market from a live project may affect linked surveys and supplier allocations. Existing transaction history must remain unchanged.
                </Note>
              </CardBody>
            </Card>

            <Card>
              <CardHeader icon={<Icon name="fas fa-chart-line" />} iconTone="orange" title="Delivery Requirements" description="Project-level sample and performance expectations" />
              <CardBody>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <Field name="requiredCompletes" label="Required Completes" error={err("requiredCompletes")}><Input id="requiredCompletes" name="requiredCompletes" type="number" min={0} defaultValue={p.requiredCompletes} /></Field>
                  <Field name="expectedIr" label="Expected IR" error={err("expectedIr")}><Suffix suffix="%"><Input id="expectedIr" name="expectedIr" type="number" min={0} max={100} defaultValue={p.expectedIr} /></Suffix></Field>
                  <Field name="expectedLoi" label="Expected LOI" error={err("expectedLoi")}><Suffix suffix="min"><Input id="expectedLoi" name="expectedLoi" type="number" min={1} defaultValue={p.expectedLoi} /></Suffix></Field>
                </div>
                <Note icon={<Icon name="fas fa-info-circle" />} className="mt-2">
                  These values represent project-level expectations. Individual surveys may define their own CPI, LOI, IR, required completes, targeting and quotas.
                </Note>
              </CardBody>
            </Card>

            <Card>
              <CardHeader icon={<Icon name="fas fa-users" />} iconTone="purple" title="Team & Ownership" description="Responsibility for project delivery" />
              <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-6">
                <Field className="md:col-span-3" name="managerId" label="Project Manager" error={err("managerId")}>{userSelect("managerId", "Select Project Manager")}</Field>
                <Field className="md:col-span-3" name="accountOwnerId" label="Account Owner" error={err("accountOwnerId")}>{userSelect("accountOwnerId", "Select Account Owner")}</Field>
                <Field className="md:col-span-2" name="supplyOwnerId" label="Supply Owner">{userSelect("supplyOwnerId", "Select")}</Field>
                <Field className="md:col-span-2" name="apiOwnerId" label="API Owner">{userSelect("apiOwnerId", "Select")}</Field>
                <Field className="md:col-span-2" name="qualityOwnerId" label="Quality Owner">{userSelect("qualityOwnerId", "Select")}</Field>
              </CardBody>
            </Card>

            <Card>
              <CardHeader icon={<Icon name="fas fa-dollar-sign" />} iconTone="orange" title="Commercial Configuration" description="Project-level financial planning" />
              <CardBody>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <Field name="currency" label="Currency" error={err("currency")}>
                    <Select id="currency" name="currency" defaultValue={p.currency}>{PROJECT_CURRENCIES.map(([c]) => <option key={c}>{c}</option>)}</Select>
                  </Field>
                  <Field name="revenue" label="Estimated Revenue" error={err("revenue")}><Input id="revenue" name="revenue" type="number" min={0} step="0.01" defaultValue={p.revenue} /></Field>
                  <Field name="minTargetMargin" label="Minimum Target Margin" error={err("minTargetMargin")}><Suffix suffix="%"><Input id="minTargetMargin" name="minTargetMargin" type="number" min={0} max={100} step="0.1" defaultValue={p.minTargetMargin} /></Suffix></Field>
                </div>
                <Note icon={<Icon name="fas fa-info-circle" />} className="mt-2">
                  Project-level commercial values are planning controls. Transaction-level client revenue, supplier cost and margin should remain historically preserved for reconciliation.
                </Note>
              </CardBody>
            </Card>
          </div>

          <div className="mt-[15px] space-y-[15px] xl:col-span-4 xl:mt-0">
            <Card>
              <CardHeader icon={<Icon name="fas fa-toggle-on" />} iconTone="green" title="Lifecycle" description="Project status and availability" />
              <CardBody>
                <Field name="status" label="Project Status" error={err("status")}>
                  <Select id="status" name="status" value={status} onChange={(e) => setStatus(e.target.value)}>
                    {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
                  </Select>
                </Field>
                <div className="mb-4 mt-3 rounded-[7px] border border-[#edf0f4] bg-[#fafcfe] p-3 text-[11px] leading-[1.6] text-[#686f79]">
                  <div className="mb-1">Current Status: <StatusBadge value={status} /></div>
                  {STATUS_HELP[status]}
                </div>
                <Field name="changeReason" label="Change Reason" required={status !== p.status} error={err("changeReason")}>
                  <Textarea id="changeReason" name="changeReason" rows={2} placeholder="Reason for this configuration or status change" aria-invalid={!!err("changeReason")} />
                </Field>
              </CardBody>
            </Card>

            <Card>
              <CardHeader icon={<Icon name="fas fa-sync-alt" />} iconTone="purple" title="API Synchronization" description="External source behavior" />
              <CardBody>
                {SYNC.map(([name, title, sub]) => (
                  <div key={name} className="flex items-center justify-between border-b border-[#edf0f3] py-2.5 last:border-b-0">
                    <div><div className="text-xs font-semibold text-primary">{title}</div><div className="text-[10px] text-[#8d95a7]">{sub}</div></div>
                    <Switch name={name} defaultChecked={p[name]} label={<span className="sr-only">{title}</span>} />
                  </div>
                ))}
                <dl className="mt-3 space-y-1.5 text-[11px]">
                  {([["Last Successful Sync", sync?.lastSync ?? "—"], ["Integration", sync?.integration ?? "No client integration"], ["Sync Status", sync ? <StatusBadge key="h" value={sync.health} /> : "—"]] as const).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-2"><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></div>
                  ))}
                </dl>
              </CardBody>
            </Card>

            <Card>
              <CardHeader icon={<Icon name="fas fa-shield-alt" />} iconTone="orange" title="Change Governance" description="Controls for live configuration" />
              <CardBody>
                {GOVERNANCE.map(([icon, title, sub]) => (
                  <div key={title} className="flex items-center gap-2.5 border-b border-[#edf0f3] py-2 last:border-b-0">
                    <Icon name={icon} className="w-4 text-[#18a660]" />
                    <div><div className="text-xs font-semibold text-primary">{title}</div><div className="text-[10px] text-[#8d95a7]">{sub}</div></div>
                  </div>
                ))}
              </CardBody>
            </Card>

            <Card>
              <CardHeader icon={<Icon name="fas fa-link" />} title="Related Configuration" description="Continue project setup" />
              <CardBody className="space-y-1.5">
                {([["fas fa-poll", "Survey Setup", `/projects/${p.id}/surveys`], ["fas fa-random", "Supplier Allocation", `/projects/${p.id}/allocation`], ["fas fa-chart-bar", "Project Reports", `/projects/${p.id}/report`]] as const).map(([icon, label, href]) => (
                  <Link key={label} href={href} className="flex items-center justify-between rounded-md border border-[#edf0f4] px-3 py-2 text-xs font-semibold text-primary hover:border-primary">
                    <span><Icon name={icon} className="mr-2" />{label}</span><Icon name="fas fa-chevron-right" className="text-[10px] text-[#8d95a7]" />
                  </Link>
                ))}
              </CardBody>
            </Card>
          </div>
        </div>
      </form>

      <div className="sticky bottom-0 z-10 -mx-[15px] -mb-[15px] mt-[15px] flex flex-wrap items-center justify-between gap-2 border-t border-[#e5eaf0] bg-white/95 px-6 py-3.5">
        <ButtonLink href={`/projects/${p.id}`} className="inline-flex items-center justify-center whitespace-nowrap border text-xs font-normal leading-[18px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-65 [&_i]:pr-[5px] [&_svg]:mr-[5px] [&_svg]:size-3.5 [&_svg]:shrink-0 rounded-[7px] border-primary bg-[rgb(32_38_84/8%)] text-primary hover:border-gold hover:bg-[linear-gradient(180deg,#ffd84d,#d9a800)] cursor-pointer px-4 py-2" variant="outline">Cancel</ButtonLink>
        <div className="flex gap-2">
          <Button className="bg-white hover:bg-[#f7f9fc] hover:text-primary inline-flex items-center justify-center whitespace-nowrap border-transparent text-xs font-normal leading-[18px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-65 [&_i]:pr-[5px] [&_svg]:mr-[5px] [&_svg]:size-3.5 [&_svg]:shrink-0 rounded-[7px] border-0 bg-[linear-gradient(180deg,#ffd84d,#d9a800)] text-[#1f2d3d] shadow-[0_10px_30px_-8px_rgba(245,197,24,.6)] cursor-pointer px-4 py-2" type="button" variant="light" onClick={reset}><Icon name="fas fa-undo" /> Reset</Button>
          <Button type="submit" form="projectConfigForm" disabled={pending}>{pending ? <Icon name="fas fa-spinner fa-spin" /> : <Icon name="fas fa-save" />} Save</Button>
        </div>
      </div>
    </>
  );
}
