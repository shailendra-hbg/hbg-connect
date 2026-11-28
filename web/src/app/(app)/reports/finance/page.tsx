import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { MIN_MARGIN, PERIODS, RECON_ORDER, VIEWS, loadFinanceReports } from "@/lib/finance-reports";
import { loadSchedules } from "@/lib/report-schedules";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { FinanceTrendChart } from "../../finance/finance-charts";
import { SchedulesCard } from "../schedules-card";
import { Delta } from "../clients/client-table";
import { ExportButtons, FinanceTable, MarginChart, RECON } from "./finance-table";

export const metadata: Metadata = { title: "Finance Reports" };

const money = (v: number) => `${v < 0 ? "−" : ""}$${Math.round(Math.abs(v)).toLocaleString("en-US")}`;
const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);
const mLong = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";

/* finance-reports.php: Finance Reports */
export default async function FinanceReports({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("reports");
  const sp = flat(await searchParams);
  const [d, schedules] = await Promise.all([loadFinanceReports(sp), loadSchedules("finance")]);
  const a = d.a, b = d.b, viewName = VIEWS.find(([v]) => v === d.view)![1];
  const open = RECON_ORDER.filter((s) => s !== "Reconciled" && a.status[s]).map((s) => `${money(a.status[s])} ${s.toLowerCase()}`);
  const narrow = [sp.client ? d.opts.clients.find((o) => o.value === sp.client)?.label : null, sp.supplier ? d.opts.suppliers.find((o) => o.value === sp.supplier)?.label : null].filter((x): x is string => !!x);
  const current = Object.fromEntries(Object.entries({ period: sp.period, view: sp.view, client: sp.client, supplier: sp.supplier }).filter((e): e is [string, string] => !!e[1]));
  const labels = { period: { name: "Period", values: Object.fromEntries(PERIODS) }, view: { name: "View", values: Object.fromEntries(VIEWS.map(([v, l]) => [v, `By ${l}`])) },
    client: { name: "Client", values: Object.fromEntries(d.opts.clients.map((o) => [o.value, o.label])) }, supplier: { name: "Supplier", values: Object.fromEntries(d.opts.suppliers.map((o) => [o.value, o.label])) } };

  return (
    <>
      <PageHeader title="Finance Reports" crumbs={[{ label: "Reports" }, { label: "Finance Reports" }]}
        description={`Revenue, supplier cost and gross margin from reconciliation, by client, supplier or month. ${d.label}, compared with ${d.prevLabel}. The current month is still in field. Amounts in USD.`}
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb] bg-white">
            {PERIODS.map(([v, l]) => <Link key={v} href={`/reports/finance?${qs(sp, { period: v === "month" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.period === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>
          {canDo(user.permissions, "Report.Export") && <ExportButtons rows={d.rows} label={d.label} viewName={viewName} />}
        </div>} />

      <Card className="mb-4"><FilterBar search={false} filters={[
        { name: "view", label: "View", placeholder: "By Client", options: VIEWS.filter(([v]) => v !== "client").map(([v, l]) => ({ value: v, label: `By ${l}` })) },
        { name: "client", label: "Client", placeholder: "All Clients", options: d.opts.clients },
        { name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers },
      ]} /></Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue" value={money(a.rev)} hint={<><Delta now={a.rev} prev={b.rev} good /> vs {d.prevLabel}</>} hintTone="plain" tone="success" icon={<Icon name="fas fa-dollar-sign" />} />
        <StatCard label="Supplier Cost" value={money(a.cost)} hint={<>{pc(a.cost, a.rev).toFixed(1)}% of revenue • <Delta now={a.cost} prev={b.cost} good={false} /></>} hintTone="plain" tone="warning" icon={<Icon name="fas fa-truck-loading" />} />
        <StatCard label="Gross Margin" value={money(a.margin)} hint={<><span className={a.mPct < MIN_MARGIN ? "text-[#d9534f]" : ""}>{a.mPct.toFixed(1)}% margin</span> • <Delta now={a.mPct} prev={b.mPct} good pts /></>} hintTone="plain" tone="info" icon={<Icon name="fas fa-percentage" />} />
        <StatCard label="Revenue Reconciled" value={`${pc(a.recRev, a.rev).toFixed(0)}%`} hint={open.length ? open.join(" • ") : "all reconciled"} hintTone="plain" tone="info" icon={<Icon name="fas fa-balance-scale" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-[3fr_2fr]">
        <Card><CardHeader title="Revenue, Cost and Margin, Last 12 Months" description="Bars are revenue and supplier cost; the line is gross margin as a share of revenue. The current month is to date." icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4"><FinanceTrendChart rows={d.trend} highlight={[d.from, d.to]} minMargin={MIN_MARGIN} /></div></Card>
        <Card><CardHeader title={`Margin by ${d.byLabel}`} description={`${d.label}. Red is under the ${MIN_MARGIN}% minimum margin.`} icon={<Icon name="fas fa-percentage" />} />
          <div className="p-4">{d.marginBars.length ? <MarginChart data={d.marginBars} /> : <p className="py-16 text-center text-xs text-muted">No revenue in this period.</p>}</div></Card>
      </div>

      <Card className="mb-4">
        <CardHeader title={`Revenue, Cost and Margin by ${viewName}`} description={`${d.view === "month" ? "Last 12 months" : d.label}${d.view === "month" ? "" : `. Change is against ${d.prevLabel}`}. Click a row for the detail.`} icon={<Icon name="fas fa-table" />} />
        <FinanceTable key={qs(current)} rows={d.rows} view={d.view} viewName={viewName} label={d.label} prevLabel={d.prevLabel} narrow={narrow} />
      </Card>

      <Card className="mb-4">
        <CardHeader title="Reconciliation by Month" description="Reported completes against client-approved and supplier-payable completes" icon={<Icon name="fas fa-calendar-check" />}
          actions={<ButtonLink href="/finance/reconciliation" variant="light" size="sm"><Icon name="fas fa-balance-scale" className="mr-1" />Reconciliation</ButtonLink>} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["Month", "Reported", "Client Approved", "Supplier Payable", "Revenue", "Supplier Cost", "Gross Margin", "Status"].map((c, i) => <th key={c} className={`${th} ${i > 0 && i < 7 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
            <tbody>{d.recon.map((m) => (
              <tr key={m.month}>
                <td className={td}><div className="font-semibold text-primary">{mLong(m.month)}</div>{m.month === d.cur && <div className={sub}>to date</div>}</td>
                <td className={`${td} text-right`}>{Math.round(m.rec).toLocaleString("en-US")}</td>
                <td className={`${td} text-right`}>{Math.round(m.appr).toLocaleString("en-US")}<div className={sub}>{Math.round(m.rej).toLocaleString("en-US")} rejected • {pc(m.rej, m.rec).toFixed(1)}%</div></td>
                <td className={`${td} text-right`}>{Math.round(m.pay).toLocaleString("en-US")}<div className={sub}>{Math.round(m.pay - m.appr).toLocaleString("en-US")} paid, rejected</div></td>
                <td className={`${td} text-right`}>{money(m.rev)}</td>
                <td className={`${td} text-right`}>{money(m.cost)}<div className={sub}>{money(m.absorbed)} absorbed</div></td>
                <td className={`${td} text-right`}><b>{money(m.margin)}</b><div className={m.mPct < MIN_MARGIN ? "text-[11px] text-[#d9534f]" : sub}>{m.mPct.toFixed(1)}%</div></td>
                <td className={`${td} max-w-[260px]`}><Badge tone={RECON[m.worst] ?? "neutral"}>{m.worst}</Badge><div className={sub}>{m.note}</div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Card>

      <SchedulesCard page="finance" schedules={schedules} today={new Date().toISOString().slice(0, 10)} current={current} labels={labels} canEdit={canDo(user.permissions, "Report.Export")} />
    </>
  );
}
