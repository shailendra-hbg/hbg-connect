"use client";

/* supplier-allocation.php: filters, Traffic Allocation Distribution chart, Allocation Health, Supplier Allocations,
   Recent Allocation Changes and the Allocate Supplier modal (also used to edit an allocation). */

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { Table } from "@/components/ui/table";
import { Badge, Pill, StatusBadge } from "@/components/ui/badge";
import { Field, Note } from "@/components/form-kit";
import { BarChartBox } from "@/components/charts";
import { ClientPagination, usePaged } from "@/components/client-pagination";
import { ALLOCATION_STATUSES, PRIORITY_LABEL } from "@/config/options";
import { useFormSubmit } from "@/lib/use-form-submit";
import { cn, fmt, titleCase } from "@/lib/utils";
import { Suffix } from "../../new/project-create-form";
import { saveAllocation } from "./actions";

export type AllocRow = {
  id: number; surveyId: number; supplierId: number; supplier: string; supplierCode: string; supplierStatus: string; quality: number;
  status: string; cpi: number; allocationPct: number; priority: number; dailyCap: number; maxCompletes: number; qualityThreshold: number;
  startDate: string; endDate: string; notes: string;
};
type SurveyOpt = { id: number; code: string; name: string; dailyNeed: number };
type SupplierOpt = { id: number; name: string; active: boolean; defaultCpi: number; threshold: number };
type Change = { id: number; at: string; supplier: string; survey: string; field: string; previous: string | null; next: string | null; by: string; reason: string };

const PRIORITY_TONE: Record<number, "danger" | "warning" | "light"> = { 1: "danger", 2: "warning", 3: "light" };
const STATUS_TONE: Record<string, "success" | "warning" | "danger" | "neutral"> = { active: "success", paused: "warning", restricted: "danger", pending: "neutral" };
const day = (iso: string) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }) : "—");

export function AllocationView({ projectId, projectCode, canWrite, rows, surveys, suppliers, changes }: {
  projectId: number; projectCode: string; canWrite: boolean; rows: AllocRow[]; surveys: SurveyOpt[]; suppliers: SupplierOpt[]; changes: Change[];
}) {
  const [survey, setSurvey] = useState("");
  const [status, setStatus] = useState("");
  const [supplier, setSupplier] = useState("");
  const [editing, setEditing] = useState<AllocRow | "new" | null>(null);
  const surveyOf = useMemo(() => new Map(surveys.map((s) => [s.id, s])), [surveys]);
  const usedSuppliers = useMemo(() => [...new Map(rows.map((r) => [r.supplierId, r.supplier])).entries()].sort((a, b) => a[1].localeCompare(b[1])), [rows]);

  const filtered = useMemo(() => rows.filter((r) => (!survey || r.surveyId === Number(survey)) && (!status || r.status === status) && (!supplier || r.supplierId === Number(supplier))), [rows, survey, status, supplier]);
  const shownChanges = useMemo(() => {
    const code = survey ? surveyOf.get(Number(survey))?.code : null;
    const name = supplier ? usedSuppliers.find(([id]) => id === Number(supplier))?.[1] : null;
    return changes.filter((c) => (!code || c.survey === code) && (!name || c.supplier === name));
  }, [changes, survey, supplier, surveyOf, usedSuppliers]);
  const pg = usePaged(filtered, 10);
  const cg = usePaged(shownChanges, 5);

  /* chart + health: the selected survey, else the first survey with allocations */
  const focus = surveyOf.get(Number(survey)) ?? surveys.find((s) => rows.some((r) => r.surveyId === s.id));
  const focusRows = rows.filter((r) => r.surveyId === focus?.id);
  const activeRows = focusRows.filter((r) => r.status === "active");
  const total = activeRows.reduce((t, r) => t + r.allocationPct, 0);
  const inactive = focusRows.filter((r) => r.supplierStatus !== "active").length;
  const monitored = focusRows.filter((r) => r.quality < r.qualityThreshold).length;
  const capacityOk = activeRows.reduce((t, r) => t + r.dailyCap, 0) >= (focus?.dailyNeed ?? 0);
  const health = [
    { label: "Supplier Eligibility", text: inactive ? `${inactive} non-approved ${inactive === 1 ? "supplier" : "suppliers"} allocated` : "Approved suppliers only", ok: !inactive },
    { label: "Allocation Distribution", text: `Active shares total ${total}%`, ok: total === 100 },
    { label: "Quality Threshold", text: monitored ? `${monitored} ${monitored === 1 ? "supplier" : "suppliers"} under monitoring` : "All suppliers above threshold", ok: !monitored },
    { label: "Daily Capacity", text: capacityOk ? "Capacity sufficient for pacing" : "Capacity below required pacing", ok: capacityOk },
  ];

  const reset = () => { setSurvey(""); setStatus(""); setSupplier(""); pg.setPage(1); cg.setPage(1); };
  const onFilter = (fn: (v: string) => void) => (e: React.ChangeEvent<HTMLSelectElement>) => { fn(e.target.value); pg.setPage(1); cg.setPage(1); };

  return (
    <>
      <Card className="mb-[15px]">
        <CardBody className="grid grid-cols-1 items-end gap-3 md:grid-cols-[repeat(3,minmax(0,1fr))_auto]">
          <div><Label htmlFor="f-survey">Survey</Label>
            <Select id="f-survey" value={survey} onChange={onFilter(setSurvey)}>
              <option value="">All Project Surveys</option>
              {surveys.map((s) => <option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}
            </Select>
          </div>
          <div><Label htmlFor="f-status">Allocation Status</Label>
            <Select id="f-status" value={status} onChange={onFilter(setStatus)}>
              <option value="">All Statuses</option>
              {["active", "paused", "restricted", "pending"].map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
            </Select>
          </div>
          <div><Label htmlFor="f-supplier">Supplier</Label>
            <Select id="f-supplier" value={supplier} onChange={onFilter(setSupplier)}>
              <option value="">All Suppliers</option>
              {usedSuppliers.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </Select>
          </div>
          <Button className="bg-[linear-gradient(180deg,rgb(32_38_84/70%),var(--primary))] text-white shadow-[0_10px_30px_-8px_rgba(32,38,84,.6)] cursor-pointer hover:text-white" type="button" variant="light" onClick={reset}><Icon name="fas fa-undo" className="mr-1" />Reset Filters</Button>
        </CardBody>
      </Card>

      <div className="mb-[15px] grid grid-cols-1 gap-[15px] xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader icon={<Icon name="fas fa-chart-bar" />} title="Traffic Allocation Distribution" description={`Configured supplier traffic shares for ${focus?.name ?? "—"}`} />
          <CardBody>
            {focusRows.length
              ? <BarChartBox horizontal height={Math.max(180, focusRows.length * 44)} x="supplier" data={focusRows.map((r) => ({ supplier: r.supplier, share: r.allocationPct }))} series={[{ key: "share", label: "Allocation %" }]} />
              : <p className="py-10 text-center text-xs text-muted">No suppliers are allocated to this survey yet.</p>}
          </CardBody>
        </Card>
        <Card>
          <CardHeader icon={<Icon name="fas fa-heartbeat" />} iconTone="green" title="Allocation Health" description="Eligibility and allocation checks" />
          <CardBody className="space-y-2.5">
            {health.map((h) => (
              <div key={h.label} className="flex items-center justify-between gap-2 rounded-lg border border-[#e3e8ef] bg-[#fafbfd] p-2.5">
                <div><div className="text-xs font-semibold text-primary">{h.label}</div><div className="text-[11px] text-[#8d95a7]">{h.text}</div></div>
                {h.ok ? <Pill tone="success" dot>Passed</Pill> : <Pill tone="warning" dot>Warning</Pill>}
              </div>
            ))}
            <Note icon={<Icon name="fas fa-info-circle" />}>Allocation percentages apply to eligible suppliers for the selected survey. Routing still checks quotas, targeting, quality rules and traffic caps.</Note>
          </CardBody>
        </Card>
      </div>

      <Card className="mb-[15px]">
        <CardHeader icon={<Icon name="fas fa-random" />} title="Supplier Allocations" description="Survey-level supplier eligibility, CPI, caps and priority"
          actions={<>
            <Badge tone="primary">Supplier access is survey-specific</Badge>
            {canWrite && <Button size="sm" onClick={() => setEditing("new")}><Icon name="fas fa-plus" className="mr-1" />Allocate Supplier</Button>}
          </>} />
        <CardBody>
          <Table>
            <thead><tr>{["Supplier", "Survey", "Status", "Supplier CPI", "Allocation %", "Priority", "Daily Cap", "Total Cap", "Quality Threshold", "Start / End", "Action"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {filtered.length === 0 ? <tr><td colSpan={11} className="text-center">No matching allocations found</td></tr> : pg.shown.map((r) => {
                const sv = surveyOf.get(r.surveyId);
                const low = r.quality < r.qualityThreshold;
                return (
                  <tr key={r.id}>
                    <td><span className="font-semibold text-primary">{r.supplier}</span><div className="text-[10px] text-[#8d95a7]">{r.supplierCode} • ALL-{String(r.id).padStart(6, "0")}</div></td>
                    <td>{sv?.name}<div className="text-[10px] text-[#8d95a7]">{sv?.code}</div></td>
                    <td><StatusBadge value={r.status} tone={STATUS_TONE[r.status]} /></td>
                    <td>{fmt.money(r.cpi)}</td>
                    <td className="font-semibold">{r.allocationPct}%</td>
                    <td><Pill tone={PRIORITY_TONE[r.priority] ?? "light"}>{PRIORITY_LABEL[r.priority] ?? "Low"}</Pill></td>
                    <td>{fmt.num(r.dailyCap)}</td>
                    <td>{fmt.num(r.maxCompletes)}</td>
                    <td className={cn(low && "font-semibold !text-[#c44242]")} title={`Current quality score ${r.quality.toFixed(1)}`}>
                      {r.qualityThreshold.toFixed(1)}{low && <Icon name="fas fa-exclamation-triangle" className="ml-1" />}
                    </td>
                    <td className="text-[11px]">{day(r.startDate)}<div>{day(r.endDate)}</div></td>
                    <td>{canWrite && (
                      <Button type="button" variant="light" size="icon" aria-label={`Edit ${r.supplier} allocation`} onClick={() => setEditing(r)}>
                        <Icon name="fas fa-pen" className="text-[11px] text-primary" />
                      </Button>
                    )}</td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
          <ClientPagination {...pg} entity="allocations" labels="text" />
        </CardBody>
      </Card>

      <Card className="mb-[15px]">
        <CardHeader icon={<Icon name="fas fa-history" />} iconTone="purple" title="Recent Allocation Changes" description="Supplier allocation and traffic-rule change history" />
        <CardBody>
          <Table>
            <thead><tr>{["Date / Time", "Supplier", "Survey", "Change", "Previous", "New", "Changed By", "Reason"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {shownChanges.length === 0 ? <tr><td colSpan={8} className="text-center">No allocation changes recorded</td></tr> : cg.shown.map((c) => {
                const d = new Date(c.at);
                return (
                  <tr key={c.id}>
                    <td>{d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })}<div className="text-[10px] text-[#8d95a7]">{d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}</div></td>
                    <td className="font-semibold text-primary">{c.supplier}</td>
                    <td>{c.survey}</td>
                    <td>{c.field}</td>
                    <td>{c.previous ?? "—"}</td>
                    <td className="font-semibold">{c.next ?? "—"}</td>
                    <td>{c.by}</td>
                    <td className="whitespace-normal">{c.reason}</td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
          <ClientPagination {...cg} entity="changes" labels="text" />
        </CardBody>
      </Card>

      {editing && (
        <AllocateModal key={editing === "new" ? "new" : editing.id} projectId={projectId} projectCode={projectCode} row={editing === "new" ? null : editing}
          surveys={surveys} suppliers={suppliers} defaultSurvey={survey} onClose={() => setEditing(null)} />
      )}
    </>
  );
}

function AllocateModal({ projectId, projectCode, row, surveys, suppliers, defaultSurvey, onClose }: {
  projectId: number; projectCode: string; row: AllocRow | null; surveys: SurveyOpt[]; suppliers: SupplierOpt[]; defaultSurvey: string; onClose: () => void;
}) {
  const router = useRouter();
  const [cpi, setCpi] = useState(row ? row.cpi.toFixed(2) : "");
  const [threshold, setThreshold] = useState(row ? row.qualityThreshold.toFixed(1) : "");
  const { errors, onSubmit, pending } = useFormSubmit(saveAllocation.bind(null, projectId, row?.id ?? null), () => {
    toast.success(row ? "Allocation updated." : "Supplier allocated.");
    onClose();
    router.refresh();
  });
  /* a new allocation starts from the supplier's default CPI and quality threshold */
  const pickSupplier = (id: string) => {
    const s = suppliers.find((x) => x.id === Number(id));
    if (!s || row) return;
    setCpi(s.defaultCpi.toFixed(2));
    setThreshold(s.threshold.toFixed(1));
  };
  const e = errors ?? {};
  return (
    <Modal open onClose={onClose} size="lg" title={<span>{row ? "Edit Allocation" : "Allocate Supplier"}<span className="block text-[11px] font-normal text-[#969daf]">Configure survey-level supplier traffic access — {projectCode}</span></span>}
      footer={<>
        <Button type="button" variant="light" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="alloc-form" disabled={pending}><Icon name="fas fa-save" className="mr-1" />{pending ? "Saving..." : "Save Allocation"}</Button>
      </>}>
      <form id="alloc-form" onSubmit={onSubmit} noValidate className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Field name="a-survey" label="Survey" required error={e.surveyId} className="md:col-span-2">
          {row && <input type="hidden" name="surveyId" value={row.surveyId} />}
          <Select id="a-survey" name={row ? undefined : "surveyId"} defaultValue={row?.surveyId ?? defaultSurvey} disabled={!!row} aria-invalid={!!e.surveyId}>
            <option value="">Select Survey</option>
            {surveys.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        </Field>
        <Field name="a-status" label="Allocation Status">
          <Select id="a-status" name="status" defaultValue={row?.status ?? "pending"}>{ALLOCATION_STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}</Select>
        </Field>
        <Field name="a-supplier" label="Supplier" required error={e.supplierId} className="md:col-span-2">
          {row && <input type="hidden" name="supplierId" value={row.supplierId} />}
          <Select id="a-supplier" name={row ? undefined : "supplierId"} defaultValue={row?.supplierId ?? ""} disabled={!!row} onChange={(ev) => pickSupplier(ev.target.value)} aria-invalid={!!e.supplierId}>
            <option value="">Select Supplier</option>
            {suppliers.filter((s) => s.active || s.id === row?.supplierId).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        </Field>
        <Field name="a-priority" label="Priority">
          <Select id="a-priority" name="priority" defaultValue={row?.priority ?? 2}><option value={1}>High</option><option value={2}>Medium</option><option value={3}>Low</option></Select>
        </Field>
        <Field name="a-cpi" label="Supplier CPI" error={e.cpi}>
          <div className="flex [&_input]:rounded-l-none">
            <span className="grid shrink-0 place-items-center rounded-l-md border border-r-0 border-input bg-[#e9ecef] px-3 text-xs text-[#495057]">$</span>
            <Input id="a-cpi" name="cpi" type="number" step="0.01" min={0} placeholder="0.00" value={cpi} onChange={(ev) => setCpi(ev.target.value)} aria-invalid={!!e.cpi} />
          </div>
        </Field>
        <Field name="a-pct" label="Allocation Percentage" error={e.allocationPct}>
          <Suffix suffix="%"><Input id="a-pct" name="allocationPct" type="number" min={0} max={100} placeholder="0" defaultValue={row?.allocationPct} aria-invalid={!!e.allocationPct} /></Suffix>
        </Field>
        <Field name="a-quality" label="Quality Threshold" error={e.qualityThreshold}>
          <Input id="a-quality" name="qualityThreshold" type="number" step="0.1" min={0} max={100} value={threshold} onChange={(ev) => setThreshold(ev.target.value)} aria-invalid={!!e.qualityThreshold} />
        </Field>
        <Field name="a-daily" label="Daily Traffic Cap" error={e.dailyCap}>
          <Input id="a-daily" name="dailyCap" type="number" min={0} placeholder="e.g. 5000" defaultValue={row?.dailyCap} aria-invalid={!!e.dailyCap} />
        </Field>
        <Field name="a-total" label="Total Traffic Cap" error={e.maxCompletes}>
          <Input id="a-total" name="maxCompletes" type="number" min={0} placeholder="e.g. 30000" defaultValue={row?.maxCompletes} aria-invalid={!!e.maxCompletes} />
        </Field>
        <div className="hidden md:block" />
        <Field name="a-start" label="Start Date" error={e.startDate}><Input id="a-start" name="startDate" type="date" defaultValue={row?.startDate} /></Field>
        <Field name="a-end" label="End Date" error={e.endDate}><Input id="a-end" name="endDate" type="date" defaultValue={row?.endDate} aria-invalid={!!e.endDate} /></Field>
        <div className="hidden md:block" />
        <Field name="a-notes" label="Restrictions / Notes" className="md:col-span-3">
          <Textarea id="a-notes" name="notes" rows={2} maxLength={500} placeholder="Supplier-specific restrictions or operational notes" defaultValue={row?.notes} />
        </Field>
        <Field name="a-reason" label="Change Reason" error={e.changeReason} className="md:col-span-3">
          <Input id="a-reason" name="changeReason" maxLength={300} placeholder="Reason for allocation configuration" aria-invalid={!!e.changeReason} />
        </Field>
        <Note icon={<Icon name="fas fa-shield-alt" />} tone="warning" className="md:col-span-3">
          Supplier allocation does not override survey status, quota availability, qualifications, client restrictions or quality/security rules.
        </Note>
      </form>
    </Modal>
  );
}
