"use client";
import { ChartCanvas } from "@/components/charts";

/* finance-dashboard.php: revenue and cost bars with gross margin % on the right axis and the minimum margin as a dashed line */
export function FinanceTrendChart({ rows, highlight, minMargin }: { rows: { label: string; month: string; rev: number; cost: number; margin: number | null }[]; highlight: [string, string]; minMargin: number }) {
  const on = (m: string) => m >= highlight[0] && m <= highlight[1];
  const tick = { color: "#8a8b8b", font: { size: 11 } };
  return (
    <ChartCanvas type="bar" height={280}
      data={{
        labels: rows.map((r) => r.label),
        datasets: [
          { type: "bar", label: "Revenue", data: rows.map((r) => r.rev), backgroundColor: rows.map((r) => (on(r.month) ? "#3f4bb0" : "#3f4bb055")), borderRadius: 3, maxBarThickness: 18, yAxisID: "y" },
          { type: "bar", label: "Supplier cost", data: rows.map((r) => r.cost), backgroundColor: rows.map((r) => (on(r.month) ? "#d9a800" : "#d9a80055")), borderRadius: 3, maxBarThickness: 18, yAxisID: "y" },
          { type: "line", label: "Gross margin % (right axis)", data: rows.map((r) => r.margin), borderColor: "#2a9d88", backgroundColor: "#2a9d88", tension: 0.3, pointRadius: 2, yAxisID: "y1", spanGaps: true },
          { type: "line", label: "Minimum margin", data: rows.map(() => minMargin), borderColor: "#a33b3b", borderDash: [5, 4], borderWidth: 1, pointRadius: 0, yAxisID: "y1" },
        ] as never,
      }}
      options={{
        responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false },
        plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 11 } } },
          tooltip: { callbacks: { label: (x) => ` ${x.dataset.label}: ${x.dataset.yAxisID === "y1" ? `${Number(x.raw ?? 0).toFixed(1)}%` : `$${Number(x.raw ?? 0).toLocaleString("en-US")}`}` } } },
        scales: {
          x: { grid: { display: false }, ticks: tick },
          y: { beginAtZero: true, grid: { color: "#eef0f2" }, ticks: { ...tick, callback: (v) => `$${Number(v) >= 1000 ? `${Math.round(Number(v) / 1000)}k` : v}` } },
          y1: { position: "right", min: 0, max: 60, grid: { display: false }, ticks: { ...tick, callback: (v) => `${v}%` } },
        },
      }} />
  );
}
