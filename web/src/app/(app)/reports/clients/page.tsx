import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { PERIODS, loadClientReports } from "@/lib/client-reports";
import { loadSchedules } from "@/lib/report-schedules";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { BarChartBox } from "@/components/charts";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { SchedulesCard } from "../schedules-card";
import { COLORS, ClientTable, Delta, ExportButtons, OneClientChart } from "./client-table";

export const metadata: Metadata = { title: "Client Reports" };

const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const TONE: Record<string, "success" | "warning" | "info" | "neutral"> = { Live: "success", Paused: "warning", Setup: "info", Reconciliation: "info" };

/* client-reports.php: Client Reports */
export default async function ClientReports({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("reports");
  const sp = flat(await searchParams);
  const [d, schedules] = await Promise.all([loadClientReports(sp), loadSchedules("clients")]);
  const a = d.kpi.a, b = d.kpi.b, one = sp.client ? d.rows[0] : null;
  const current = Object.fromEntries(Object.entries({ period: sp.period, client: sp.client }).filter((e): e is [string, string] => !!e[1]));
  const labels = { period: { name: "Period", values: Object.fromEntries(PERIODS) }, client: { name: "Client", values: Object.fromEntries(d.opts.clients.map((o) => [o.value, o.label])) } };
  const conv = d.rows.filter((c) => c.a.rec > 0);

  return (
    <>
      <PageHeader title="Client Reports" crumbs={[{ label: "Reports" }, { label: "Client Reports" }]}
        description={`${d.label}, compared with ${d.prevLabel}. The current month is still in field and has not been reconciled.`}
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb] bg-white">
            {PERIODS.map(([v, l]) => <Link key={v} href={`/reports/clients?${qs(sp, { period: v === "month" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.period === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>
          {canDo(user.permissions, "Report.Export") && <ExportButtons rows={d.rows} label={d.label} totRev={d.tot.rev} />}
        </div>} />

      <Card className="mb-4"><FilterBar search={false} filters={[{ name: "client", label: "Client", placeholder: "All Clients", options: d.opts.clients }]} /></Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Traffic" value={Math.round(a.starts).toLocaleString("en-US")} hint={<><Delta now={a.starts} prev={b.starts} good /> vs {d.prevLabel}</>} hintTone="plain" tone="info" icon={<Icon name="fas fa-random" />} />
        <StatCard label="Completes" value={Math.round(a.rec).toLocaleString("en-US")} hint={<>{pc(a.rec, a.starts).toFixed(1)}% conversion • <Delta now={pc(a.rec, a.starts)} prev={pc(b.rec, b.starts)} good pts /></>} hintTone="plain" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Revenue" value={money(a.rev)} hint={<><Delta now={a.rev} prev={b.rev} good /> vs {d.prevLabel} • <b className={pc(a.rev - a.cost, a.rev) < 30 ? "text-[#d9534f]" : ""}>{pc(a.rev - a.cost, a.rev).toFixed(1)}%</b> margin</>} hintTone="plain" tone="warning" icon={<Icon name="fas fa-dollar-sign" />} />
        <StatCard label="Client Rejection Rate" value={`${pc(a.rej, a.rec).toFixed(1)}%`} hint={<>{Math.round(a.rej).toLocaleString("en-US")} completes rejected • <Delta now={pc(a.rej, a.rec)} prev={pc(b.rej, b.rec)} good={false} pts /> vs {d.prevLabel}</>} hintTone="plain" tone="danger" icon={<Icon name="fas fa-user-times" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-[3fr_2fr]">
        <Card><CardHeader title={one ? `${one.name}: Revenue and Rejection Rate, Last 12 Months` : "Revenue by Client, Last 12 Months"} description="The current month is to date" icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4">{one ? <OneClientChart data={d.oneTrend} color={COLORS[0]} />
            : <BarChartBox data={d.trend} x="label" stacked height={280} series={d.rows.map((c, i) => ({ key: c.name, label: c.name, color: COLORS[i % COLORS.length] }))} />}</div></Card>
        <Card><CardHeader title="Conversion and Rejection" description={`${d.label}. Conversion is completes per start; rejection is completes the client rejected.`} icon={<Icon name="fas fa-percentage" />} />
          <div className="p-4">{conv.length ? <BarChartBox data={conv.map((c) => ({ name: c.name, conv: +pc(c.a.rec, c.a.starts).toFixed(1), rej: +pc(c.a.rej, c.a.rec).toFixed(1) }))} x="name" height={280}
            series={[{ key: "conv", label: "Conversion %", color: "#2a9d88" }, { key: "rej", label: "Rejection %", color: "#a33b3b" }]} /> : <p className="py-16 text-center text-xs text-muted">No completes in this period.</p>}</div></Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Client Performance" description={`${d.label}. Change is against ${d.prevLabel}. Click a client for month-by-month detail.`} icon={<Icon name="fas fa-building" />} />
        <ClientTable rows={d.rows} tot={d.tot} label={d.label} prevLabel={d.prevLabel} />
      </Card>

      <Card className="mb-4">
        <CardHeader title={one ? `Project Performance • ${one.name}` : "Project Performance"} description="Every project to date, highest revenue first" icon={<Icon name="fas fa-project-diagram" />} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["Project", "Client", "Delivery", "Conversion", "Revenue", "Margin", "Status", "Actions"].map((c, i) => <th key={c} className={`${th} ${i > 2 && i < 6 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
            <tbody>
              {d.projects.map((p) => { const del = pc(p.completes, p.required); return (
                <tr key={p.id}>
                  <td className={td}><div className="font-semibold text-primary">{p.name}</div><div className="text-[11px] text-[#8d95a7]">{p.code}</div></td>
                  <td className={td}>{p.client}</td>
                  <td className={`${td} min-w-[150px]`}><b>{p.completes.toLocaleString("en-US")}</b> / {p.required.toLocaleString("en-US")} <span className="text-[11px] text-[#8d95a7]">({del.toFixed(0)}%)</span>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#eef1f5]"><div className="h-full bg-[#2a9d88]" style={{ width: `${Math.min(100, del)}%` }} /></div></td>
                  <td className={`${td} text-right`}>{p.starts ? `${pc(p.fieldCompletes, p.starts).toFixed(1)}%` : "—"}</td>
                  <td className={`${td} text-right`}><b>{money(p.revenue)}</b><div className="text-[11px] text-[#8d95a7]">of {money(p.estimated)} estimated</div></td>
                  <td className={`${td} text-right ${p.margin != null && p.margin < 30 ? "text-[#d9534f]" : ""}`}>{p.margin == null ? "—" : `${p.margin.toFixed(1)}%`}</td>
                  <td className={td}><Badge tone={TONE[p.status] ?? "neutral"}>{p.status}</Badge></td>
                  <td className={td}><Link href={`/reports/projects?q=${p.code}`} title="Open in Project Reports" className="inline-flex size-[29px] items-center justify-center rounded-[5px] border border-[#e1e3e7] bg-white text-primary hover:bg-[#f7f9fc]"><Icon name="fas fa-eye" /></Link></td>
                </tr>); })}
              {!d.projects.length && <tr><td colSpan={8} className="py-10 text-center text-muted">No projects.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <SchedulesCard page="clients" schedules={schedules} today={new Date().toISOString().slice(0, 10)} current={current} labels={labels} canEdit={canDo(user.permissions, "Report.Export")} />
    </>
  );
}
