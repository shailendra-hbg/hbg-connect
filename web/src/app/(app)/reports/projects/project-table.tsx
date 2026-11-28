"use client";
import { useState } from "react";
import Link from "next/link";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RowMenu } from "@/components/row-menu";
import type { ProjectReportRow } from "@/lib/project-reports";

type Tone = "danger" | "warning" | "info" | "success" | "neutral";
const TONE: Record<string, Tone> = { Live: "success", Paused: "warning", Setup: "info", Draft: "neutral", Reconciliation: "info", Closed: "neutral", Archived: "neutral", Testing: "info", Ready: "info" };
const money = (v: number) => `${v < 0 ? "−" : ""}$${Math.round(Math.abs(v)).toLocaleString("en-US")}`;
const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const pct = (a: number, b: number, dp = 1) => (b ? `${((a / b) * 100).toFixed(dp)}%` : "—");
const day = (d: string, yr = true) => (d ? new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(yr ? { year: "numeric" } : {}), timeZone: "UTC" }) : "—");
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const PAGE = 10;
const HEAD = ["Project ID", "Project", "Client", "External ID", "Project Manager", "Type", "Status", "Surveys", "Countries", "Start", "End", "Required", "Completes", "Delivery %", "Traffic", "Starts", "Conversion %", "Incidence %", "Median LOI (min)", "Quality Terms", "Revenue (USD)", "Cost (USD)", "Margin %", "Estimated Revenue (USD)"];
export const rowFor = (r: ProjectReportRow) => [r.code, r.name, r.client, r.ext, r.pm, r.type, r.status, r.surveys.length, r.countries.join(" "), r.start, r.end, r.required, r.completes, r.required ? ((r.completes / r.required) * 100).toFixed(1) : "",
  r.traffic, r.starts, r.starts ? ((r.fieldCompletes / r.starts) * 100).toFixed(1) : "", r.ir == null ? "" : r.ir.toFixed(1), r.loi == null ? "" : r.loi.toFixed(1), r.qterms, r.revenue.toFixed(2), r.cost.toFixed(2), r.margin == null ? "" : r.margin.toFixed(1), r.estimated.toFixed(2)];

function save(rows: (string | number)[][], name: string, excel: boolean) {
  const esc = (v: string | number) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const body = excel ? `﻿<html><head><meta charset="utf-8"></head><body><table>${rows.map((r, i) => `<tr>${r.map((v) => (i ? `<td>${esc(v)}</td>` : `<th>${esc(v)}</th>`)).join("")}</tr>`).join("")}</table></body></html>`
    : rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type: excel ? "application/vnd.ms-excel" : "text/csv;charset=utf-8" }));
  a.download = `${name}.${excel ? "xls" : "csv"}`; a.click();
}
export function downloadProject(r: ProjectReportRow) {
  save([HEAD, rowFor(r), [], ["Survey", "Name", "Status", "Country", "Language", "Required", "Completes", "Starts", "Incidence %", "LOI (min)", "Quality Terms", "Revenue (USD)", "Cost (USD)"],
    ...r.surveys.map((s) => [s.code, s.name, s.rawStatus, s.country, s.language, s.required, s.completes, s.starts, s.fieldCompletes + s.terms ? ((s.fieldCompletes / (s.fieldCompletes + s.terms)) * 100).toFixed(1) : "", s.fieldCompletes ? (s.loiMin / s.fieldCompletes).toFixed(1) : "", s.qterms, s.revenue.toFixed(2), s.cost.toFixed(2)])], `${r.code}-report`, false);
}

export function ExportButtons({ rows }: { rows: ProjectReportRow[] }) {
  return <div className="flex gap-2">
    <Button type="button" variant="light" size="sm" onClick={() => save([HEAD, ...rows.map(rowFor)], "project-reports", false)}><Icon name="fas fa-file-csv" className="mr-1" />CSV</Button>
    <Button type="button" variant="light" size="sm" onClick={() => save([HEAD, ...rows.map(rowFor)], "project-reports", true)}><Icon name="fas fa-file-excel" className="mr-1" />Excel</Button>
  </div>;
}

export function ProjectTable({ rows, empty }: { rows: ProjectReportRow[]; empty: string }) {
  const [page, setPage] = useState(1), [view, setView] = useState<ProjectReportRow | null>(null);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE)), pg = Math.min(page, pages), shown = rows.slice((pg - 1) * PAGE, pg * PAGE);
  const t = rows.reduce((a, r) => ({ surveys: a.surveys + r.surveys.length, required: a.required + r.required, completes: a.completes + r.completes, traffic: a.traffic + r.traffic, starts: a.starts + r.starts, fc: a.fc + r.fieldCompletes, terms: a.terms + r.terms, loi: a.loi + (r.loi ?? 0) * r.fieldCompletes, revenue: a.revenue + r.revenue, cost: a.cost + r.cost }),
    { surveys: 0, required: 0, completes: 0, traffic: 0, starts: 0, fc: 0, terms: 0, loi: 0, revenue: 0, cost: 0 });
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Project", "Surveys", "Delivery", "Traffic", "IR and LOI", "Revenue", "Margin", "Status", "Actions"].map((c) => <th key={c} className={`${th} ${["Traffic", "IR and LOI", "Revenue", "Margin"].includes(c) ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
          <tbody>
            {shown.map((r) => {
              const del = r.required ? Math.min(100, (r.completes / r.required) * 100) : 0;
              return (
                <tr key={r.id}>
                  <td className={td}><button type="button" onClick={() => setView(r)} className="text-left font-semibold text-primary hover:text-gold">{r.name}</button><div className={sub}>{r.code} • {r.client}</div><div className={sub}>{r.pm} • {r.type}</div></td>
                  <td className={td}>{r.surveys.length} survey{r.surveys.length === 1 ? "" : "s"}<div className={sub}>{r.live} live • {r.countries.join(", ") || "—"}</div></td>
                  <td className={`${td} min-w-[150px]`}><div className="flex justify-between"><span>{n0(r.completes)} / {n0(r.required)}</span><span className="font-semibold">{pct(r.completes, r.required, 0)}</span></div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#eef1f5]"><div className={`h-full ${r.pace === "behind" ? "bg-[#d9534f]" : "bg-[#2a9d88]"}`} style={{ width: `${del}%` }} /></div>
                    <div className={r.pace === "behind" ? "text-[11px] text-[#d9534f]" : sub}>{r.pace || `${day(r.start, false)} to ${day(r.end)}`}</div></td>
                  <td className={`${td} text-right`}>{n0(r.traffic)}<div className={sub}>{n0(r.starts)} starts • {pct(r.fieldCompletes, r.starts)} conv.</div></td>
                  <td className={`${td} text-right`}>{r.ir == null ? "—" : `${r.ir.toFixed(1)}%`}<div className={sub}>{r.loi == null ? "no completes" : `${r.loi.toFixed(1)} min LOI`}</div></td>
                  <td className={`${td} text-right`}><b>{money(r.revenue)}</b><div className={sub}>cost {money(r.cost)}</div></td>
                  <td className={`${td} text-right font-semibold ${r.margin != null && r.margin < 30 ? "text-[#d9534f]" : ""}`}>{r.margin == null ? "—" : `${r.margin.toFixed(1)}%`}<div className={`${sub} font-normal`}>{money(r.revenue - r.cost)}</div></td>
                  <td className={td}><Badge tone={TONE[r.status] ?? "neutral"}>{r.status}</Badge></td>
                  <td className={td}><RowMenu items={[]} actions={[{ label: "View Report", icon: "fas fa-eye", onClick: () => setView(r) }, { label: "Download", icon: "fas fa-file-download", onClick: () => downloadProject(r) }]} /></td>
                </tr>
              );
            })}
            {!rows.length && <tr><td colSpan={9} className="py-12 text-center text-muted">{empty}</td></tr>}
          </tbody>
          {rows.length > 0 && <tfoot className="font-semibold"><tr className="bg-[#f7f9fc]">
            <td className={td}>{rows.length} project{rows.length === 1 ? "" : "s"}</td><td className={td}>{t.surveys} surveys</td><td className={td}>{n0(t.completes)} / {n0(t.required)} ({pct(t.completes, t.required, 0)})</td>
            <td className={`${td} text-right`}>{n0(t.traffic)}</td><td className={`${td} text-right`}>{t.fc + t.terms ? `${((t.fc / (t.fc + t.terms)) * 100).toFixed(1)}%` : "—"} • {t.fc ? `${(t.loi / t.fc).toFixed(1)} min` : "—"}</td>
            <td className={`${td} text-right`}>{money(t.revenue)}</td><td className={`${td} text-right`}>{t.revenue ? `${(((t.revenue - t.cost) / t.revenue) * 100).toFixed(1)}%` : "—"}</td><td className={td} colSpan={2} /></tr></tfoot>}
        </table>
      </div>
      {rows.length > 0 && <div className="flex items-center justify-between border-t border-[#eef1f5] px-4 py-3 text-xs text-[#8d95a7]">
        <span>Showing {(pg - 1) * PAGE + 1} to {Math.min(pg * PAGE, rows.length)} of {rows.length} projects</span>
        {pages > 1 && <div className="flex gap-1">{Array.from({ length: pages }, (_, i) => i + 1).map((n) => <button key={n} type="button" onClick={() => setPage(n)} className={`size-7 rounded ${n === pg ? "bg-primary text-white" : "border border-[#dce3eb] text-primary"}`}>{n}</button>)}</div>}
      </div>}
      {view && <ProjectView r={view} onClose={() => setView(null)} />}
    </>
  );
}

function ProjectView({ r, onClose }: { r: ProjectReportRow; onClose: () => void }) {
  const info: [string, string][] = [["Project Manager", r.pm], ["Type", r.type], ["Field Dates", `${day(r.start, false)} to ${day(r.end)}`], ["Countries", r.countries.join(", ") || "—"],
    ["Delivery", `${n0(r.completes)} of ${n0(r.required)} (${pct(r.completes, r.required, 0)})`], ["Revenue", `${money(r.revenue)} of ${money(r.estimated)} estimated`], ["Cost", money(r.cost)], ["Gross Margin", r.margin == null ? "None yet" : `${r.margin.toFixed(1)}%`]];
  return (
    <Modal open onClose={onClose} size="xl" icon={<Icon name="fas fa-chart-bar" />} title={<span>{r.name} • {r.client}</span>}
      footer={<><Button type="button" variant="light" className="mr-auto" onClick={() => downloadProject(r)}><Icon name="fas fa-file-download" className="mr-1" />Download</Button><Button type="button" variant="light" onClick={onClose}>Close</Button>
        <Link href={`/surveys?q=${r.code}`} className="inline-flex h-8 items-center rounded-[7px] bg-primary px-3 text-xs font-semibold text-white hover:opacity-90"><Icon name="fas fa-list" className="mr-1" />Open Survey List</Link></>}>
      <div className="flex flex-wrap items-center gap-2 text-xs"><span className={sub}>{r.code}{r.ext ? ` • ${r.ext}` : ""}</span><Badge tone={TONE[r.status] ?? "neutral"}>{r.status}</Badge>{r.pace && <span className={r.pace === "behind" ? "text-[#d9534f]" : sub}>{r.pace}</span>}</div>
      <dl className="mt-3 grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">{info.map(([k, v]) => <div key={k} className="grid grid-cols-[120px_1fr]"><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></div>)}</dl>
      <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[820px] text-xs">
        <thead><tr className="bg-[#f7f9fc]">{["Survey", "Status", "Completes", "Starts", "Incidence", "LOI", "Quality Terms", "Revenue", "Cost", "Margin"].map((c, i) => <th key={c} className={`${th} ${i > 1 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
        <tbody>{r.surveys.map((s) => { const m = s.revenue ? ((s.revenue - s.cost) / s.revenue) * 100 : null; return (
          <tr key={s.id}><td className={td}><Link href={`/surveys/${s.id}/performance`} className="font-semibold text-primary hover:text-gold">{s.name}</Link><div className={sub}>{s.code} • {s.country} {s.language}</div></td><td className={td}><Badge tone={TONE[s.rawStatus] ?? "neutral"}>{s.rawStatus}</Badge></td>
            <td className={`${td} text-right`}>{n0(s.completes)} / {n0(s.required)}</td><td className={`${td} text-right`}>{n0(s.starts)}</td><td className={`${td} text-right`}>{pct(s.fieldCompletes, s.fieldCompletes + s.terms)}</td>
            <td className={`${td} text-right`}>{s.fieldCompletes ? `${(s.loiMin / s.fieldCompletes).toFixed(1)} min` : "—"}</td><td className={`${td} text-right`}>{pct(s.qterms, s.starts)}</td>
            <td className={`${td} text-right`}>{money(s.revenue)}</td><td className={`${td} text-right`}>{money(s.cost)}</td><td className={`${td} text-right ${m != null && m < 30 ? "text-[#d9534f]" : ""}`}>{m == null ? "—" : `${m.toFixed(1)}%`}</td></tr>); })}</tbody>
        <tfoot className="font-semibold"><tr><td className={td} colSpan={2}>Project total</td><td className={`${td} text-right`}>{n0(r.completes)} / {n0(r.required)}</td><td className={`${td} text-right`}>{n0(r.starts)}</td><td className={`${td} text-right`}>{r.ir == null ? "—" : `${r.ir.toFixed(1)}%`}</td>
          <td className={`${td} text-right`}>{r.loi ? `${r.loi.toFixed(1)} min` : "—"}</td><td className={`${td} text-right`}>{pct(r.qterms, r.starts)}</td><td className={`${td} text-right`}>{money(r.revenue)}</td><td className={`${td} text-right`}>{money(r.cost)}</td><td className={`${td} text-right`}>{r.margin == null ? "—" : `${r.margin.toFixed(1)}%`}</td></tr></tfoot>
      </table></div>
      <div className="mt-4 text-xs font-semibold text-primary">Suppliers</div>
      <div className="mt-1 overflow-x-auto"><table className="w-full min-w-[700px] text-xs">
        <thead><tr className="bg-[#f7f9fc]">{["Supplier", "Starts", "Completes", "Share of Completes", "Conversion", "Quality Terms", "Cost", "Average CPI"].map((c, i) => <th key={c} className={`${th} ${i ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
        <tbody>{r.suppliers.length ? r.suppliers.map((x) => <tr key={x.id}><td className={td}>{x.name}<div className={sub}>{x.code}</div></td><td className={`${td} text-right`}>{n0(x.starts)}</td><td className={`${td} text-right`}>{n0(x.completes)}</td>
          <td className={`${td} text-right`}>{pct(x.completes, r.fieldCompletes, 0)}</td><td className={`${td} text-right`}>{pct(x.completes, x.starts)}</td><td className={`${td} text-right`}>{n0(x.qterms)}</td><td className={`${td} text-right`}>{money(x.cost)}</td><td className={`${td} text-right`}>{x.completes ? `$${(x.cost / x.completes).toFixed(2)}` : "—"}</td></tr>)
          : <tr><td colSpan={8} className={`${td} text-muted`}>No traffic yet. The project has not started fieldwork.</td></tr>}</tbody>
      </table></div>
    </Modal>
  );
}
