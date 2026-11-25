"use client";

/* survey-configuration.php: section nav, six setting cards with per-field "Changed" tracking, the
   Unsaved Changes panel (version, change list, change note) and the Save Configuration confirmation. */

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Select, Switch, Textarea } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { CopyField } from "../details-view";
import { DEVICE_TYPES } from "@/config/options";
import { SURVEY_COUNTRIES } from "@/config/survey-create";
import {
  CONFIG_CURRENCIES, CONFIG_FIELDS, CONFIG_READ_ONLY, CONFIG_SECTIONS, MARKET_LOCKED, SYNC_INTERVALS, configChanges, configText,
  type ConfigSection, type ConfigValues,
} from "@/config/survey-config";
import { useFormSubmit } from "@/lib/use-form-submit";
import { cn } from "@/lib/utils";
import { saveSurveyConfig, syncSurveyNow } from "./actions";

type Survey = { id: number; code: string; status: string; source: string; completes: number; client: string; version: number; integration: string; lastSynced: string | null };
type Key = keyof ConfigValues;
type SaveResult = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; version?: number };

const REDIRECTS = [["Complete", "complete"], ["Terminate", "terminate"], ["Quota Full", "quotafull"], ["Quality Term", "quality"]] as const;
const SECTION_ICON: Record<ConfigSection, string> = {
  details: "fas fa-info-circle", urls: "fas fa-link", specs: "fas fa-sliders-h", controls: "fas fa-stopwatch", quality: "fas fa-shield-alt", sync: "fas fa-sync-alt",
};
const nowLocal = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function ConfigForm({ survey, initial, projects, counts }: {
  survey: Survey; initial: ConfigValues; projects: { value: string; label: string }[]; counts: { quals: number; quotas: number; suppliers: number };
}) {
  const router = useRouter();
  const [base, setBase] = useState(initial);
  const [v, setV] = useState(initial);
  const [version, setVersion] = useState(survey.version);
  const [note, setNote] = useState("");
  const [cpiFrom, setCpiFrom] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const [lastSynced, setLastSynced] = useState(survey.lastSynced);
  const [syncing, setSyncing] = useState(false);

  const isApi = survey.source === "api";
  const readOnly = CONFIG_READ_ONLY.includes(survey.status);
  const marketLocked = MARKET_LOCKED.includes(survey.status);
  const changes = configChanges(base, v).filter((k) => isApi || CONFIG_FIELDS[k][1] !== "sync");
  const changed = (k: Key) => changes.includes(k);
  const cpiChanged = changed("cpi") || changed("currency");
  const sections = CONFIG_SECTIONS.filter(([k]) => isApi || k !== "sync");

  const set = <K extends Key>(k: K, val: ConfigValues[K]) => {
    setV((p) => ({ ...p, [k]: val }));
    if (k === "cpi" || k === "currency") setCpiFrom((c) => c || nowLocal());
  };

  const onOk = useCallback((s: SaveResult) => {
    toast.success(`Configuration v${s.version} saved.`);
    setBase(v); setVersion(s.version ?? version + 1); setNote(""); setCpiFrom(""); setConfirm(false); setClientErrors({});
    router.refresh();
  }, [v, version, router]);
  const onFail = useCallback((s: SaveResult) => {
    setConfirm(false);
    const first = Object.keys(s.fieldErrors ?? {})[0];
    if (first) document.getElementById(`cfg-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);
  const { errors: serverErrors, onSubmit, pending } = useFormSubmit<SaveResult>(saveSurveyConfig.bind(null, survey.id), onOk, onFail);
  const errors = { ...serverErrors, ...clientErrors };

  /* the checks that need no server round trip before showing the confirmation */
  const review = () => {
    const e: Record<string, string> = {};
    if (!v.devices.length) e.devices = "Select at least one device.";
    if (v.startDate && v.endDate && v.endDate < v.startDate) e.endDate = "Select an end date after the start date.";
    if (Number(v.requiredCompletes) < survey.completes) e.requiredCompletes = `This survey already has ${survey.completes.toLocaleString()} completes.`;
    if (cpiChanged && !cpiFrom) e.cpiFrom = "Choose when the new CPI starts.";
    if (!note.trim()) e.note = "Add a short note for the version history.";
    setClientErrors(e);
    const first = Object.keys(e)[0];
    if (first) document.getElementById(`cfg-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    else setConfirm(true);
  };
  const discard = () => { setV(base); setNote(""); setCpiFrom(""); setClientErrors({}); };
  const sync = async () => {
    setSyncing(true);
    const r = await syncSurveyNow(survey.id);
    setSyncing(false);
    if (r.error) toast.error(r.error);
    else { setLastSynced(r.at!); toast.success("Sync complete."); }
  };

  const field = (k: Key, label: React.ReactNode, control: React.ReactNode, opts: { required?: boolean; hint?: React.ReactNode; className?: string; err?: string } = {}) => (
    <div id={`cfg-${k}`} className={cn("rounded-md p-1.5 transition-colors", changed(k) && "bg-[#fff9e6]", opts.className)}>
      <label className="mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-heading">
        {label}{opts.required && <span className="text-[#dc3545]">*</span>}
        {changed(k) && <Badge tone="warning">Changed</Badge>}
      </label>
      {control}
      {(errors[opts.err ?? k] && <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{errors[opts.err ?? k]}</p>) || (opts.hint && <p className="mt-1 text-[11px] text-muted">{opts.hint}</p>)}
    </div>
  );
  const text = (k: Key, props: React.ComponentProps<"input"> = {}) => (
    <Input value={String(v[k] ?? "")} onChange={(e) => set(k, e.target.value as never)} aria-invalid={!!errors[k]} disabled={readOnly} {...props} />
  );
  const num = (k: Key, props: React.ComponentProps<"input"> = {}) => (
    <Input type="number" className="h-8 w-20 text-center" value={v[k] == null ? "" : String(v[k])} disabled={readOnly || props.disabled}
      onChange={(e) => set(k, (e.target.value === "" ? (k === "dailyCap" ? null : "") : Number(e.target.value)) as never)} {...props} />
  );
  /* a switch row with its description and dependent inputs */
  const toggle = (k: Key, label: string, desc: React.ReactNode, extra?: React.ReactNode) => (
    <div id={`cfg-${k}`} className={cn("flex flex-wrap items-start justify-between gap-3 border-b border-[#eef1f5] px-1.5 py-3 last:border-0", changed(k) && "bg-[#fff9e6]")}>
      <div className="min-w-0 flex-1">
        <Switch checked={!!v[k]} onChange={(e) => set(k, e.target.checked as never)} disabled={readOnly}
          label={<>{label}{changed(k) && <Badge tone="warning" className="ml-1.5">Changed</Badge>}</>} />
        <p className="mt-1 pl-[42px] text-[11px] text-muted">{desc}</p>
      </div>
      {extra && <div className={cn("flex flex-wrap items-center gap-1.5 text-[11px] text-[#657087]", !v[k] && "pointer-events-none opacity-50")}>{extra}</div>}
    </div>
  );
  const section = (k: ConfigSection, subtitle: string, children: React.ReactNode, title?: string) => (
    <Card id={`sec-${k}`} className="scroll-mt-28">
      <CardHeader title={title ?? CONFIG_SECTIONS.find(([s]) => s === k)![1]} description={subtitle} icon={<Icon name={SECTION_ICON[k]} />} />
      <div className="p-4">{children}</div>
    </Card>
  );
  const languages = SURVEY_COUNTRIES.find((c) => c.code === v.country)?.languages ?? [];

  return (
    <>
      <nav aria-label="Configuration sections" className="sticky top-14 z-20 mb-4 flex gap-1 overflow-x-auto rounded-lg border border-black/[.08] bg-white px-2 py-1.5 shadow-sm">
        {sections.map(([k, label]) => (
          <a key={k} href={`#sec-${k}`} className="relative whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold text-[#657087] hover:bg-[#f7f9fc] hover:text-primary">
            {label}{changes.some((c) => CONFIG_FIELDS[c][1] === k) && <span className="absolute right-1 top-1 size-1.5 rounded-full bg-gold" aria-label="changed" />}
          </a>
        ))}
        <a href="#sec-related" className="whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold text-[#657087] hover:bg-[#f7f9fc] hover:text-primary">Targeting, Quotas &amp; Suppliers</a>
      </nav>

      {readOnly && <p className="mb-4 rounded-md border border-[#f3d9a4] bg-[#fff8e8] px-3 py-2 text-xs text-[#8a5a00]"><Icon name="fas fa-lock" className="mr-1.5" />This survey is {survey.status}. Its configuration is read-only.</p>}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          {section("details", "Name, project, market and field dates", (
            <div className="grid gap-3 md:grid-cols-2">
              <div className="p-1.5"><label className="mb-1.5 block text-[12px] font-semibold text-heading">HBG Survey ID</label><Input value={survey.code} readOnly disabled /></div>
              {field("externalRef", "External Client Survey ID", text("externalRef", { maxLength: 60 }))}
              <div className="p-1.5 md:col-span-2"><label className="mb-1.5 block text-[12px] font-semibold text-heading">Client</label><Input value={survey.client} readOnly disabled />
                <p className="mt-1 text-[11px] text-muted">A survey cannot move to another client. Clone it instead.</p></div>
              {field("name", "Survey Name", text("name", { maxLength: 200 }), { required: true, className: "md:col-span-2" })}
              {field("projectId", "Project", (
                <Select value={v.projectId} onChange={(e) => set("projectId", e.target.value)} disabled={readOnly} aria-invalid={!!errors.projectId}>
                  {projects.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                </Select>
              ), { required: true, className: "md:col-span-2" })}
              {field("country", "Country", (
                <Select value={v.country} disabled={readOnly || marketLocked} aria-invalid={!!errors.country}
                  onChange={(e) => { const c = SURVEY_COUNTRIES.find((x) => x.code === e.target.value); setV((p) => ({ ...p, country: e.target.value, language: c?.languages[0] ?? "" })); }}>
                  {SURVEY_COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}
                </Select>
              ), { required: true })}
              {field("language", "Language", (
                <Select value={v.language} onChange={(e) => set("language", e.target.value)} disabled={readOnly || marketLocked} aria-invalid={!!errors.language}>
                  {languages.map((l) => <option key={l}>{l}</option>)}
                </Select>
              ), { required: true })}
              {marketLocked && <p className="px-1.5 text-[11px] text-[#8a5a00] md:col-span-2"><Icon name="fas fa-lock" className="mr-1" />Country and language are locked once a survey has been Live. Clone the survey to run it in another market.</p>}
              {field("startDate", "Start Date", text("startDate", { type: "date" }), { required: true })}
              {field("endDate", "End Date", text("endDate", { type: "date", min: v.startDate }), { required: true })}
            </div>
          ))}

          {section("urls", "Client links, entry parameters and HBG redirect endpoints", (
            <div className="space-y-3">
              {field("surveyUrl", "Client Survey URL (Live)", text("surveyUrl", { type: "url", placeholder: "https://" }), { required: true, hint: "Use [RID] where the HBG respondent ID should be passed." })}
              {survey.status === "live" && changed("surveyUrl") && <p className="rounded-md bg-[#fff8e8] px-3 py-2 text-[11px] text-[#8a5a00]"><Icon name="fas fa-exclamation-triangle" className="mr-1" />This survey is Live. Changing the live URL sends new respondents to the new link straight after saving.</p>}
              {field("testUrl", "Test URL", text("testUrl", { type: "url", placeholder: "https://" }))}
              {field("params", "Entry Parameters", (
                <div className="overflow-hidden rounded-md border border-[#e3e7ee]">
                  <table className="w-full text-xs">
                    <thead className="bg-[#f7f9fc] text-left text-[11px] text-[#7b8497]"><tr><th className="px-2 py-1.5">Parameter</th><th className="px-2 py-1.5">Value</th><th className="w-10" /></tr></thead>
                    <tbody>
                      {v.params.map(([pk, pv], i) => (
                        <tr key={i} className="border-t border-[#eef1f5]">
                          {[pk, pv].map((val, j) => (
                            <td key={j} className="p-1.5"><Input className="h-8 font-mono text-[11px]" value={val} disabled={readOnly} aria-label={j ? "Value" : "Parameter"}
                              onChange={(e) => set("params", v.params.map((p, x) => x === i ? (j ? [p[0], e.target.value] : [e.target.value, p[1]]) : p) as [string, string][])} /></td>
                          ))}
                          <td className="p-1.5 text-center"><button type="button" aria-label="Remove parameter" disabled={readOnly} className="text-[#c44242] hover:text-[#dc3545]" onClick={() => set("params", v.params.filter((_, x) => x !== i))}><Icon name="fas fa-times" /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <button type="button" disabled={readOnly} className="w-full border-t border-[#eef1f5] py-2 text-xs font-semibold text-primary hover:bg-[#f7f9fc]" onClick={() => set("params", [...v.params, ["", ""]])}>
                    <Icon name="fas fa-plus" className="mr-1" />Add parameter
                  </button>
                </div>
              ))}
              <div className="p-1.5">
                <div className="mb-2 text-[12px] font-semibold text-heading">HBG Redirect Endpoints <span className="font-normal text-muted">These stay the same for the life of the survey.</span></div>
                <div className="space-y-2">{REDIRECTS.map(([label, slug]) => <CopyField key={slug} label={label} path={`/r/${slug}?sid=${survey.code}&rid=[RID]`} />)}</div>
              </div>
            </div>
          ))}

          {section("specs", "Commercials, length, incidence, sample size and devices", (
            <div className="grid gap-3 md:grid-cols-2">
              {field("cpi", "Client CPI", (
                <div className="flex">
                  <Input type="number" step="0.01" min="0" className="rounded-r-none" value={v.cpi} onChange={(e) => set("cpi", e.target.value)} disabled={readOnly} aria-invalid={!!errors.cpi} />
                  <Select aria-label="Currency" className={cn("w-24 rounded-l-none border-l-0", changed("currency") && "border-gold")} value={v.currency} onChange={(e) => set("currency", e.target.value)} disabled={readOnly}>
                    {CONFIG_CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                  </Select>
                </div>
              ), { required: true })}
              {field("loi", "Expected LOI", <div className="flex items-center gap-2">{text("loi", { type: "number", min: 1, max: 120 })}<span className="text-xs text-muted">min</span></div>, { required: true })}
              {field("ir", "Expected IR", <div className="flex items-center gap-2">{text("ir", { type: "number", min: 1, max: 100 })}<span className="text-xs text-muted">%</span></div>, { required: true })}
              {field("requiredCompletes", "Required Completes", text("requiredCompletes", { type: "number", min: Math.max(1, survey.completes) }), { required: true })}
              {cpiChanged && (
                <div id="cfg-cpiFrom" className="rounded-md border border-[#f3d9a4] bg-[#fff8e8] p-3 md:col-span-2">
                  <label className="mb-1.5 block text-[12px] font-semibold text-heading">CPI Effective From <span className="text-[#dc3545]">*</span></label>
                  <Input type="datetime-local" className="max-w-60" value={cpiFrom} onChange={(e) => setCpiFrom(e.target.value)} aria-invalid={!!errors.cpiFrom} />
                  {errors.cpiFrom ? <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{errors.cpiFrom}</p> : null}
                  <p className="mt-1 text-[11px] text-[#8a5a00]">Client CPI is effective-dated. Completes before this time keep the old CPI for revenue and reconciliation.</p>
                </div>
              )}
              {field("devices", "Device Requirements", (
                <div className="flex flex-wrap gap-4 pt-1">
                  {DEVICE_TYPES.map((d) => (
                    <label key={d} className="inline-flex items-center gap-1.5 text-xs">
                      <input type="checkbox" className="accent-[var(--primary)]" checked={v.devices.includes(d)} disabled={readOnly}
                        onChange={(e) => set("devices", e.target.checked ? [...v.devices, d] : v.devices.filter((x) => x !== d))} />{d}
                    </label>
                  ))}
                </div>
              ), { required: true, className: "md:col-span-2" })}
              {field("targetAudience", "Target Audience / Sample Requirement", (
                <Textarea rows={2} maxLength={500} value={v.targetAudience} onChange={(e) => set("targetAudience", e.target.value)} disabled={readOnly} />
              ), { className: "md:col-span-2" })}
            </div>
          ))}

          {section("controls", "Caps and automatic pause / close rules", (
            <>
              {toggle("autoClose", "Close when target is reached", "Moves the survey to Closed once completes reach the required number plus the over-quota allowance.",
                <>Over-quota allowance {num("overQuota", { min: 0, max: 100, "aria-label": "Over-quota allowance" })} %</>)}
              {toggle("closeAtEnd", "Close on end date", "Moves the survey to Closed at 23:59 on the end date, even if the target is not reached.")}
              {toggle("autoPause", "Pause on conversion drop", "Pauses the survey and raises an alert when conversion falls below the threshold, so supplier traffic is not wasted.",
                <>Pause below {num("pauseConv", { min: 0, max: 100, "aria-label": "Pause below % conversion" })} % conversion after {num("pauseAfter", { min: 0, "aria-label": "Pause after starts" })} starts</>)}
              <div id="cfg-dailyCap" className={cn("flex flex-wrap items-start justify-between gap-3 px-1.5 py-3", changed("dailyCap") && "bg-[#fff9e6]")}>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold text-heading">Daily start cap{changed("dailyCap") && <Badge tone="warning" className="ml-1.5">Changed</Badge>}</div>
                  <p className="mt-1 text-[11px] text-muted">Maximum starts across all suppliers per day. Leave empty for no cap. Supplier-level caps are set in Supplier Eligibility.</p>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#657087]">{num("dailyCap", { min: 1, className: "h-8 w-24 text-center", "aria-label": "Daily start cap" })} starts per day</div>
              </div>
            </>
          ))}

          {section("quality", "Checks run on every entry before the respondent reaches the client survey", (
            <>
              <div id="cfg-dupRid" className={cn("border-b border-[#eef1f5] px-1.5 py-3", (changed("dupRid") || changed("dupIp") || changed("dupDevice")) && "bg-[#fff9e6]")}>
                <div className="text-[13px] font-semibold text-heading">Duplicate check{(changed("dupRid") || changed("dupIp") || changed("dupDevice")) && <Badge tone="warning" className="ml-1.5">Changed</Badge>}</div>
                <p className="mt-1 text-[11px] text-muted">Blocks a second entry to this survey that matches any of the selected signals.</p>
                <div className="mt-2 flex flex-wrap gap-4">
                  {([["dupRid", "Respondent ID"], ["dupIp", "IP address"], ["dupDevice", "Device fingerprint"]] as const).map(([k, label]) => (
                    <label key={k} className="inline-flex items-center gap-1.5 text-xs"><input type="checkbox" className="accent-[var(--primary)]" checked={v[k]} disabled={readOnly} onChange={(e) => set(k, e.target.checked)} />{label}</label>
                  ))}
                </div>
              </div>
              {toggle("blockVpn", "Block VPN, proxy and hosting IPs", "Uses the fraud provider's IP intelligence. Blocked entries are recorded as Quality Term.")}
              {toggle("geoMatch", "Geo-IP must match survey country", `Rejects entries whose IP location is outside ${v.country}.`)}
              {toggle("speeder", "Flag speeders", "Flags completes faster than a share of the median LOI for manual review.",
                <>Faster than {num("speederPct", { min: 1, max: 100, "aria-label": "Speeder threshold" })} % of median LOI</>)}
              <div id="cfg-maxPerIp" className={cn("flex flex-wrap items-start justify-between gap-3 px-1.5 py-3", changed("maxPerIp") && "bg-[#fff9e6]")}>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold text-heading">Maximum entries per IP{changed("maxPerIp") && <Badge tone="warning" className="ml-1.5">Changed</Badge>}</div>
                  <p className="mt-1 text-[11px] text-muted">Limits how many respondents can enter from the same IP address.</p>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#657087]">{num("maxPerIp", { min: 1, "aria-label": "Maximum entries per IP" })} entries</div>
              </div>
            </>
          ))}

          {isApi && section("sync", `Updates from ${survey.integration}`, (
            <>
              {toggle("autoSync", "Automatic sync", "Pulls status, CPI, LOI, IR, qualifications and quotas from the partner API.", (
                <>Every
                  <Select aria-label="Sync interval" className="h-8 w-32" value={v.syncInterval} disabled={readOnly} onChange={(e) => set("syncInterval", e.target.value as ConfigValues["syncInterval"])}>
                    {SYNC_INTERVALS.map((m) => <option key={m} value={m}>{m} minutes</option>)}
                  </Select>
                </>
              ))}
              <div className="flex flex-wrap items-center gap-3 border-b border-[#eef1f5] px-1.5 py-3">
                <Button type="button" variant="light" size="sm" onClick={sync} disabled={syncing}><Icon name={cn("fas fa-sync-alt", syncing && "fa-spin")} className="mr-1" />Sync Now</Button>
                <span className="text-[11px] text-muted">{lastSynced ? `Last synced ${when(lastSynced)}` : "Not synced yet"}</span>
              </div>
              <div className={cn("px-1.5 py-3", (["lockCpi", "lockLoiIr", "lockQuotas", "lockStatus"] as const).some(changed) && "bg-[#fff9e6]")}>
                <div className="text-[13px] font-semibold text-heading">Keep HBG values{(["lockCpi", "lockLoiIr", "lockQuotas", "lockStatus"] as const).some(changed) && <Badge tone="warning" className="ml-1.5">Changed</Badge>}</div>
                <p className="mt-1 text-[11px] text-muted">Locked fields keep the value set here, and partner updates to them are logged in Survey Activity instead of applied.</p>
                <div className="mt-2 flex flex-wrap gap-4">
                  {([["lockCpi", "CPI"], ["lockLoiIr", "LOI / IR"], ["lockQuotas", "Quotas"], ["lockStatus", "Status"]] as const).map(([k, label]) => (
                    <label key={k} className="inline-flex items-center gap-1.5 text-xs"><input type="checkbox" className="accent-[var(--primary)]" checked={v[k]} disabled={readOnly} onChange={(e) => set(k, e.target.checked)} />{label}</label>
                  ))}
                </div>
              </div>
            </>
          ))}

          <Card id="sec-related" className="scroll-mt-28">
            <CardHeader title="Targeting, Quotas & Suppliers" description="These have their own pages" icon={<Icon name="fas fa-layer-group" />} />
            <div className="grid gap-3 p-4 md:grid-cols-3">
              {([["targeting", "fas fa-bullseye", "Targeting & Qualifications", `${counts.quals} qualifications`], ["quotas", "fas fa-chart-pie", "Quota Management", `${counts.quotas} quotas`],
                ["suppliers", "fas fa-truck", "Supplier Eligibility", `${counts.suppliers} suppliers allocated`]] as const).map(([path, icon, label, sub]) => (
                <Link key={path} href={`/surveys/${survey.id}/${path}`} className="flex items-center gap-3 rounded-lg border border-[#e3e7ee] p-3 hover:border-gold">
                  <span className="grid size-9 place-items-center rounded-lg bg-primary-soft text-primary"><Icon name={icon} /></span>
                  <span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-primary">{label}</span><span className="text-[11px] text-muted">{sub}</span></span>
                  <Icon name="fas fa-chevron-right" className="text-[#b4bccb]" />
                </Link>
              ))}
            </div>
          </Card>
        </div>

        <aside className="lg:sticky lg:top-28">
          <Card>
            <CardHeader title="Unsaved Changes" actions={<Badge tone="primary">v{version}</Badge>} />
            <div className="p-4">
              {changes.length ? (
                <>
                  <p className="mb-2 text-xs font-semibold text-[#8a5a00]">{changes.length} field{changes.length > 1 ? "s" : ""} changed</p>
                  <ChangeList keys={changes} from={base} to={v} projects={projects} />
                </>
              ) : <p className="text-xs text-muted">No changes yet.</p>}
              <div id="cfg-note" className="mt-4">
                <label htmlFor="cfg-note-input" className="mb-1.5 block text-[12px] font-semibold text-heading">Change note <span className="text-[#dc3545]">*</span></label>
                <Textarea id="cfg-note-input" rows={2} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} disabled={readOnly} aria-invalid={!!errors.note} />
                {errors.note ? <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{errors.note}</p> : <p className="mt-1 text-[11px] text-muted">Add a short note for the version history.</p>}
              </div>
              <div className="mt-3 flex gap-2">
                <Button type="button" className="flex-1" onClick={review} disabled={!changes.length || readOnly}><Icon name="fas fa-save" className="mr-1" />Save Changes</Button>
                <Button type="button" variant="light" onClick={discard} disabled={!changes.length || readOnly}>Discard</Button>
              </div>
              <p className="mt-3 text-[11px] text-muted">Each save creates a new configuration version in <Link href={`/surveys/${survey.id}/activity`} className="font-semibold text-primary hover:text-gold">Survey Activity</Link>.</p>
            </div>
          </Card>
        </aside>
      </div>

      <div className="-mx-[15px] -mb-[15px] mt-[15px] flex flex-wrap items-center justify-between gap-2 border-t border-[#e5eaf0] bg-white/95 px-6 py-3.5 shadow-[0_-4px_12px_rgba(40,50,80,.04)]">
        <ButtonLink href={`/surveys/${survey.id}`} variant="light">Cancel</ButtonLink>
        <div>
          <Button type="button" variant="light" onClick={discard} disabled={!changes.length || readOnly}>Discard Changes</Button>
          <Button className="ml-3" type="button" onClick={review} disabled={!changes.length || readOnly}><Icon name="fas fa-save" className="mr-1" />Save Changes</Button>
        </div>
      </div>

      <Modal open={confirm} centered onClose={() => setConfirm(false)}
        title={<span>Save Configuration v{version + 1}<span className="block text-[11px] font-normal text-[#969daf]">Configuration changes are audited.</span></span>}
        footer={<>
          <Button type="button" variant="light" onClick={() => setConfirm(false)}>Cancel</Button>
          <Button type="submit" form="config-save" disabled={pending}>{pending ? "Saving..." : "Save"}</Button>
        </>}>
        <form id="config-save" onSubmit={onSubmit}>
          <input type="hidden" name="payload" value={JSON.stringify(v)} />
          <input type="hidden" name="version" value={version} />
          <input type="hidden" name="note" value={note} />
          <input type="hidden" name="cpiFrom" value={cpiChanged ? cpiFrom : ""} />
          <p className="mb-2 text-xs">Save {changes.length} change{changes.length > 1 ? "s" : ""} to <b>{v.name}</b> ({survey.code})?</p>
          <ChangeList keys={changes} from={base} to={v} projects={projects} />
          {(survey.status === "live" || cpiChanged) && (
            <div className="mt-3 rounded-md bg-[#fff8e8] px-3 py-2 text-[11px] text-[#8a5a00]">
              {survey.status === "live" && <p>This survey is Live. Changes apply to new entries straight away.</p>}
              {cpiChanged && <p>New CPI applies from {cpiFrom.replace("T", " ")}.</p>}
            </div>
          )}
        </form>
      </Modal>
    </>
  );
}

function ChangeList({ keys, from, to, projects }: { keys: Key[]; from: ConfigValues; to: ConfigValues; projects: { value: string; label: string }[] }) {
  const show = (k: Key, src: ConfigValues) => k === "projectId" ? projects.find((p) => p.value === src.projectId)?.label ?? src.projectId : configText(k, src[k]);
  return (
    <ul className="max-h-64 space-y-1.5 overflow-y-auto">
      {keys.map((k) => (
        <li key={k} className="rounded-md bg-[#f7f9fc] px-2.5 py-1.5 text-[11px]">
          <span className="font-semibold text-primary">{CONFIG_FIELDS[k][0]}</span>
          <div className="break-all"><del className="text-[#c44242]">{show(k, from)}</del> → <ins className="text-[#17815b] no-underline">{show(k, to)}</ins></div>
        </li>
      ))}
    </ul>
  );
}
