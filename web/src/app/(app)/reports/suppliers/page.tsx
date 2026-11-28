import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { FRAUD_MAX, PERIODS, loadSupplierReports } from "@/lib/supplier-reports";
import { loadSchedules } from "@/lib/report-schedules";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { BarChartBox } from "@/components/charts";
import { Icon } from "@/components/ui/icon";
import { SchedulesCard } from "../schedules-card";
import { COLORS, Delta } from "../clients/client-table";
import { ExportButtons, OneSupplierChart, SupplierTable } from "./supplier-table";

export const metadata: Metadata = { title: "Supplier Reports" };

const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();

/* supplier-reports.php: Supplier Reports */
export default async function SupplierReports({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("reports");
  const sp = flat(await searchParams);
  const [d, schedules] = await Promise.all([loadSupplierReports(sp), loadSchedules("suppliers")]);
  const a = d.kpi.a, b = d.kpi.b, one = sp.supplier ? d.rows[0] : null;
  const current = Object.fromEntries(Object.entries({ period: sp.period, supplier: sp.supplier }).filter((e): e is [string, string] => !!e[1]));
  const labels = { period: { name: "Period", values: Object.fromEntries(PERIODS) }, supplier: { name: "Supplier", values: Object.fromEntries(d.opts.suppliers.map((o) => [o.value, o.label])) } };
  const qual = d.rows.filter((s) => s.a.rec > 0 || s.fraud);

  return (
    <>
      <PageHeader title="Supplier Reports" crumbs={[{ label: "Reports" }, { label: "Supplier Reports" }]}
        description={`Traffic, completes, conversion, quality, cost and margin contribution for each supplier. ${d.label}, compared with ${d.prevLabel}. Amounts in USD.`}
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb] bg-white">
            {PERIODS.map(([v, l]) => <Link key={v} href={`/reports/suppliers?${qs(sp, { period: v === "month" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.period === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>
          {canDo(user.permissions, "Report.Export") && <ExportButtons rows={d.rows} label={d.label} />}
        </div>} />

      <Card className="mb-4"><FilterBar search={false} filters={[{ name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers }]} /></Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Traffic Sent" value={Math.round(a.starts).toLocaleString("en-US")} hint={<><Delta now={a.starts} prev={b.starts} good /> vs {d.prevLabel}</>} hintTone="plain" tone="info" icon={<Icon name="fas fa-random" />} />
        <StatCard label="Completes" value={Math.round(a.rec).toLocaleString("en-US")} hint={<>{pc(a.rec, a.starts).toFixed(1)}% conversion • <Delta now={pc(a.rec, a.starts)} prev={pc(b.rec, b.starts)} good pts /></>} hintTone="plain" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Supplier Cost" value={money(a.cost)} hint={`${pc(a.cost, a.rev).toFixed(1)}% of revenue • ${money(a.rev - a.cost)} margin contribution`} hintTone="plain" tone="warning" icon={<Icon name="fas fa-truck-loading" />} />
        <StatCard label="Client Rejection Rate" value={`${pc(a.rej, a.rec).toFixed(1)}%`} hint={<>{Math.round(a.rej).toLocaleString("en-US")} rejected by clients • <Delta now={pc(a.rej, a.rec)} prev={pc(b.rej, b.rec)} good={false} pts /> vs {d.prevLabel}</>} hintTone="plain" tone="danger" icon={<Icon name="fas fa-user-times" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-[3fr_2fr]">
        <Card><CardHeader title={one ? `${one.name}: Cost, Margin Contribution and Rejection, Last 12 Months` : "Margin Contribution by Supplier, Last 12 Months"} description="Client revenue less supplier cost on each supplier's completes. The current month is to date." icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4">{one ? <OneSupplierChart data={d.oneTrend} color={COLORS[1]} />
            : <BarChartBox data={d.trend} x="label" stacked height={280} series={d.rows.map((s, i) => ({ key: s.name, label: s.name, color: COLORS[i % COLORS.length] }))} />}</div></Card>
        <Card><CardHeader title="Quality Signals" description={`Client rejection for ${d.label}; fraud rate over the last 90 days. Fraud above ${FRAUD_MAX}% blocks routing.`} icon={<Icon name="fas fa-shield-alt" />} />
          <div className="p-4">{qual.length ? <BarChartBox data={qual.map((s) => ({ name: s.name, rej: +pc(s.a.rej, s.a.rec).toFixed(1), fraud: s.fraud }))} x="name" height={280}
            series={[{ key: "rej", label: "Client rejection %", color: "#e07b39" }, { key: "fraud", label: "Fraud %", color: "#a33b3b" }]} /> : <p className="py-16 text-center text-xs text-muted">No supplier activity.</p>}</div></Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Supplier Performance" description={`${d.label}. Change is against ${d.prevLabel}. Click a supplier for month-by-month detail.`} icon={<Icon name="fas fa-truck" />} />
        <SupplierTable rows={d.rows} tot={d.tot} label={d.label} prevLabel={d.prevLabel} />
      </Card>

      <SchedulesCard page="suppliers" schedules={schedules} today={new Date().toISOString().slice(0, 10)} current={current} labels={labels} canEdit={canDo(user.permissions, "Report.Export")} />
    </>
  );
}
