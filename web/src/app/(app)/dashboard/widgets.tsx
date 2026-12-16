"use client";

/* Interactive parts of dashboard.php: the filter row (Select2 + Save View / Export),
   the three chart panels with their Hourly / Daily / Weekly switch, and the tiny error trends. */

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import type { ChartData, ChartOptions } from "chart.js";
import { ChartCanvas, ChartLegend, COMMON_OPTIONS } from "@/components/charts";
import { DateRangeSelect } from "@/components/date-range-select";
import { Select2 } from "@/components/ui/select2";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

const VIEW_KEY = "hbg.dashboardView";
type Opt = { value: string; label: string };

/* ---------------- filter row ---------------- */

export function DashboardFilterBar({ periods, partners, endpoints, exportRows }: {
  periods: Opt[]; partners: string[]; endpoints: string[]; exportRows: string[][];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  // open the saved view when the dashboard is opened without filters
  useEffect(() => {
    if (params.toString()) return;
    try { const saved = localStorage.getItem(VIEW_KEY); if (saved) router.replace(`${pathname}?${saved}`); } catch { /* storage unavailable */ }
  }, [params, pathname, router]);

  const set = (key: string, value: string) => {
    const sp = new URLSearchParams(params.toString());
    if (value) sp.set(key, value); else sp.delete(key);
    router.push(`${pathname}?${sp.toString()}`, { scroll: false });
  };
  const setPeriod = ({ range, from, to }: { range: string; from?: string; to?: string }) => {
    const sp = new URLSearchParams(params.toString());
    sp.set("period", range);
    if (from && to) { sp.set("from", from); sp.set("to", to); } else { sp.delete("from"); sp.delete("to"); }
    router.push(`${pathname}?${sp.toString()}`, { scroll: false });
  };
  const all = (label: string, values: Opt[]) => [{ value: "", label }, ...values];
  const filters: [string, Opt[]][] = [
    ["partner", all("All Partners", partners.map((p) => ({ value: p, label: p })))],
    ["type", all("All Integration Types", [{ value: "demand", label: "Demand" }, { value: "supply", label: "Supply" }])],
    ["env", all("All Environments", [{ value: "production", label: "Production" }, { value: "sandbox", label: "Sandbox" }])],
    ["status", all("All Statuses", [{ value: "healthy", label: "Healthy" }, { value: "degraded", label: "Degraded" }, { value: "down", label: "Failed" }, { value: "not monitored", label: "Not Monitored" }])],
    ["endpoint", all("All Endpoints", endpoints.map((e) => ({ value: e, label: e })))],
  ];

  const saveView = () => {
    try { localStorage.setItem(VIEW_KEY, params.toString()); toast.success("View saved. The dashboard will open with these filters."); }
    catch { toast.error("Could not save the view in this browser."); }
  };
  const exportCsv = () => {
    const csv = exportRows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `dashboard-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="mb-[10px] rounded-[6px] bg-white p-2 shadow-card">
      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-0 flex-[1_1_calc(50%-4px)] lg:min-w-[140px] lg:flex-[1_1_140px]">
          <DateRangeSelect id="period" ariaLabel="Period" value={params.get("period") ?? "today"} from={params.get("from")} to={params.get("to")} options={periods} onChange={setPeriod} />
        </div>
        {filters.map(([key, options]) => (
          <div key={key} className="min-w-0 flex-[1_1_calc(50%-4px)] lg:min-w-[140px] lg:flex-[1_1_140px]">
            <Select2 name={key} options={options} defaultValue={params.get(key) ?? ""}
              onChange={(v) => set(key, v[0] ?? "")} key={`${key}-${params.get(key) ?? ""}`} />
          </div>
        ))}
        <div className="ml-auto flex w-full flex-none justify-end whitespace-nowrap lg:w-auto">
          <button type="button" onClick={saveView}
            className="mr-1 rounded-[7px] border border-primary bg-[rgb(32_38_84/8%)] px-[13px] py-1.5 text-xs leading-[18px] text-primary hover:border-gold hover:bg-[linear-gradient(180deg,#ffd84d,#d9a800)]">
            <Icon name="fa fa-bookmark" className="pr-[5px]" />Save View
          </button>
          <button type="button" onClick={exportCsv}
            className="rounded-[7px] bg-[linear-gradient(180deg,rgb(32_38_84/70%),var(--primary))] px-[13px] py-1.5 text-xs leading-[18px] text-white shadow-[0_10px_30px_-8px_rgba(32,38,84,.6)]">
            <Icon name="fa fa-download" className="pr-[5px]" />Export
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- chart panels ---------------- */

type Grain = "hourly" | "daily" | "weekly";
type Point = { label: string; [k: string]: string | number };
type Series = Record<Grain, Point[]>;

const compact = (v: number) => (v >= 1000 ? `${+(v / 1000).toFixed(1)}K` : `${v}`);

/** .panel-head: gold icon + title on the left, the .period-select on the right */
export function PanelHead({ icon, title, children }: { icon: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 px-[2px] pb-1.5">
      <div className="flex items-center gap-2.5 whitespace-nowrap text-xs font-semibold text-[rgb(32_38_84/90%)]">
        <Icon name={icon} className="w-[13px] text-center text-[13px] text-gold" />
        <span>{title}</span>
      </div>
      {children}
    </div>
  );
}

function ChartPanel({ icon, title, series, legend, height, render }: {
  icon: string; title: string; series: Series; legend?: { label: string; color: string }[]; height: number;
  render: (points: Point[]) => { data: ChartData<"bar" | "line">; options: ChartOptions<"bar" | "line">; type: "bar" | "line" };
}) {
  const [grain, setGrain] = useState<Grain>("hourly");
  const { data, options, type } = render(series[grain]);
  return (
    <>
      <PanelHead icon={icon} title={title}>
        <select value={grain} onChange={(e) => setGrain(e.target.value as Grain)} aria-label={`${title} period`}
          className="h-7 min-w-[117px] rounded-[6px] border border-[#dce8f3] bg-white py-[3px] pl-[3px] pr-[18px] text-xs font-semibold text-[#23486e]">
          <option value="hourly">Hourly</option><option value="daily">Daily</option><option value="weekly">Weekly</option>
        </select>
      </PanelHead>
      {legend && <ChartLegend items={legend} className="mb-0.5 ml-[51px] mt-px" />}
      <ChartCanvas type={type as "bar"} data={data as ChartData<"bar">} options={options as ChartOptions<"bar">} height={height} />
    </>
  );
}

const NAVY = "rgb(32 38 84 / 90%)";

export function RequestVolumeChart({ series }: { series: Series }) {
  return (
    <ChartPanel icon="fas fa-chart-bar" title="API Request Volume" height={150} series={series}
      legend={[{ label: "Demand API", color: NAVY }, { label: "Supply API", color: "#0c9c62" }]}
      render={(pts) => ({
        type: "bar",
        data: {
          labels: pts.map((p) => p.label),
          datasets: [
            { label: "Demand API", data: pts.map((p) => +p.demand), backgroundColor: NAVY, borderRadius: 2, barPercentage: 0.72, categoryPercentage: 0.78 },
            { label: "Supply API", data: pts.map((p) => +p.supply), backgroundColor: "#0c9c62", borderRadius: 2, barPercentage: 0.72, categoryPercentage: 0.78 },
          ],
        },
        options: {
          ...COMMON_OPTIONS,
          scales: {
            x: { ...COMMON_OPTIONS.scales.x, stacked: true },
            y: { ...COMMON_OPTIONS.scales.y, stacked: true, beginAtZero: true, ticks: { ...COMMON_OPTIONS.scales.y.ticks, callback: (v) => compact(Number(v)) } },
          },
        },
      })} />
  );
}

export function ErrorRateChart({ series }: { series: Series }) {
  return (
    <ChartPanel icon="fas fa-exclamation-triangle" title="API Error Rate Trend" height={181} series={series}
      render={(pts) => ({
        type: "line",
        data: {
          labels: pts.map((p) => p.label),
          datasets: [{
            data: pts.map((p) => +(+p.errorRate).toFixed(2)), borderColor: "#ee3340", backgroundColor: "rgba(238,51,64,.10)", fill: true,
            tension: 0.32, pointRadius: 2.2, pointHoverRadius: 4, pointBackgroundColor: "#ee3340", borderWidth: 2,
          }],
        },
        options: {
          ...COMMON_OPTIONS,
          scales: { ...COMMON_OPTIONS.scales, y: { ...COMMON_OPTIONS.scales.y, min: 0, ticks: { ...COMMON_OPTIONS.scales.y.ticks, callback: (v) => `${Number(v).toFixed(1)}%` } } },
        },
      })} />
  );
}

export function LatencyChart({ series }: { series: Series }) {
  return (
    <ChartPanel icon="fas fa-clock" title="API Latency (P50 / P95)" height={150} series={series}
      legend={[{ label: "P50 Latency", color: NAVY }, { label: "P95 Latency", color: "#7537e7" }]}
      render={(pts) => ({
        type: "line",
        data: {
          labels: pts.map((p) => p.label),
          datasets: [
            { label: "P50 Latency", data: pts.map((p) => +p.p50), borderColor: NAVY, backgroundColor: "rgba(20,121,233,.05)", tension: 0.3, pointRadius: 2, borderWidth: 2, fill: false },
            { label: "P95 Latency", data: pts.map((p) => +p.p95), borderColor: "#7537e7", backgroundColor: "rgba(117,55,231,.05)", tension: 0.3, pointRadius: 2, borderWidth: 2, fill: false },
          ],
        },
        options: {
          ...COMMON_OPTIONS,
          scales: { ...COMMON_OPTIONS.scales, y: { ...COMMON_OPTIONS.scales.y, min: 0, ticks: { ...COMMON_OPTIONS.scales.y.ticks, callback: (v) => `${v} ms` } } },
        },
      })} />
  );
}

/* ---------------- .tiny-trend ---------------- */

export function TinyTrend({ values, color = "#f13a43", className }: { values: number[]; color?: string; className?: string }) {
  return (
    <ChartCanvas type="line" height={20} className={cn("!w-[50px]", className)}
      data={{ labels: values.map((_, i) => i), datasets: [{ data: values, borderColor: color, backgroundColor: `${color}22`, borderWidth: 1.7, pointRadius: 0, tension: 0.3, fill: true }] }}
      options={{ responsive: true, maintainAspectRatio: false, animation: false, plugins: { legend: { display: false }, tooltip: { enabled: false } }, scales: { x: { display: false }, y: { display: false } } }} />
  );
}
