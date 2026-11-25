"use client";

/* survey-performance.php: Supplier / Date Range filters, Export CSV, 8 KPIs, Daily Starts and Completes,
   Outcomes, Completes vs Target Pace, Bid vs Actual, Supplier Performance, Quality Terminations and
   Daily Breakdown. The date range narrows the daily charts and table; totals cover the whole field period. */

import { useState } from "react";
import Link from "next/link";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { StatCard } from "@/components/stat-card";
import { LineChartBox } from "@/components/charts";
import { cn } from "@/lib/utils";

type Survey = { id: number; code: string; name: string; cpi: number; ir: number; loi: number; required: number; start: string | null; end: string | null };
type Row = {
  day: string; supplierId: number; name: string; code: string; starts: number; completes: number; terminates: number; quotaFull: number;
  quality: number; reasons: number[]; loiMinutes: number; cost: number; revenue: number;
};

const QUALITY_REASONS = ["Speeder", "Straightliner", "Duplicate", "Geo mismatch", "Fraud score"];
const RANGES = [["all", "Whole field period"], ["14", "Last 14 days"], ["7", "Last 7 days"]] as const;
const num = (v: number) => Math.round(v).toLocaleString();
const money = (v: number, dp = 2) => `$${v.toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;
const pct = (a: number, b: number, dp = 1) => (b ? `${((a / b) * 100).toFixed(dp)}%` : "—");
const dayLabel = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const daysBetween = (a: string, b: string) => Math.round((new Date(`${b}T00:00:00`).getTime() - new Date(`${a}T00:00:00`).getTime()) / 86_400_000);
const th = "px-3 py-2 text-[11px] font-semibold text-[#7b8497]";

function ShareBar({ p, color = "#3f4bb0" }: { p: number; color?: string }) {
  return <div className="flex items-center gap-2"><div className="h-1.5 min-w-16 flex-1 rounded-full bg-[#eef1f5]"><div className="h-full rounded-full" style={{ width: `${Math.min(100, p)}%`, background: color }} /></div><span className="w-11 text-right text-[11px]">{p.toFixed(1)}%</span></div>;
}

type Totals = { starts: number; completes: number; terminates: number; quotaFull: number; quality: number; loiMinutes: number; cost: number; revenue: number; reasons: number[] };
const total = (rows: Row[]): Totals => rows.reduce((t, r) => ({
  starts: t.starts + r.starts, completes: t.completes + r.completes, terminates: t.terminates + r.terminates, quotaFull: t.quotaFull + r.quotaFull, quality: t.quality + r.quality,
  loiMinutes: t.loiMinutes + r.loiMinutes, cost: t.cost + r.cost, revenue: t.revenue + r.revenue, reasons: t.reasons.map((v, i) => v + r.reasons[i]),
}), { starts: 0, completes: 0, terminates: 0, quotaFull: 0, quality: 0, loiMinutes: 0, cost: 0, revenue: 0, reasons: QUALITY_REASONS.map(() => 0) });

export function PerformanceView({ survey: S, cpiOf, rows }: { survey: Survey; cpiOf: Record<number, number>; rows: Row[] }) {
  const [supplier, setSupplier] = useState("");
  const [range, setRange] = useState("all");
  const supList = [...new Map(rows.map((r) => [r.supplierId, { id: r.supplierId, name: r.name, code: r.code }])).values()];
  const allDays = [...new Set(rows.map((r) => r.day))].sort();

  if (!rows.length) {
    return <Card><div className="flex flex-col items-center gap-2 p-10 text-center text-xs text-muted"><Icon name="fas fa-chart-line" className="text-2xl" />This survey has not started fieldwork yet. Performance shows here once suppliers send traffic{S.start ? ` (field start ${dayLabel(S.start)}).` : "."}</div></Card>;
  }

  const sel = supplier ? rows.filter((r) => r.supplierId === Number(supplier)) : rows;
  const selSup = supList.find((s) => s.id === Number(supplier));
  const v = total(sel), all = total(rows);
  const loi = v.completes ? v.loiMinutes / v.completes : 0;
  const actualIr = v.completes + v.terminates ? (v.completes / (v.completes + v.terminates)) * 100 : null;
  const conv = v.starts ? (v.completes / v.starts) * 100 : null;
  const margin = v.revenue - v.cost;
  const dropout = Math.max(0, v.starts - v.completes - v.terminates - v.quotaFull - v.quality);
  const outcomes: [string, number][] = [["Complete", v.completes], ["Terminate", v.terminates], ["Quota Full", v.quotaFull], ["Quality Term", v.quality], ["Dropout", dropout]];

  /* daily series: the range only narrows the charts and the breakdown */
  const days = range === "all" ? allDays : allDays.slice(-Number(range));
  const byDay = days.map((d) => ({ day: d, ...total(sel.filter((r) => r.day === d)) }));
  const cumBase = total(sel.filter((r) => r.day < days[0])).completes;
  const required = selSup ? Math.round(S.required * (all.completes ? v.completes / all.completes : 0)) : S.required;
  const fieldStart = S.start ?? allDays[0], fieldEnd = S.end ?? allDays.at(-1)!, fieldLen = daysBetween(fieldStart, fieldEnd) + 1;
  let cum = cumBase;
  const pace = byDay.map((d) => ({ label: dayLabel(d.day), cum: (cum += d.completes), pace: Math.max(0, Math.round((required * Math.min(fieldLen, daysBetween(fieldStart, d.day) + 1)) / fieldLen)) }));
  const behind = pace.length ? pace.at(-1)!.pace - pace.at(-1)!.cum : 0;

  /* bid vs actual */
  const bench = (label: string, bid: number, act: number | null, unit: string, higherIsBetter: boolean) => {
    if (act == null || Number.isNaN(act)) return { label, bid: `${bid}${unit}`, act: "—", delta: "no data", tone: "flat" };
    const rel = bid ? ((act - bid) / bid) * 100 : 0, good = higherIsBetter ? act >= bid : act <= bid;
    return { label, bid: `${bid}${unit}`, act: `${act.toFixed(1)}${unit}`, delta: `${act > bid ? "+" : ""}${rel.toFixed(0)}%`, tone: Math.abs(rel) < 5 ? "flat" : good ? "good" : "bad" };
  };
  const expConv = +(S.ir * 0.82).toFixed(1);
  const benchRows = [bench("Incidence rate", S.ir, actualIr, "%", true), bench("Length of interview", S.loi, loi || null, " min", false), bench("Conversion", expConv, conv, "%", true)];
  const notes = [
    ...(actualIr != null && actualIr < S.ir * 0.85 ? ["IR is more than 15% below bid. Consider a CPI change request with the client."] : []),
    ...(loi && loi > S.loi * 1.2 ? ["LOI is more than 20% over bid."] : []),
  ];

  /* suppliers */
  const supRows = (selSup ? [selSup] : supList).map((s) => {
    const t = total(rows.filter((r) => r.supplierId === s.id));
    return { ...s, ...t, loi: t.completes ? t.loiMinutes / t.completes : 0, cpi: cpiOf[s.id] ?? (t.completes ? t.cost / t.completes : 0) };
  });

  const exportCsv = () => {
    const cell = (x: unknown) => { const s = String(x ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const lines: unknown[][] = [["Survey", S.code, S.name], [], ["Supplier ID", "Supplier", "Starts", "Completes", "Conversion %", "Median LOI", "Quality Terms", "Supplier CPI", "Cost", "Revenue"],
      ...supRows.map((s) => [s.code, s.name, s.starts, s.completes, s.starts ? ((s.completes / s.starts) * 100).toFixed(1) : "", s.loi ? s.loi.toFixed(1) : "", s.quality, s.cpi.toFixed(2), s.cost.toFixed(2), s.revenue.toFixed(2)]),
      [], ["Date", "Starts", "Completes"], ...byDay.map((d) => [d.day, d.starts, d.completes])];
    const url = URL.createObjectURL(new Blob([lines.map((l) => l.map(cell).join(",")).join("\n")], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: `${S.code}-performance.csv` }).click();
    URL.revokeObjectURL(url);
  };

  const parts = [...(selSup ? [selSup.name] : []), ...(range !== "all" ? [`daily charts show the last ${range} days`] : [])];
  const table = (head: string[], body: React.ReactNode, foot?: React.ReactNode, right: number[] = []) => (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead className="bg-[#f7f9fc]"><tr>{head.map((h, i) => <th key={h} className={cn(th, right.includes(i) ? "text-right" : "text-left")}>{h}</th>)}</tr></thead>
        <tbody className="[&_td]:border-t [&_td]:border-[#eef1f5] [&_td]:px-3 [&_td]:py-2">{body}</tbody>
        {foot && <tfoot className="bg-[#f7f9fc] font-semibold [&_td]:px-3 [&_td]:py-2">{foot}</tfoot>}
      </table>
    </div>
  );

  return (
    <>
      <Card className="mb-4">
        <div className="flex flex-wrap items-end gap-3 p-4">
          <label className="text-[12px] font-semibold text-heading">Supplier
            <Select className="mt-1 h-8 w-56 text-xs" value={supplier} onChange={(e) => setSupplier(e.target.value)}>
              <option value="">All suppliers</option>{supList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select></label>
          <label className="text-[12px] font-semibold text-heading">Date Range
            <Select className="mt-1 h-8 w-48 text-xs" value={range} onChange={(e) => setRange(e.target.value)}>{RANGES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></label>
          <Button type="button" variant="light" size="sm" onClick={() => { setSupplier(""); setRange("all"); }}><Icon name="fas fa-undo" className="mr-1" />Reset</Button>
          <span className="text-[11px] text-muted">{parts.length ? `Showing ${parts.join(", ")}` : "Showing all suppliers to date"}</span>
          <Button type="button" size="sm" className="ml-auto" onClick={exportCsv}><Icon name="fas fa-file-csv" className="mr-1" />Export CSV</Button>
        </div>
      </Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Starts" value={num(v.starts)} hint="all entries to date" hintTone="plain" tone="primary" icon={<Icon name="fas fa-sign-in-alt" />} />
        <StatCard label="Completes" value={num(v.completes)} hintTone="plain" tone="success" icon={<Icon name="fas fa-check" />}
          hint={selSup ? `${pct(v.completes, all.completes, 0)} of survey completes` : `${pct(v.completes, S.required, 0)} of ${num(S.required)} target`} />
        <StatCard label="Conversion" value={pct(v.completes, v.starts)} hint="completes / starts" hintTone="plain" tone="info" icon={<Icon name="fas fa-random" />} />
        <StatCard label="Actual IR" value={actualIr == null ? "—" : `${actualIr.toFixed(1)}%`} hint={`bid ${S.ir}%`} hintTone="plain" tone="purple" icon={<Icon name="fas fa-bullseye" />} />
        <StatCard label="Median LOI" value={loi ? `${loi.toFixed(1)} min` : "—"} hint={`bid ${S.loi} min`} hintTone="plain" tone="warning" icon={<Icon name="far fa-clock" />} />
        <StatCard label="Quality Terms" value={num(v.quality)} hint={v.starts ? `${pct(v.quality, v.starts)} of starts` : "—"} hintTone="plain" tone="danger" icon={<Icon name="fas fa-shield-alt" />} />
        <StatCard label="Revenue" value={money(v.revenue, 0)} hint={`${money(S.cpi)} client CPI`} hintTone="plain" tone="success" icon={<Icon name="fas fa-dollar-sign" />} />
        <StatCard label="Margin" value={money(margin, 0)} hint={v.revenue ? `${pct(margin, v.revenue)} · cost ${money(v.cost, 0)}` : "no completes yet"} hintTone="plain" tone="navy" icon={<Icon name="fas fa-percentage" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Daily Starts and Completes" description={`${dayLabel(days[0])} to ${dayLabel(days.at(-1)!)}${selSup ? ` · ${selSup.name}` : ""}`} />
          <div className="p-4"><LineChartBox data={byDay.map((d) => ({ label: dayLabel(d.day), starts: d.starts, completes: d.completes }))} x="label" height={250}
            series={[{ key: "starts", label: "Starts", color: "#3f4bb0" }, { key: "completes", label: "Completes", color: "#2a9d88" }]} /></div>
        </Card>
        <Card>
          <CardHeader title="Outcomes" description="Share of starts, by HBG status" />
          {table(["Status", "Count", "Share"], outcomes.map(([k, c]) => <tr key={k}><td>{k}</td><td className="text-right">{num(c)}</td><td><ShareBar p={v.starts ? (c / v.starts) * 100 : 0} /></td></tr>), undefined, [1])}
        </Card>
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Completes vs Target Pace" description={`${behind > 0 ? `${num(behind)} completes behind even pace` : `${num(-behind)} completes ahead of even pace`} for ${num(required)} completes by ${dayLabel(fieldEnd)}`} />
          <div className="p-4"><LineChartBox data={pace} x="label" height={250}
            series={[{ key: "cum", label: "Cumulative completes", color: "#2a9d88" }, { key: "pace", label: "Even pace to target", color: "#8a8b8b", dash: [5, 4] }]} /></div>
        </Card>
        <Card>
          <CardHeader title="Bid vs Actual" description="What the client was quoted against what fieldwork shows" />
          {table(["Metric", "Bid", "Actual", ""], benchRows.map((b) => (
            <tr key={b.label}><td>{b.label}</td><td className="text-right">{b.bid}</td><td className="text-right">{b.act}</td>
              <td className="text-right"><span className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold", { good: "bg-[#e9f8f1] text-[#17815b]", bad: "bg-[#fdecec] text-[#c44242]", flat: "bg-[#eef1f5] text-[#687187]" }[b.tone])}>{b.delta}</span></td></tr>
          )), undefined, [1, 2, 3])}
          <p className="px-4 pb-4 pt-2 text-[11px] text-muted">{notes.length ? <><Icon name="fas fa-exclamation-triangle" className="mr-1 text-[#e3b10e]" />{notes.join(" ")}</> : "Expected conversion assumes 82% of qualified starts complete."}</p>
        </Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Supplier Performance" description="Traffic, quality and commercials per supplier"
          actions={<Link href={`/surveys/${S.id}/suppliers`} className="rounded-md border border-[#dce3eb] px-2.5 py-1 text-[11px] text-[#657087] hover:text-primary"><Icon name="fas fa-user-check" className="mr-1" />Supplier Eligibility</Link>} />
        {table(["Supplier", "Starts", "Completes", "Conversion", "Median LOI", "Quality Terms", "Supplier CPI", "Cost", "Revenue", "Margin", "Share of Completes"], supRows.map((s) => {
          const qr = s.starts ? (s.quality / s.starts) * 100 : 0, m = s.revenue - s.cost;
          return (
            <tr key={s.id}>
              <td><Link href={`/suppliers/${s.id}`} className="font-semibold text-primary hover:text-gold">{s.name}</Link><div className="text-[11px] text-[#8d95a7]">{s.code}</div></td>
              <td className="text-right">{num(s.starts)}</td><td className="text-right">{num(s.completes)}</td><td className="text-right">{pct(s.completes, s.starts)}</td>
              <td className="text-right">{s.loi ? `${s.loi.toFixed(1)} min` : "—"}</td>
              <td className="text-right"><span className={cn(qr > 3 && "font-semibold text-[#c44242]")}>{num(s.quality)}</span><div className="text-[11px] text-[#8d95a7]">{s.starts ? `${qr.toFixed(1)}%` : "—"}</div></td>
              <td className="text-right">{money(s.cpi)}</td><td className="text-right">{money(s.cost, 0)}</td><td className="text-right">{money(s.revenue, 0)}</td>
              <td className={cn("text-right", m > 0 ? "text-[#28a745]" : "text-muted")}>{s.completes ? pct(m, s.revenue) : "—"}</td>
              <td><ShareBar p={all.completes ? (s.completes / all.completes) * 100 : 0} /></td>
            </tr>
          );
        }), supRows.length > 1 && (
          <tr><td>Total</td><td className="text-right">{num(v.starts)}</td><td className="text-right">{num(v.completes)}</td><td className="text-right">{pct(v.completes, v.starts)}</td><td />
            <td className="text-right">{num(v.quality)}</td><td className="text-right">{v.completes ? money(v.cost / v.completes) : "—"}</td><td className="text-right">{money(v.cost, 0)}</td>
            <td className="text-right">{money(v.revenue, 0)}</td><td className="text-right">{v.completes ? pct(margin, v.revenue) : "—"}</td><td /></tr>
        ), [1, 2, 3, 4, 5, 6, 7, 8, 9])}
      </Card>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader title="Quality Terminations" description={`${num(v.quality)} respondents removed by HBG quality checks${selSup ? ` for ${selSup.name}` : ""}`} />
          {(() => {
            const sum = v.reasons.reduce((t, x) => t + x, 0);
            return table(["Reason", "Count", "Share"], sum ? QUALITY_REASONS.map((r, i) => <tr key={r}><td>{r}</td><td className="text-right">{num(v.reasons[i])}</td><td><ShareBar p={(v.reasons[i] / sum) * 100} /></td></tr>)
              : <tr><td colSpan={3} className="text-center text-muted">No quality terminations</td></tr>, undefined, [1]);
          })()}
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader title="Daily Breakdown" description="Newest day first" />
          <div className="max-h-[420px] overflow-y-auto">
            {table(["Date", "Starts", "Completes", "Conversion", "Revenue", "Margin"], [...byDay].reverse().map((d) => (
              <tr key={d.day}><td>{dayLabel(d.day)}</td><td className="text-right">{num(d.starts)}</td><td className="text-right">{num(d.completes)}</td><td className="text-right">{pct(d.completes, d.starts)}</td>
                <td className="text-right">{money(d.revenue, 0)}</td><td className="text-right">{money(d.revenue - d.cost, 0)}</td></tr>
            )), undefined, [1, 2, 3, 4, 5])}
          </div>
        </Card>
      </div>
    </>
  );
}
