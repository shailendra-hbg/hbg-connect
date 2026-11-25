"use client";

/* Interactive parts of client-api-usage.php: the filter card, the three charts and the
   API Request Details modal. */

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { ChartCanvas } from "@/components/charts";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { DateRangeSelect } from "@/components/date-range-select";

type Opt = { value: string; label: string };

const compact = (v: number) => (v >= 1e6 ? `${v / 1e6}M` : v >= 1000 ? `${v / 1000}K` : `${v}`);
const LEGEND = (box: number) => ({ position: "top" as const, labels: { usePointStyle: true, boxWidth: box, boxHeight: box, padding: 20 } });
const GRID_Y = { color: "rgba(32,38,84,.07)" };

/* .filter-card: three labelled selects and Export Summary */
export function UsageFilters({ ranges, versions, exportRows }: { ranges: Opt[]; versions: string[]; exportRows: string[][] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const set = (k: string, v: string) => setMany({ [k]: v });
  const setMany = (values: Record<string, string | undefined>) => {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(values)) { if (v) sp.set(k, v); else sp.delete(k); }
    sp.delete("page");
    router.replace(`${pathname}?${sp.toString()}`, { scroll: false });
  };
  const exportCsv = () => {
    const csv = exportRows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `api-usage-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const select = (id: string, label: string, options: Opt[], value: string) => (
    <div className="mb-4 md:col-span-4 lg:col-span-3 lg:mb-0">
      <label htmlFor={id} className="mb-2 inline-block text-xs font-semibold text-[#212529]">{label}</label>
      <select id={id} value={value} onChange={(e) => set(id, e.target.value)} className="custom-select h-9 w-full rounded-[6px] border border-input text-[13px]">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
  return (
    <div className="mb-[10px] rounded-[6px] bg-white p-4 shadow-card">
      <div className="grid grid-cols-1 items-end gap-x-[15px] md:grid-cols-12">
        <div className="mb-4 md:col-span-4 lg:col-span-3 lg:mb-0">
          <label htmlFor="range" className="mb-2 inline-block text-xs font-semibold text-[#212529]">Date Range</label>
          <DateRangeSelect id="range" value={params.get("range") ?? "24h"} from={params.get("from")} to={params.get("to")} options={ranges}
            onChange={(r) => setMany({ range: r.range, from: r.from, to: r.to })} />
        </div>
        {select("env", "Environment", [{ value: "", label: "All Environments" }, { value: "production", label: "Production" }, { value: "sandbox", label: "Sandbox" }], params.get("env") ?? "")}
        {select("version", "API Version", [{ value: "", label: "All Versions" }, ...versions.map((v) => ({ value: v, label: `API ${v}` }))], params.get("version") ?? "")}
        <div className="md:col-span-12 lg:col-span-3 lg:text-right">
          <Button type="button" className="rounded-[30px]" onClick={exportCsv}><Icon name="fas fa-download" />Export Summary</Button>
        </div>
      </div>
    </div>
  );
}

export function VolumeChart({ labels, success, failed }: { labels: string[]; success: number[]; failed: number[] }) {
  return (
    <ChartCanvas type="bar" height={265}
      data={{ labels, datasets: [
        { label: "Successful", data: success, backgroundColor: "#49ae9c", borderRadius: 3, maxBarThickness: 10 },
        { label: "Failed", data: failed, backgroundColor: "#ff4055", borderRadius: 3, maxBarThickness: 10 },
      ] }}
      options={{
        responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false },
        plugins: { legend: LEGEND(7) },
        scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, beginAtZero: true, grid: GRID_Y, ticks: { callback: (v) => compact(Number(v)) } } },
      }} />
  );
}

export function LatencyChart({ labels, p50, p95 }: { labels: string[]; p50: number[]; p95: number[] }) {
  return (
    <ChartCanvas type="line" height={265}
      data={{ labels, datasets: [
        { label: "P50 Latency", data: p50, borderColor: "#1677ff", backgroundColor: "rgba(22,119,255,.08)", borderWidth: 2, pointRadius: 2, pointBackgroundColor: "#1677ff", tension: 0.35 },
        { label: "P95 Latency", data: p95, borderColor: "#7950df", backgroundColor: "rgba(121,80,223,.08)", borderWidth: 2, pointRadius: 2, pointBackgroundColor: "#7950df", tension: 0.35 },
      ] }}
      options={{
        responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false },
        plugins: { legend: LEGEND(6), tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${c.parsed.y} ms` } } },
        scales: { x: { grid: { display: false } }, y: { beginAtZero: true, grid: GRID_Y, ticks: { callback: (v) => `${v} ms` } } },
      }} />
  );
}

export function ResponseChart({ values }: { values: [number, number, number] }) {
  return (
    <div className="mx-auto h-[180px] w-[210px]">
      <ChartCanvas type="doughnut" height={180}
        data={{ labels: ["2xx Success", "4xx Client Error", "5xx Server Error"], datasets: [{ data: values, backgroundColor: ["#19b66a", "#f5a623", "#ff4055"], borderColor: "#fff", borderWidth: 2 }] }}
        options={{ responsive: true, maintainAspectRatio: false, cutout: "68%", plugins: { legend: { display: false } } }} />
    </div>
  );
}

export type RequestRow = { id: string; time: string; when: string; method: string; endpoint: string; status: string; http: number; latency: string; environment: string; error: string | null; integration: string };

/* the eye button + API Request Details modal */
export function RequestDetails({ row, client }: { row: RequestRow; client: string }) {
  const [open, setOpen] = useState(false);
  const items: [string, string][] = [
    ["Request ID", row.id], ["Method", row.method], ["Endpoint", row.endpoint], ["HTTP Status", String(row.http)],
    ["Response Time", row.latency], ["Integration", row.integration], ["Environment", row.environment], ["Client", client],
  ];
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} title="View request" aria-label={`View request ${row.id}`}
        className="inline-flex size-[29px] items-center justify-center rounded-[5px] border border-[#e1e3e7] bg-white hover:bg-[#f7f9fc]">
        <Image src="/img/eye.png" alt="" width={12} height={12} className="w-3" />
      </button>
      <Modal open={open} onClose={() => setOpen(false)} size="lg"
        title={<span>API Request Details<small className="block text-xs font-normal text-[#6c757d]">Request and response information</small></span>}
        footer={<Button variant="light" size="sm" onClick={() => setOpen(false)}>Close</Button>}>
        <div className="grid grid-cols-1 gap-x-[15px] gap-y-4 md:grid-cols-2">
          {items.map(([k, v]) => (
            <div key={k}>
              <div className="mb-[3px] text-[9px] font-bold uppercase tracking-[.3px] text-[#9298a2]">{k}</div>
              <div className="break-all text-[11px] font-medium text-[#565d68]">{v}</div>
            </div>
          ))}
        </div>
        <h6 className="mb-2 mt-6 text-[11px] font-bold text-[#737d91]">REQUEST METADATA</h6>
        <pre className="overflow-x-auto rounded-[7px] bg-[#f7f8fa] p-3 font-mono text-[11px] text-[#39435d]">
          {JSON.stringify({ request_id: row.id, method: row.method, endpoint: row.endpoint, status: row.http, latency_ms: Number(row.latency.replace(/\D/g, "")), environment: row.environment.toLowerCase(), error: row.error, received_at: row.when }, null, 2)}
        </pre>
      </Modal>
    </>
  );
}
