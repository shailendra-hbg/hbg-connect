"use client";

/* supplier-feasibility.php: New Feasibility Request form with the live Request Summary, the
   supplier response panel, and the Feasibility History table (filters, export, details modal). */

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { Card, CardHeader } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { Field } from "@/components/form-kit";
import { Input, Select } from "@/components/ui/form";
import { StatusBadge } from "@/components/ui/badge";
import { DetailRows } from "@/components/detail-list";
import { Table } from "@/components/ui/table";
import { pageNumbers } from "@/components/pagination";
import { cn } from "@/lib/utils";
import { requestFeasibility } from "./actions";

type Opt = { value: string; label: string };
type Criterion = { qualification: string; operator: string; value: string };

const QUALIFICATIONS = ["Age", "Gender", "Region", "Employment", "Industry", "Job Title", "Income"];
const OPERATORS = ["Between", "Equals", "In", "Not In", "Any Of"];
const money = (n: number, c = "USD") => new Intl.NumberFormat("en-US", { style: "currency", currency: c, maximumFractionDigits: 2 }).format(n);
const num = (n: number) => n.toLocaleString("en-US");
const CONF = { High: "text-[#28a745]", Medium: "text-[#e3b10e]", Low: "text-[#dc3545]" } as Record<string, string>;
const STATUS_TONE = { feasible: "success", partial: "warning", "not feasible": "danger", pending: "indigo", expired: "neutral" } as const;
const title = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <div className="mb-3 mt-[10px] border-b border-[#edf0f4] pb-[7px] text-[10px] font-bold uppercase tracking-[.5px] text-[#70798d]">{children}</div>
);
const Addon = ({ children }: { children: React.ReactNode }) => (
  <span className="flex items-center border border-input bg-[#e9ecef] px-3 text-[13px] text-[#495057]">{children}</span>
);
function SummaryLine({ k, v }: { k: string; v: React.ReactNode }) {
  return <div className="flex justify-between border-b border-[#f0f2f5] py-[9px] text-xs last:border-b-0"><span>{k}</span><span>{v}</span></div>;
}
/* .endpoint-box with .result-label */
function ResultBox({ label, value, className }: { label: string; value: React.ReactNode; className?: string }) {
  return (
    <div className="rounded-lg border border-[#e3e8ee] bg-[#f8fafc] px-3.5 py-[13px]">
      <div className="text-[10px] font-semibold text-[#8c94a6]">{label}</div>
      <div className={cn("mt-1 text-[16px] font-semibold text-[rgb(32_38_84/90%)]", className)}>{value}</div>
    </div>
  );
}

export type ProjectOpt = Opt & { surveys: Opt[] };

export function FeasibilityForm({ supplierId, supplierName, currency, projects, countries, users, defaultUser, canWrite }: {
  supplierId: number; supplierName: string; currency: string; projects: ProjectOpt[]; countries: Opt[]; users: Opt[]; defaultUser: string; canWrite: boolean;
}) {
  const [state, action, pending] = useActionState(requestFeasibility.bind(null, supplierId), undefined);
  const [v, setV] = useState({ projectId: "", country: countries.find((c) => c.value === "US")?.value ?? "", language: "English", device: "Any", requiredN: "1500", ir: "60", loi: "12", clientCpi: "5.50" });
  const [criteria, setCriteria] = useState<Criterion[]>([
    { qualification: "Age", operator: "Between", value: "25 - 44" },
    { qualification: "Gender", operator: "Any Of", value: "Male, Female" },
  ]);
  const resultRef = useRef<HTMLDivElement>(null);
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setV({ ...v, [k]: e.target.value });
  const err = (k: string) => state?.fieldErrors?.[k];
  const surveys = projects.find((p) => p.value === v.projectId)?.surveys ?? [];
  const r = state?.result;

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.result) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [state]);

  const cost = r ? r.supplierCpi * r.requiredN : 0;
  const revenue = r ? r.clientCpi * r.requiredN : 0;
  const exportResult = () => {
    if (!r) return;
    const rows = [["Request ID", `FEA-${String(r.id).padStart(6, "0")}`], ["Supplier", supplierName], ["Status", title(r.status)], ["Available N", r.availableN], ["Requested N", r.requiredN],
      ["Supplier CPI", r.supplierCpi], ["Est. Conversion %", r.estConversion], ["Confidence", r.confidence], ["Response Time ms", r.responseMs],
      ["Estimated Supplier Cost", cost.toFixed(2)], ["Expected Client Revenue", revenue.toFixed(2)], ["Expected Gross Margin", (revenue - cost).toFixed(2)]];
    download(rows.map((x) => x.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n"), `feasibility-FEA-${String(r.id).padStart(6, "0")}.csv`);
  };

  return (
    <>
      <div id="newRequestSection" className="grid grid-cols-1 gap-x-[15px] xl:grid-cols-12">
        <Card className="mb-[10px] xl:col-span-8">
          <CardHeader icon={<Icon name="fas fa-search-plus" />} title="New Feasibility Request" description="Define survey requirements and request supplier capacity." />
          <form action={action} className="p-5" noValidate>
            <input type="hidden" name="criteria" value={JSON.stringify(criteria)} />
            <SectionTitle>Survey Context</SectionTitle>
            <div className="grid grid-cols-1 gap-[10px] md:grid-cols-2">
              <Field name="projectId" label="Project" required error={err("projectId")}>
                <Select id="projectId" name="projectId" value={v.projectId} onChange={set("projectId")} className="custom-select" aria-invalid={!!err("projectId")}>
                  <option value="">Select project</option>
                  {projects.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                </Select>
              </Field>
              <Field name="surveyId" label="Survey" error={err("surveyId")}>
                <Select id="surveyId" name="surveyId" key={v.projectId} defaultValue="" className="custom-select">
                  <option value="">New / Unassigned Survey</option>
                  {surveys.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </Select>
              </Field>
            </div>
            <SectionTitle>Market &amp; Audience</SectionTitle>
            <div className="grid grid-cols-1 gap-[10px] md:grid-cols-12">
              <Field className="md:col-span-4" name="country" label="Country" required error={err("country")}>
                <Select id="country" name="country" value={v.country} onChange={set("country")} className="custom-select">
                  <option value="">Select country</option>
                  {countries.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </Select>
              </Field>
              <Field className="md:col-span-4" name="language" label="Language">
                <Select id="language" name="language" value={v.language} onChange={set("language")} className="custom-select">
                  {["English", "German", "French", "Hindi", "Spanish", "Japanese", "Portuguese"].map((l) => <option key={l}>{l}</option>)}
                </Select>
              </Field>
              <Field className="md:col-span-4" name="device" label="Device">
                <Select id="device" name="device" value={v.device} onChange={set("device")} className="custom-select">
                  {["Any", "Desktop", "Mobile", "Tablet"].map((d) => <option key={d}>{d}</option>)}
                </Select>
              </Field>
              <Field className="md:col-span-3" name="requiredN" label="Required N" required error={err("requiredN")}>
                <Input id="requiredN" name="requiredN" type="number" min={1} value={v.requiredN} onChange={set("requiredN")} aria-invalid={!!err("requiredN")} />
              </Field>
              <Field className="md:col-span-3" name="ir" label="Expected IR" error={err("ir")}>
                <div className="flex"><Input id="ir" name="ir" type="number" min={1} max={100} value={v.ir} onChange={set("ir")} className="rounded-r-none" /><Addon>%</Addon></div>
              </Field>
              <Field className="md:col-span-3" name="loi" label="Expected LOI" error={err("loi")}>
                <div className="flex"><Input id="loi" name="loi" type="number" min={1} value={v.loi} onChange={set("loi")} className="rounded-r-none" /><Addon>min</Addon></div>
              </Field>
              <Field className="md:col-span-3" name="clientCpi" label="Client CPI" error={err("clientCpi")}>
                <div className="flex"><Addon>$</Addon><Input id="clientCpi" name="clientCpi" type="number" min={0} step=".01" value={v.clientCpi} onChange={set("clientCpi")} className="rounded-l-none" /></div>
              </Field>
            </div>
            <SectionTitle>Targeting &amp; Qualifications</SectionTitle>
            <div className="rounded-lg border border-[#e5eaf0] bg-[#fafcfe] p-[13px]">
              {criteria.map((c, i) => (
                <div key={i} className="mb-2 grid grid-cols-[1.1fr_1fr_2fr_40px] gap-2 last:mb-0">
                  <Select aria-label="Qualification" value={c.qualification} className="custom-select" onChange={(e) => setCriteria(criteria.map((x, k) => (k === i ? { ...x, qualification: e.target.value } : x)))}>
                    {QUALIFICATIONS.map((q) => <option key={q}>{q}</option>)}
                  </Select>
                  <Select aria-label="Operator" value={c.operator} className="custom-select" onChange={(e) => setCriteria(criteria.map((x, k) => (k === i ? { ...x, operator: e.target.value } : x)))}>
                    {OPERATORS.map((o) => <option key={o}>{o}</option>)}
                  </Select>
                  <Input aria-label="Value" value={c.value} onChange={(e) => setCriteria(criteria.map((x, k) => (k === i ? { ...x, value: e.target.value } : x)))} />
                  <button type="button" aria-label="Remove qualification" onClick={() => setCriteria(criteria.filter((_, k) => k !== i))}
                    className="size-[35px] rounded-[7px] border border-[#f2d8dc] bg-white text-[#dc3545] hover:bg-[#fff4f5]"><Icon name="fas fa-times" /></button>
                </div>
              ))}
              {criteria.length === 0 && <p className="text-[11px] text-[#8f97a9]">No qualifications: the whole country population is targeted.</p>}
              <Button type="button" variant="light" size="sm" className="mt-2" onClick={() => setCriteria([...criteria, { qualification: "Region", operator: "In", value: "" }])}>
                <Icon name="fas fa-plus mr-1" /> Add Qualification
              </Button>
              {err("criteria") && <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{err("criteria")}</p>}
            </div>
            <div className="mt-4 grid grid-cols-1 gap-x-[15px] md:grid-cols-2">
              <Field name="requestedById" label="Requested By">
                <Select id="requestedById" name="requestedById" defaultValue={defaultUser} className="custom-select">
                  {users.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
                </Select>
              </Field>
              <Field name="validityHours" label="Response Validity">
                <Select id="validityHours" name="validityHours" defaultValue="4" className="custom-select">
                  <option value="1">1 Hour</option><option value="4">4 Hours</option><option value="24">24 Hours</option>
                </Select>
              </Field>
            </div>
            <div className="text-right mt-5">
              <Button type="submit" disabled={pending || !canWrite} title={canWrite ? undefined : "You need Suppliers write access"}>
                <Icon name={pending ? "fas fa-circle-notch fa-spin" : "fas fa-paper-plane"} /> {pending ? "Requesting..." : "Request Feasibility"}
              </Button>
            </div>
          </form>
        </Card>

        <div className="xl:col-span-4">
          <Card className="mb-[10px] xl:sticky xl:top-[60px]">
            <CardHeader icon={<Icon name="fas fa-clipboard-check" />} iconTone="purple" title="Request Summary" description="Current feasibility criteria" />
            <div className="p-5">
              <SummaryLine k="Supplier" v={supplierName} />
              <SummaryLine k="Country" v={countries.find((c) => c.value === v.country)?.label ?? "—"} />
              <SummaryLine k="Language" v={v.language} />
              <SummaryLine k="Required N" v={Number(v.requiredN) ? num(Number(v.requiredN)) : "—"} />
              <SummaryLine k="Expected IR" v={v.ir ? `${v.ir}%` : "—"} />
              <SummaryLine k="Expected LOI" v={v.loi ? `${v.loi} min` : "—"} />
              <SummaryLine k="Device" v={v.device} />
              <SummaryLine k="Qualifications" v={criteria.length} />
              <SummaryLine k="Client CPI" v={v.clientCpi === "" || Number.isNaN(Number(v.clientCpi)) ? "—" : money(Number(v.clientCpi))} />
              <div className="mt-4 flex rounded-lg border border-[#d9e9ff] bg-[#f0f6ff] px-2 py-1.5 text-xs text-[#536783]">
                <Icon name="fas fa-info-circle" className="mr-[7px] mt-0.5" />
                <div>A feasibility response represents estimated capacity at a point in time. It does not reserve sample or create a Supplier Allocation automatically.</div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {r && (
        <div ref={resultRef}>
          <Card className="mb-[10px] scroll-mt-16">
            <CardHeader icon={<Icon name={r.status === "feasible" ? "fas fa-check" : r.status === "partial" ? "fas fa-adjust" : "fas fa-times"} />}
              iconTone={r.status === "feasible" ? "green" : r.status === "partial" ? "orange" : "danger"} title="Supplier Feasibility Response" description="Latest response for this request" />
            <div className="p-5">
              <div className={cn("flex items-center rounded-[9px] border p-2.5",
                r.status === "feasible" ? "border-[#ccebd9] bg-[linear-gradient(135deg,#f1fbf6,#fff)]" : r.status === "partial" ? "border-[#f2e3b9] bg-[linear-gradient(135deg,#fff9eb,#fff)]" : "border-[#f3c7cc] bg-[linear-gradient(135deg,#fff4f5,#fff)]")}>
                <span className={cn("mr-3.5 flex size-[38px] flex-none items-center justify-center rounded-full text-[20px]",
                  r.status === "feasible" ? "bg-[#dff6e9] text-[#15935a]" : r.status === "partial" ? "bg-[#fff3d9] text-[#ad7300]" : "bg-[#ffeaed] text-[#c83243]")}>
                  <Icon name={r.status === "feasible" ? "fas fa-check" : r.status === "partial" ? "fas fa-adjust" : "fas fa-times"} />
                </span>
                <div>
                  <div className="text-[15px] font-bold text-primary">{title(r.status)}</div>
                  <div className="text-[11px] text-[#6c757d]">
                    {r.status === "feasible" ? "Supplier capacity exceeds the requested sample requirement." : r.status === "partial" ? "Supplier can deliver part of the requested sample." : "Supplier capacity is well below the requested sample requirement."}
                  </div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-[15px] md:grid-cols-3 lg:grid-cols-6">
                <ResultBox label="Available N" value={num(r.availableN)} />
                <ResultBox label="Requested N" value={num(r.requiredN)} />
                <ResultBox label="Supplier CPI" value={money(r.supplierCpi, currency)} />
                <ResultBox label="Est. Conversion" value={`${r.estConversion.toFixed(1)}%`} />
                <ResultBox label="Confidence" value={r.confidence} className={CONF[r.confidence]} />
                <ResultBox label="Response Time" value={`${r.responseMs} ms`} />
              </div>
              <div className="mt-4 grid grid-cols-1 gap-[15px] md:grid-cols-3">
                <ResultBox label="Estimated Supplier Cost" value={money(cost)} />
                <ResultBox label="Expected Client Revenue" value={money(revenue)} />
                <ResultBox label="Expected Gross Margin" value={`${money(revenue - cost)} • ${revenue ? (((revenue - cost) / revenue) * 100).toFixed(1) : "0.0"}%`}
                  className={revenue - cost >= 0 ? "text-[#28a745]" : "text-[#dc3545]"} />
              </div>
              <div className="mt-4 text-right">
                <Button variant="light" className="mr-1" onClick={exportResult}><Icon name="fas fa-download" /> Export Result</Button>
                <Link href={`/routing/supplier-allocation?supplier=${supplierId}`} className={buttonVariants()}><Icon name="fas fa-project-diagram" /> Create Allocation</Link>
              </div>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}

function download(csv: string, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ---------------- Feasibility History ---------------- */

export type HistoryRow = {
  id: string; date: string; time: string; sort: string; project: string; projectCode: string; survey: string | null; surveyName: string | null;
  country: string; countryName: string; requiredN: number; ir: number; loi: number; availableN: number | null; supplierCpi: string | null;
  confidence: string | null; responseMs: number | null; status: string; expiry: string; validity: string; supplierId: number;
};

export function FeasibilityHistory({ rows, countries }: { rows: HistoryRow[]; countries: Opt[] }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [country, setCountry] = useState("");
  const [page, setPage] = useState(1);
  const [view, setView] = useState<HistoryRow | null>(null);
  const per = 10;

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows.filter((r) => (!status || r.status === status) && (!country || r.country === country)
      && (!t || [r.id, r.project, r.projectCode, r.survey, r.surveyName, r.countryName].some((x) => x?.toLowerCase().includes(t))));
  }, [rows, q, status, country]);
  const pages = Math.max(1, Math.ceil(filtered.length / per));
  const cur = Math.min(page, pages);
  const shown = filtered.slice((cur - 1) * per, cur * per);
  const reset = () => { setQ(""); setStatus(""); setCountry(""); setPage(1); };
  const exportCsv = () => {
    const head = ["Request ID", "Date", "Project", "Survey", "Country", "Required N", "IR %", "LOI min", "Available N", "Supplier CPI", "Confidence", "Response Time ms", "Status", "Expiry"];
    const body = filtered.map((r) => [r.id, `${r.date} ${r.time}`, r.project, r.survey ?? "", r.countryName, r.requiredN, r.ir, r.loi, r.availableN ?? "", r.supplierCpi ?? "", r.confidence ?? "", r.responseMs ?? "", title(r.status), r.expiry]);
    download([head, ...body].map((x) => x.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n"), `feasibility-history-${new Date().toISOString().slice(0, 10)}.csv`);
  };
  const btn = "inline-flex h-[30px] min-w-[30px] items-center justify-center rounded-[6px] border border-[#e3e7ee] bg-white px-2 text-[11px] text-[#5d6578] hover:bg-[#f7f9fc] disabled:opacity-50";

  return (
    <Card className="mb-[10px]">
      <CardHeader icon={<Icon name="fas fa-history" />} iconTone="orange" title="Feasibility History" description="Previous capacity requests and supplier responses"
        actions={<Button variant="light" size="sm" onClick={exportCsv}><Icon name="fas fa-download mr-1" /> Export</Button>} />
      <div className="border-b border-[#eceef2] px-4 py-3.5">
        <div className="grid grid-cols-1 gap-x-[15px] gap-y-2 md:grid-cols-12">
          <div className="flex md:col-span-12 lg:col-span-5">
            <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search request, survey, country, project..." aria-label="Search history" className="min-w-0 rounded-r-none" />
            <span className="-ml-px flex h-9 w-[44.6px] flex-none items-center justify-center rounded-r-[6px] border border-[#d9dce5] bg-white text-xs text-primary"><Icon name="fas fa-search" /></span>
          </div>
          <div className="md:col-span-4 lg:col-span-2">
            <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Status" className="custom-select">
              <option value="">All Status</option>
              {["feasible", "partial", "not feasible", "pending", "expired"].map((s) => <option key={s} value={s}>{title(s)}</option>)}
            </Select>
          </div>
          <div className="md:col-span-4 lg:col-span-2">
            <Select value={country} onChange={(e) => { setCountry(e.target.value); setPage(1); }} aria-label="Country" className="custom-select">
              <option value="">All Countries</option>
              {countries.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </Select>
          </div>
          <div className="md:col-span-4 lg:col-span-3">
            <Button onClick={reset}><Icon name="fas fa-redo" /> Reset Filters</Button>
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <thead><tr>
            <th>Request ID</th><th>Date</th><th>Project / Survey</th><th>Country</th><th>Required N</th><th>IR</th><th>LOI</th><th>Available N</th>
            <th>Supplier CPI</th><th>Confidence</th><th>Response Time</th><th>Status</th><th>Expiry</th><th>Action</th>
          </tr></thead>
          <tbody>
            {shown.length === 0 && <tr><td colSpan={14} className="text-center">{rows.length ? "No feasibility requests match the selected filters." : "No feasibility requests available."}</td></tr>}
            {shown.map((r) => (
              <tr key={r.id}>
                <td><span className="font-bold text-primary">{r.id}</span></td>
                <td>{r.date}<div className="mt-0.5 text-[9px] text-[#9ca3b2]">{r.time}</div></td>
                <td><div className="font-semibold text-primary">{r.surveyName ?? r.project}</div><div className="mt-0.5 text-[9px] text-[#9ca3b2]">{r.projectCode}{r.survey ? ` • ${r.survey}` : ""}</div></td>
                <td>{r.countryName}</td><td>{num(r.requiredN)}</td><td>{r.ir}%</td><td>{r.loi} min</td>
                <td>{r.availableN == null ? "—" : num(r.availableN)}</td><td>{r.supplierCpi ?? "—"}</td>
                <td className={cn("font-bold", r.confidence && CONF[r.confidence])}>{r.confidence ?? "—"}</td>
                <td>{r.responseMs == null ? "—" : `${r.responseMs} ms`}</td>
                <td><StatusBadge value={r.status} label={title(r.status)} tone={STATUS_TONE[r.status as keyof typeof STATUS_TONE] ?? "neutral"} /></td>
                <td>{r.expiry}</td>
                <td>
                  <button type="button" onClick={() => setView(r)} aria-label={`View ${r.id}`} title="View"
                    className="inline-flex size-[29px] items-center justify-center rounded-[5px] border border-[#e1e3e7] bg-white hover:bg-[#f7f9fc]">
                    <Image src="/img/eye.png" alt="" width={12} height={12} className="w-3" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
      {filtered.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[11px] text-[#6c757d]">
          <span>Showing {(cur - 1) * per + 1} to {Math.min(cur * per, filtered.length)} of {filtered.length} requests</span>
          <div className="flex gap-1">
            <button type="button" className={btn} disabled={cur === 1} onClick={() => setPage(cur - 1)} aria-label="Previous"><Icon name="fas fa-chevron-left" /></button>
            {pageNumbers(cur, pages).map((n, i) => n === "…" ? <span key={i} className="px-1">…</span> : (
              <button key={i} type="button" onClick={() => setPage(n)} aria-current={n === cur ? "page" : undefined}
                className={cn(btn, n === cur && "border-primary bg-primary text-white hover:bg-primary")}>{n}</button>
            ))}
            <button type="button" className={btn} disabled={cur === pages} onClick={() => setPage(cur + 1)} aria-label="Next"><Icon name="fas fa-chevron-right" /></button>
          </div>
        </div>
      )}

      <Modal open={!!view} onClose={() => setView(null)} size="lg" centered
        title={<span>Feasibility Details<small className="block text-xs font-normal text-[#6c757d]">Request and supplier response</small></span>}
        footer={<>
          <Button variant="light" size="sm" onClick={() => setView(null)}>Close</Button>
          {view && <Link href={`/routing/supplier-allocation?supplier=${view.supplierId}`} className={buttonVariants({ size: "sm" })}><Icon name="fas fa-project-diagram" /> Create Allocation</Link>}
        </>}>
        {view && (
          <div className="grid grid-cols-1 gap-x-[15px] md:grid-cols-2">
            <DetailRows items={[
              ["Request ID", view.id], ["Project", `${view.projectCode} — ${view.project}`], ["Survey", view.survey ? `${view.survey} — ${view.surveyName}` : "New / Unassigned"],
              ["Country", view.countryName], ["Required N", num(view.requiredN)], ["Expected IR", `${view.ir}%`],
            ]} />
            <DetailRows items={[
              ["Status", <StatusBadge key="s" value={view.status} label={title(view.status)} tone={STATUS_TONE[view.status as keyof typeof STATUS_TONE] ?? "neutral"} />],
              ["Available N", view.availableN == null ? "—" : num(view.availableN)], ["Supplier CPI", view.supplierCpi ?? "—"], ["Confidence", view.confidence ?? "—"],
              ["Response Time", view.responseMs == null ? "—" : `${view.responseMs} ms`], ["Validity", view.validity],
            ]} />
          </div>
        )}
      </Modal>
    </Card>
  );
}
