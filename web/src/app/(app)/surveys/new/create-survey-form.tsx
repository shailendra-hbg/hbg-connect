"use client";

/* create-survey.php: Creation Method (Manual / API Ingestion / Clone / Template), Survey Details, Survey URLs,
   Survey Specifications, Targeting & Qualifications, Quotas, Supplier Eligibility, and the sticky Survey Summary
   with Estimated Margin and Setup Checklist. Create Survey saves in Testing; Save as Draft skips required fields. */

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/form";
import { Select2 } from "@/components/ui/select2";
import { Icon } from "@/components/ui/icon";
import { Table } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/badge";
import { Field, Note, SuccessDialog, SummaryHead, SummaryLine } from "@/components/form-kit";
import { DEVICE_TYPES } from "@/config/options";
import {
  CREATE_QUOTA_TYPES, DEFAULT_PARAMS, QUALIFICATION_MASTER, QUAL_OPERATORS, REDIRECT_OUTCOMES, SURVEY_COUNTRIES, SURVEY_TEMPLATES,
  type QualRow, type QuotaRow, type SupplierRow,
} from "@/config/survey-create";
import { useFormSubmit } from "@/lib/use-form-submit";
import { cn, fmt } from "@/lib/utils";
import { Suffix } from "../../projects/new/project-create-form";
import { copySurveySetup, createSurveyFull, fetchApiSurvey, type SurveyPrefill } from "./actions";

type Mode = "manual" | "api" | "clone" | "template";
type Opt = { id: number; name: string; code: string };
const METHODS: [Mode, string, string, string][] = [
  ["manual", "Manual", "fas fa-pen", "Enter every detail by hand for offline or direct client work."],
  ["api", "API Ingestion", "fas fa-cloud-download-alt", "Pull the survey, qualifications and quotas from a demand API."],
  ["clone", "Clone", "far fa-copy", "Copy an existing survey's setup, then change what differs."],
  ["template", "Template", "far fa-file-alt", "Start from a saved setup such as Gen Pop or B2B IT."],
];
const MODE_SOURCE: Record<Mode, string> = { manual: "Manual", api: "API", clone: "Manual (Clone)", template: "Manual (Template)" };
const CURRENCIES = ["USD", "EUR", "GBP", "INR"];
const EMPTY: SurveyPrefill = {
  name: "", clientId: "", projectId: "", country: "", language: "", startDate: "", endDate: "", externalRef: "", cpi: "", currency: "USD",
  loi: "", ir: "", requiredCompletes: "", devices: [...DEVICE_TYPES], audience: "", surveyUrl: "", testUrl: "", params: DEFAULT_PARAMS,
  quals: [], quotas: [], suppliers: [], excluded: [],
};
const noop = () => () => {};
const newQual = (): QualRow => ({ code: "", op: "in", min: "", max: "", values: [], required: true });
const newQuota = (): QuotaRow => ({ name: "", type: "Total", target: "", enforcement: "hard" });
const newSupplier = (): SupplierRow => ({ supplierId: "", cpi: "", pct: "", cap: "", daily: "", priority: "2" });

export function CreateSurveyForm({ mode: initialMode, nextCode, clients, projects, suppliers, integrations, surveys, initialClient, initialProject, cloneFrom }: {
  mode: Mode; nextCode: string; clients: Opt[]; projects: (Opt & { clientId: number })[]; suppliers: (Opt & { defaultCpi: number })[];
  integrations: { id: number; label: string }[]; surveys: Opt[]; initialClient: string; initialProject: string;
  /** survey-details.php → Clone: preselect and copy this survey */
  cloneFrom: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [v, setV] = useState<SurveyPrefill>({ ...EMPTY, clientId: initialClient, projectId: initialProject });
  const set = <K extends keyof SurveyPrefill>(k: K, val: SurveyPrefill[K]) => setV((p) => ({ ...p, [k]: val }));
  const [apiInt, setApiInt] = useState("");
  const [apiExt, setApiExt] = useState("");
  const [cloneId, setCloneId] = useState(cloneFrom);
  const [tpl, setTpl] = useState("");
  const [source, setSource] = useState<{ ok: boolean; text: string } | null>(null);
  const [loading, startLoad] = useTransition();
  const [saved, setSaved] = useState<{ id: number; code: string; status: string } | null>(null);
  const [status, setStatus] = useState<"testing" | "draft">("testing");
  const { errors, onSubmit, pending } = useFormSubmit(createSurveyFull, (s) => setSaved({ id: s.id!, code: (s as { code?: string }).code ?? "", status }));
  const e = errors ?? {};

  const clientProjects = projects.filter((p) => String(p.clientId) === v.clientId);
  const country = SURVEY_COUNTRIES.find((c) => c.code === v.country);
  const clientName = clients.find((c) => String(c.id) === v.clientId)?.name;

  const [prefillKey, setPrefillKey] = useState(0);
  const apply = (p: SurveyPrefill, keep: Partial<SurveyPrefill> = {}) => { setV({ ...p, ...keep }); setPrefillKey((k) => k + 1); };
  const switchMode = (m: Mode) => { setMode(m); setSource(null); };
  const fetchApi = () => startLoad(async () => {
    const r = await fetchApiSurvey(Number(apiInt), apiExt);
    if ("error" in r) { setSource({ ok: false, text: r.error }); return; }
    apply(r.prefill);
    setSource({ ok: true, text: `Imported details, ${r.prefill.quals.length} qualifications and ${r.prefill.quotas.length} quotas from ${r.integration}.` });
  });
  const copySetup = () => startLoad(async () => {
    if (!cloneId) { setSource({ ok: false, text: "Select a survey to clone." }); return; }
    const p = await copySurveySetup(Number(cloneId));
    if (!p) { setSource({ ok: false, text: "Survey not found." }); return; }
    apply({ ...p, name: `${p.name} (Copy)` });
    setSource({ ok: true, text: `Copied ${p.quals.length} qualifications, ${p.quotas.length} quotas and ${p.suppliers.length} suppliers.` });
  });
  /* opened from a survey's Clone button: copy its setup once */
  const autoCloned = useRef(false);
  useEffect(() => {
    if (!cloneFrom || autoCloned.current) return;
    autoCloned.current = true;
    copySetup();
  });

  const applyTemplate = () => {
    const t = SURVEY_TEMPLATES[tpl as keyof typeof SURVEY_TEMPLATES];
    if (!t) { setSource({ ok: false, text: "Select a template." }); return; }
    setV((p) => ({ ...p, loi: String(t.loi), ir: String(t.ir), devices: [...t.devices], audience: t.audience, quals: t.quals.map((q) => ({ ...q, values: [...q.values] })), quotas: t.quotas.map((q) => ({ ...q })) }));
    setSource({ ok: true, text: `Applied ${t.label}.` });
  };

  /* rows */
  const rowSetter = <K extends "quals" | "quotas" | "suppliers" | "params">(k: K) => ({
    add: (row: SurveyPrefill[K][number]) => set(k, [...v[k], row] as SurveyPrefill[K]),
    update: (i: number, row: Partial<SurveyPrefill[K][number]>) => set(k, v[k].map((r, j) => (j === i ? (Array.isArray(r) ? Object.assign([...r], row) : { ...r, ...row }) : r)) as SurveyPrefill[K]),
    remove: (i: number) => set(k, v[k].filter((_, j) => j !== i) as SurveyPrefill[K]),
  });
  const quals = rowSetter("quals"), quotas = rowSetter("quotas"), sups = rowSetter("suppliers"), params = rowSetter("params");

  /* summary: estimated margin and checklist */
  const cpi = Number(v.cpi) || 0, req = Number(v.requiredCompletes) || 0;
  const margin = useMemo(() => {
    const rows = v.suppliers.filter((s) => s.supplierId && Number(s.cpi) > 0);
    if (!cpi || !rows.length) return null;
    const w = rows.reduce((t, s) => t + (Number(s.pct) || 1), 0);
    const supCpi = rows.reduce((t, s) => t + Number(s.cpi) * (Number(s.pct) || 1), 0) / w;
    return { pct: ((cpi - supCpi) / cpi) * 100, supCpi };
  }, [v.suppliers, cpi]);
  const quotaTotals = v.quotas.reduce<Record<string, number>>((t, q) => ({ ...t, [q.type]: (t[q.type] ?? 0) + (Number(q.target) || 0) }), {});
  const checklist = [
    ["Survey details", !!(v.name.trim() && v.clientId && v.projectId && v.country && v.language && v.startDate && v.endDate)],
    ["Live survey URL", /^https:\/\/\S+$/.test(v.surveyUrl.trim())],
    ["CPI, LOI, IR and completes", cpi > 0 && Number(v.loi) > 0 && Number(v.ir) > 0 && req > 0],
    ["At least one qualification", v.quals.some((q) => q.code && (q.op === "between" ? q.min && q.max : q.values.length))],
    ["Quotas within total", v.quotas.length > 0 && Object.values(quotaTotals).every((n) => n > 0 && n <= req)],
    ["At least one supplier", v.suppliers.some((s) => s.supplierId)],
  ] as const;

  const submit = (st: "testing" | "draft") => (ev: React.MouseEvent<HTMLButtonElement>) => {
    if (st === "testing") {
      const missing = checklist.slice(3).filter(([, ok]) => !ok).map(([l]) => l.replace("At least one ", "").replace("Quotas within total", "valid quotas"));
      if (missing.length && !confirm(`This survey has no ${missing.join(", ")}. Create it in Testing anyway?`)) { ev.preventDefault(); return; }
    }
    setStatus(st);
  };
  const payload = JSON.stringify({ ...v, mode, integrationId: mode === "api" ? apiInt : undefined });
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => "");
  const redirectBase = `${origin}/r/`;

  return (
    <form id="createSurveyForm" onSubmit={onSubmit} noValidate>
      <input type="hidden" name="payload" value={payload} />
      <div className="grid grid-cols-1 gap-[15px] xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-[15px]">
          {/* 1. Creation Method */}
          <Card>
            <CardHeader icon={<Icon name="fas fa-route" />} title="Creation Method" description="How this survey enters HBG Connect" />
            <CardBody>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-4" role="radiogroup" aria-label="Creation Method">
                {METHODS.map(([m, label, icon, text]) => (
                  <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => switchMode(m)}
                    className={cn("rounded-lg border p-3 text-left transition-colors", mode === m ? "border-primary bg-[#f3f4fa]" : "border-[#e3e8ef] hover:border-primary/50")}>
                    <div className="text-xs font-semibold text-primary"><Icon name={icon} className="mr-1.5" />{label}</div>
                    <div className="mt-1 text-[11px] text-[#8d95a7]">{text}</div>
                  </button>
                ))}
              </div>
              {mode === "api" && (
                <div className="mt-3 grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_1fr_auto]">
                  <Field name="apiIntegration" label="Demand Integration" required>
                    <Select id="apiIntegration" value={apiInt} onChange={(x) => setApiInt(x.target.value)}>
                      <option value="">Select integration</option>
                      {integrations.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
                    </Select>
                  </Field>
                  <Field name="apiExternalId" label="External Client Survey ID" required>
                    <Input id="apiExternalId" value={apiExt} onChange={(x) => setApiExt(x.target.value)} placeholder="e.g. CNT-88412077" />
                  </Field>
                  <Button type="button" variant="outline" onClick={fetchApi} disabled={loading}><Icon name={loading ? "fas fa-spinner fa-spin" : "fas fa-sync-alt"} className="mr-1" />{loading ? "Fetching" : "Fetch Survey"}</Button>
                </div>
              )}
              {mode === "clone" && (
                <>
                  <div className="mt-3 grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_auto]">
                    <Field name="cloneSource" label="Survey to Clone" required>
                      <Select id="cloneSource" value={cloneId} onChange={(x) => setCloneId(x.target.value)}>
                        <option value="">Select a survey</option>
                        {surveys.map((s) => <option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}
                      </Select>
                    </Field>
                    <Button type="button" variant="outline" onClick={copySetup} disabled={loading}><Icon name="far fa-copy" className="mr-1" />Copy Setup</Button>
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#8d95a7]">URLs, dates and the external survey ID are cleared so the clone cannot send traffic to the original survey.</p>
                </>
              )}
              {mode === "template" && (
                <div className="mt-3 grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_auto]">
                  <Field name="templateSource" label="Template" required>
                    <Select id="templateSource" value={tpl} onChange={(x) => setTpl(x.target.value)}>
                      <option value="">Select a template</option>
                      {Object.entries(SURVEY_TEMPLATES).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}
                    </Select>
                  </Field>
                  <Button type="button" variant="outline" onClick={applyTemplate}><Icon name="far fa-file-alt" className="mr-1" />Apply Template</Button>
                </div>
              )}
              {source && mode !== "manual" && (
                <p className={cn("mt-2 text-xs", source.ok ? "text-[#17815b]" : "text-[#dc3545]")}><Icon name={source.ok ? "fas fa-check-circle" : "fas fa-exclamation-circle"} className="mr-1" />{source.text}</p>
              )}
            </CardBody>
          </Card>

          {/* 2. Survey Details */}
          <Card>
            <CardHeader icon={<Icon name="fas fa-id-card" />} title="Survey Details" description="Identity, ownership, market and field dates" />
            <CardBody className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <Field name="hbgId" label="HBG Survey ID" hint="Generated by HBG Connect"><Input id="hbgId" value={nextCode} readOnly className="bg-[#f4f6f9]" /></Field>
              <Field name="externalId" label="External Client Survey ID">
                <Input id="externalId" value={v.externalRef} onChange={(x) => set("externalRef", x.target.value)} maxLength={60} placeholder="Client's own survey ID" />
              </Field>
              <Field name="source" label="Source"><Input id="source" value={MODE_SOURCE[mode]} readOnly className="bg-[#f4f6f9]" /></Field>
              <Field name="surveyName" label="Survey Name" required error={e.name} className="md:col-span-3">
                <Input id="surveyName" value={v.name} onChange={(x) => set("name", x.target.value)} maxLength={200} placeholder="e.g. New Car Purchase Intent 2026" aria-invalid={!!e.name} />
              </Field>
              <Field name="client" label="Client" required error={e.clientId}>
                <Select id="client" value={v.clientId} onChange={(x) => setV((p) => ({ ...p, clientId: x.target.value, projectId: "" }))} aria-invalid={!!e.clientId}>
                  <option value="">Select client</option>
                  {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
              </Field>
              <Field name="project" label="Project" required error={e.projectId}>
                <Select id="project" value={v.projectId} onChange={(x) => set("projectId", x.target.value)} disabled={!v.clientId} aria-invalid={!!e.projectId}>
                  <option value="">{v.clientId ? "Select project" : "Select a client first"}</option>
                  {clientProjects.map((p) => <option key={p.id} value={p.id}>{p.code} — {p.name}</option>)}
                </Select>
              </Field>
              <div className="hidden md:block" />
              <Field name="country" label="Country" required error={e.country}>
                <Select id="country" value={v.country} aria-invalid={!!e.country}
                  onChange={(x) => { const c = SURVEY_COUNTRIES.find((k) => k.code === x.target.value); setV((p) => ({ ...p, country: x.target.value, language: c?.languages.length === 1 ? c.languages[0] : "" })); }}>
                  <option value="">Select country</option>
                  {SURVEY_COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                </Select>
              </Field>
              <Field name="language" label="Language" required error={e.language}>
                <Select id="language" value={v.language} onChange={(x) => set("language", x.target.value)} disabled={!country} aria-invalid={!!e.language}>
                  {!country ? <option value="">Select a country first</option> : country.languages.length > 1 && <option value="">Select language</option>}
                  {country?.languages.map((l) => <option key={l}>{l}</option>)}
                </Select>
              </Field>
              <div className="hidden md:block" />
              <Field name="startDate" label="Start Date" required error={e.startDate}>
                <Input id="startDate" type="date" value={v.startDate} onChange={(x) => set("startDate", x.target.value)} aria-invalid={!!e.startDate} />
              </Field>
              <Field name="endDate" label="End Date" required error={e.endDate}>
                <Input id="endDate" type="date" value={v.endDate} onChange={(x) => set("endDate", x.target.value)} aria-invalid={!!e.endDate} />
              </Field>
            </CardBody>
          </Card>

          {/* 3. Survey URLs */}
          <Card>
            <CardHeader icon={<Icon name="fas fa-link" />} title="Survey URLs" description="Client links, entry parameters and HBG redirect endpoints" />
            <CardBody className="space-y-3">
              <Field name="liveUrl" label="Client Survey URL (Live)" required error={e.surveyUrl} hint="Use [RID] where the HBG respondent ID should be passed.">
                <Input id="liveUrl" type="url" value={v.surveyUrl} onChange={(x) => set("surveyUrl", x.target.value)} placeholder="https://client-survey.example.com/s/12345?rid=[RID]" aria-invalid={!!e.surveyUrl} />
              </Field>
              <Field name="testUrl" label="Test URL" error={e.testUrl}>
                <Input id="testUrl" type="url" value={v.testUrl} onChange={(x) => set("testUrl", x.target.value)} placeholder="https://client-survey.example.com/s/12345?rid=[RID]&test=1" aria-invalid={!!e.testUrl} />
              </Field>
              <div>
                <div className="mb-1 text-xs font-semibold text-heading">Entry Parameters</div>
                <Table>
                  <thead><tr><th>Parameter</th><th>Value</th><th /></tr></thead>
                  <tbody>
                    {v.params.map(([k, val], i) => (
                      <tr key={i}>
                        <td><Input aria-label="Parameter" value={k} onChange={(x) => params.update(i, [x.target.value, val])} placeholder="e.g. rid" /></td>
                        <td><Input aria-label="Value" value={val} onChange={(x) => params.update(i, [k, x.target.value])} placeholder="e.g. [RID]" /></td>
                        <td className="text-right"><RemoveBtn onClick={() => params.remove(i)} /></td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                <AddBtn label="Add parameter" onClick={() => params.add(["", ""])} />
              </div>
              <div>
                <div className="mb-1 text-xs font-semibold text-heading">HBG Redirect Endpoints</div>
                <p className="mb-2 text-[11px] text-[#8d95a7]">Give these to the client. Their survey sends the respondent back here with the outcome.</p>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  {REDIRECT_OUTCOMES.map(([label, slug]) => (
                    <div key={slug}>
                      <div className="text-[11px] text-[#7b8497]">{label}</div>
                      <Input readOnly value={`${redirectBase}${slug}?rid=[RID]`} className="bg-[#f4f6f9] font-mono text-[11px]" aria-label={`${label} redirect`} onFocus={(x) => x.target.select()} />
                    </div>
                  ))}
                </div>
              </div>
            </CardBody>
          </Card>

          {/* 4. Survey Specifications */}
          <Card>
            <CardHeader icon={<Icon name="fas fa-sliders-h" />} title="Survey Specifications" description="Commercials, length, incidence, sample size and devices" />
            <CardBody className="grid grid-cols-1 gap-3 md:grid-cols-4">
              <Field name="cpi" label="Client CPI" required error={e.cpi}>
                <div className="flex">
                  <Select aria-label="Currency" value={v.currency} onChange={(x) => set("currency", x.target.value)} className="w-[74px] shrink-0 rounded-r-none pr-3">{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</Select>
                  <Input id="cpi" type="number" step="0.01" min={0} value={v.cpi} onChange={(x) => set("cpi", x.target.value)} placeholder="0.00" className="rounded-l-none" aria-invalid={!!e.cpi} />
                </div>
              </Field>
              <Field name="loi" label="Expected LOI" required error={e.loi}>
                <Suffix suffix="min"><Input id="loi" type="number" min={1} max={120} value={v.loi} onChange={(x) => set("loi", x.target.value)} placeholder="15" aria-invalid={!!e.loi} /></Suffix>
              </Field>
              <Field name="ir" label="Expected IR" required error={e.ir}>
                <Suffix suffix="%"><Input id="ir" type="number" min={1} max={100} value={v.ir} onChange={(x) => set("ir", x.target.value)} placeholder="30" aria-invalid={!!e.ir} /></Suffix>
              </Field>
              <Field name="completes" label="Required Completes" required error={e.requiredCompletes}>
                <Input id="completes" type="number" min={1} value={v.requiredCompletes} onChange={(x) => set("requiredCompletes", x.target.value)} placeholder="500" aria-invalid={!!e.requiredCompletes} />
              </Field>
              <Field name="devices" label="Device Requirements" required error={e.devices} className="md:col-span-4">
                <div id="devices" className="flex flex-wrap gap-4 pt-1">
                  {DEVICE_TYPES.map((d) => (
                    <label key={d} className="inline-flex items-center gap-1.5 text-xs">
                      <input type="checkbox" checked={v.devices.includes(d)} onChange={(x) => set("devices", x.target.checked ? [...v.devices, d] : v.devices.filter((y) => y !== d))} />{d}
                    </label>
                  ))}
                </div>
              </Field>
              <Field name="audience" label="Target Audience / Sample Requirement" className="md:col-span-4">
                <Textarea id="audience" rows={2} maxLength={500} value={v.audience} onChange={(x) => set("audience", x.target.value)} placeholder="e.g. Adults 25–44 planning to buy a new car in the next 12 months" />
              </Field>
            </CardBody>
          </Card>

          {/* 5. Targeting & Qualifications */}
          <Card>
            <CardHeader icon={<Icon name="fas fa-bullseye" />} title="Targeting & Qualifications" description="Screening conditions from the HBG qualification master" />
            <CardBody>
              {e.quals && <p className="mb-2 text-xs text-[#dc3545]">{e.quals}</p>}
              <Table>
                <thead><tr><th>Qualification</th><th>Operator</th><th>Allowed Values</th><th>Required</th><th /></tr></thead>
                <tbody>
                  {v.quals.map((q, i) => {
                    const m = QUALIFICATION_MASTER[q.code];
                    const isRange = q.code === "QUAL_AGE";
                    return (
                      <tr key={i} className="align-top">
                        <td className="min-w-44">
                          <Select aria-label="Qualification" value={q.code} onChange={(x) => quals.update(i, { code: x.target.value, op: x.target.value === "QUAL_AGE" ? "between" : "in", values: [], min: "", max: "" })}>
                            <option value="">Select</option>
                            {Object.entries(QUALIFICATION_MASTER).map(([k, mm]) => <option key={k} value={k}>{mm.name}</option>)}
                          </Select>
                        </td>
                        <td className="min-w-32">
                          <Select aria-label="Operator" value={q.op} onChange={(x) => quals.update(i, { op: x.target.value as QualRow["op"] })}>
                            {(isRange ? ["between"] : ["in", "not_in"]).map((o) => <option key={o} value={o}>{QUAL_OPERATORS[o as QualRow["op"]]}</option>)}
                          </Select>
                        </td>
                        <td className="min-w-64 whitespace-normal">
                          {isRange ? (
                            <div className="flex items-center gap-2">
                              <Input aria-label="Min" type="number" min={0} value={q.min} onChange={(x) => quals.update(i, { min: x.target.value })} placeholder="Min" />
                              <span>–</span>
                              <Input aria-label="Max" type="number" min={0} value={q.max} onChange={(x) => quals.update(i, { max: x.target.value })} placeholder="Max" />
                            </div>
                          ) : m?.answers ? (
                            <div className="flex flex-wrap gap-x-3 gap-y-1">
                              {m.answers.map((a) => (
                                <label key={a} className="inline-flex items-center gap-1 text-[11px]">
                                  <input type="checkbox" checked={q.values.includes(a)} onChange={(x) => quals.update(i, { values: x.target.checked ? [...q.values, a] : q.values.filter((y) => y !== a) })} />{a}
                                </label>
                              ))}
                            </div>
                          ) : <span className="text-[11px] text-muted">Select a qualification</span>}
                        </td>
                        <td><input type="checkbox" aria-label="Required" checked={q.required} onChange={(x) => quals.update(i, { required: x.target.checked })} /></td>
                        <td className="text-right"><RemoveBtn onClick={() => quals.remove(i)} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
              <AddBtn label="Add qualification" onClick={() => quals.add(newQual())} />
            </CardBody>
          </Card>

          {/* 6. Quotas */}
          <Card>
            <CardHeader icon={<Icon name="fas fa-chart-pie" />} title="Quotas" description="Segment targets within the total required completes" />
            <CardBody>
              {e.quotas && <p className="mb-2 text-xs text-[#dc3545]">{e.quotas}</p>}
              <Table>
                <thead><tr><th>Quota Name</th><th>Quota Type</th><th>Target</th><th>Hard / Soft</th><th /></tr></thead>
                <tbody>
                  {v.quotas.map((q, i) => (
                    <tr key={i}>
                      <td className="min-w-44"><Input aria-label="Quota Name" value={q.name} onChange={(x) => quotas.update(i, { name: x.target.value })} placeholder="e.g. Female 25–34" /></td>
                      <td className="min-w-36">
                        <Select aria-label="Quota Type" value={q.type} onChange={(x) => quotas.update(i, { type: x.target.value })}>
                          {CREATE_QUOTA_TYPES.map((t) => <option key={t}>{t}</option>)}
                        </Select>
                      </td>
                      <td className="min-w-28"><Input aria-label="Target" type="number" min={1} value={q.target} onChange={(x) => quotas.update(i, { target: x.target.value })} placeholder="0" /></td>
                      <td className="min-w-28">
                        <Select aria-label="Hard / Soft" value={q.enforcement} onChange={(x) => quotas.update(i, { enforcement: x.target.value as "hard" | "soft" })}><option value="hard">Hard</option><option value="soft">Soft</option></Select>
                      </td>
                      <td className="text-right"><RemoveBtn onClick={() => quotas.remove(i)} /></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              <AddBtn label="Add quota" onClick={() => quotas.add(newQuota())} />
              <p className="mt-2 text-[11px] text-[#8d95a7]">Quotas of the same type should add up to the required completes. Nested and interlocked quotas are set up later in Quota Management.</p>
            </CardBody>
          </Card>

          {/* 7. Supplier Eligibility */}
          <Card>
            <CardHeader icon={<Icon name="fas fa-user-check" />} title="Supplier Eligibility" description="Only allocated suppliers can see and send traffic to this survey" />
            <CardBody>
              {e.suppliers && <p className="mb-2 text-xs text-[#dc3545]">{e.suppliers}</p>}
              <Table>
                <thead><tr><th>Supplier</th><th>Supplier CPI</th><th>Allocation %</th><th>Traffic Cap</th><th>Daily Cap</th><th>Priority</th><th /></tr></thead>
                <tbody>
                  {v.suppliers.map((s, i) => (
                    <tr key={i}>
                      <td className="min-w-44">
                        <Select aria-label="Supplier" value={s.supplierId} onChange={(x) => {
                          const sup = suppliers.find((y) => String(y.id) === x.target.value);
                          sups.update(i, { supplierId: x.target.value, cpi: s.cpi || (sup ? sup.defaultCpi.toFixed(2) : "") });
                        }}>
                          <option value="">Select supplier</option>
                          {suppliers.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                        </Select>
                      </td>
                      <td className="min-w-24"><Input aria-label="Supplier CPI" type="number" step="0.01" min={0} value={s.cpi} onChange={(x) => sups.update(i, { cpi: x.target.value })} placeholder="0.00" /></td>
                      <td className="min-w-24"><Input aria-label="Allocation %" type="number" min={0} max={100} value={s.pct} onChange={(x) => sups.update(i, { pct: x.target.value })} placeholder="0" /></td>
                      <td className="min-w-24"><Input aria-label="Traffic Cap" type="number" min={0} value={s.cap} onChange={(x) => sups.update(i, { cap: x.target.value })} placeholder="No cap" /></td>
                      <td className="min-w-24"><Input aria-label="Daily Cap" type="number" min={0} value={s.daily} onChange={(x) => sups.update(i, { daily: x.target.value })} placeholder="No cap" /></td>
                      <td className="min-w-24">
                        <Select aria-label="Priority" value={s.priority} onChange={(x) => sups.update(i, { priority: x.target.value })}><option value="1">High</option><option value="2">Medium</option><option value="3">Low</option></Select>
                      </td>
                      <td className="text-right"><RemoveBtn onClick={() => sups.remove(i)} /></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              <AddBtn label="Add supplier" onClick={() => sups.add(newSupplier())} />
              <Field name="excludedSuppliers" label="Excluded Suppliers" hint="Excluded suppliers never receive this survey, even through routing fallback." className="mt-3">
                {/* remounted when Clone / API fills the form, since Select2 keeps its own selection */}
                <Select2 key={prefillKey} id="excludedSuppliers" name="excludedSuppliers" multiple placeholder="Select suppliers to exclude"
                  options={suppliers.map((y) => ({ value: String(y.id), label: `${y.name} (${y.code})` }))}
                  defaultValue={v.excluded} onChange={(vals) => set("excluded", vals)} />
              </Field>
            </CardBody>
          </Card>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-white px-5 py-3 shadow-card">
            <Link href="/surveys" className={buttonVariants({ variant: "secondary" })}><Icon name="fas fa-arrow-left" className="mr-1" />Cancel</Link>
            <div className="flex gap-2">
              <Button type="submit" name="status" value="draft" variant="light" disabled={pending} onClick={submit("draft")}><Icon name="fas fa-save" className="mr-1" />Save as Draft</Button>
              <Button type="submit" name="status" value="testing" disabled={pending} onClick={submit("testing")}><Icon name={pending ? "fas fa-spinner fa-spin" : "fas fa-plus"} className="mr-1" />Create Survey</Button>
            </div>
          </div>
        </div>

        {/* Survey Summary */}
        <div className="space-y-[15px] xl:sticky xl:top-[70px] xl:self-start">
          <Card>
            <CardHeader icon={<Icon name="fas fa-clipboard-list" />} title="Survey Summary" />
            <CardBody>
              <SummaryHead name={v.name} fallbackName="New Survey" fallbackInitials="NS" sub="ID generated on save" />
              <dl className="text-xs">
                <SummaryLine label="Survey ID">{nextCode}</SummaryLine>
                <SummaryLine label="Name">{v.name.trim() || "—"}</SummaryLine>
                <SummaryLine label="Client">{clientName ?? "—"}</SummaryLine>
                <SummaryLine label="Market">{country ? `${country.name}${v.language ? ` · ${v.language}` : ""}` : "—"}</SummaryLine>
                <SummaryLine label="LOI / IR">{v.loi || v.ir ? `${v.loi || "—"} min / ${v.ir || "—"}%` : "—"}</SummaryLine>
                <SummaryLine label="Completes">{req ? fmt.num(req) : "—"}</SummaryLine>
                <SummaryLine label="Field Dates">{v.startDate && v.endDate ? `${fmt.date(v.startDate)} – ${fmt.date(v.endDate)}` : "—"}</SummaryLine>
              </dl>
              <div className={cn("mt-3 rounded-lg border p-2.5", !margin ? "border-[#d9e9ff] bg-[#f0f6ff]" : margin.pct < 0 ? "border-[#f5c2c7] bg-[#fdf1f2]" : margin.pct < 25 ? "border-[#ffe69c] bg-[#fff8e6]" : "border-[#bfe7d2] bg-[#effaf4]")}>
                <div className="text-[11px] text-[#7b8497]">Estimated Margin</div>
                <div className="text-[18px] font-bold text-primary">{margin ? fmt.pct(margin.pct) : "—"}</div>
                <div className="text-[10px] text-[#7b8497]">
                  {margin ? `Client ${fmt.money(cpi, v.currency)} vs avg supplier ${fmt.money(margin.supCpi, v.currency)}${req ? ` · est. ${fmt.money((cpi - margin.supCpi) * req, v.currency)} total` : ""}` : "Add client CPI and supplier CPI to estimate"}
                </div>
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardHeader icon={<Icon name="fas fa-tasks" />} iconTone="green" title="Setup Checklist" />
            <CardBody>
              <ul className="space-y-2 text-xs">
                {checklist.map(([label, ok]) => (
                  <li key={label} className={ok ? "text-[#17815b]" : "text-[#8d95a7]"}><Icon name={ok ? "fas fa-check-circle" : "far fa-circle"} className="mr-2" />{label}</li>
                ))}
              </ul>
              <Note icon={<Icon name="fas fa-info-circle" />} className="mt-3">Create Survey saves it in Testing so the links can be checked before it goes Live. Save as Draft skips the required fields.</Note>
            </CardBody>
          </Card>
        </div>
      </div>

      {saved && (
        <SuccessDialog title={saved.status === "draft" ? "Draft Saved" : "Survey Created"}
          actions={<>
            <Button type="button" variant="secondary" onClick={() => router.push("/surveys")}>Back to Surveys</Button>
            <Button type="button" onClick={() => router.push(`/surveys/${saved.id}`)}>Open Survey</Button>
          </>}>
          <b>{v.name}</b> ({saved.code}) was saved as <StatusBadge value={saved.status} />.
          {saved.status === "testing" && <><br /><small>Run a test complete through the Test URL before moving it to Ready.</small></>}
        </SuccessDialog>
      )}
    </form>
  );
}

function AddBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return <Button type="button" size="sm" variant="outline" className="mt-2" onClick={onClick}><Icon name="fas fa-plus" className="mr-1" />{label}</Button>;
}
function RemoveBtn({ onClick }: { onClick: () => void }) {
  return <Button type="button" size="icon" variant="light" aria-label="Remove" title="Remove" onClick={onClick}><Icon name="fas fa-trash-alt" className="text-[11px]" /></Button>;
}
