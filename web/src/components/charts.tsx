"use client";

/* Chart.js 4.5 (same library and version the original pages load from the CDN), wrapped
   for React. Default look = the `common` options block in dashboard.php; pages that had
   their own config in the PHP can pass it straight to <ChartCanvas>. */

import { Chart as ChartJS, registerables, type ChartData, type ChartOptions, type ChartType } from "chart.js";
import { Chart } from "react-chartjs-2";
import { cn } from "@/lib/utils";

ChartJS.register(...registerables);

export const SERIES = ["rgb(32 38 84 / 90%)", "#0c9c62", "#e3b10e", "#ee3340", "#176dc5", "#7537e7"];

type Datum = Record<string, string | number>;
type Series = { key: string; label: string; color?: string; /** dashed line, e.g. a pace or target */ dash?: number[] };

const GRID = "#edf3f8";
const TICK = { color: "#68819b", font: { size: 10 } };

/** dashboard.php → const common = {…} */
export const COMMON_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 500 },
  plugins: {
    legend: { display: false },
    tooltip: { backgroundColor: "#123b68", padding: 9, displayColors: true },
  },
  scales: {
    x: { grid: { color: GRID }, border: { display: false }, ticks: { ...TICK, maxTicksLimit: 7 } },
    y: { grid: { color: GRID }, border: { display: false }, ticks: TICK },
  },
} satisfies ChartOptions<"bar" | "line">;

/** the bottom legend used on the report pages: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } */
const BOTTOM_LEGEND = { display: true, position: "bottom" as const, labels: { boxWidth: 10, font: { size: 11 } } };

/** Any Chart.js chart with a page's own data/options, inside a fixed-height box (like <div style="height:…"><canvas>). */
export function ChartCanvas<T extends ChartType>({ type, data, options, height = 260, className }: {
  type: T; data: ChartData<T>; options?: ChartOptions<T>; height?: number; className?: string;
}) {
  return (
    <div className={cn("relative w-full", className)} style={{ height }}>
      <Chart type={type} data={data} options={options} />
    </div>
  );
}

/** .chart-legend / .legend-dot: the HTML legend shown above several original charts */
export function ChartLegend({ items, className }: { items: { label: string; color: string }[]; className?: string }) {
  return (
    <div className={cn("mb-0.5 flex flex-wrap gap-x-[21px] text-xs text-[#52708f]", className)}>
      {items.map((i) => (
        <span key={i.label}><span className="mr-1.5 inline-block h-2 w-5 rounded-[7px] align-middle" style={{ background: i.color }} />{i.label}</span>
      ))}
    </div>
  );
}

/* ---------- simple boxes used by the pages built so far ---------- */

const color = (s: Series, i: number) => s.color ?? SERIES[i % SERIES.length];
const withAlpha = (c: string, a: number) => (c.startsWith("#") && c.length === 7 ? c + Math.round(a * 255).toString(16).padStart(2, "0") : c);
const unitTick = (unit?: string) => (unit ? { ...TICK, callback: (v: string | number) => (unit === "%" ? `${Number(v).toFixed(1)}%` : `${v} ${unit}`) } : TICK);
const legend = (n: number) => (n > 1 ? BOTTOM_LEGEND : { display: false });

function lineData(data: Datum[], x: string, series: Series[], fill: boolean): ChartData<"line"> {
  return {
    labels: data.map((d) => d[x]),
    datasets: series.map((s, i) => ({
      label: s.label,
      data: data.map((d) => Number(d[s.key] ?? 0)),
      borderColor: color(s, i),
      backgroundColor: withAlpha(color(s, i), 0.1),
      pointBackgroundColor: color(s, i),
      fill: s.dash ? false : fill,
      borderDash: s.dash,
      tension: 0.3,
      pointRadius: 2,
      pointHoverRadius: 4,
      borderWidth: 2,
    })),
  };
}

export function LineChartBox({ data, x, series, height = 260, unit }: { data: Datum[]; x: string; series: Series[]; height?: number; unit?: string }) {
  const options: ChartOptions<"line"> = {
    ...COMMON_OPTIONS,
    plugins: { ...COMMON_OPTIONS.plugins, legend: legend(series.length) },
    scales: { ...COMMON_OPTIONS.scales, y: { ...COMMON_OPTIONS.scales.y, min: 0, ticks: unitTick(unit) } },
  };
  return <ChartCanvas type="line" data={lineData(data, x, series, series.length === 1)} options={options} height={height} />;
}

export function AreaChartBox({ data, x, series, height = 260, stacked }: { data: Datum[]; x: string; series: Series[]; height?: number; stacked?: boolean }) {
  const options: ChartOptions<"line"> = {
    ...COMMON_OPTIONS,
    plugins: { ...COMMON_OPTIONS.plugins, legend: legend(series.length) },
    scales: { x: COMMON_OPTIONS.scales.x, y: { ...COMMON_OPTIONS.scales.y, min: 0, stacked } },
  };
  return <ChartCanvas type="line" data={lineData(data, x, series, true)} options={options} height={height} />;
}

/** logScale: logarithmic value axis, for counts that differ by orders of magnitude (zeros are left out) */
export function BarChartBox({ data, x, series, height = 260, stacked, horizontal, logScale }: { data: Datum[]; x: string; series: Series[]; height?: number; stacked?: boolean; horizontal?: boolean; logScale?: boolean }) {
  const chartData: ChartData<"bar"> = {
    labels: data.map((d) => d[x]),
    datasets: series.map((s, i) => ({
      label: s.label,
      data: data.map((d) => { const v = Number(d[s.key] ?? 0); return logScale && v <= 0 ? (null as unknown as number) : v; }),
      backgroundColor: color(s, i),
      borderRadius: 2,
      barPercentage: 0.72,
      categoryPercentage: 0.78,
    })),
  };
  const options: ChartOptions<"bar"> = {
    ...COMMON_OPTIONS,
    indexAxis: horizontal ? "y" : "x",
    plugins: { ...COMMON_OPTIONS.plugins, legend: legend(series.length) },
    scales: {
      x: { ...COMMON_OPTIONS.scales.x, stacked, ticks: horizontal ? TICK : COMMON_OPTIONS.scales.x.ticks },
      y: logScale
        ? { ...COMMON_OPTIONS.scales.y, type: "logarithmic", stacked, ticks: { ...TICK, callback: (v: string | number) => ([1, 10, 100, 1000, 10000, 100000, 1000000].includes(Number(v)) ? Number(v).toLocaleString("en-US") : "") } }
        : { ...COMMON_OPTIONS.scales.y, stacked, beginAtZero: true },
    },
  };
  return <ChartCanvas type="bar" data={chartData} options={options} height={height} />;
}

export function DonutChartBox({ data, height = 220 }: { data: { name: string; value: number; color?: string }[]; height?: number }) {
  const chartData: ChartData<"doughnut"> = {
    labels: data.map((d) => d.name),
    datasets: [{ data: data.map((d) => d.value), backgroundColor: data.map((d, i) => d.color ?? SERIES[i % SERIES.length]), borderWidth: 0 }],
  };
  const options: ChartOptions<"doughnut"> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "68%",
    plugins: { legend: BOTTOM_LEGEND, tooltip: COMMON_OPTIONS.plugins.tooltip },
  };
  return <ChartCanvas type="doughnut" data={chartData} options={options} height={height} />;
}
