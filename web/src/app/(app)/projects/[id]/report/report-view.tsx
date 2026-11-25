"use client";

/* project-reports.php: filter bar (Date Range / Survey / Supplier / Status + Apply), Export menu, charts and the transaction table. */

import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Card, CardBody } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label, Select } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Table } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/badge";
import { BarChartBox, DonutChartBox, LineChartBox } from "@/components/charts";
import { DateRangeSelect } from "@/components/date-range-select";
import { ClientPagination, usePaged } from "@/components/client-pagination";
import { REPORT_RANGES, OUTCOMES } from "@/lib/report-options";
import { fmt } from "@/lib/utils";

type Opt = { id: number; name: string };
const EXPORTS = [["summary", "Project Summary", "fas fa-file-alt"], ["survey", "Survey Performance", "fas fa-poll"], ["supplier", "Supplier Performance", "fas fa-truck"], ["transaction", "Transaction Detail", "fas fa-list"], ["finance", "Financial Report", "fas fa-dollar-sign"]] as const;

export function ReportFilters({ exportQs, surveys, suppliers }: { exportQs: string; surveys: { id: number; code: string; name: string }[]; suppliers: Opt[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [v, setV] = useState({
    range: params.get("range") ?? "ptd", from: params.get("from") ?? "", to: params.get("to") ?? "",
    survey: params.get("survey") ?? "", supplier: params.get("supplier") ?? "", status: params.get("status") ?? "",
  });
  const [menu, setMenu] = useState(false);
  const apply = () => {
    const sp = new URLSearchParams();
    for (const [k, val] of Object.entries(v)) if (val && !(k === "range" && val === "ptd") && (k !== "from" && k !== "to" || v.range === "custom")) sp.set(k, val);
    startTransition(() => router.replace(`${pathname}?${sp.toString()}`, { scroll: false }));
  };
  const sel = (key: keyof typeof v, label: string, first: string, options: [string, string][]) => (
    <div>
      <Label htmlFor={`r-${key}`}>{label}</Label>
      <Select id={`r-${key}`} value={v[key]} onChange={(e) => setV({ ...v, [key]: e.target.value })}>
        <option value="">{first}</option>
        {options.map(([val, l]) => <option key={val} value={val}>{l}</option>)}
      </Select>
    </div>
  );
  return (
    <Card className={pending ? "mb-[15px] opacity-70" : "mb-[15px]"}>
      <CardBody className="grid grid-cols-1 items-end gap-3 md:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))_auto_auto]">
        <div>
          <Label htmlFor="r-range">Date Range</Label>
          <DateRangeSelect id="r-range" value={v.range} from={v.from} to={v.to} options={REPORT_RANGES.map(([value, label]) => ({ value, label }))}
            onChange={(n) => setV({ ...v, range: n.range, from: n.from ?? "", to: n.to ?? "" })} />
        </div>
        {sel("survey", "Survey", "All Surveys", surveys.map((s) => [String(s.id), `${s.code} — ${s.name}`]))}
        {sel("supplier", "Supplier", "All Suppliers", suppliers.map((s) => [String(s.id), s.name]))}
        {sel("status", "Status", "All Outcomes", OUTCOMES.map(([a, b]) => [a, b]))}
        <Button type="button" onClick={apply} disabled={pending}><Icon name="fas fa-filter" className="mr-1" />Apply</Button>
        <div className="relative">
          <Button type="button" variant="outline" onClick={() => setMenu(!menu)} aria-expanded={menu}><Icon name="fas fa-download" className="mr-1" />Export</Button>
          {menu && (
            <div className="absolute right-0 z-20 mt-1 w-52 rounded-md border border-[#e3e8ef] bg-white py-1 shadow-card" onMouseLeave={() => setMenu(false)}>
              {EXPORTS.map(([type, label, icon]) => (
                <a key={type} href={`/api/export/project-report?${exportQs}&type=${type}`} onClick={() => setMenu(false)}
                  className="flex items-center gap-2 px-3 py-2 text-xs text-[#495057] hover:bg-[#f6f7fb] hover:text-primary">
                  <Icon name={icon} className="w-4 text-center" />{label}
                </a>
              ))}
            </div>
          )}
        </div>
      </CardBody>
    </Card>
  );
}

export function DeliveryTrendChart({ data }: { data: { label: string; traffic: number; starts: number; completes: number }[] }) {
  return <LineChartBox data={data} x="label" height={280} series={[{ key: "traffic", label: "Traffic" }, { key: "starts", label: "Starts", color: "#1677ff" }, { key: "completes", label: "Completes", color: "#19b66a" }]} />;
}
export function OutcomesChart({ data }: { data: { name: string; value: number; color: string }[] }) {
  return <DonutChartBox data={data} height={200} />;
}
export function QualityTrendChart({ data }: { data: { label: string; score: number }[] }) {
  return <LineChartBox data={data} x="label" height={200} series={[{ key: "score", label: "Quality Score", color: "#19b66a" }]} />;
}
export function FinancialChart({ data }: { data: { survey: string; revenue: number; cost: number }[] }) {
  return <BarChartBox data={data} x="survey" height={200} series={[{ key: "revenue", label: "Revenue", color: "rgb(32 38 84 / 90%)" }, { key: "cost", label: "Cost", color: "#e3b10e" }]} />;
}

type Txn = {
  id: number; code: string; at: string; survey: string; supplier: string; outcome: string; status: string; reason: string | null; loi: number | null;
  clientCpi: number | null; supplierCpi: number | null; margin: number | null; reconciliation: string | null;
};
const OUTCOME_TONE: Record<string, "success" | "info" | "warning" | "danger" | "neutral"> = { complete: "success", terminate: "info", overquota: "warning", blocked: "danger", routed: "neutral" };
const RECON_TONE: Record<string, "success" | "warning" | "danger"> = { Approved: "success", Pending: "warning", Rejected: "danger" };

export function TransactionTable({ rows }: { rows: Txn[] }) {
  const pg = usePaged(rows, 10);
  return (
    <>
      <Table>
        <thead><tr>{["Transaction ID", "Date / Time", "Survey", "Supplier", "HBG Status", "Termination Reason", "LOI", "Client CPI", "Supplier CPI", "Margin", "Reconciliation"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.length === 0 ? <tr><td colSpan={11} className="text-center">No transactions match these filters</td></tr> : pg.shown.map((t) => {
            const d = new Date(t.at);
            return (
              <tr key={t.id}>
                <td className="font-mono text-[11px] font-semibold text-primary">{t.code}</td>
                <td>{d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })}<div className="text-[10px] text-[#8d95a7]">{d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}</div></td>
                <td>{t.survey}</td>
                <td>{t.supplier}</td>
                <td><StatusBadge value={t.outcome} label={t.status} tone={OUTCOME_TONE[t.outcome]} /></td>
                <td>{t.reason ?? "—"}</td>
                <td>{t.loi == null ? "—" : `${t.loi.toFixed(1)} min`}</td>
                <td>{t.clientCpi == null ? "N/A" : fmt.money(t.clientCpi)}</td>
                <td>{t.supplierCpi == null ? "N/A" : fmt.money(t.supplierCpi)}</td>
                <td className={t.margin != null && t.margin > 0 ? "font-medium !text-[#17815b]" : ""}>{t.margin == null ? "N/A" : fmt.money(t.margin)}</td>
                <td>{t.reconciliation ? <StatusBadge value={t.reconciliation} tone={RECON_TONE[t.reconciliation]} /> : "N/A"}</td>
              </tr>
            );
          })}
        </tbody>
      </Table>
      <ClientPagination {...pg} entity="transactions" labels="text" />
    </>
  );
}
