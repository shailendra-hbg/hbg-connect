"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  AlertTriangle, Building2, Check, DollarSign, Globe, Info, ListChecks, Plug, Plus, ShieldCheck, StickyNote, TrafficCone, User, Users,
} from "lucide-react";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { FieldNote, Input, InputGroup, Select, Textarea } from "@/components/ui/form";
import { buttonVariants } from "@/components/ui/button";
import {
  DraftBanner, Field, FormFooter, Note, OnOff, OptionBox, SelectionBox, SuccessDialog, SummaryHead, SummaryLine, readField, useFormDraft,
} from "@/components/form-kit";
import { cn, titleCase } from "@/lib/utils";
import {
  SUPPLIER_AUTH_TYPES, COUNTRIES, COMMERCIAL_APPROVALS, CURRENCIES, DUE_DILIGENCE_STATUSES, VSA_STATUSES, INTEGRATION_STAGES, MARKET_OPTIONS, ONBOARDING_STAGES, PARTNER_STATUSES,
  PAYMENT_TERMS, PRIORITIES, QUALITY_STATUSES, RISK_CLASSES, SOURCE_TYPES, SUPPLIER_INTEGRATION_KINDS, SUPPLIER_TYPES, TRAFFIC_STATUSES, opts,
} from "@/config/options";
import type { SupplierState } from "./actions";

type Opt = { value: string; label: string };
type Values = Record<string, string | number | boolean | Date | null | undefined>;

const CURRENCY_SIGN: Record<string, string> = { USD: "$", EUR: "€", GBP: "£", INR: "₹", CAD: "C$", AUD: "A$" };
const SWITCHES = ["desktop", "mobile", "tablet", "b2c", "b2b", "apiEnabled", "postbacksEnabled", "ipRestriction"];
const STAGE_LABELS: Record<string, string> = { setup: "Setup", testing: "Testing", uat: "UAT", ready: "Ready" };
const STATUS_TEXT: Record<string, string> = { active: "text-success", pending: "text-warning", inactive: "text-danger", suspended: "text-danger" };
const TRAFFIC_TEXT: Record<string, string> = { enabled: "text-success", restricted: "text-warning", paused: "text-warning", blocked: "text-danger" };
const QUALITY_TEXT: Record<string, string> = { good: "text-success", watch: "text-warning", risk: "text-danger", pending: "text-muted" };

export const SUPPLIER_DEFAULTS: Values = {
  status: "pending", desktop: true, mobile: true, b2c: true, b2b: false, currency: "USD", paymentTerms: "Net 30",
  trafficStatus: "restricted", dailyTrafficCap: 10000, hourlyTrafficCap: 1000, defaultPriority: "normal",
  apiEnabled: true, postbacksEnabled: true, ipRestriction: false, integrationType: "REST API", environment: "sandbox", apiVersion: "v1",
  authType: "API Key", integrationStage: "setup", qualityStatus: "pending", riskClass: "not rated", qualityThreshold: 85, rejectionAlertPct: 5,
  onboardingStage: "Due Diligence", dueDiligence: "in review", dailyCapacity: 0, markets: "",
};

const toDate = (d: unknown) => (d instanceof Date ? d.toISOString().slice(0, 10) : d == null ? "" : String(d));

export function SupplierForm({
  mode, action, managers, defaults, code, cancelHref,
}: {
  mode: "create" | "edit";
  action: (state: SupplierState, fd: FormData) => Promise<SupplierState>;
  managers: Opt[];
  defaults: Values;
  code?: string;
  cancelHref: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const formRef = useRef<HTMLFormElement>(null);
  const v = (k: string) => toDate(defaults[k]);
  const err = (k: string) => state?.fieldErrors?.[k];
  const inv = (k: string) => (err(k) ? true : undefined);

  /* markets: checkbox grid → hidden "markets" input */
  const [markets, setMarkets] = useState<string[]>(() => v("markets").split(/[\s,]+/).filter(Boolean));
  const toggleMarket = (m: string) => setMarkets((list) => (list.includes(m) ? list.filter((x) => x !== m) : [...list, m]));

  const summaryOf = (get: (k: string) => string | boolean) => ({
    name: String(get("name")), code: String(get("code")), type: String(get("type")), status: String(get("status")),
    api: !!get("apiEnabled"), integration: String(get("integrationType")), environment: String(get("environment")),
    traffic: String(get("trafficStatus")), quality: String(get("qualityStatus")), cpi: String(get("defaultCpi")),
    currency: String(get("currency")), stage: String(get("onboardingStage")),
  });
  const [summary, setSummary] = useState(() => summaryOf((k) => (SWITCHES.includes(k) ? !!defaults[k] : v(k))));
  const refresh = () => setSummary(summaryOf((k) => readField(formRef.current, k)));

  const draft = useFormDraft("hbg.supplierDraft", formRef, {
    enabled: mode === "create",
    onRestore: (values) => { setMarkets(String(values.markets ?? "").split(/[\s,]+/).filter(Boolean)); refresh(); },
  });

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.ok && mode === "create") draft.clear();
  }, [state, mode]); // eslint-disable-line react-hooks/exhaustive-deps -- clear() only touches localStorage

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // keep typed values on validation errors
    const fd = new FormData(e.currentTarget);
    startTransition(() => formAction(fd));
  };

  const stageIndex = Math.max(0, ONBOARDING_STAGES.indexOf(summary.stage as (typeof ONBOARDING_STAGES)[number]));
  const sign = CURRENCY_SIGN[summary.currency] ?? summary.currency;
  const countries = COUNTRIES.includes(v("country")) || !v("country") ? COUNTRIES : [v("country"), ...COUNTRIES];

  return (
    <>
      {draft.draft && <DraftBanner savedAt={draft.draft.savedAt} label="supplier" onRestore={draft.restore} onDiscard={draft.discard} />}

      {/* action = progressive-enhancement fallback before hydration; once hydrated, onSubmit takes over */}
      <form id="supplierForm" ref={formRef} action={formAction} onSubmit={submit} onChange={refresh} noValidate>
        <div className="grid grid-cols-1 gap-[15px] xl:grid-cols-12">
          <div className="space-y-[15px] xl:col-span-9">
            {/* Supplier master */}
            <Card>
              <CardHeader icon={<Building2 />} title="Supplier Master" description="Core identity and classification of the supply partner." />
              <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <Field className="md:col-span-6" name="name" label="Supplier Name" required error={err("name")}>
                  <Input id="name" name="name" defaultValue={v("name")} placeholder="e.g. Panel Network Global" aria-invalid={inv("name")} />
                </Field>
                <Field className="md:col-span-3" name="code" label="HBG Supplier ID" error={err("code")} hint={mode === "create" ? "Leave blank to generate automatically." : "The supplier ID cannot be changed."}>
                  {mode === "create"
                    ? <Input id="code" name="code" placeholder="SUP-000001" maxLength={20} aria-invalid={inv("code")} />
                    : <Input id="code" value={code} disabled readOnly />}
                </Field>
                <Field className="md:col-span-3" name="type" label="Supplier Type" required error={err("type")}>
                  <Select id="type" name="type" defaultValue={v("type")} aria-invalid={inv("type")}>
                    <option value="" disabled>Select type</option>
                    {SUPPLIER_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </Select>
                </Field>
                <Field className="md:col-span-6" name="legalName" label="Legal Name" error={err("legalName")}>
                  <Input id="legalName" name="legalName" defaultValue={v("legalName")} placeholder="Registered legal entity name" />
                </Field>
                <Field className="md:col-span-3" name="status" label="Supplier Status" error={err("status")}>
                  <Select id="status" name="status" defaultValue={v("status")} aria-invalid={inv("status")}>
                    {opts(PARTNER_STATUSES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </Select>
                </Field>
                <Field className="md:col-span-3" name="supplyManagerId" label="Supply Manager" error={err("supplyManagerId")}>
                  <Select id="supplyManagerId" name="supplyManagerId" defaultValue={v("supplyManagerId")}>
                    <option value="">Select manager</option>
                    {managers.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </Select>
                </Field>
                <Field className="md:col-span-4" name="country" label="Country" error={err("country")}>
                  <Select id="country" name="country" defaultValue={v("country")}>
                    <option value="">Select headquarters country</option>
                    {countries.map((c) => <option key={c}>{c}</option>)}
                  </Select>
                </Field>
                <Field className="md:col-span-4" name="website" label="Website" error={err("website")}>
                  <InputGroup addon={<Globe />} id="website" name="website" type="url" defaultValue={v("website")} placeholder="https://supplier.com" aria-invalid={inv("website")} />
                </Field>
                <Field className="md:col-span-4" name="accountRef" label="Account Reference" error={err("accountRef")}>
                  <Input id="accountRef" name="accountRef" defaultValue={v("accountRef")} placeholder="Optional external/reference ID" />
                </Field>
              </CardBody>
            </Card>

            {/* Contacts */}
            <Card>
              <CardHeader icon={<User />} iconTone="green" title="Contacts" description="Business, technical and finance contacts for the supplier." />
              <CardBody className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                <SelectionBox title="PRIMARY / BUSINESS CONTACT" className="space-y-3">
                  <Field name="contactName" label="Name" required error={err("contactName")}>
                    <Input id="contactName" name="contactName" defaultValue={v("contactName")} placeholder="Full name" aria-invalid={inv("contactName")} />
                  </Field>
                  <Field name="contactEmail" label="Email" required error={err("contactEmail")}>
                    <Input id="contactEmail" name="contactEmail" type="email" defaultValue={v("contactEmail")} placeholder="business@supplier.com" aria-invalid={inv("contactEmail")} />
                  </Field>
                  <Field name="contactPhone" label="Phone" error={err("contactPhone")}>
                    <Input id="contactPhone" name="contactPhone" type="tel" defaultValue={v("contactPhone")} placeholder="+1 000 000 0000" />
                  </Field>
                </SelectionBox>
                <SelectionBox title="TECHNICAL CONTACT" className="space-y-3">
                  <Field name="techContactName" label="Name" error={err("techContactName")}>
                    <Input id="techContactName" name="techContactName" defaultValue={v("techContactName")} placeholder="Technical contact" />
                  </Field>
                  <Field name="techContactEmail" label="Email" error={err("techContactEmail")}>
                    <Input id="techContactEmail" name="techContactEmail" type="email" defaultValue={v("techContactEmail")} placeholder="tech@supplier.com" aria-invalid={inv("techContactEmail")} />
                  </Field>
                  <Field name="techDepartment" label="Department" error={err("techDepartment")}>
                    <Input id="techDepartment" name="techDepartment" defaultValue={v("techDepartment")} placeholder="Engineering / Integration" />
                  </Field>
                </SelectionBox>
                <SelectionBox title="FINANCE CONTACT" className="space-y-3">
                  <Field name="financeContactName" label="Name" error={err("financeContactName")}>
                    <Input id="financeContactName" name="financeContactName" defaultValue={v("financeContactName")} placeholder="Finance contact" />
                  </Field>
                  <Field name="financeContactEmail" label="Email" error={err("financeContactEmail")}>
                    <Input id="financeContactEmail" name="financeContactEmail" type="email" defaultValue={v("financeContactEmail")} placeholder="finance@supplier.com" aria-invalid={inv("financeContactEmail")} />
                  </Field>
                  <Field name="financeTitle" label="Job Title" error={err("financeTitle")}>
                    <Input id="financeTitle" name="financeTitle" defaultValue={v("financeTitle")} placeholder="Finance Manager" />
                  </Field>
                </SelectionBox>
              </CardBody>
            </Card>

            {/* Markets & capabilities */}
            <Card>
              <CardHeader icon={<Globe />} iconTone="purple" title="Markets & Supply Capabilities" description="Coverage, languages, device support and respondent capabilities." />
              <CardBody>
                <input type="hidden" name="markets" value={markets.join(", ")} />
                <SelectionBox title="MARKETS SUPPORTED" className="mb-4">
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3 lg:grid-cols-4">
                    {MARKET_OPTIONS.map(([c, label]) => (
                      <label key={c} className="flex cursor-pointer items-center gap-2 text-[13px] text-heading">
                        <input type="checkbox" checked={markets.includes(c)} onChange={() => toggleMarket(c)} className="size-4 accent-[var(--focus)]" />
                        {label}
                      </label>
                    ))}
                  </div>
                  <FieldNote error={err("markets")} />
                </SelectionBox>
                <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-12">
                  <Field className="md:col-span-4" name="languages" label="Languages Supported" error={err("languages")} hint="Use master-language IDs in production.">
                    <Input id="languages" name="languages" defaultValue={v("languages")} placeholder="English, German, French..." />
                  </Field>
                  <Field className="md:col-span-4" name="sourceType" label="Panel / Source Type" error={err("sourceType")}>
                    <Select id="sourceType" name="sourceType" defaultValue={v("sourceType")}>
                      <option value="">Select source type</option>
                      {SOURCE_TYPES.map((t) => <option key={t}>{t}</option>)}
                    </Select>
                  </Field>
                  <Field className="md:col-span-4" name="dailyCapacity" label="Estimated Daily Capacity" error={err("dailyCapacity")}>
                    <Input id="dailyCapacity" name="dailyCapacity" type="number" min={0} defaultValue={v("dailyCapacity")} placeholder="e.g. 50000" aria-invalid={inv("dailyCapacity")} />
                  </Field>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <OptionBox name="desktop" title="Desktop" description="Desktop respondent traffic supported." defaultChecked={!!defaults.desktop} />
                  <OptionBox name="mobile" title="Mobile" description="Smartphone respondent traffic supported." defaultChecked={!!defaults.mobile} />
                  <OptionBox name="b2c" title="B2C Supply" description="Consumer audience targeting." defaultChecked={!!defaults.b2c} />
                  <OptionBox name="b2b" title="B2B Supply" description="Professional/business audience support." defaultChecked={!!defaults.b2b} />
                </div>
                <FieldNote error={err("desktop") ?? err("b2c")} />
              </CardBody>
            </Card>

            {/* Commercial */}
            <Card>
              <CardHeader icon={<DollarSign />} iconTone="orange" title="Commercial Terms" description="Default supplier pricing and payment configuration." />
              <CardBody>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <Field className="md:col-span-3" name="defaultCpi" label="Default Supplier CPI" error={err("defaultCpi")}>
                    <InputGroup addon={sign} id="defaultCpi" name="defaultCpi" type="number" min={0} step="0.01" defaultValue={v("defaultCpi")} placeholder="2.50" aria-invalid={inv("defaultCpi")} />
                  </Field>
                  <Field className="md:col-span-3" name="currency" label="Currency" error={err("currency")}>
                    <Select id="currency" name="currency" defaultValue={v("currency")}>
                      {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                    </Select>
                  </Field>
                  <Field className="md:col-span-3" name="paymentTerms" label="Payment Terms" error={err("paymentTerms")}>
                    <Select id="paymentTerms" name="paymentTerms" defaultValue={v("paymentTerms")}>
                      {PAYMENT_TERMS.map((c) => <option key={c}>{c}</option>)}
                    </Select>
                  </Field>
                  <Field className="md:col-span-3" name="commercialEffectiveDate" label="Commercial Effective Date" error={err("commercialEffectiveDate")}>
                    <Input id="commercialEffectiveDate" name="commercialEffectiveDate" type="date" defaultValue={v("commercialEffectiveDate")} />
                  </Field>
                </div>
                <Note icon={<Info />} className="mt-4">
                  This is the supplier&apos;s default rate. Country-specific and survey-specific CPI should be maintained as effective-dated commercial rates so historical transaction pricing remains unchanged.
                </Note>
              </CardBody>
            </Card>

            {/* Traffic */}
            <Card>
              <CardHeader icon={<TrafficCone />} iconTone="danger" title="Traffic Controls" description="Supplier-wide traffic limits and default allocation controls." />
              <CardBody>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <Field className="md:col-span-3" name="trafficStatus" label="Traffic Status" error={err("trafficStatus")}>
                    <Select id="trafficStatus" name="trafficStatus" defaultValue={v("trafficStatus")}>
                      {opts(TRAFFIC_STATUSES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </Select>
                  </Field>
                  <Field className="md:col-span-3" name="dailyTrafficCap" label="Daily Traffic Cap" error={err("dailyTrafficCap")}>
                    <Input id="dailyTrafficCap" name="dailyTrafficCap" type="number" min={0} defaultValue={v("dailyTrafficCap")} aria-invalid={inv("dailyTrafficCap")} />
                  </Field>
                  <Field className="md:col-span-3" name="hourlyTrafficCap" label="Hourly Traffic Cap" error={err("hourlyTrafficCap")}>
                    <Input id="hourlyTrafficCap" name="hourlyTrafficCap" type="number" min={0} defaultValue={v("hourlyTrafficCap")} aria-invalid={inv("hourlyTrafficCap")} />
                  </Field>
                  <Field className="md:col-span-3" name="defaultPriority" label="Default Priority" error={err("defaultPriority")}>
                    <Select id="defaultPriority" name="defaultPriority" defaultValue={v("defaultPriority")}>
                      {opts(PRIORITIES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </Select>
                  </Field>
                </div>
                <Note icon={<AlertTriangle />} tone="warning" className="mt-4">
                  Supplier activation does not automatically grant access to every survey. Survey access should be controlled by Supplier Allocation using eligibility, CPI, caps, priority, allocation percentage and quality thresholds.
                </Note>
              </CardBody>
            </Card>

            {/* Integration */}
            <Card>
              <CardHeader icon={<Plug />} iconTone="purple" title="Integration Setup" description="Initial supply integration and API onboarding preferences." />
              <CardBody>
                <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                  <OptionBox name="apiEnabled" title="API Enabled" description="Supplier will participate through an API integration." defaultChecked={!!defaults.apiEnabled} />
                  <OptionBox name="postbacksEnabled" title="Postbacks Enabled" description="Send asynchronous survey outcome notifications." defaultChecked={!!defaults.postbacksEnabled} />
                  <OptionBox name="ipRestriction" title="IP Restriction" description="Restrict API access to approved supplier IPs." defaultChecked={!!defaults.ipRestriction} />
                </div>
                <div className={cn(!summary.api && "hidden")}>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                    <Field className="md:col-span-4" name="integrationType" label="Integration Type" error={err("integrationType")}>
                      <Select id="integrationType" name="integrationType" defaultValue={v("integrationType")}>
                        {SUPPLIER_INTEGRATION_KINDS.map((t) => <option key={t}>{t}</option>)}
                      </Select>
                    </Field>
                    <Field className="md:col-span-4" name="environment" label="Initial Environment" error={err("environment")}>
                      <Select id="environment" name="environment" defaultValue={v("environment")} aria-invalid={inv("environment")}>
                        <option value="sandbox">Sandbox</option>
                        <option value="production">Production</option>
                      </Select>
                    </Field>
                    <Field className="md:col-span-4" name="apiVersion" label="API Version" error={err("apiVersion")}>
                      <Input id="apiVersion" name="apiVersion" defaultValue={v("apiVersion")} aria-invalid={inv("apiVersion")} />
                    </Field>
                    <Field className="md:col-span-6" name="baseUrl" label="Base URL" error={err("baseUrl")}>
                      <Input id="baseUrl" name="baseUrl" type="url" defaultValue={v("baseUrl")} placeholder="https://api.supplier.com/v1" aria-invalid={inv("baseUrl")} />
                    </Field>
                    <Field className="md:col-span-3" name="authType" label="Authentication" error={err("authType")}>
                      <Select id="authType" name="authType" defaultValue={v("authType")}>
                        {SUPPLIER_AUTH_TYPES.map((t) => <option key={t}>{t}</option>)}
                      </Select>
                    </Field>
                    <Field className="md:col-span-3" name="integrationStage" label="Integration Status" error={err("integrationStage")}>
                      <Select id="integrationStage" name="integrationStage" defaultValue={v("integrationStage")}>
                        {INTEGRATION_STAGES.map((t) => <option key={t} value={t}>{STAGE_LABELS[t]}</option>)}
                      </Select>
                    </Field>
                  </div>
                  <Note icon={<ShieldCheck />} className="mt-4">
                    Do not enter production secrets on this supplier master form. Credentials should be created and governed from <strong>Supplier → API Configuration</strong> using a secure credential/secret-management process.
                  </Note>
                </div>
              </CardBody>
            </Card>

            {/* Quality */}
            <Card>
              <CardHeader icon={<ShieldCheck />} iconTone="danger" title="Quality & Risk" description="Initial supplier quality classification and traffic controls." />
              <CardBody>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <Field className="md:col-span-3" name="qualityStatus" label="Quality Status" error={err("qualityStatus")}>
                    <Select id="qualityStatus" name="qualityStatus" defaultValue={v("qualityStatus")}>
                      {opts(QUALITY_STATUSES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </Select>
                  </Field>
                  <Field className="md:col-span-3" name="riskClass" label="Risk Classification" error={err("riskClass")}>
                    <Select id="riskClass" name="riskClass" defaultValue={v("riskClass")}>
                      {opts(RISK_CLASSES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </Select>
                  </Field>
                  <Field className="md:col-span-3" name="qualityThreshold" label="Initial Quality Threshold" error={err("qualityThreshold")}>
                    <Suffix suffix="/ 100"><Input id="qualityThreshold" name="qualityThreshold" type="number" min={0} max={100} defaultValue={v("qualityThreshold")} className="rounded-r-none" aria-invalid={inv("qualityThreshold")} /></Suffix>
                  </Field>
                  <Field className="md:col-span-3" name="rejectionAlertPct" label="Client Rejection Alert" error={err("rejectionAlertPct")}>
                    <Suffix suffix="%"><Input id="rejectionAlertPct" name="rejectionAlertPct" type="number" min={0} max={100} step="0.1" defaultValue={v("rejectionAlertPct")} className="rounded-r-none" aria-invalid={inv("rejectionAlertPct")} /></Suffix>
                  </Field>
                </div>
                <Note icon={<Info />} className="mt-4">
                  Detailed fraud rules, duplicate detection, VPN/proxy controls, device intelligence and manual investigations belong in the Quality &amp; Fraud module. This supplier page stores only the supplier-level quality classification and default thresholds.
                </Note>
              </CardBody>
            </Card>

            {/* Onboarding */}
            <Card>
              <CardHeader icon={<ListChecks />} iconTone="green" title="Onboarding Status" description="Track the supplier from registration through production activation." />
              <CardBody>
                <ol className="mb-4 grid grid-cols-5 gap-1">
                  {ONBOARDING_STAGES.map((s, i) => (
                    <li key={s} className="relative flex flex-col items-center text-center">
                      {i > 0 && <span className={cn("absolute right-1/2 top-[15px] h-0.5 w-full", i <= stageIndex ? "bg-focus" : "bg-[#e3e8ef]")} />}
                      <span className={cn(
                        "relative z-[1] grid size-8 place-items-center rounded-full border-2 text-xs font-bold",
                        i < stageIndex ? "border-focus bg-focus text-white" : i === stageIndex ? "border-primary bg-primary text-white" : "border-[#d5dbe5] bg-white text-muted",
                      )}>{i < stageIndex ? <Check className="size-4" /> : i + 1}</span>
                      <span className={cn("mt-1.5 text-[11px] leading-tight", i === stageIndex ? "font-semibold text-primary" : "text-muted")}>{s}</span>
                    </li>
                  ))}
                </ol>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <Field className="md:col-span-4" name="onboardingStage" label="Current Stage" error={err("onboardingStage")}>
                    <Select id="onboardingStage" name="onboardingStage" defaultValue={v("onboardingStage")}>
                      {ONBOARDING_STAGES.map((s) => <option key={s}>{s}</option>)}
                    </Select>
                  </Field>
                  <Field className="md:col-span-4" name="dueDiligence" label="Due Diligence Status" error={err("dueDiligence")}>
                    <Select id="dueDiligence" name="dueDiligence" defaultValue={v("dueDiligence")}>
                      {opts(DUE_DILIGENCE_STATUSES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </Select>
                  </Field>
                  <Field className="md:col-span-4" name="goLiveDate" label="Target Go-Live Date" error={err("goLiveDate")}>
                    <Input id="goLiveDate" name="goLiveDate" type="date" defaultValue={v("goLiveDate")} />
                  </Field>
                </div>
              </CardBody>
            </Card>

            {/* Edit only: details shown on Supplier Details (contacts, ownership, capabilities, compliance) that the Add Supplier page does not collect */}
            {mode === "edit" && (
              <Card>
                <CardHeader icon={<Users />} iconTone="info" title="Ownership & Compliance" description="Quality contact, HBG owners, audience and compliance shown on Supplier Details." />
                <CardBody className="space-y-4">
                  <SelectionBox title="QUALITY CONTACT">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <Field name="qualityContactName" label="Name" error={err("qualityContactName")}>
                      <Input id="qualityContactName" name="qualityContactName" defaultValue={v("qualityContactName")} placeholder="Quality contact" />
                    </Field>
                    <Field name="qualityContactEmail" label="Email" error={err("qualityContactEmail")}>
                      <Input id="qualityContactEmail" name="qualityContactEmail" type="email" defaultValue={v("qualityContactEmail")} placeholder="quality@supplier.com" aria-invalid={inv("qualityContactEmail")} />
                    </Field>
                    <Field name="qualityContactTitle" label="Job Title" error={err("qualityContactTitle")}>
                      <Input id="qualityContactTitle" name="qualityContactTitle" defaultValue={v("qualityContactTitle")} placeholder="Quality Director" />
                    </Field>
                    </div>
                  </SelectionBox>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                    {([["qualityOwnerId", "Quality Owner"], ["financeOwnerId", "Finance Owner"], ["escalationOwnerId", "Escalation Owner"]] as const).map(([k, label]) => (
                      <Field key={k} className="md:col-span-4" name={k} label={label} error={err(k)}>
                        <Select id={k} name={k} defaultValue={v(k)}>
                          <option value="">Not assigned</option>
                          {managers.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                        </Select>
                      </Field>
                    ))}
                    <Field className="md:col-span-6" name="audienceSegments" label="Audience Capabilities" error={err("audienceSegments")} hint="Comma-separated, e.g. Consumer, Healthcare, Technology.">
                      <Input id="audienceSegments" name="audienceSegments" defaultValue={v("audienceSegments")} placeholder="Consumer, Healthcare..." />
                    </Field>
                    <Field className="md:col-span-3" name="commercialApproval" label="Commercial Approval" error={err("commercialApproval")}>
                      <Select id="commercialApproval" name="commercialApproval" defaultValue={v("commercialApproval")}>
                        {opts(COMMERCIAL_APPROVALS).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </Select>
                    </Field>
                    <Field className="md:col-span-3" name="vsaStatus" label="VSA" error={err("vsaStatus")}>
                      <Select id="vsaStatus" name="vsaStatus" defaultValue={v("vsaStatus")}>
                        {opts(VSA_STATUSES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </Select>
                    </Field>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <OptionBox name="tablet" title="Tablet" description="Tablet respondent traffic supported." defaultChecked={!!defaults.tablet} />
                  </div>
                </CardBody>
              </Card>
            )}

            {/* Notes */}
            <Card>
              <CardHeader icon={<StickyNote />} iconTone="purple" title="Operational Notes" description="Internal notes, onboarding context and supplier considerations." />
              <CardBody>
                <Textarea name="notes" rows={4} defaultValue={v("notes")} placeholder="Add internal supplier notes..." aria-label="Operational notes" aria-invalid={inv("notes")} />
                <FieldNote error={err("notes")} />
              </CardBody>
            </Card>
          </div>

          {/* Summary */}
          <div className="xl:col-span-3">
            <Card className="xl:sticky xl:top-[63px]">
              <CardHeader title="Supplier Summary" />
              <CardBody>
                <SummaryHead name={summary.name} fallbackName="New Supplier" fallbackInitials="NS" sub={mode === "edit" ? code : summary.code.trim().toUpperCase() || "ID generated on save"} />
                <dl className="text-xs">
                  <SummaryLine label="Type">{summary.type || "—"}</SummaryLine>
                  <SummaryLine label="Status"><span className={cn("capitalize", STATUS_TEXT[summary.status])}>{summary.status}</span></SummaryLine>
                  <SummaryLine label="Markets">{markets.length ? markets.join(", ") : "0 selected"}</SummaryLine>
                  <SummaryLine label="API Access"><OnOff on={summary.api} /></SummaryLine>
                  <SummaryLine label="Integration">{summary.api ? summary.integration : "—"}</SummaryLine>
                  <SummaryLine label="Environment">{summary.api ? titleCase(summary.environment) : "—"}</SummaryLine>
                  <SummaryLine label="Traffic"><span className={cn("capitalize", TRAFFIC_TEXT[summary.traffic])}>{summary.traffic}</span></SummaryLine>
                  <SummaryLine label="Quality"><span className={cn("capitalize", QUALITY_TEXT[summary.quality])}>{summary.quality}</span></SummaryLine>
                  <SummaryLine label="Default CPI">{summary.cpi ? `${sign}${Number(summary.cpi).toFixed(2)} ${summary.currency}` : "—"}</SummaryLine>
                </dl>
                <Note icon={<Info />} className="mt-3">
                  New suppliers should normally remain <strong>Pending</strong> until due diligence, commercial approval, integration/testing and activation controls are completed.
                </Note>
              </CardBody>
            </Card>
          </div>
        </div>
      </form>

      <FormFooter formId="supplierForm" cancelHref={cancelHref} pending={pending}
        submitLabel={mode === "create" ? "Create Supplier" : "Save Changes"} submitIcon={mode === "create" ? <Plus /> : <Check />}
        onSaveDraft={mode === "create" ? draft.save : undefined} draftSaved={draft.saved} />

      {state?.ok && state.id && (
        <SuccessDialog title="Supplier Created" actions={<>
          <Link href="/suppliers" className={buttonVariants({ variant: "secondary" })}>Supplier List</Link>
          <Link href={`/suppliers/${state.id}`} className={buttonVariants({ variant: "secondary" })}>Supplier Details</Link>
          <Link href={`/suppliers/${state.id}/credentials`} className={buttonVariants()}>Configure API</Link>
        </>}>
          The supplier master record has been created. Continue onboarding or configure the supplier integration.
        </SuccessDialog>
      )}
    </>
  );
}

/* .input-group-append */
function Suffix({ suffix, children }: { suffix: string; children: React.ReactNode }) {
  return (
    <div className="flex">
      {children}
      <span className="grid shrink-0 place-items-center rounded-r-md border border-l-0 border-input bg-[#e9ecef] px-3 text-xs text-[#495057]">{suffix}</span>
    </div>
  );
}
