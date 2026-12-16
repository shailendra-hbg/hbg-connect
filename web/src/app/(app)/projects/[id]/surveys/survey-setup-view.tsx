"use client";

/* survey-setup.php: Project Surveys table (search + Status / Source / Readiness filters), the Configure Survey
   editor (General, Targeting & Qualifications, Quotas, URLs & Redirects, Validation) and the Add Survey modal. */

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select, Switch, Textarea } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { Table } from "@/components/ui/table";
import { Badge, Pill, StatusBadge } from "@/components/ui/badge";
import { Field, Note } from "@/components/form-kit";
import { ClientPagination, usePaged } from "@/components/client-pagination";
import { DEVICE_TYPES, MARKET_OPTIONS, QUAL_CATEGORIES, QUAL_CONDITIONS, QUOTA_TYPES, SETUP_COUNTRIES, SETUP_LANGUAGES, SURVEY_STATUSES } from "@/config/options";
import type { SetupCheck } from "@/lib/survey-readiness";
import { cn, fmt, titleCase } from "@/lib/utils";
import { Suffix } from "../../new/project-create-form";
import { createProjectSurvey, saveQualification, saveQuota, saveSurveySetup } from "./actions";
import { useFormSubmit } from "@/lib/use-form-submit";

export type SetupRow = {
  id: number; code: string; externalRef: string | null; name: string; country: string; language: string; cpi: number; loi: number; ir: number;
  requiredCompletes: number; qualifications: number; quotas: number; suppliers: number; source: string; status: string; ready: boolean;
};
type Qual = { id: number; code: string; question: string; category: string; conditionOp: string; answers: string; isRequired: boolean; source: string };
type Quota = {
  id: number; code: string; name: string; quotaType: string; criteria: string; target: number; achieved: number; enforcement: string; status: string;
  state: { label: string; tone: "neutral" | "danger" | "warning" | "success" }; lastSync: string;
};
export type EditorSurvey = {
  id: number; code: string; externalRef: string; source: string; name: string; country: string; language: string; cpi: string; loi: string; ir: string;
  requiredCompletes: string; startDate: string; endDate: string; status: string; devices: string[]; targetAudience: string;
  surveyUrl: string; entryParam: string; testUrl: string; version: number; checks: SetupCheck[]; score: number; ready: boolean;
  qualifications: Qual[]; quotas: Quota[];
};

const COUNTRY_NAME: Record<string, string> = Object.fromEntries(MARKET_OPTIONS);
const countryName = (c: string) => COUNTRY_NAME[c] ?? c;
/** the original option lists, plus the saved value when it is not one of them */
const withCurrent = (list: readonly string[], v: string) => (list.includes(v) ? list : [...list, v]);
const sourceLabel = (s: string) => (s === "api" ? "API" : "Manual");

/* =============================== table =============================== */
export function SurveySetupTable({ projectId, projectCode, rows, selectedId, canWrite, openAdd }: {
  projectId: number; projectCode: string; rows: SetupRow[]; selectedId: number | null; canWrite: boolean; openAdd: boolean;
}) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [source, setSource] = useState("");
  const [readiness, setReadiness] = useState("");
  const [adding, setAdding] = useState(openAdd && canWrite);
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter((r) => (!s || [r.name, r.code, r.externalRef, countryName(r.country), r.language].some((v) => v?.toLowerCase().includes(s)))
      && (!status || r.status === status) && (!source || r.source === source) && (!readiness || (readiness === "ready") === r.ready));
  }, [rows, q, status, source, readiness]);
  const pg = usePaged(filtered, 5);
  const { setPage } = pg;
  useEffect(() => setPage(1), [q, status, source, readiness, setPage]);

  return (
    <Card className="mb-[15px]">
      <CardHeader icon={<Icon name="fas fa-clipboard-list" />} title="Project Surveys" description="Survey configuration and fieldwork readiness"
        actions={<>
          <Badge tone="primary">Project {projectCode}</Badge>
          {canWrite && <Button size="sm" onClick={() => setAdding(true)}><Icon name="fas fa-plus" className="mr-1" />Add Survey</Button>}
        </>} />
      <CardBody>
        <div className="mb-3 grid grid-cols-1 gap-2 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
          <div className="relative">
            <Icon name="fas fa-search" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa3b2]" />
            <Input aria-label="Search surveys" placeholder="Survey ID, name, country..." className="pl-8" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All Statuses</option>
            {SURVEY_STATUSES.slice(0, 6).map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
          </Select>
          <Select aria-label="Source" value={source} onChange={(e) => setSource(e.target.value)}>
            <option value="">All Sources</option><option value="api">API</option><option value="manual">Manual</option>
          </Select>
          <Select aria-label="Readiness" value={readiness} onChange={(e) => setReadiness(e.target.value)}>
            <option value="">All Readiness</option><option value="ready">Ready</option><option value="attention">Needs Attention</option>
          </Select>
        </div>
        <Table>
          <thead><tr>{["Survey", "Country", "CPI", "LOI", "IR", "Required", "Qualifications", "Quotas", "Suppliers", "Source", "Status", "Readiness", "Action"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={13} className="text-center">{rows.length ? "No matching surveys found" : "No surveys have been added to this project yet."}</td></tr>
            ) : pg.shown.map((r) => (
              <tr key={r.id} className={cn(r.id === selectedId && "bg-[#f6f7fb]")}>
                <td>
                  <Link href={`/surveys/${r.id}`} className="font-semibold text-primary hover:text-gold">{r.name}</Link>
                  <div className="text-[10px] text-[#8d95a7]">{r.code} • {r.externalRef ?? "Manual"}</div>
                </td>
                <td>{countryName(r.country)}<div className="text-[10px] text-[#8d95a7]">{r.language}</div></td>
                <td>{fmt.money(r.cpi)}</td>
                <td>{r.loi.toFixed(1)} min</td>
                <td>{fmt.pct(r.ir)}</td>
                <td>{fmt.num(r.requiredCompletes)}</td>
                <td>{r.qualifications}</td>
                <td>{r.quotas}</td>
                <td>{r.suppliers}</td>
                <td><Pill tone={r.source === "api" ? "purple" : "light"}>{sourceLabel(r.source)}</Pill></td>
                <td><StatusBadge value={r.status} /></td>
                <td>{r.ready ? <Pill tone="success" dot>Ready</Pill> : <Pill tone="warning" dot>Attention</Pill>}</td>
                <td>
                  <Link href={`?survey=${r.id}#survey-editor`} scroll={false} aria-label={`Configure ${r.name}`}
                    className="inline-grid size-[29px] place-items-center rounded-[5px] border border-[#e1e3e7] bg-white hover:border-primary">
                    <Icon name="fas fa-pen" className="text-[11px] text-primary" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
        <ClientPagination {...pg} entity="surveys" labels="text" />
      </CardBody>
      {adding && <AddSurveyModal projectId={projectId} projectCode={projectCode} surveys={rows} onClose={() => setAdding(false)} />}
    </Card>
  );
}

/* =============================== add survey =============================== */
function AddSurveyModal({ projectId, projectCode, surveys, onClose }: { projectId: number; projectCode: string; surveys: SetupRow[]; onClose: () => void }) {
  const router = useRouter();
  const [method, setMethod] = useState("manual");
  const { errors, onSubmit, pending } = useFormSubmit(createProjectSurvey.bind(null, projectId), (s) => {
    toast.success("Survey created. Configure it below before activating.");
    onClose();
    router.push(`?survey=${s.id}#survey-editor`, { scroll: false });
  });
  return (
    <Modal open onClose={onClose} size="lg" title={<span>Add Survey<span className="block text-[11px] font-normal text-[#969daf]">Create a new survey under {projectCode}</span></span>}
      footer={<>
        <Button type="button" variant="light" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="add-survey-form" disabled={pending}><Icon name="fas fa-plus" className="mr-1" />{pending ? "Creating..." : "Create Survey"}</Button>
      </>}>
      <form id="add-survey-form" onSubmit={onSubmit} noValidate className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Field name="new-name" label="Survey Name" required error={errors?.name} className="md:col-span-2">
          <Input id="new-name" name="name" maxLength={200} aria-invalid={!!errors?.name} autoFocus />
        </Field>
        <Field name="new-method" label="Creation Method">
          <Select id="new-method" name="method" value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="manual">Manual</option><option value="clone">Clone Existing</option><option value="template">Template</option>
          </Select>
        </Field>
        {method === "clone" ? (
          <Field name="new-clone" label="Survey to Clone" required error={errors?.cloneFrom}>
            <Select id="new-clone" name="cloneFrom" defaultValue="">
              <option value="">Select survey</option>
              {surveys.map((s) => <option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}
            </Select>
          </Field>
        ) : <div className="hidden md:block" />}
        <Field name="new-country" label="Country">
          <Select id="new-country" name="country" defaultValue="US">{SETUP_COUNTRIES.map((c) => <option key={c} value={c}>{countryName(c)}</option>)}</Select>
        </Field>
        <Field name="new-language" label="Language">
          <Select id="new-language" name="language" defaultValue="English">{SETUP_LANGUAGES.map((l) => <option key={l}>{l}</option>)}</Select>
        </Field>
        <Field name="new-required" label="Required Completes" error={errors?.requiredCompletes}>
          <Input id="new-required" name="requiredCompletes" type="number" min={1} defaultValue={500} aria-invalid={!!errors?.requiredCompletes} />
        </Field>
        <Note icon={<Icon name="fas fa-info-circle" />} className="md:col-span-2">
          After creation, configure qualifications, quotas, survey URLs, supplier allocation and fieldwork validation before activating the survey.
        </Note>
      </form>
    </Modal>
  );
}

/* =============================== editor =============================== */
const TABS = [
  ["general", "General", "fas fa-sliders-h"], ["targeting", "Targeting & Qualifications", "fas fa-bullseye"], ["quotas", "Quotas", "fas fa-chart-pie"],
  ["urls", "URLs & Redirects", "fas fa-link"], ["validation", "Validation", "fas fa-check-circle"],
] as const;
const REDIRECTS = [["Complete", "/redirect/complete"], ["Terminate", "/redirect/terminate"], ["Quota Full", "/redirect/quota-full"], ["Security", "/redirect/security"]] as const;
const TAB_OF: Record<string, (typeof TABS)[number][0]> = { surveyUrl: "urls", entryParam: "urls", testUrl: "urls", targetAudience: "targeting", devices: "targeting" };

export function SurveyEditor({ projectId, survey: s, canWrite }: { projectId: number; survey: EditorSurvey; canWrite: boolean }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("general");
  const [qual, setQual] = useState<Qual | "new" | null>(null);
  const [quota, setQuota] = useState<Quota | "new" | null>(null);
  const { errors, onSubmit, pending } = useFormSubmit(saveSurveySetup.bind(null, projectId, s.id), () => {
    toast.success("Survey configuration saved.");
    router.refresh();
  }, (st) => {
    /* jump to the tab holding the first invalid field */
    const first = Object.keys(st.fieldErrors ?? {})[0];
    if (first) setTab(TAB_OF[first] ?? "general");
  });
  const discard = () => {
    if (confirm("Discard unsaved survey changes?")) formRef.current?.reset();
  };
  const err = (k: string) => errors?.[k];
  const ro = !canWrite;

  return (
    <Card id="survey-editor" className="mb-[15px] scroll-mt-20">
      <CardHeader icon={<Icon name="fas fa-cog" />} iconTone="purple" title={`Configure Survey — ${s.name}`}
        description={`${s.code} • ${countryName(s.country)} • ${sourceLabel(s.source)}`} actions={<StatusBadge value={s.status} />} />
      <div role="tablist" className="scroll-thin flex gap-1 overflow-x-auto border-b border-black/[.125] px-5">
        {TABS.map(([k, label, icon]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={cn("-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors",
              tab === k ? "border-gold text-primary" : "border-transparent text-[#7b8497] hover:text-primary")}>
            <Icon name={icon} className="mr-1.5" />{label}
          </button>
        ))}
      </div>

      <form ref={formRef} onSubmit={onSubmit} noValidate>
        <fieldset disabled={ro} className="contents">
          {/* ---------------- General ---------------- */}
          <CardBody hidden={tab !== "general"} className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <Field name="s-code" label="HBG Survey ID"><Input id="s-code" value={s.code} readOnly className="bg-[#f4f6f9]" /></Field>
            <Field name="s-ext" label="External Survey ID" error={err("externalRef")}>
              <Input id="s-ext" name="externalRef" defaultValue={s.externalRef} maxLength={60} />
            </Field>
            <Field name="s-source" label="Source"><Input id="s-source" value={sourceLabel(s.source)} readOnly className="bg-[#f4f6f9]" /></Field>
            <Field name="s-name" label="Survey Name" required error={err("name")} className="md:col-span-3">
              <Input id="s-name" name="name" defaultValue={s.name} maxLength={200} aria-invalid={!!err("name")} />
            </Field>
            <Field name="s-country" label="Country">
              <Select id="s-country" name="country" defaultValue={s.country}>{withCurrent(SETUP_COUNTRIES, s.country).map((c) => <option key={c} value={c}>{countryName(c)}</option>)}</Select>
            </Field>
            <Field name="s-language" label="Language">
              <Select id="s-language" name="language" defaultValue={s.language}>{withCurrent(SETUP_LANGUAGES, s.language).map((l) => <option key={l}>{l}</option>)}</Select>
            </Field>
            <Field name="s-cpi" label="Client CPI" error={err("cpi")}>
              <div className="flex [&_input]:rounded-l-none">
                <span className="grid shrink-0 place-items-center rounded-l-md border border-r-0 border-input bg-[#e9ecef] px-3 text-xs text-[#495057]">$</span>
                <Input id="s-cpi" name="cpi" type="number" step="0.01" min={0} defaultValue={s.cpi} aria-invalid={!!err("cpi")} />
              </div>
            </Field>
            <Field name="s-loi" label="Expected LOI" error={err("loi")}>
              <Suffix suffix="min"><Input id="s-loi" name="loi" type="number" min={1} max={120} defaultValue={s.loi} aria-invalid={!!err("loi")} /></Suffix>
            </Field>
            <Field name="s-ir" label="Expected IR" error={err("ir")}>
              <Suffix suffix="%"><Input id="s-ir" name="ir" type="number" min={1} max={100} defaultValue={s.ir} aria-invalid={!!err("ir")} /></Suffix>
            </Field>
            <Field name="s-req" label="Required Completes" error={err("requiredCompletes")}>
              <Input id="s-req" name="requiredCompletes" type="number" min={1} defaultValue={s.requiredCompletes} aria-invalid={!!err("requiredCompletes")} />
            </Field>
            <Field name="s-start" label="Start Date" error={err("startDate")}><Input id="s-start" name="startDate" type="date" defaultValue={s.startDate} /></Field>
            <Field name="s-end" label="End Date" error={err("endDate")}><Input id="s-end" name="endDate" type="date" defaultValue={s.endDate} aria-invalid={!!err("endDate")} /></Field>
            <Field name="s-status" label="Status" error={err("status")}>
              <Select id="s-status" name="status" defaultValue={s.status} aria-invalid={!!err("status")}>
                {SURVEY_STATUSES.map((st) => <option key={st} value={st}>{titleCase(st)}</option>)}
              </Select>
            </Field>
          </CardBody>

          {/* ---------------- Targeting & Qualifications ---------------- */}
          <CardBody hidden={tab !== "targeting"}>
            <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              <Field name="s-devices" label="Device Requirements" error={err("devices")}>
                <div id="s-devices" className="flex flex-wrap gap-4 pt-1.5">
                  {DEVICE_TYPES.map((d) => <Switch key={d} name="devices" value={d} label={d} defaultChecked={s.devices.includes(d)} />)}
                </div>
              </Field>
              <Field name="s-audience" label="Target Audience" error={err("targetAudience")} className="md:col-span-2">
                <Textarea id="s-audience" name="targetAudience" rows={2} maxLength={500} defaultValue={s.targetAudience} />
              </Field>
            </div>
            <SubHead title="Survey Qualifications" text="Standardized HBG qualification requirements applied to this survey."
              action={canWrite && <Button type="button" size="sm" variant="outline" onClick={() => setQual("new")}><Icon name="fas fa-plus" className="mr-1" />Add Qualification</Button>} />
            <Table>
              <thead><tr>{["Qualification", "Category", "Condition", "Allowed Value", "Required", "Source", ""].map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {s.qualifications.length === 0 ? <tr><td colSpan={7} className="text-center">No qualifications configured</td></tr> : s.qualifications.map((q) => (
                  <tr key={q.id}>
                    <td><span className="font-semibold text-primary">{q.question}</span><div className="text-[10px] text-[#8d95a7]">{q.code}</div></td>
                    <td>{q.category}</td>
                    <td>{q.conditionOp}</td>
                    <td className="whitespace-normal">{q.answers}</td>
                    <td>{q.isRequired ? "Yes" : "No"}</td>
                    <td><Pill tone={q.source === "Client API" ? "purple" : "light"}>{q.source}</Pill></td>
                    <td>{canWrite && <EditButton label={`Edit ${q.question}`} onClick={() => setQual(q)} />}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardBody>

          {/* ---------------- Quotas ---------------- */}
          <CardBody hidden={tab !== "quotas"}>
            <SubHead title="Survey Quotas" text="Total, demographic and interlocked quota controls."
              action={canWrite && <Button type="button" size="sm" variant="outline" onClick={() => setQuota("new")}><Icon name="fas fa-plus" className="mr-1" />Add Quota</Button>} />
            <Table>
              <thead><tr>{["Quota", "Type", "Target", "Current", "Remaining", "Hard / Soft", "Status", "Last Sync", ""].map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {s.quotas.length === 0 ? <tr><td colSpan={9} className="text-center">No quotas configured</td></tr> : s.quotas.map((q) => (
                  <tr key={q.id}>
                    <td><span className="font-semibold text-primary">{q.name}</span><div className="text-[10px] text-[#8d95a7]">{q.code} • {q.criteria}</div></td>
                    <td>{q.quotaType}</td>
                    <td>{fmt.num(q.target)}</td>
                    <td>{fmt.num(q.achieved)}</td>
                    <td>{fmt.num(Math.max(q.target - q.achieved, 0))}</td>
                    <td>{titleCase(q.enforcement)}</td>
                    <td><StatusBadge value={q.status} label={q.state.label} tone={q.state.tone} /></td>
                    <td>{q.lastSync}</td>
                    <td>{canWrite && <EditButton label={`Edit ${q.name}`} onClick={() => setQuota(q)} />}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardBody>

          {/* ---------------- URLs & Redirects ---------------- */}
          <CardBody hidden={tab !== "urls"} className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <Field name="s-url" label="Client Survey URL" error={err("surveyUrl")} className="md:col-span-3">
              <Input id="s-url" name="surveyUrl" type="url" defaultValue={s.surveyUrl} placeholder="https://survey.example.com/s/123?rid={RID}" aria-invalid={!!err("surveyUrl")} />
            </Field>
            <Field name="s-param" label="Entry Parameter" error={err("entryParam")}>
              <Input id="s-param" name="entryParam" defaultValue={s.entryParam} maxLength={60} aria-invalid={!!err("entryParam")} />
            </Field>
            <Field name="s-test" label="Test URL" error={err("testUrl")} className="md:col-span-4">
              <Input id="s-test" name="testUrl" type="url" defaultValue={s.testUrl} aria-invalid={!!err("testUrl")} />
            </Field>
            {REDIRECTS.map(([label, path]) => (
              <Field key={label} name={`s-r-${label}`} label={label} className="md:col-span-2">
                <Input id={`s-r-${label}`} value={path} readOnly className="bg-[#f4f6f9] font-mono" />
              </Field>
            ))}
          </CardBody>
        </fieldset>

        {/* ---------------- Validation ---------------- */}
        <CardBody hidden={tab !== "validation"} className="grid grid-cols-1 items-center gap-5 md:grid-cols-[180px_1fr]">
          <div className="text-center">
            <div className="relative mx-auto grid size-[120px] place-items-center rounded-full"
              style={{ background: `conic-gradient(${s.ready ? "#1dbd6c" : "#e3b10e"} ${s.score * 3.6}deg, #eef1f5 0deg)` }}>
              <div className="grid size-[96px] place-items-center rounded-full bg-white text-[22px] font-bold text-primary">{s.score}%</div>
            </div>
            <div className="mt-2 text-xs font-semibold text-primary">{s.ready ? "Configuration Complete" : "Needs Attention"}</div>
          </div>
          <ul className="space-y-2.5">
            {s.checks.map((c) => (
              <li key={c.key} className="flex gap-2.5">
                <Icon name={c.state === "ok" ? "fas fa-check-circle" : c.state === "warn" ? "fas fa-exclamation-circle" : "fas fa-times-circle"}
                  className={cn("mt-0.5", c.state === "ok" ? "text-[#1dbd6c]" : c.state === "warn" ? "text-[#e3b10e]" : "text-[#d94646]")} />
                <div><div className="text-xs font-semibold text-primary">{c.label}</div><div className="text-[11px] text-[#8d95a7]">{c.text}</div></div>
              </li>
            ))}
          </ul>
        </CardBody>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/[.125] px-5 py-3">
          <span className="text-[11px] text-[#8d95a7]"><Icon name="fas fa-history" className="mr-1" />Survey configuration changes are retained in version and audit history.</span>
          {canWrite && (
            <div className="flex gap-2">
              <Button type="button" variant="light" onClick={discard}>Discard</Button>
              <Button type="submit" disabled={pending}><Icon name="fas fa-save" className="mr-1" />{pending ? "Saving..." : "Save Survey"}</Button>
            </div>
          )}
        </div>
      </form>

      {qual && <QualModal key={qual === "new" ? "new" : qual.id} projectId={projectId} surveyId={s.id} qual={qual === "new" ? null : qual} onClose={() => setQual(null)} />}
      {quota && <QuotaModal key={quota === "new" ? "new" : quota.id} projectId={projectId} surveyId={s.id} quota={quota === "new" ? null : quota} onClose={() => setQuota(null)} />}
    </Card>
  );
}

function SubHead({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
      <div><h3 className="text-[14px] font-semibold text-primary">{title}</h3><p className="text-[11px] text-[#969daf]">{text}</p></div>
      {action}
    </div>
  );
}

function EditButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button type="button" variant="light" size="icon" aria-label={label} onClick={onClick}><Icon name="fas fa-pen" className="text-[11px] text-primary" /></Button>
  );
}

/* =============================== qualification / quota modals =============================== */
function QualModal({ projectId, surveyId, qual, onClose }: { projectId: number; surveyId: number; qual: Qual | null; onClose: () => void }) {
  const router = useRouter();
  const { errors, onSubmit, pending } = useFormSubmit(saveQualification.bind(null, projectId, surveyId, qual?.id ?? null), () => {
    toast.success(qual ? "Qualification updated." : "Qualification added.");
    onClose();
    router.refresh();
  });
  return (
    <Modal open onClose={onClose} title={qual ? "Edit Qualification" : "Add Qualification"}
      footer={<>
        <Button type="button" variant="light" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="qual-form" disabled={pending}>{pending ? "Saving..." : "Save Qualification"}</Button>
      </>}>
      <form id="qual-form" onSubmit={onSubmit} noValidate className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Field name="q-question" label="Qualification" required error={errors?.question} className="md:col-span-2">
          <Input id="q-question" name="question" defaultValue={qual?.question} maxLength={160} placeholder="e.g. Household income" autoFocus />
        </Field>
        <Field name="q-category" label="Category">
          <Select id="q-category" name="category" defaultValue={qual?.category ?? "Demographic"}>{withCurrent(QUAL_CATEGORIES, qual?.category ?? "Demographic").map((c) => <option key={c}>{c}</option>)}</Select>
        </Field>
        <Field name="q-condition" label="Condition">
          <Select id="q-condition" name="conditionOp" defaultValue={qual?.conditionOp ?? "In"}>{withCurrent(QUAL_CONDITIONS, qual?.conditionOp ?? "In").map((c) => <option key={c}>{c}</option>)}</Select>
        </Field>
        <Field name="q-answers" label="Allowed Value" required error={errors?.answers} hint="Separate multiple values with commas" className="md:col-span-2">
          <Input id="q-answers" name="answers" defaultValue={qual?.answers} maxLength={500} placeholder="e.g. $50k-$75k, $75k+" />
        </Field>
        <Switch name="isRequired" label="Required" defaultChecked={qual?.isRequired ?? true} />
      </form>
    </Modal>
  );
}

function QuotaModal({ projectId, surveyId, quota, onClose }: { projectId: number; surveyId: number; quota: Quota | null; onClose: () => void }) {
  const router = useRouter();
  const { errors, onSubmit, pending } = useFormSubmit(saveQuota.bind(null, projectId, surveyId, quota?.id ?? null), () => {
    toast.success(quota ? "Quota updated." : "Quota added.");
    onClose();
    router.refresh();
  });
  return (
    <Modal open onClose={onClose} title={quota ? "Edit Quota" : "Add Quota"}
      footer={<>
        <Button type="button" variant="light" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="quota-form" disabled={pending}>{pending ? "Saving..." : "Save Quota"}</Button>
      </>}>
      <form id="quota-form" onSubmit={onSubmit} noValidate className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Field name="t-name" label="Quota" required error={errors?.name} className="md:col-span-2">
          <Input id="t-name" name="name" defaultValue={quota?.name} maxLength={120} placeholder="e.g. Female 25–44" autoFocus />
        </Field>
        <Field name="t-type" label="Type">
          <Select id="t-type" name="quotaType" defaultValue={quota?.quotaType ?? "Demographic"}>{QUOTA_TYPES.map((t) => <option key={t}>{t}</option>)}</Select>
        </Field>
        <Field name="t-target" label="Target" required error={errors?.target}>
          <Input id="t-target" name="target" type="number" min={1} defaultValue={quota?.target} />
        </Field>
        <Field name="t-criteria" label="Criteria" required error={errors?.criteria} className="md:col-span-2">
          <Input id="t-criteria" name="criteria" defaultValue={quota?.criteria} maxLength={255} placeholder="e.g. Gender = Female and Age in 25-34, 35-44" />
        </Field>
        <Field name="t-enf" label="Hard / Soft">
          <Select id="t-enf" name="enforcement" defaultValue={quota?.enforcement ?? "hard"}><option value="hard">Hard</option><option value="soft">Soft</option></Select>
        </Field>
        <Field name="t-status" label="Status">
          <Select id="t-status" name="status" defaultValue={quota?.status === "closed" ? "closed" : "open"}><option value="open">Open</option><option value="closed">Closed</option></Select>
        </Field>
      </form>
    </Modal>
  );
}
