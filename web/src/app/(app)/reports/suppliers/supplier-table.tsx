"use client";
import { useState } from "react";
import Link from "next/link";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RowMenu } from "@/components/row-menu";
import { ChartCanvas } from "@/components/charts";
import type { SAgg, SupplierReportRow } from "@/lib/supplier-reports";
import { Delta } from "../clients/client-table";

const MIN_MARGIN = 30, QUALITY_MIN = 70, FRAUD_MAX = 5;
const money = (v: number, dp = 0) => `${v < 0 ? "−" : ""}$${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;
const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);
const mLong = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const statusTone = (s: string) => (s === "Active" ? "success" : s === "Suspended" ? "danger" : "neutral") as "success" | "danger" | "neutral";

function save(rows: (string | number)[][], name: string, excel: boolean) {
  const esc = (v: string | number) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const body = excel ? `﻿<html><head><meta charset="utf-8"></head><body><table>${rows.map((r, i) => `<tr>${r.map((v) => (i ? `<td>${esc(v)}</td>` : `<th>${esc(v)}</th>`)).join("")}</tr>`).join("")}</table></body></html>`
    : rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type: excel ? "application/vnd.ms-excel" : "text/csv;charset=utf-8" }));
  a.download = `${name}.${excel ? "xls" : "csv"}`; a.click();
}
const HEAD = ["Supplier ID", "Supplier", "Period", "Traffic Sent (Starts)", "Completes", "Conversion %", "Quality Score", "Fraud %", "Rejected by Clients", "Rejection Rate %", "Payable Completes", "Cost (USD)", "Average CPI", "Margin Contribution (USD)", "Margin %", "Status"];
const rowFor = (s: SupplierReportRow, label: string) => [s.code, s.name, label, s.a.starts, s.a.rec, pc(s.a.rec, s.a.starts).toFixed(1), s.quality, s.fraud, s.a.rej, pc(s.a.rej, s.a.rec).toFixed(1), s.a.pay, s.a.cost.toFixed(2), s.a.pay ? (s.a.cost / s.a.pay).toFixed(2) : "", (s.a.rev - s.a.cost).toFixed(2), pc(s.a.rev - s.a.cost, s.a.rev).toFixed(1), s.status];
function downloadSupplier(s: SupplierReportRow, label: string) {
  save([HEAD, rowFor(s, label), [], ["Month", "Traffic", "Completes", "Conversion %", "Rejected", "Rejection Rate %", "Payable", "Cost (USD)", "Average CPI", "Margin Contribution (USD)"],
    ...s.months.map((m) => [m.month, m.starts, m.rec, pc(m.rec, m.starts).toFixed(1), m.rej, pc(m.rej, m.rec).toFixed(1), m.pay, m.cost.toFixed(2), m.pay ? (m.cost / m.pay).toFixed(2) : "", (m.rev - m.cost).toFixed(2)])], `${s.code}-supplier-report`, false);
}
export function ExportButtons({ rows, label }: { rows: SupplierReportRow[]; label: string }) {
  const data = () => [HEAD, ...rows.map((s) => rowFor(s, label))];
  return <div className="flex gap-2">
    <Button type="button" variant="light" size="sm" onClick={() => save(data(), "supplier-reports", false)}><Icon name="fas fa-file-csv" className="mr-1" />CSV</Button>
    <Button type="button" variant="light" size="sm" onClick={() => save(data(), "supplier-reports", true)}><Icon name="fas fa-file-excel" className="mr-1" />Excel</Button>
  </div>;
}

export function SupplierTable({ rows, tot, label, prevLabel }: { rows: SupplierReportRow[]; tot: SAgg; label: string; prevLabel: string }) {
  const [view, setView] = useState<SupplierReportRow | null>(null);
  const totMc = tot.rev - tot.cost;
  const s = rows.reduce((t, x) => ({ starts: t.starts + x.a.starts, rec: t.rec + x.a.rec, rej: t.rej + x.a.rej, rev: t.rev + x.a.rev, cost: t.cost + x.a.cost }), { starts: 0, rec: 0, rej: 0, rev: 0, cost: 0 });
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Supplier", "Traffic", "Completes", "Quality", "Rejected", "Cost", "Margin Contribution", "Status", "Actions"].map((c, i) => <th key={c} className={`${th} ${i > 0 && i < 7 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
          <tbody>
            {rows.map((x) => { const mc = x.a.rev - x.a.cost, m = pc(mc, x.a.rev); return (
              <tr key={x.id} className="cursor-pointer hover:bg-[#fafbfd]" onClick={(e) => { if (!(e.target as HTMLElement).closest("button,a")) setView(x); }}>
                <td className={td}><div className="font-semibold text-primary">{x.name}</div><div className={sub}>{x.code} • {x.owner}</div></td>
                <td className={`${td} text-right`}>{n0(x.a.starts)}<div className={sub}><Delta now={x.a.starts} prev={x.b.starts} good /></div></td>
                <td className={`${td} text-right`}>{n0(x.a.rec)}<div className={sub}>{pc(x.a.rec, x.a.starts).toFixed(1)}% conversion</div></td>
                <td className={`${td} text-right`}><span className={x.quality < QUALITY_MIN ? "text-[#d9534f]" : ""}>{x.quality}</span><div className={sub}><Delta now={x.quality} prev={x.q0} good pts /> • <span className={x.fraud > FRAUD_MAX ? "text-[#d9534f]" : ""}>{x.fraud.toFixed(1)}% fraud</span></div></td>
                <td className={`${td} text-right`}>{n0(x.a.rej)}<div className={sub}>{pc(x.a.rej, x.a.rec).toFixed(1)}% • <Delta now={pc(x.a.rej, x.a.rec)} prev={pc(x.b.rej, x.b.rec)} good={false} pts /></div></td>
                <td className={`${td} text-right`}><b>{money(x.a.cost)}</b><div className={sub}>CPI {money(x.a.pay ? x.a.cost / x.a.pay : 0, 2)}</div></td>
                <td className={`${td} text-right`}>{money(mc)}<div className={sub}><span className={m < MIN_MARGIN ? "text-[#d9534f]" : ""}>{m.toFixed(1)}%</span> • {pc(mc, totMc).toFixed(1)}% of total</div></td>
                <td className={td}><Badge tone={statusTone(x.status)}>{x.status}</Badge></td>
                <td className={td}><RowMenu viewHref="" items={[{ label: "Supplier Payments", href: `/finance/supplier-payments?supplier=${x.id}&status=all`, icon: "fas fa-hand-holding-usd" }, { label: "Quality", href: `/quality?supplier=${x.id}`, icon: "fas fa-shield-alt" }]}
                  actions={[{ label: "View Report", icon: "fas fa-eye", onClick: () => setView(x) }]} /></td>
              </tr>); })}
            {!rows.length && <tr><td colSpan={9} className="py-12 text-center text-muted">No supplier activity in this period.</td></tr>}
          </tbody>
          {rows.length > 0 && <tfoot className="font-semibold"><tr className="bg-[#f7f9fc]"><td className={td}>Total</td><td className={`${td} text-right`}>{n0(s.starts)}</td><td className={`${td} text-right`}>{n0(s.rec)} • {pc(s.rec, s.starts).toFixed(1)}%</td><td className={td} />
            <td className={`${td} text-right`}>{n0(s.rej)} • {pc(s.rej, s.rec).toFixed(1)}%</td><td className={`${td} text-right`}>{money(s.cost)}</td><td className={`${td} text-right`}>{money(s.rev - s.cost)} • {pc(s.rev - s.cost, s.rev).toFixed(1)}%</td><td className={td} colSpan={2} /></tr></tfoot>}
        </table>
      </div>
      {view && <SupplierView x={view} label={label} prevLabel={prevLabel} onClose={() => setView(null)} />}
    </>
  );
}

function SupplierView({ x, label, prevLabel, onClose }: { x: SupplierReportRow; label: string; prevLabel: string; onClose: () => void }) {
  const a = x.a;
  const info: [string, string][] = [["Supply Owner", x.owner], ["Payment", `Net ${x.terms}, ${x.method}`], ["Quality Score", `${x.quality} (was ${x.q0} 90 days ago)`], ["Fraud Rate", `${x.fraud.toFixed(1)}% (was ${x.f0.toFixed(1)}%)`],
    ["Cost", money(a.cost)], ["Margin Contribution", `${money(a.rev - a.cost)} (${pc(a.rev - a.cost, a.rev).toFixed(1)}%)`], ["Client Rejection", `${pc(a.rej, a.rec).toFixed(1)}%`], ["Blocked By", x.blocked.length ? x.blocked.join(", ") : "No client"]];
  return (
    <Modal open onClose={onClose} size="xl" icon={<Icon name="fas fa-truck" />} title={`${x.name} • Supplier Report`}
      footer={<><Button type="button" variant="light" className="mr-auto" onClick={() => downloadSupplier(x, label)}><Icon name="fas fa-file-download" className="mr-1" />Download</Button><Button type="button" variant="light" onClick={onClose}>Close</Button>
        <Link href={`/quality?supplier=${x.id}`} className="inline-flex h-8 items-center rounded-[7px] border border-[#dce3eb] bg-white px-3 text-xs font-semibold text-primary hover:bg-[#f7f9fc]"><Icon name="fas fa-shield-alt" className="mr-1" />Quality</Link>
        <Link href={`/finance/supplier-payments?supplier=${x.id}&status=all`} className="inline-flex h-8 items-center rounded-[7px] bg-primary px-3 text-xs font-semibold text-white hover:opacity-90"><Icon name="fas fa-hand-holding-usd" className="mr-1" />Supplier Payments</Link></>}>
      <div className="flex flex-wrap items-center gap-2"><span className={sub}>{x.code} • {label} • compared with {prevLabel}</span><Badge tone={statusTone(x.status)}>{x.status}</Badge></div>
      {x.status === "Suspended" && <div className="mt-2 rounded-md bg-[#fdecee] px-3 py-2 text-xs text-[#a3262f]">Suspended: fraud rate and quality score are outside the routing limits. Payments are on hold.</div>}
      <dl className="mt-3 grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">{info.map(([k, v]) => <div key={k} className="grid grid-cols-[130px_1fr]"><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></div>)}</dl>
      <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[860px] text-xs">
        <thead><tr className="bg-[#f7f9fc]">{["Month", "Traffic", "Completes", "Conversion", "Rejected", "Rejection Rate", "Payable", "Cost", "Average CPI", "Margin Contribution"].map((h, i) => <th key={h} className={`${th} ${i ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
        <tbody>{x.months.map((m, i) => <tr key={m.month}><td className={td}>{mLong(m.month)}{i === 0 ? " (to date)" : ""}</td><td className={`${td} text-right`}>{n0(m.starts)}</td><td className={`${td} text-right`}>{n0(m.rec)}</td><td className={`${td} text-right`}>{pc(m.rec, m.starts).toFixed(1)}%</td>
          <td className={`${td} text-right`}>{n0(m.rej)}</td><td className={`${td} text-right`}>{pc(m.rej, m.rec).toFixed(1)}%</td><td className={`${td} text-right`}>{n0(m.pay)}</td><td className={`${td} text-right`}>{money(m.cost)}</td>
          <td className={`${td} text-right`}>{m.pay ? money(m.cost / m.pay, 2) : "—"}</td><td className={`${td} text-right`}>{money(m.rev - m.cost)}</td></tr>)}</tbody>
      </table></div>
      <div className="mt-4 text-xs font-semibold text-primary">Clients, {label}</div>
      <div className="mt-1 overflow-x-auto"><table className="w-full min-w-[760px] text-xs">
        <thead><tr className="bg-[#f7f9fc]">{["Client", "Completes", "Share", "Rejected", "Rejection Rate", "Revenue", "Cost", "Margin"].map((h, i) => <th key={h} className={`${th} ${i ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
        <tbody>{x.clients.length ? x.clients.map((c) => { const m = pc(c.rev - c.cost, c.rev); return <tr key={c.id}><td className={td}>{c.name}</td><td className={`${td} text-right`}>{n0(c.rec)}</td><td className={`${td} text-right`}>{pc(c.rec, a.rec).toFixed(1)}%</td>
          <td className={`${td} text-right`}>{n0(c.rej)}</td><td className={`${td} text-right`}>{pc(c.rej, c.rec).toFixed(1)}%</td><td className={`${td} text-right`}>{money(c.rev)}</td><td className={`${td} text-right`}>{money(c.cost)}</td><td className={`${td} text-right ${m < MIN_MARGIN ? "text-[#d9534f]" : ""}`}>{m.toFixed(1)}%</td></tr>; })
          : <tr><td colSpan={8} className={`${td} text-muted`}>No completes in this period.</td></tr>}</tbody>
      </table></div>
    </Modal>
  );
}

/* one supplier: cost and margin contribution stacked, with the client rejection rate on the right axis */
export function OneSupplierChart({ data, color }: { data: { label: string; cost: number; margin: number; rate: number }[]; color: string }) {
  const tick = { color: "#8a8b8b", font: { size: 11 } };
  return <ChartCanvas type="bar" height={280} data={{ labels: data.map((d) => d.label), datasets: [
    { type: "line", label: "Rejection rate %", data: data.map((d) => d.rate), borderColor: "#a33b3b", backgroundColor: "#a33b3b", borderWidth: 2, pointRadius: 3, tension: 0.3, yAxisID: "y1", order: 1 },
    { type: "bar", label: "Supplier cost", data: data.map((d) => d.cost), backgroundColor: "#e07b39", maxBarThickness: 16, borderRadius: 5, stack: "v", yAxisID: "y", order: 2 },
    { type: "bar", label: "Margin contribution", data: data.map((d) => d.margin), backgroundColor: color, maxBarThickness: 16, borderRadius: 5, stack: "v", yAxisID: "y", order: 2 },
  ] as never }} options={{ responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false },
    plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 11 } } }, tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${c.dataset.yAxisID === "y1" ? `${Number(c.raw).toFixed(1)}%` : `$${Number(c.raw).toLocaleString("en-US")}`}` } } },
    scales: { x: { stacked: true, grid: { display: false }, ticks: tick }, y: { stacked: true, beginAtZero: true, grid: { color: "#eef0f2" }, ticks: { ...tick, callback: (v) => `$${Number(v) >= 1000 ? `${Math.round(Number(v) / 1000)}k` : v}` } }, y1: { position: "right", beginAtZero: true, grid: { display: false }, ticks: { ...tick, callback: (v) => `${v}%` } } } }} />;
}
