"use client";
import { useState } from "react";
import Link from "next/link";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RowMenu } from "@/components/row-menu";
import { ChartCanvas } from "@/components/charts";
import type { Agg, ClientReportRow } from "@/lib/client-reports";

const MIN_MARGIN = 30;
type Tone = "danger" | "warning" | "info" | "success" | "neutral";
const RECON: Record<string, Tone> = { Discrepancy: "danger", Open: "warning", "In Progress": "info", Reconciled: "success", "In Field": "neutral" };
const money = (v: number, dp = 0) => `${v < 0 ? "−" : ""}$${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;
const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);
const mLong = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
export const COLORS = ["#202654", "#2a9d88", "#d9a800", "#3f4bb0", "#a33b3b", "#7b5ea7", "#e07a39", "#4f9fd6", "#8a8b8b", "#56a65c", "#c75b8f", "#1f6f78", "#b08d57", "#6b7a8f", "#9c6644", "#3d5a80"];

export function Delta({ now, prev, good, pts }: { now: number; prev: number; good: boolean; pts?: boolean }) {
  if (!prev && !pts) return <span className="text-[#8d95a7]">no comparison</span>;
  const d = pts ? now - prev : ((now - prev) / prev) * 100;
  if (Math.abs(d) < (pts ? 0.05 : 0.5)) return <span className="text-[#8d95a7]">no change</span>;
  return <span className={(d > 0) === good ? "text-[#2a9d88]" : "text-[#d9534f]"}>{d > 0 ? "+" : ""}{d.toFixed(1)}{pts ? " pts" : "%"}</span>;
}

function save(rows: (string | number)[][], name: string, excel: boolean) {
  const esc = (v: string | number) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const body = excel ? `﻿<html><head><meta charset="utf-8"></head><body><table>${rows.map((r, i) => `<tr>${r.map((v) => (i ? `<td>${esc(v)}</td>` : `<th>${esc(v)}</th>`)).join("")}</tr>`).join("")}</table></body></html>`
    : rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type: excel ? "application/vnd.ms-excel" : "text/csv;charset=utf-8" }));
  a.download = `${name}.${excel ? "xls" : "csv"}`; a.click();
}
const HEAD = ["Client", "Period", "Traffic (Starts)", "Completes", "Conversion %", "Rejected", "Rejection Rate %", "Approved", "Revenue (USD)", "Cost (USD)", "Margin %", "Share of Revenue %", "Revenue Change %", "Projects", "Live Projects"];
const rowFor = (c: ClientReportRow, label: string, totRev: number) => [c.name, label, c.a.starts, c.a.rec, pc(c.a.rec, c.a.starts).toFixed(1), c.a.rej, pc(c.a.rej, c.a.rec).toFixed(1), c.a.appr, c.a.rev.toFixed(2), c.a.cost.toFixed(2), pc(c.a.rev - c.a.cost, c.a.rev).toFixed(1), pc(c.a.rev, totRev).toFixed(1), c.b.rev ? (((c.a.rev - c.b.rev) / c.b.rev) * 100).toFixed(1) : "", c.projects, c.live];
function downloadClient(c: ClientReportRow, label: string, totRev: number) {
  save([HEAD, rowFor(c, label, totRev), [], ["Month", "Traffic", "Completes", "Conversion %", "Rejected", "Rejection Rate %", "Revenue (USD)", "Average CPI", "Margin %", "Reconciliation"],
    ...c.months.map((m) => [m.month, m.starts, m.rec, pc(m.rec, m.starts).toFixed(1), m.rej, pc(m.rej, m.rec).toFixed(1), m.rev.toFixed(2), m.appr ? (m.rev / m.appr).toFixed(2) : "", pc(m.rev - m.cost, m.rev).toFixed(1), m.recon])], `${c.name.replace(/\W+/g, "-")}-client-report`, false);
}
export function ExportButtons({ rows, label, totRev }: { rows: ClientReportRow[]; label: string; totRev: number }) {
  const data = () => [HEAD, ...rows.map((c) => rowFor(c, label, totRev))];
  return <div className="flex gap-2">
    <Button type="button" variant="light" size="sm" onClick={() => save(data(), "client-reports", false)}><Icon name="fas fa-file-csv" className="mr-1" />CSV</Button>
    <Button type="button" variant="light" size="sm" onClick={() => save(data(), "client-reports", true)}><Icon name="fas fa-file-excel" className="mr-1" />Excel</Button>
  </div>;
}

export function ClientTable({ rows, tot, label, prevLabel }: { rows: ClientReportRow[]; tot: Agg; label: string; prevLabel: string }) {
  const [view, setView] = useState<ClientReportRow | null>(null);
  const s = rows.reduce((t, c) => ({ starts: t.starts + c.a.starts, rec: t.rec + c.a.rec, rej: t.rej + c.a.rej, rev: t.rev + c.a.rev, cost: t.cost + c.a.cost }), { starts: 0, rec: 0, rej: 0, rev: 0, cost: 0 });
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Client", "Traffic", "Completes", "Rejected", "Revenue", "Margin", "Share", "Projects", "Actions"].map((c, i) => <th key={c} className={`${th} ${i > 0 && i < 7 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
          <tbody>
            {rows.map((c) => { const m = pc(c.a.rev - c.a.cost, c.a.rev); return (
              <tr key={c.id} className="cursor-pointer hover:bg-[#fafbfd]" onClick={(e) => { if (!(e.target as HTMLElement).closest("button,a")) setView(c); }}>
                <td className={td}><div className="font-semibold text-primary">{c.name}</div><div className={sub}>{c.owner} • Net {c.terms}</div></td>
                <td className={`${td} text-right`}>{n0(c.a.starts)}<div className={sub}><Delta now={c.a.starts} prev={c.b.starts} good /></div></td>
                <td className={`${td} text-right`}>{n0(c.a.rec)}<div className={sub}>{pc(c.a.rec, c.a.starts).toFixed(1)}% conversion</div></td>
                <td className={`${td} text-right`}>{n0(c.a.rej)}<div className={sub}>{pc(c.a.rej, c.a.rec).toFixed(1)}% • <Delta now={pc(c.a.rej, c.a.rec)} prev={pc(c.b.rej, c.b.rec)} good={false} pts /></div></td>
                <td className={`${td} text-right`}><b>{money(c.a.rev)}</b><div className={sub}><Delta now={c.a.rev} prev={c.b.rev} good /> • CPI {money(c.a.appr ? c.a.rev / c.a.appr : 0, 2)}</div></td>
                <td className={`${td} text-right`}><div className={m < MIN_MARGIN ? "text-[#d9534f]" : ""}>{m.toFixed(1)}%</div><div className={sub}>{money(c.a.rev - c.a.cost)}</div></td>
                <td className={`${td} text-right`}>{pc(c.a.rev, tot.rev).toFixed(1)}%</td>
                <td className={td}>{c.projects} project{c.projects === 1 ? "" : "s"}<div className={sub}>{c.live ? `${c.live} live` : "none live"}</div></td>
                <td className={td}><RowMenu items={[{ label: "Project Reports", href: `/reports/projects?client=${c.id}`, icon: "fas fa-project-diagram" }, { label: "Client Billing", href: `/finance/client-billing?client=${c.id}`, icon: "fas fa-file-invoice-dollar" }]} viewHref=""
                  actions={[{ label: "View Report", icon: "fas fa-eye", onClick: () => setView(c) }]} /></td>
              </tr>); })}
            {!rows.length && <tr><td colSpan={9} className="py-12 text-center text-muted">No client activity in this period.</td></tr>}
          </tbody>
          {rows.length > 0 && <tfoot className="font-semibold"><tr className="bg-[#f7f9fc]"><td className={td}>Total</td><td className={`${td} text-right`}>{n0(s.starts)}</td><td className={`${td} text-right`}>{n0(s.rec)} • {pc(s.rec, s.starts).toFixed(1)}%</td>
            <td className={`${td} text-right`}>{n0(s.rej)} • {pc(s.rej, s.rec).toFixed(1)}%</td><td className={`${td} text-right`}>{money(s.rev)}</td><td className={`${td} text-right`}>{pc(s.rev - s.cost, s.rev).toFixed(1)}%</td><td className={`${td} text-right`}>{pc(s.rev, tot.rev).toFixed(1)}%</td><td className={td} colSpan={2} /></tr></tfoot>}
        </table>
      </div>
      {view && <ClientView c={view} label={label} prevLabel={prevLabel} totRev={tot.rev} onClose={() => setView(null)} />}
    </>
  );
}

function ClientView({ c, label, prevLabel, totRev, onClose }: { c: ClientReportRow; label: string; prevLabel: string; totRev: number; onClose: () => void }) {
  const a = c.a;
  const info: [string, string][] = [["Account Owner", c.owner], ["Billing Contact", c.contact], ["Client Since", c.since ? new Date(`${c.since}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }) : "—"], ["Terms", `Net ${c.terms}`],
    ["Revenue", money(a.rev)], ["Margin", `${pc(a.rev - a.cost, a.rev).toFixed(1)}%`], ["Rejection Rate", `${pc(a.rej, a.rec).toFixed(1)}%`], ["Projects", `${c.projects} (${c.live} live)`]];
  return (
    <Modal open onClose={onClose} size="xl" icon={<Icon name="fas fa-building" />} title={`${c.name} • Client Report`}
      footer={<><Button type="button" variant="light" className="mr-auto" onClick={() => downloadClient(c, label, totRev)}><Icon name="fas fa-file-download" className="mr-1" />Download</Button><Button type="button" variant="light" onClick={onClose}>Close</Button>
        <Link href={`/finance/client-billing?client=${c.id}`} className="inline-flex h-8 items-center rounded-[7px] bg-primary px-3 text-xs font-semibold text-white hover:opacity-90"><Icon name="fas fa-file-invoice-dollar" className="mr-1" />Client Billing</Link></>}>
      <div className={sub}>{label} • compared with {prevLabel}</div>
      <dl className="mt-3 grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">{info.map(([k, v]) => <div key={k} className="grid grid-cols-[120px_1fr]"><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></div>)}</dl>
      <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[860px] text-xs">
        <thead><tr className="bg-[#f7f9fc]">{["Month", "Traffic", "Completes", "Conversion", "Rejected", "Rejection Rate", "Revenue", "Average CPI", "Margin", "Reconciliation"].map((h, i) => <th key={h} className={`${th} ${i && i < 9 ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
        <tbody>{c.months.map((m, i) => <tr key={m.month}><td className={td}>{mLong(m.month)}{i === 0 ? " (to date)" : ""}</td><td className={`${td} text-right`}>{n0(m.starts)}</td><td className={`${td} text-right`}>{n0(m.rec)}</td><td className={`${td} text-right`}>{pc(m.rec, m.starts).toFixed(1)}%</td>
          <td className={`${td} text-right`}>{n0(m.rej)}</td><td className={`${td} text-right`}>{pc(m.rej, m.rec).toFixed(1)}%</td><td className={`${td} text-right`}>{money(m.rev)}</td><td className={`${td} text-right`}>{m.appr ? money(m.rev / m.appr, 2) : "—"}</td>
          <td className={`${td} text-right ${m.rev && pc(m.rev - m.cost, m.rev) < MIN_MARGIN ? "text-[#d9534f]" : ""}`}>{m.rev ? `${pc(m.rev - m.cost, m.rev).toFixed(1)}%` : "—"}</td><td className={td}>{m.recon === "—" ? <span className={sub}>—</span> : <Badge tone={RECON[m.recon] ?? "neutral"}>{m.recon}</Badge>}</td></tr>)}</tbody>
      </table></div>
      <div className="mt-4 text-xs font-semibold text-primary">Suppliers, {label}</div>
      <div className="mt-1 overflow-x-auto"><table className="w-full min-w-[760px] text-xs">
        <thead><tr className="bg-[#f7f9fc]">{["Supplier", "Completes", "Share", "Rejected by Client", "Rejection Rate", "Revenue", "Cost", "Margin"].map((h, i) => <th key={h} className={`${th} ${i ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
        <tbody>{c.suppliers.length ? c.suppliers.map((s) => { const m = pc(s.rev - s.cost, s.rev); return <tr key={s.id}><td className={td}>{s.name}<div className={sub}>{s.code}</div></td><td className={`${td} text-right`}>{n0(s.rec)}</td><td className={`${td} text-right`}>{pc(s.rec, a.rec).toFixed(1)}%</td>
          <td className={`${td} text-right`}>{n0(s.rej)}</td><td className={`${td} text-right`}>{pc(s.rej, s.rec).toFixed(1)}%</td><td className={`${td} text-right`}>{money(s.rev)}</td><td className={`${td} text-right`}>{money(s.cost)}</td><td className={`${td} text-right ${m < MIN_MARGIN ? "text-[#d9534f]" : ""}`}>{m.toFixed(1)}%</td></tr>; })
          : <tr><td colSpan={8} className={`${td} text-muted`}>No completes in this period.</td></tr>}</tbody>
      </table></div>
    </Modal>
  );
}

/* one client: revenue bars with the rejection rate on the right axis */
export function OneClientChart({ data, color }: { data: { label: string; rev: number; rate: number }[]; color: string }) {
  const tick = { color: "#8a8b8b", font: { size: 11 } };
  return <ChartCanvas type="bar" height={280} data={{ labels: data.map((d) => d.label), datasets: [
    { type: "line", label: "Rejection rate %", data: data.map((d) => d.rate), borderColor: "#a33b3b", backgroundColor: "#a33b3b", borderWidth: 2, pointRadius: 3, tension: 0.3, yAxisID: "y1", order: 1 },
    { type: "bar", label: "Revenue", data: data.map((d) => d.rev), backgroundColor: color, maxBarThickness: 15, borderRadius: 5, yAxisID: "y", order: 2 },
  ] as never }} options={{ responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false },
    plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 11 } } }, tooltip: { callbacks: { label: (x) => ` ${x.dataset.label}: ${x.dataset.yAxisID === "y1" ? `${Number(x.raw).toFixed(1)}%` : `$${Number(x.raw).toLocaleString("en-US")}`}` } } },
    scales: { x: { grid: { display: false }, ticks: tick }, y: { beginAtZero: true, grid: { color: "#eef0f2" }, ticks: { ...tick, callback: (v) => `$${Number(v) >= 1000 ? `${Math.round(Number(v) / 1000)}k` : v}` } }, y1: { position: "right", beginAtZero: true, grid: { display: false }, ticks: { ...tick, callback: (v) => `${v}%` } } } }} />;
}
