"use client";

import { useMemo, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ChartOptions } from "chart.js";
import { ChartCanvas } from "@/components/charts";
import { Card, CardHeader } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Table } from "@/components/ui/table";
import { Icon } from "@/components/ui/icon";
import { cn, fmt } from "@/lib/utils";
import { ClientPagination, usePaged } from "@/components/client-pagination";
import { DateRangeSelect } from "@/components/date-range-select";

export type TrendPoint = {
  label: string; traffic: number; starts: number; completes: number; conversion: number; ir: number; expectedIr: number;
  quality: number; rejection: number; cost: number; revenue: number;
};
export type SurveyPerf = {
  name: string; code: string; project: string; country: string; traffic: number; completes: number; conversion: number; ir: number;
  loi: number; quality: number; cpi: string; cost: string; margin: number; performance: "Good" | "Watch";
  tones: { conversion: string; quality: string; margin: string };
};
type Opt = { value: string; label: string };

/* ------------------------------------------------------------ charts (supplier-performance.php configs) */

const GRID = "rgba(32,38,84,.07)";
const TICKS = { color: "#69748c" };
const LEGEND = { labels: { usePointStyle: true, boxWidth: 7, boxHeight: 7, padding: 20, color: "#69748c" } };
const BASE = { responsive: true, maintainAspectRatio: false, interaction: { mode: "index" as const, intersect: false } };
const line = (label: string, data: number[], color: string, extra: object = {}) =>
  ({ label, data, borderColor: color, backgroundColor: color, borderWidth: 2, pointRadius: 3, tension: 0.35, fill: false, ...extra });
const pctTick = { ...TICKS, callback: (v: string | number) => `${v}%` };

export function TrafficChart({ data }: { data: TrendPoint[] }) {
  const options: ChartOptions<"line"> = {
    ...BASE, plugins: { legend: LEGEND },
    scales: { x: { grid: { display: false }, ticks: TICKS }, y: { beginAtZero: true, grid: { color: GRID }, ticks: TICKS } },
  };
  return (
    <ChartCanvas type="line" height={300} options={options} data={{
      labels: data.map((d) => d.label),
      datasets: [line("Traffic", data.map((d) => d.traffic), "#1677ff"), line("Starts", data.map((d) => d.starts), "#ad7300"), line("Completes", data.map((d) => d.completes), "#19b66a")],
    }} />
  );
}

export function ConversionChart({ data }: { data: TrendPoint[] }) {
  const max = Math.max(70, Math.ceil(Math.max(...data.flatMap((d) => [d.conversion, d.ir, d.expectedIr])) / 10) * 10);
  const options: ChartOptions<"line"> = {
    ...BASE,
    plugins: { legend: LEGEND, tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${c.parsed.y}%` } } },
    scales: { x: { grid: { display: false }, ticks: TICKS }, y: { beginAtZero: true, max, grid: { color: GRID }, ticks: pctTick } },
  };
  return (
    <ChartCanvas type="line" height={300} options={options} data={{
      labels: data.map((d) => d.label),
      datasets: [
        line("Conversion %", data.map((d) => d.conversion), "#1677ff"),
        line("Observed IR %", data.map((d) => d.ir), "#49ae9c"),
        line("Expected IR %", data.map((d) => d.expectedIr), "#f5a623", { borderDash: [6, 4], pointRadius: 0, tension: 0 }),
      ],
    }} />
  );
}

export function OutcomeChart({ data }: { data: { name: string; value: number; color: string }[] }) {
  return (
    <ChartCanvas type="doughnut" height={190}
      options={{ responsive: true, maintainAspectRatio: false, cutout: "70%", plugins: { legend: { display: false } } }}
      data={{ labels: data.map((d) => d.name), datasets: [{ data: data.map((d) => d.value), backgroundColor: data.map((d) => d.color), borderWidth: 2, borderColor: "#fff" }] }} />
  );
}

export function QualityChart({ data }: { data: TrendPoint[] }) {
  const options: ChartOptions<"line"> = {
    ...BASE, plugins: { legend: LEGEND },
    scales: {
      x: { grid: { display: false }, ticks: TICKS },
      y: { min: Math.max(0, Math.floor(Math.min(...data.map((d) => d.quality)) / 5) * 5 - 5), max: 100, grid: { color: GRID }, ticks: TICKS },
      y1: { position: "right", beginAtZero: true, max: Math.max(5, Math.ceil(Math.max(...data.map((d) => d.rejection)))), grid: { drawOnChartArea: false }, ticks: pctTick },
    },
  };
  return (
    <ChartCanvas type="line" height={180} options={options} data={{
      labels: data.map((d) => d.label),
      datasets: [
        line("Quality Score", data.map((d) => d.quality), "#19b66a"),
        line("Client Rejection %", data.map((d) => d.rejection), "#ff4055", { yAxisID: "y1" }),
      ],
    }} />
  );
}

export function CommercialChart({ data }: { data: TrendPoint[] }) {
  const options: ChartOptions<"bar"> = {
    responsive: true, maintainAspectRatio: false, plugins: { legend: LEGEND },
    scales: { x: { grid: { display: false }, ticks: TICKS }, y: { beginAtZero: true, grid: { color: GRID }, ticks: { ...TICKS, callback: (v) => `$${v}K` } } },
  };
  return (
    <ChartCanvas type="bar" height={235} options={options} data={{
      labels: data.map((d) => d.label),
      datasets: [
        { label: "Revenue ($K)", data: data.map((d) => d.revenue), backgroundColor: "#1677ff", borderRadius: 4, maxBarThickness: 10 },
        { label: "Supplier Cost ($K)", data: data.map((d) => d.cost), backgroundColor: "#f5a623", borderRadius: 4, maxBarThickness: 10 },
      ],
    }} />
  );
}

/* ------------------------------------------------------------ page shell: filters, export, survey table */

const HEADERS = ["Survey", "Project", "Country", "Traffic", "Completes", "Conversion", "IR", "LOI", "Quality", "Supplier CPI", "Cost", "Margin", "Performance"];
const csvRow = (r: SurveyPerf) => [`${r.name} ${r.code}`, r.project, r.country, fmt.num(r.traffic), fmt.num(r.completes), fmt.pct(r.conversion), fmt.pct(r.ir),
  `${r.loi.toFixed(1)} min`, r.quality.toFixed(1), r.cpi, r.cost, fmt.pct(r.margin), r.performance];

function download(rows: SurveyPerf[]) {
  const csv = [HEADERS, ...rows.map(csvRow)].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "supplier-performance.csv" });
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Date range / country / project reload the page through the URL (every card follows them);
 * the survey table's own search and filters stay in the browser, and Export Performance downloads what it shows.
 */
export function PerformanceShell({ countries, projects, rows, children }: { countries: Opt[]; projects: Opt[]; rows: SurveyPerf[]; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState("");
  const [country, setCountry] = useState("");
  const [health, setHealth] = useState("");

  const update = (key: string, value: string) => updateMany({ [key]: value });
  const updateMany = (values: Record<string, string | undefined>) => {
    const sp = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(values)) {
      if (value) sp.set(key, value);
      else sp.delete(key);
    }
    startTransition(() => router.replace(`${pathname}?${sp.toString()}`, { scroll: false }));
  };

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return rows.filter((r) =>
      (!term || [r.name, r.code, r.project, r.country].some((v) => v.toLowerCase().includes(term)))
      && (!country || r.country === country) && (!health || r.performance === health));
  }, [rows, q, country, health]);
  const paged = usePaged(shown);
  const { setPage } = paged;

  const filter = (id: string, label: string, value: string, options: Opt[], first: string, onChange: (v: string) => void) => (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="custom-select">
        <option value="">{first}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </Select>
    </div>
  );

  return (
    <div className={cn(pending && "opacity-70 transition-opacity")}>
      <div className="mb-[15px] rounded-md bg-surface p-4 shadow-card">
        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-3 lg:grid-cols-4">
          <div>
            <Label htmlFor="dateRange">Date Range</Label>
            <DateRangeSelect id="dateRange" value={params.get("range") ?? "30d"} from={params.get("from")} to={params.get("to")}
              options={[{ value: "7d", label: "Last 7 Days" }, { value: "30d", label: "Last 30 Days" }, { value: "90d", label: "Last 90 Days" }]}
              onChange={(r) => updateMany({ range: r.range === "30d" ? "" : r.range, from: r.from, to: r.to })} />
          </div>
          {filter("countryFilter", "Country", params.get("country") ?? "", countries, "All Countries", (v) => { setCountry(""); update("country", v); })}
          {filter("projectFilter", "Project", params.get("project") ?? "", projects, "All Projects", (v) => update("project", v))}
          <div className="md:col-span-3 lg:col-span-1 lg:text-right">
            <Button size="sm" onClick={() => download(shown)}><Icon name="fas fa-download" /> Export Performance</Button>
          </div>
        </div>
      </div>

      {children}

      <Card className="mb-[15px]">
        <CardHeader title="Survey Performance" description="Supplier performance by allocated survey" icon={<Icon name="fas fa-poll" />} iconTone="purple"
          actions={<span className="text-[10px] text-[#6c757d]">Current selected period</span>} />
        <div className="border-b border-[#eceef2] px-4 py-3.5">
          <div className="grid grid-cols-1 gap-x-[15px] gap-y-2 md:grid-cols-3 lg:grid-cols-12">
            <div className="flex md:col-span-3 lg:col-span-5">
              <Input id="surveySearch" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search survey, project, country..." aria-label="Search surveys" className="min-w-0 rounded-r-none" />
              <span className="-ml-px flex h-9 w-[44.6px] flex-none items-center justify-center rounded-r-[6px] border border-[#d9dce5] bg-white text-xs text-primary"><Icon name="fas fa-search" /></span>
            </div>
            <div className="lg:col-span-2">
              <Select value={country} onChange={(e) => { setCountry(e.target.value); setPage(1); }} aria-label="Survey country" className="custom-select">
                <option value="">All Countries</option>
                {[...new Set(rows.map((r) => r.country))].sort().map((c) => <option key={c}>{c}</option>)}
              </Select>
            </div>
            <div className="lg:col-span-2">
              <Select value={health} onChange={(e) => { setHealth(e.target.value); setPage(1); }} aria-label="Performance" className="custom-select">
                <option value="">All Performance</option>
                <option>Good</option>
                <option>Watch</option>
              </Select>
            </div>
          </div>
        </div>
        <Table>
          <thead><tr>{HEADERS.map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {shown.length === 0 && <tr><td colSpan={13} className="text-center">{rows.length ? "No surveys match the selected filters." : "No data available in table"}</td></tr>}
            {paged.shown.map((r) => (
              <tr key={r.code}>
                <td><div className="font-semibold text-primary">{r.name}</div><div className="text-[10px] text-[#8d95a7]">{r.code}</div></td>
                <td>{r.project}</td>
                <td>{r.country}</td>
                <td>{fmt.num(r.traffic)}</td>
                <td>{fmt.num(r.completes)}</td>
                <td className={r.tones.conversion}>{fmt.pct(r.conversion)}</td>
                <td>{fmt.pct(r.ir)}</td>
                <td>{r.loi.toFixed(1)} min</td>
                <td className={r.tones.quality}>{r.quality.toFixed(1)}</td>
                <td>{r.cpi}</td>
                <td>{r.cost}</td>
                <td className={r.tones.margin}>{fmt.pct(r.margin)}</td>
                <td><StatusBadge value={r.performance} tone={r.performance === "Good" ? "success" : "warning"} /></td>
              </tr>
            ))}
          </tbody>
        </Table>
        <ClientPagination {...paged} entity="surveys" />
      </Card>
    </div>
  );
}
