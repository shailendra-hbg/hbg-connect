import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { EXEC_RANGES, loadExecutiveReport } from "@/lib/executive-reports";
import { MIN_MARGIN, monthLabel } from "@/lib/finance-dashboard";
import { loadSchedules } from "@/lib/report-schedules";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { BarChartBox } from "@/components/charts";
import { Icon } from "@/components/ui/icon";
import { FinanceTrendChart } from "../../finance/finance-charts";
import { SchedulesCard } from "../schedules-card";
import { ExportRows } from "./export-rows";

export const metadata: Metadata = { title: "Executive Reports" };

const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";

function Delta({ now, prev, good = true, pts }: { now: number; prev: number; good?: boolean; pts?: boolean }) {
  if (!prev && !pts) return <span className="text-[#8d95a7]">no earlier data</span>;
  const d = pts ? now - prev : ((now - prev) / prev) * 100;
  if (Math.abs(d) < (pts ? 0.05 : 0.5)) return <span className="text-[#8d95a7]">no change</span>;
  return <span className={(d > 0) === good ? "text-[#2a9d88]" : "text-[#d9534f]"}>{d > 0 ? "+" : ""}{d.toFixed(1)}{pts ? " pts" : "%"}</span>;
}

/* PRD 11.15 Executive Reports: revenue, margin, growth, volume and quality */
export default async function ExecutiveReports({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("reports");
  const sp = flat(await searchParams);
  const [d, schedules] = await Promise.all([loadExecutiveReport(sp), loadSchedules("executive")]);
  const a = d.a, b = d.b, cmp = d.hasPrev;
  const head = ["Month", "Traffic", "Starts", "Completes", "Conversion %", "Revenue (USD)", "Revenue Growth %", "Supplier Cost (USD)", "Gross Margin (USD)", "Margin %", "Client Rejection %", "Fraud %", "Clients", "Suppliers"];
  const rows = d.months.map((m, i) => { const prev = d.months[i + 1]; return [m.month, m.traffic, m.starts, m.rec, +pc(m.rec, m.starts).toFixed(1), +m.rev.toFixed(2), prev?.rev ? +(((m.rev - prev.rev) / prev.rev) * 100).toFixed(1) : "", +m.cost.toFixed(2), +(m.rev - m.cost).toFixed(2), +pc(m.rev - m.cost, m.rev).toFixed(1), +pc(m.rej, m.rec).toFixed(1), +pc(m.fraud, m.starts).toFixed(2), m.clients, m.suppliers]; });

  return (
    <>
      <PageHeader title="Executive Reports" crumbs={[{ label: "Reports" }, { label: "Executive Reports" }]}
        description={`Revenue, margin, growth, volume and quality, month by month. ${d.label}${cmp ? `, compared with ${d.prevLabel}` : ""}. The current month is to date and not reconciled. Amounts in USD.`}
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb] bg-white">
            {EXEC_RANGES.map(([v, l]) => <Link key={v} href={`/reports/executive${v === "12m" ? "" : `?range=${v}`}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.range === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>
          {canDo(user.permissions, "Report.Export") && <ExportRows head={head} rows={rows} name="executive-report" />}
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue" value={money(a.rev)} hint={cmp ? <><Delta now={a.rev} prev={b.rev} /> vs {d.prevLabel}</> : "no earlier period in the data"} hintTone="plain" tone="success" icon={<Icon name="fas fa-dollar-sign" />} />
        <StatCard label="Gross Margin" value={money(a.rev - a.cost)} hint={<><span className={pc(a.rev - a.cost, a.rev) < MIN_MARGIN ? "text-[#d9534f]" : ""}>{pc(a.rev - a.cost, a.rev).toFixed(1)}%</span>{cmp && <> • <Delta now={pc(a.rev - a.cost, a.rev)} prev={pc(b.rev - b.cost, b.rev)} pts /></>}</>} hintTone="plain" tone="info" icon={<Icon name="fas fa-percentage" />} />
        <StatCard label="Growth" value={d.mom == null ? "—" : `${d.mom > 0 ? "+" : ""}${d.mom.toFixed(1)}%`} hint={d.lastFull ? `revenue, ${monthLabel(d.lastFull, true)} against the month before` : "needs two full months"} hintTone="plain" tone={d.mom != null && d.mom < 0 ? "danger" : "success"} icon={<Icon name="fas fa-chart-line" />} />
        <StatCard label="Volume" value={n0(a.rec)} hint={<>completes • {pc(a.rec, a.starts).toFixed(1)}% conversion{cmp && <> • <Delta now={a.rec} prev={b.rec} /></>}</>} hintTone="plain" tone="warning" icon={<Icon name="fas fa-check-circle" />} />
      </div>
      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Client Rejection" value={`${pc(a.rej, a.rec).toFixed(1)}%`} hint={<>{n0(a.rej)} completes rejected{cmp && <> • <Delta now={pc(a.rej, a.rec)} prev={pc(b.rej, b.rec)} good={false} pts /></>}</>} hintTone="plain" tone="danger" icon={<Icon name="fas fa-user-times" />} />
        <StatCard label="Fraud" value={`${pc(a.fraud, a.starts).toFixed(2)}%`} hint="of starts flagged as fraud" hintTone="plain" tone="danger" icon={<Icon name="fas fa-user-secret" />} />
        <StatCard label="Traffic" value={n0(a.traffic)} hint={<>{n0(a.starts)} starts{cmp && <> • <Delta now={a.traffic} prev={b.traffic} /></>}</>} hintTone="plain" tone="info" icon={<Icon name="fas fa-random" />} />
        <StatCard label="Top 5 Clients" value={`${d.topShare.toFixed(0)}%`} hint="of revenue in the period" hintTone="plain" tone="info" icon={<Icon name="fas fa-building" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-2">
        <Card><CardHeader title="Revenue, Cost and Margin" description="By month; the line is gross margin %" icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4"><FinanceTrendChart rows={d.chart} highlight={d.highlight} minMargin={MIN_MARGIN} /></div></Card>
        <Card><CardHeader title="Volume" description="Starts and completes by month" icon={<Icon name="fas fa-chart-area" />} />
          <div className="p-4"><BarChartBox data={d.chart.map((c) => ({ label: c.label, traffic: c.traffic, completes: c.completes }))} x="label" height={280} series={[{ key: "traffic", label: "Starts", color: "#3f4bb0" }, { key: "completes", label: "Completes", color: "#2a9d88" }]} /></div></Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Month by Month" description="Growth is against the month before" icon={<Icon name="fas fa-table" />} />
        <div className="overflow-x-auto"><table className="w-full min-w-[1100px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Month", "Traffic", "Completes", "Revenue", "Growth", "Cost", "Margin", "Rejection", "Fraud", "Clients", "Suppliers"].map((c, i) => <th key={c} className={`${th} ${i ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
          <tbody>{d.months.map((m, i) => { const prev = d.months[i + 1], partial = m.label.includes("to date"), g = !partial && prev?.rev ? ((m.rev - prev.rev) / prev.rev) * 100 : null, mp = pc(m.rev - m.cost, m.rev); return (
            <tr key={m.month}><td className={`${td} font-semibold text-primary`}>{m.label}</td>
              <td className={`${td} text-right`}>{n0(m.traffic)}<div className={sub}>{n0(m.starts)} starts</div></td>
              <td className={`${td} text-right`}>{n0(m.rec)}<div className={sub}>{pc(m.rec, m.starts).toFixed(1)}%</div></td>
              <td className={`${td} text-right font-semibold`}>{money(m.rev)}</td>
              <td className={`${td} text-right ${g == null ? "text-[#8d95a7]" : g < 0 ? "text-[#d9534f]" : "text-[#2a9d88]"}`}>{g == null ? (partial ? "to date" : "—") : `${g > 0 ? "+" : ""}${g.toFixed(1)}%`}</td>
              <td className={`${td} text-right`}>{money(m.cost)}</td>
              <td className={`${td} text-right`}>{money(m.rev - m.cost)}<div className={mp < MIN_MARGIN ? "text-[11px] text-[#d9534f]" : sub}>{mp.toFixed(1)}%</div></td>
              <td className={`${td} text-right`}>{pc(m.rej, m.rec).toFixed(1)}%</td><td className={`${td} text-right`}>{pc(m.fraud, m.starts).toFixed(2)}%</td>
              <td className={`${td} text-right`}>{m.clients}</td><td className={`${td} text-right`}>{m.suppliers}</td></tr>); })}</tbody>
          <tfoot className="font-semibold"><tr className="bg-[#f7f9fc]"><td className={td}>Total</td><td className={`${td} text-right`}>{n0(a.traffic)}</td><td className={`${td} text-right`}>{n0(a.rec)}</td><td className={`${td} text-right`}>{money(a.rev)}</td><td className={td} />
            <td className={`${td} text-right`}>{money(a.cost)}</td><td className={`${td} text-right`}>{money(a.rev - a.cost)}</td><td className={`${td} text-right`}>{pc(a.rej, a.rec).toFixed(1)}%</td><td className={`${td} text-right`}>{pc(a.fraud, a.starts).toFixed(2)}%</td><td className={td} colSpan={2} /></tr></tfoot>
        </table></div>
      </Card>

      <Card className="mb-4"><CardHeader title="Revenue Concentration" description="The five largest clients in the period" icon={<Icon name="fas fa-building" />} actions={<Link href="/reports/clients" className="text-xs font-semibold text-primary hover:text-gold">Client Reports</Link>} />
        <ul className="space-y-2 p-4 text-xs">{d.top.map((c) => <li key={c.name}><div className="flex justify-between"><span>{c.name}</span><span className="font-semibold text-primary">{money(c.rev)} <span className="font-normal text-[#8d95a7]">{c.share.toFixed(1)}%</span></span></div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#eef1f5]"><div className="h-full bg-primary" style={{ width: `${c.share}%` }} /></div></li>)}</ul></Card>

      <SchedulesCard page="executive" schedules={schedules} today={new Date().toISOString().slice(0, 10)} current={Object.fromEntries(Object.entries({ range: sp.range }).filter((e): e is [string, string] => !!e[1]))}
        labels={{ range: { name: "Range", values: Object.fromEntries(EXEC_RANGES) } }} canEdit={canDo(user.permissions, "Report.Export")} />
    </>
  );
}
