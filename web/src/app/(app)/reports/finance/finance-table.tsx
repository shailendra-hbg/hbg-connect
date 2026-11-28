"use client";
import { useState } from "react";
import Link from "next/link";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RowMenu } from "@/components/row-menu";
import { ChartCanvas } from "@/components/charts";
import type { FinanceReportRow } from "@/lib/finance-reports";
import { Delta } from "../clients/client-table";

const MIN_MARGIN = 30;
type Tone = "danger" | "warning" | "info" | "success" | "neutral";
export const RECON: Record<string, Tone> = { Discrepancy: "danger", Open: "warning", "In Progress": "info", Reconciled: "success", "In Field": "neutral" };
const money = (v: number, dp = 0) => `${v < 0 ? "−" : ""}$${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;
const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);
const mLong = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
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
const head = (v: string) => [v, "Period", "Completes", "Client Approved", "Rejected", "Supplier Payable", "Revenue (USD)", "Supplier Cost (USD)", "Absorbed Cost (USD)", "Gross Margin (USD)", "Margin %", "Share %", "Revenue Reconciled %", "Reconciliation"];
const rowFor = (r: FinanceReportRow, label: string) => [r.name, label, r.rec, r.appr, r.rej, r.pay, r.rev.toFixed(2), r.cost.toFixed(2), r.absorbed.toFixed(2), r.margin.toFixed(2), r.mPct.toFixed(1), r.share.toFixed(1), pc(r.recRev, r.rev).toFixed(0), r.worst];
export function ExportButtons({ rows, label, viewName }: { rows: FinanceReportRow[]; label: string; viewName: string }) {
  const data = () => [head(viewName), ...rows.map((r) => rowFor(r, label))];
  return <div className="flex gap-2">
    <Button type="button" variant="light" size="sm" onClick={() => save(data(), "finance-reports", false)}><Icon name="fas fa-file-csv" className="mr-1" />CSV</Button>
    <Button type="button" variant="light" size="sm" onClick={() => save(data(), "finance-reports", true)}><Icon name="fas fa-file-excel" className="mr-1" />Excel</Button>
  </div>;
}

export function FinanceTable({ rows, view, viewName, label, prevLabel, narrow }: { rows: FinanceReportRow[]; view: string; viewName: string; label: string; prevLabel: string; narrow: string[] }) {
  const [open, setOpen] = useState<FinanceReportRow | null>(null);
  const t = rows.reduce((s, r) => ({ rec: s.rec + r.rec, rej: s.rej + r.rej, rev: s.rev + r.rev, cost: s.cost + r.cost }), { rec: 0, rej: 0, rev: 0, cost: 0 });
  const links = (r: FinanceReportRow) => view === "client" ? [{ label: "Client Billing", href: `/finance/client-billing?client=${r.key}&status=all`, icon: "fas fa-file-invoice-dollar" }, { label: "Client Reports", href: `/reports/clients?client=${r.key}`, icon: "fas fa-building" }]
    : view === "supplier" ? [{ label: "Supplier Payments", href: `/finance/supplier-payments?supplier=${r.key}&status=all`, icon: "fas fa-hand-holding-usd" }, { label: "Supplier Reports", href: `/reports/suppliers?supplier=${r.key}`, icon: "fas fa-truck" }]
      : [{ label: "Reconciliation", href: `/finance/reconciliation?period=${r.key}&status=all`, icon: "fas fa-balance-scale" }];
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{[viewName, "Completes", "Rejected", "Revenue", "Supplier Cost", "Gross Margin", "Share", "Reconciliation", "Actions"].map((c, i) => <th key={c} className={`${th} ${i > 0 && i < 7 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="cursor-pointer hover:bg-[#fafbfd]" onClick={(e) => { if (!(e.target as HTMLElement).closest("button,a")) setOpen(r); }}>
                <td className={`${td} font-semibold text-primary`}>{r.name}</td>
                <td className={`${td} text-right`}>{n0(r.rec)}<div className={sub}>{n0(r.appr)} approved</div></td>
                <td className={`${td} text-right`}>{n0(r.rej)}<div className={sub}>{pc(r.rej, r.rec).toFixed(1)}%</div></td>
                <td className={`${td} text-right`}><b>{money(r.rev)}</b>{r.prevRev != null && <div className={sub}><Delta now={r.rev} prev={r.prevRev} good /></div>}</td>
                <td className={`${td} text-right`}>{money(r.cost)}<div className={sub}>{money(r.absorbed)} absorbed</div></td>
                <td className={`${td} text-right`}>{money(r.margin)}<div className={sub}><span className={r.mPct < MIN_MARGIN ? "text-[#d9534f]" : ""}>{r.mPct.toFixed(1)}%</span>{r.prevMPct != null && <> • <Delta now={r.mPct} prev={r.prevMPct} good pts /></>}</div></td>
                <td className={`${td} text-right`}>{r.share.toFixed(1)}%</td>
                <td className={td}><Badge tone={RECON[r.worst] ?? "neutral"}>{r.worst}</Badge><div className={sub}>{r.worst === "Reconciled" ? "all months closed" : `${pc(r.recRev, r.rev).toFixed(0)}% of revenue reconciled`}</div></td>
                <td className={td}><RowMenu viewHref="" items={links(r)} actions={[{ label: "View Detail", icon: "fas fa-eye", onClick: () => setOpen(r) }]} /></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={9} className="py-12 text-center text-muted">No revenue in this period for the selected filters.</td></tr>}
          </tbody>
          {rows.length > 0 && <tfoot className="font-semibold"><tr className="bg-[#f7f9fc]"><td className={td}>Total</td><td className={`${td} text-right`}>{n0(t.rec)}</td><td className={`${td} text-right`}>{n0(t.rej)} • {pc(t.rej, t.rec).toFixed(1)}%</td>
            <td className={`${td} text-right`}>{money(t.rev)}</td><td className={`${td} text-right`}>{money(t.cost)}</td><td className={`${td} text-right`}>{money(t.rev - t.cost)} • {pc(t.rev - t.cost, t.rev).toFixed(1)}%</td><td className={td} colSpan={3} /></tr></tfoot>}
        </table>
      </div>
      {open && <Detail r={open} view={view} viewName={viewName} label={label} prevLabel={prevLabel} narrow={narrow} onClose={() => setOpen(null)} />}
    </>
  );
}

function Detail({ r, view, viewName, label, narrow, onClose }: { r: FinanceReportRow; view: string; viewName: string; label: string; prevLabel: string; narrow: string[]; onClose: () => void }) {
  const info: [string, string][] = [["Revenue", money(r.rev)], ["Supplier Cost", money(r.cost)], ["Gross Margin", `${money(r.margin)} (${r.mPct.toFixed(1)}%)`], ["Absorbed Cost", `${money(r.absorbed)} on ${n0(r.pay - r.appr)} rejected completes`],
    ["Completes", `${n0(r.rec)} reported, ${n0(r.appr)} approved`], ["Client Rejection Rate", `${pc(r.rej, r.rec).toFixed(1)}%`], ["Average Client CPI", money(r.appr ? r.rev / r.appr : 0, 2)], ["Average Supplier Cost", money(r.pay ? r.cost / r.pay : 0, 2)]];
  const subText = `${view === "month" ? "Whole month" : label}${narrow.length ? ` • ${narrow.join(" with ")} only` : ""}`;
  const download = () => save([[viewName, r.name], ["Period", subText], [], ...info.map((i) => [i[0], i[1]]), [],
    ...(r.months.length ? [["Month", "Completes", "Rejected", "Revenue", "Average CPI", "Supplier Cost", "Average Cost", "Gross Margin", "Margin %"], ...r.months.map((m) => [m.month, m.rec, m.rej, m.rev.toFixed(2), m.appr ? (m.rev / m.appr).toFixed(2) : "", m.cost.toFixed(2), m.pay ? (m.cost / m.pay).toFixed(2) : "", m.margin.toFixed(2), m.mPct.toFixed(1)]), []] : []),
    [r.byKind, "Completes", "Rejected", "Revenue", "Supplier Cost", "Gross Margin", "Margin %"], ...r.by.map((x) => [x.name, x.rec, x.rej, x.rev.toFixed(2), x.cost.toFixed(2), x.margin.toFixed(2), x.mPct.toFixed(1)])], `${r.name.replace(/\W+/g, "-")}-finance`, false);
  return (
    <Modal open onClose={onClose} size="xl" icon={<Icon name="fas fa-coins" />} title={r.name}
      footer={<><Button type="button" variant="light" className="mr-auto" onClick={download}><Icon name="fas fa-file-download" className="mr-1" />Download</Button><Button type="button" variant="light" onClick={onClose}>Close</Button>
        <Link href={view === "supplier" ? `/finance/supplier-payments?supplier=${r.key}&status=all` : view === "client" ? `/finance/client-billing?client=${r.key}&status=all` : `/finance/reconciliation?period=${r.key}&status=all`} className="inline-flex h-8 items-center rounded-[7px] bg-primary px-3 text-xs font-semibold text-white hover:opacity-90">
          <Icon name={view === "supplier" ? "fas fa-hand-holding-usd" : view === "client" ? "fas fa-file-invoice-dollar" : "fas fa-balance-scale"} className="mr-1" />{view === "supplier" ? "Supplier Payments" : view === "client" ? "Client Billing" : "Reconciliation"}</Link></>}>
      <div className="flex flex-wrap items-center gap-2"><span className={sub}>{subText}</span><Badge tone={RECON[r.worst] ?? "neutral"}>{r.worst}</Badge></div>
      <dl className="mt-3 grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">{info.map(([k, v]) => <div key={k} className="grid grid-cols-[150px_1fr]"><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></div>)}</dl>
      {r.months.length > 0 && <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[820px] text-xs">
        <thead><tr className="bg-[#f7f9fc]">{["Month", "Completes", "Rejected", "Revenue", "Average CPI", "Supplier Cost", "Average Cost", "Gross Margin", "Margin %"].map((h, i) => <th key={h} className={`${th} ${i ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
        <tbody>{r.months.map((m) => <tr key={m.month}><td className={td}>{mLong(m.month)}</td><td className={`${td} text-right`}>{n0(m.rec)}</td><td className={`${td} text-right`}>{n0(m.rej)}</td><td className={`${td} text-right`}>{money(m.rev)}</td><td className={`${td} text-right`}>{m.appr ? money(m.rev / m.appr, 2) : "—"}</td>
          <td className={`${td} text-right`}>{money(m.cost)}</td><td className={`${td} text-right`}>{m.pay ? money(m.cost / m.pay, 2) : "—"}</td><td className={`${td} text-right`}>{money(m.margin)}</td><td className={`${td} text-right ${m.mPct < MIN_MARGIN ? "text-[#d9534f]" : ""}`}>{m.mPct.toFixed(1)}%</td></tr>)}</tbody>
      </table></div>}
      <div className="mt-4 text-xs font-semibold text-primary">By {r.byKind}</div>
      <div className="mt-1 overflow-x-auto"><table className="w-full min-w-[700px] text-xs">
        <thead><tr className="bg-[#f7f9fc]">{[r.byKind, "Completes", "Rejected", "Revenue", "Supplier Cost", "Gross Margin", "Margin %"].map((h, i) => <th key={h} className={`${th} ${i ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
        <tbody>{r.by.map((x) => <tr key={x.id}><td className={td}>{x.name}</td><td className={`${td} text-right`}>{n0(x.rec)}</td><td className={`${td} text-right`}>{n0(x.rej)}</td><td className={`${td} text-right`}>{money(x.rev)}</td><td className={`${td} text-right`}>{money(x.cost)}</td>
          <td className={`${td} text-right`}>{money(x.margin)}</td><td className={`${td} text-right ${x.mPct < MIN_MARGIN ? "text-[#d9534f]" : ""}`}>{x.mPct.toFixed(1)}%</td></tr>)}</tbody>
      </table></div>
    </Modal>
  );
}

/* margin % per client or supplier; red under the minimum */
export function MarginChart({ data }: { data: { name: string; pct: number }[] }) {
  const tick = { color: "#8a8b8b", font: { size: 11 } };
  return <ChartCanvas type="bar" height={Math.max(220, data.length * 28)} data={{ labels: data.map((d) => d.name), datasets: [
    { label: "Gross margin %", data: data.map((d) => d.pct), backgroundColor: data.map((d) => (d.pct < MIN_MARGIN ? "#a33b3b" : "#2a9d88")), borderRadius: 3, maxBarThickness: 16 },
  ] }} options={{ indexAxis: "y", responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${Number(c.raw).toFixed(1)}%` } } },
    scales: { x: { beginAtZero: true, grid: { color: "#eef0f2" }, ticks: { ...tick, callback: (v) => `${v}%` } }, y: { grid: { display: false }, ticks: tick } } }} />;
}
