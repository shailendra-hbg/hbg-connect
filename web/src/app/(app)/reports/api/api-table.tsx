"use client";
import { useState } from "react";
import Link from "next/link";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RowMenu } from "@/components/row-menu";
import { ChartCanvas } from "@/components/charts";
import type { ApiReportRow } from "@/lib/api-reports";
import { Delta } from "../clients/client-table";

type Tone = "danger" | "warning" | "success" | "neutral";
const HEALTH: Record<string, Tone> = { Healthy: "success", Degraded: "warning", Down: "danger", Disabled: "neutral" };
const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const ms = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(2)} s` : `${Math.round(v)} ms`);
const when = (d: string) => (d ? new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—");
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";

function save(rows: (string | number)[][], name: string, excel: boolean) {
  const esc = (v: string | number) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const body = excel ? `﻿<html><head><meta charset="utf-8"></head><body><table>${rows.map((r, i) => `<tr>${r.map((v) => (i ? `<td>${esc(v)}</td>` : `<th>${esc(v)}</th>`)).join("")}</tr>`).join("")}</table></body></html>`
    : rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type: excel ? "application/vnd.ms-excel" : "text/csv;charset=utf-8" }));
  a.download = `${name}.${excel ? "xls" : "csv"}`; a.click();
}
const HEAD = ["Integration ID", "Integration", "Direction", "Partner", "Period", "Calls", "Failures", "Failure Rate %", "Median Latency (ms)", "95th Percentile (ms)", "Uptime %", "Last Successful Call", "Health"];
const rowFor = (i: ApiReportRow, label: string) => [i.code, i.name, i.dir, i.partner, label, i.a.calls, i.a.fail, i.a.rate.toFixed(2), Math.round(i.a.p50), Math.round(i.a.p95), i.uptime == null ? "" : i.uptime.toFixed(2), i.lastOk, i.health];
function downloadIntegration(i: ApiReportRow, label: string) {
  save([HEAD, rowFor(i, label), [], ["Endpoint", "Method and Path", "Calls", "Failures", "Failure Rate %", "Median (ms)", "95th Percentile (ms)", "Timeout (s)", "Rate Limit (per min)"],
    ...i.endpoints.map((e) => [e.name, `${e.method} ${e.path}`, e.calls, e.fail, e.rate.toFixed(2), Math.round(e.p50), Math.round(e.p95), e.timeout ?? "", e.rateLimit ?? ""])], `${i.code}-api-report`, false);
}
export function ExportButtons({ rows, label }: { rows: ApiReportRow[]; label: string }) {
  const data = () => [HEAD, ...rows.map((i) => rowFor(i, label))];
  return <div className="flex gap-2">
    <Button type="button" variant="light" size="sm" onClick={() => save(data(), "api-reports", false)}><Icon name="fas fa-file-csv" className="mr-1" />CSV</Button>
    <Button type="button" variant="light" size="sm" onClick={() => save(data(), "api-reports", true)}><Icon name="fas fa-file-excel" className="mr-1" />Excel</Button>
  </div>;
}

export function ApiTable({ rows, label, prevLabel }: { rows: ApiReportRow[]; label: string; prevLabel: string }) {
  const [view, setView] = useState<ApiReportRow | null>(null);
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Integration", "Calls", "Failures", "Latency", "Uptime", "Last Successful Call", "Health", "Actions"].map((c, i) => <th key={c} className={`${th} ${i > 0 && i < 5 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
          <tbody>
            {rows.map((i) => (
              <tr key={i.id} className="cursor-pointer hover:bg-[#fafbfd]" onClick={(e) => { if (!(e.target as HTMLElement).closest("button,a")) setView(i); }}>
                <td className={td}><div className="font-semibold text-primary">{i.name}</div><div className={sub}>{i.code} • {i.dir} • {i.partner}</div></td>
                <td className={`${td} text-right`}>{n0(i.a.calls)}<div className={sub}><Delta now={i.a.calls} prev={i.b.calls} good /></div></td>
                <td className={`${td} text-right`}>{n0(i.a.fail)}<div className={sub}><span className={i.a.rate > 2 ? "text-[#d9534f]" : ""}>{i.a.rate.toFixed(2)}%</span> • <Delta now={i.a.rate} prev={i.b.rate} good={false} pts /></div></td>
                <td className={`${td} text-right`}>{i.a.calls ? ms(i.a.p95) : "—"}<div className={sub}>{i.a.calls ? `median ${ms(i.a.p50)}` : "no calls"}</div></td>
                <td className={`${td} text-right ${i.uptime != null && i.uptime < 99 ? "text-[#d9534f]" : ""}`}>{i.uptime == null ? "—" : `${i.uptime.toFixed(2)}%`}</td>
                <td className={`${td} whitespace-nowrap`}>{when(i.lastOk)}</td>
                <td className={td}><Badge tone={HEALTH[i.health] ?? "neutral"}>{i.health}</Badge></td>
                <td className={td}><RowMenu viewHref="" items={[{ label: "Integration Health", href: `/integrations/health?id=${i.id}`, icon: "fas fa-heartbeat" }, { label: "API Errors", href: `/integrations/errors?id=${i.id}`, icon: "fas fa-exclamation-triangle" }]}
                  actions={[{ label: "View Report", icon: "fas fa-eye", onClick: () => setView(i) }, { label: "Download", icon: "fas fa-file-download", onClick: () => downloadIntegration(i, label) }]} /></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={8} className="py-12 text-center text-muted">No integrations match the selected filters.</td></tr>}
          </tbody>
        </table>
      </div>
      {view && <IntegrationView i={view} label={label} prevLabel={prevLabel} onClose={() => setView(null)} />}
    </>
  );
}

function IntegrationView({ i, label, prevLabel, onClose }: { i: ApiReportRow; label: string; prevLabel: string; onClose: () => void }) {
  const info: [string, string][] = [["Partner", i.partner], ["Version and Environment", `${i.version || "—"}, ${i.env || "—"}`], ["Authentication", i.auth || "—"], ["Technical Owner", i.owner],
    ["Calls", `${n0(i.a.calls)} (${prevLabel}: ${n0(i.b.calls)})`], ["Failure Rate", `${i.a.rate.toFixed(2)}%`], ["Latency", i.a.calls ? `median ${ms(i.a.p50)}, 95th ${ms(i.a.p95)}` : "No calls"], ["Last Successful Call", when(i.lastOk)]];
  return (
    <Modal open onClose={onClose} size="xl" icon={<Icon name="fas fa-plug" />} title={`${i.name} • API Report`}
      footer={<><Button type="button" variant="light" className="mr-auto" onClick={() => downloadIntegration(i, label)}><Icon name="fas fa-file-download" className="mr-1" />Download</Button><Button type="button" variant="light" onClick={onClose}>Close</Button>
        <Link href={`/integrations/health?id=${i.id}`} className="inline-flex h-8 items-center rounded-[7px] bg-primary px-3 text-xs font-semibold text-white hover:opacity-90"><Icon name="fas fa-heartbeat" className="mr-1" />Integration Health</Link></>}>
      <div className="flex flex-wrap items-center gap-2"><span className={sub}>{i.code} • {i.dir} API • {label}</span><Badge tone={HEALTH[i.health] ?? "neutral"}>{i.health}</Badge></div>
      <dl className="mt-3 grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">{info.map(([k, v]) => <div key={k} className="grid grid-cols-[150px_1fr]"><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></div>)}</dl>
      <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[860px] text-xs">
        <thead><tr className="bg-[#f7f9fc]">{["Endpoint", "Method and Path", "Calls", "Failures", "Failure Rate", "Median", "95th Percentile", "Timeout", "Rate Limit"].map((h, k) => <th key={h} className={`${th} ${k > 1 ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
        <tbody>{i.endpoints.length ? i.endpoints.map((e) => <tr key={e.key}><td className={td}>{e.name}</td><td className={`${td} font-mono text-[11px]`}>{e.method} {e.path}</td><td className={`${td} text-right`}>{n0(e.calls)}</td><td className={`${td} text-right`}>{n0(e.fail)}</td>
          <td className={`${td} text-right ${e.rate > 2 ? "text-[#d9534f]" : ""}`}>{e.rate.toFixed(2)}%</td><td className={`${td} text-right`}>{ms(e.p50)}</td><td className={`${td} text-right`}>{ms(e.p95)}</td><td className={`${td} text-right`}>{e.timeout ? `${e.timeout} s` : "—"}</td><td className={`${td} text-right`}>{e.rateLimit ? `${e.rateLimit}/min` : "—"}</td></tr>)
          : <tr><td colSpan={9} className={`${td} text-muted`}>No calls in this period.</td></tr>}</tbody>
      </table></div>
      <div className="mt-4 text-xs font-semibold text-primary">Recent Failures</div>
      <div className="mt-1 overflow-x-auto"><table className="w-full min-w-[760px] text-xs">
        <thead><tr className="bg-[#f7f9fc]">{["When", "Endpoint", "Type", "HTTP", "Latency", "Retries", "Correlation ID"].map((h, k) => <th key={h} className={`${th} ${k > 2 && k < 6 ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
        <tbody>{i.failures.length ? i.failures.map((f, k) => <tr key={k}><td className={`${td} whitespace-nowrap`}>{when(f.at)}</td><td className={`${td} font-mono text-[11px]`}>{f.method} {f.endpoint}</td><td className={td}>{f.type}</td>
          <td className={`${td} text-right`}>{f.code}</td><td className={`${td} text-right`}>{ms(f.ms)}</td><td className={`${td} text-right`}>{f.retries}</td><td className={`${td} font-mono text-[11px]`}>{f.corr}</td></tr>)
          : <tr><td colSpan={7} className={`${td} text-muted`}>No failed calls in this period.</td></tr>}</tbody>
      </table></div>
    </Modal>
  );
}

/* calls as bars, failure rate as a line on the right axis */
export function CallsChart({ data }: { data: { label: string; calls: number; rate: number }[] }) {
  const tick = { color: "#8a8b8b", font: { size: 11 } };
  return <ChartCanvas type="bar" height={260} data={{ labels: data.map((d) => d.label), datasets: [
    { type: "line", label: "Failure rate %", data: data.map((d) => d.rate), borderColor: "#a33b3b", backgroundColor: "#a33b3b", borderWidth: 2, pointRadius: 3, tension: 0.3, yAxisID: "y1", order: 1 },
    { type: "bar", label: "Calls", data: data.map((d) => d.calls), backgroundColor: "#3f4bb0", maxBarThickness: 18, borderRadius: 4, yAxisID: "y", order: 2 },
  ] as never }} options={{ responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false },
    plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 11 } } }, tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${c.dataset.yAxisID === "y1" ? `${Number(c.raw).toFixed(2)}%` : Number(c.raw).toLocaleString("en-US")}` } } },
    scales: { x: { grid: { display: false }, ticks: tick }, y: { beginAtZero: true, grid: { color: "#eef0f2" }, ticks: tick }, y1: { position: "right", beginAtZero: true, grid: { display: false }, ticks: { ...tick, callback: (v) => `${v}%` } } } }} />;
}
