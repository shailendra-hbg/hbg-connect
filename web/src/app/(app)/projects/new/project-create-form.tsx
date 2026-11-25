"use client";

/* create-project.php: Project Details, Markets & Timeline, Delivery Requirements, Commercial Overview and
   Team & Ownership, with Project Control / Next Steps / Required for Creation beside them. */

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { DraftBanner, Field, FormFooter, useFormDraft } from "@/components/form-kit";
import { PROJECT_COUNTRIES, PROJECT_CURRENCIES, PROJECT_LANGUAGES, PROJECT_TYPES } from "@/config/options";
import type { ActionState } from "@/lib/actions";
import { cn } from "@/lib/utils";

type Opt = { value: string; label: string };

const STEPS = [
  ["Create Project", "Core project record"], ["Project Configuration", "Markets, ownership and requirements"],
  ["Survey Setup", "Survey, targeting and quotas"], ["Supplier Allocation", "Supply eligibility and caps"], ["Validation & Launch", "Review before fieldwork"],
];
const REQUIRED = ["Client", "Project name", "Project type", "At least one country", "Start and end dates", "Project Manager", "Currency"];

export function Suffix({ suffix, children }: { suffix: string; children: React.ReactNode }) {
  return (
    <div className="flex [&_input]:rounded-r-none">
      {children}
      <span className="grid shrink-0 place-items-center rounded-r-md border border-l-0 border-input bg-[#e9ecef] px-3 text-xs text-[#495057]">{suffix}</span>
    </div>
  );
}

/* multi-select as checkbox chips (the original used select2 multiple) */
export function Chips({ options, value, onToggle }: { options: readonly string[]; value: string[]; onToggle: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button key={o} type="button" aria-pressed={on} onClick={() => onToggle(o)}
            className={cn("rounded-full border px-3 py-1 text-xs transition-colors", on ? "border-primary bg-primary text-white" : "border-[#d9dce5] bg-white text-[#495057] hover:border-primary")}>
            {on && <Icon name="fas fa-check" className="mr-1" />}{o}
          </button>
        );
      })}
    </div>
  );
}

export function ProjectCreateForm({ action, clients, users, nextCode }: {
  action: (state: ActionState, fd: FormData) => Promise<ActionState>; clients: Opt[]; users: Opt[]; nextCode: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const formRef = useRef<HTMLFormElement>(null);
  const [countries, setCountries] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>(["English"]);
  const err = (k: string) => state?.fieldErrors?.[k];
  const toggle = (set: React.Dispatch<React.SetStateAction<string[]>>) => (v: string) => set((cur) => (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]));

  const draft = useFormDraft("hbg.projectDraft", formRef, {
    enabled: true,
    onRestore: (v) => {
      setCountries(String(v.country ?? "").split(", ").filter(Boolean));
      setLanguages(String(v.language ?? "").split(", ").filter(Boolean));
    },
  });
  useEffect(() => {
    if (state?.error) toast.error(state.error);
    else if (state?.fieldErrors) toast.error("Please fix the highlighted fields.");
  }, [state]);

  const userSelect = (name: string, placeholder: string) => (
    <Select id={name} name={name} defaultValue="" aria-invalid={!!err(name)}>
      <option value="">{placeholder}</option>
      {users.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
    </Select>
  );

  return (
    <>
      {draft.draft && <DraftBanner savedAt={draft.draft.savedAt} label="project" onRestore={draft.restore} onDiscard={draft.discard} />}
      {/* onSubmit keeps the entered values when validation fails (a plain form action would reset the form) */}
      <form id="projectForm" ref={formRef} action={formAction} noValidate
        onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); draft.clear(); startTransition(() => formAction(fd)); }}>
        <input type="hidden" name="source" value="manual" />
        <input type="hidden" name="country" value={countries.join(", ")} />
        <input type="hidden" name="language" value={languages.join(", ") || "English"} />
        <div className="grid grid-cols-1 gap-x-[15px] xl:grid-cols-12">
          <div className="space-y-[15px] xl:col-span-8">
            <Card>
              <CardHeader icon={<Icon name="fas fa-briefcase" />} title="Project Details" description="Core project identity and client association" />
              <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <Field className="md:col-span-6" name="clientId" label="Client" required error={err("clientId")} hint="Demand partner responsible for the project.">
                  <Select id="clientId" name="clientId" defaultValue="" aria-invalid={!!err("clientId")}>
                    <option value="">Select Client</option>
                    {clients.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </Select>
                </Field>
                <Field className="md:col-span-6" name="externalRef" label="External Client Project ID" error={err("externalRef")} hint="Optional client-side project reference.">
                  <Input id="externalRef" name="externalRef" placeholder="e.g. EXT-PRJ-78412" />
                </Field>
                <Field className="md:col-span-8" name="name" label="Project Name" required error={err("name")}>
                  <Input id="name" name="name" placeholder="Enter project name" aria-invalid={!!err("name")} />
                </Field>
                <Field className="md:col-span-4" name="projectType" label="Project Type" required error={err("projectType")}>
                  <Select id="projectType" name="projectType" defaultValue="" aria-invalid={!!err("projectType")}>
                    <option value="">Select Type</option>
                    {PROJECT_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </Select>
                </Field>
                <Field className="md:col-span-12" name="description" label="Project Description" error={err("description")}>
                  <Textarea id="description" name="description" rows={3} placeholder="Enter project purpose, scope or operational notes..." />
                </Field>
              </CardBody>
            </Card>

            <Card>
              <CardHeader icon={<Icon name="fas fa-globe-americas" />} iconTone="green" title="Markets & Timeline" description="Project geography, languages and fieldwork period" />
              <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field name="country" label="Countries" required error={err("country")} hint="A project may contain surveys across multiple markets.">
                  <Chips options={PROJECT_COUNTRIES} value={countries} onToggle={toggle(setCountries)} />
                </Field>
                <Field name="language" label="Languages" error={err("language")}>
                  <Chips options={PROJECT_LANGUAGES} value={languages} onToggle={toggle(setLanguages)} />
                </Field>
                <Field name="startDate" label="Start Date" required error={err("startDate")}>
                  <Input id="startDate" name="startDate" type="date" aria-invalid={!!err("startDate")} />
                </Field>
                <Field name="endDate" label="End Date" required error={err("endDate")}>
                  <Input id="endDate" name="endDate" type="date" aria-invalid={!!err("endDate")} />
                </Field>
              </CardBody>
            </Card>

            <Card>
              <CardHeader icon={<Icon name="fas fa-chart-line" />} iconTone="orange" title="Delivery Requirements" description="Initial sample and research specifications" />
              <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Field name="requiredCompletes" label="Required Completes" error={err("requiredCompletes")}>
                  <Input id="requiredCompletes" name="requiredCompletes" type="number" min={0} placeholder="e.g. 5000" />
                </Field>
                <Field name="expectedIr" label="Expected IR" error={err("expectedIr")}>
                  <Suffix suffix="%"><Input id="expectedIr" name="expectedIr" type="number" min={0} max={100} placeholder="e.g. 55" /></Suffix>
                </Field>
                <Field name="expectedLoi" label="Expected LOI" error={err("expectedLoi")}>
                  <Suffix suffix="min"><Input id="expectedLoi" name="expectedLoi" type="number" min={1} placeholder="e.g. 12" /></Suffix>
                </Field>
              </CardBody>
            </Card>

            <Card>
              <CardHeader icon={<Icon name="fas fa-dollar-sign" />} iconTone="orange" title="Commercial Overview" description="Project-level commercial planning information" />
              <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Field name="currency" label="Currency" required error={err("currency")}>
                  <Select id="currency" name="currency" defaultValue="USD">
                    {PROJECT_CURRENCIES.map(([c, l]) => <option key={c} value={c}>{l}</option>)}
                  </Select>
                </Field>
                <Field name="revenue" label="Estimated Revenue" error={err("revenue")}>
                  <Input id="revenue" name="revenue" type="number" min={0} step="0.01" placeholder="0.00" />
                </Field>
                <Field name="commercialNotes" label="Commercial Notes" error={err("commercialNotes")}>
                  <Input id="commercialNotes" name="commercialNotes" placeholder="Optional reference" />
                </Field>
              </CardBody>
            </Card>

            <Card>
              <CardHeader icon={<Icon name="fas fa-users" />} iconTone="purple" title="Team & Ownership" description="Operational ownership of project delivery" />
              <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-6">
                <Field className="md:col-span-3" name="managerId" label="Project Manager" required error={err("managerId")}>{userSelect("managerId", "Select Project Manager")}</Field>
                <Field className="md:col-span-3" name="accountOwnerId" label="Account Owner" error={err("accountOwnerId")}>{userSelect("accountOwnerId", "Select Account Owner")}</Field>
                <Field className="md:col-span-2" name="supplyOwnerId" label="Supply Owner" error={err("supplyOwnerId")}>{userSelect("supplyOwnerId", "Select")}</Field>
                <Field className="md:col-span-2" name="apiOwnerId" label="API Owner" error={err("apiOwnerId")}>{userSelect("apiOwnerId", "Select")}</Field>
                <Field className="md:col-span-2" name="qualityOwnerId" label="Quality Owner" error={err("qualityOwnerId")}>{userSelect("qualityOwnerId", "Select")}</Field>
              </CardBody>
            </Card>
          </div>

          <div className="mt-[15px] space-y-[15px] xl:col-span-4 xl:mt-0">
            <Card>
              <CardHeader icon={<Icon name="fas fa-sliders-h" />} iconTone="green" title="Project Control" description="Initial lifecycle settings" />
              <CardBody>
                <Field className="mb-3" name="status" label="Project Status" error={err("status")} hint="New projects should normally begin as Draft or Setup.">
                  <Select id="status" name="status" defaultValue="draft">
                    <option value="draft">Draft</option>
                    <option value="setup">Setup</option>
                  </Select>
                </Field>
                <Field className="mb-3" name="createdSource" label="Created Source" hint="Automatically assigned for this creation workflow.">
                  <Input id="createdSource" value="Manual" readOnly className="bg-surface-2" />
                </Field>
                <Field name="hbgId" label="HBG Project ID" hint={`Example: ${nextCode}`}>
                  <Input id="hbgId" value="Generated after save" readOnly className="bg-surface-2" />
                </Field>
              </CardBody>
            </Card>

            <Card>
              <CardHeader icon={<Icon name="fas fa-project-diagram" />} title="Next Steps" description="Project setup workflow" />
              <CardBody>
                <ol>
                  {STEPS.map(([title, sub], i) => (
                    <li key={title} className="flex items-start gap-3 border-b border-[#edf0f3] py-2.5 last:border-b-0">
                      <span className={cn("flex size-7 flex-none items-center justify-center rounded-full text-xs font-semibold", i === 0 ? "bg-primary text-white" : "bg-[#eef1f5] text-[#687187]")}>{i + 1}</span>
                      <div>
                        <div className="text-xs font-semibold text-primary">{title}</div>
                        <div className="text-[11px] text-[#8d95a7]">{sub}</div>
                      </div>
                    </li>
                  ))}
                </ol>
              </CardBody>
            </Card>

            <Card>
              <CardHeader icon={<Icon name="fas fa-clipboard-check" />} iconTone="orange" title="Required for Creation" description="Minimum project information" />
              <CardBody>
                <ul className="space-y-2 text-xs text-[#495057]">
                  {REQUIRED.map((r) => <li key={r}><Icon name="fas fa-check-circle" className="mr-2 text-[#19a963]" />{r}</li>)}
                </ul>
              </CardBody>
            </Card>
          </div>
        </div>
      </form>
      <FormFooter formId="projectForm" cancelHref="/projects" pending={pending} submitLabel="Create Project" submitIcon={<Icon name="fas fa-plus" />}
        onSaveDraft={draft.save} draftSaved={draft.saved} />
    </>
  );
}
