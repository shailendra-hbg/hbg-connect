import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth";
import { fmt, cn } from "@/lib/utils";
import { loadProjectReport } from "@/lib/project-report";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { StatCard, StatGrid } from "@/components/stat-card";
import { MiniStat } from "@/components/quality-widgets";
import { StatusBadge } from "@/components/ui/badge";
import { PagedTable } from "@/components/client-pagination";
import { Icon } from "@/components/ui/icon";
import { DeliveryTrendChart, FinancialChart, OutcomesChart, QualityTrendChart, ReportFilters, TransactionTable } from "./report-view";

export const metadata: Metadata = { title: "Project Reports" };

const POS = "font-medium !text-[#17815b]";
const WARN = "!text-[#a1760a]";
const marginTone = (m: number) => (m >= 30 ? POS : m < 25 ? WARN : "");
const OUTCOME_COLORS = ["#19b66a", "#1677ff", "#f5a623", "#ff4055", "#7950df"];

export default async function ProjectReport({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePermission("projects");
  const id = Number((await params).id);
  const f = await searchParams;
  const r = await loadProjectReport(id, f);
  if (!r) notFound();
  const t = r.total;
  const outcomes = [["Complete", t.completes], ["Terminate", t.terminates], ["Quota Full", t.quotaFull], ["Security Terminate", t.securityTerms], ["Dropout / Other", t.dropouts]] as const;
  const exportQs = new URLSearchParams(Object.entries({ id: String(id), ...f }).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <>
      <ReportFilters exportQs={exportQs} surveys={r.surveys} suppliers={r.suppliers} />

      <StatGrid>
        <StatCard label="Traffic" value={fmt.compact(t.traffic)} hint={r.trafficChange == null ? "No prior period data" : `${Math.abs(r.trafficChange).toFixed(1)}% vs prior period`}
          hintIcon={r.trafficChange == null ? undefined : r.trafficChange >= 0 ? "fas fa-arrow-up" : "fas fa-arrow-down"} hintTone={r.trafficChange != null && r.trafficChange < 0 ? "red" : "green"} icon={<Icon name="fas fa-users" />} />
        <StatCard label="Completes" value={fmt.num(t.completes)} hint={`${fmt.pct(r.required ? (r.delivered / r.required) * 100 : 0)} of required`} tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Conversion" value={fmt.pct(t.conversion)} hint="Traffic to complete" hintTone="plain" icon={<Icon name="fas fa-exchange-alt" />} />
        <StatCard label="Gross Margin" value={fmt.pct(t.margin)} hint={`${fmt.moneyCompact(t.contribution)} contribution`} tone={t.margin >= 25 ? "success" : "warning"} icon={<Icon name="fas fa-percentage" />} />
        <StatCard label="Observed IR" value={fmt.pct(t.ir)} hint={`Expected: ${fmt.pct(t.expectedIr)}`} hintTone="plain" icon={<Icon name="fas fa-bullseye" />} />
        <StatCard label="Observed LOI" value={`${t.loi.toFixed(1)} min`} hint={`Expected: ${t.expectedLoi.toFixed(1)} min`} hintTone="plain" icon={<Icon name="fas fa-clock" />} />
        <StatCard label="Quality Rate" value={t.quality.toFixed(1)} hint={`${fmt.pct(t.rejectionRate)} client rejection`} tone={t.quality >= 92 ? "success" : "warning"} icon={<Icon name="fas fa-shield-alt" />} />
        <StatCard label="Revenue" value={fmt.moneyCompact(t.revenue)} hint={`Cost ${fmt.moneyCompact(t.cost)}`} hintTone="plain" icon={<Icon name="fas fa-dollar-sign" />} />
      </StatGrid>

      <div className="mb-[15px] grid grid-cols-1 gap-[15px] xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader icon={<Icon name="fas fa-chart-line" />} title="Delivery Trend" description="Daily traffic, starts and completes" />
          <CardBody><DeliveryTrendChart data={r.trend} /></CardBody>
        </Card>
        <Card>
          <CardHeader icon={<Icon name="fas fa-chart-pie" />} iconTone="purple" title="Transaction Outcomes" description="Standardized HBG statuses" />
          <CardBody>
            <OutcomesChart data={outcomes.map(([name, value], i) => ({ name, value, color: OUTCOME_COLORS[i] }))} />
            <ul className="mt-3 space-y-1.5 text-xs">
              {outcomes.map(([name, value], i) => (
                <li key={name} className="flex justify-between"><span><i className="mr-2 inline-block size-2 rounded-full" style={{ background: OUTCOME_COLORS[i] }} />{name}</span><b className="text-primary">{fmt.num(value)}</b></li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>

      <Card className="mb-[15px]">
        <CardHeader icon={<Icon name="fas fa-poll" />} title="Survey Performance" description="Delivery and commercial performance by survey" />
        <CardBody>
          <PagedTable colSpan={13} entity="surveys" empty="No surveys in this project."
            head={<thead><tr>{["Survey", "Status", "Traffic", "Starts", "Completes", "Required", "Delivery", "Conversion", "IR", "LOI", "Revenue", "Cost", "Margin"].map((h) => <th key={h}>{h}</th>)}</tr></thead>}
            rows={r.surveyRows.map((s) => (
              <tr key={s.id}>
                <td><span className="font-semibold text-primary">{s.name}</span><div className="text-[10px] text-[#8d95a7]">{s.code}</div></td>
                <td><StatusBadge value={s.status} /></td>
                <td>{fmt.num(s.traffic)}</td>
                <td>{fmt.num(s.starts)}</td>
                <td>{fmt.num(s.completes)}</td>
                <td>{fmt.num(s.required)}</td>
                <td className={cn(s.delivery >= 80 ? POS : s.delivery < 50 && WARN)}>{fmt.pct(s.delivery)}</td>
                <td>{fmt.pct(s.conversion)}</td>
                <td>{fmt.pct(s.ir)}</td>
                <td>{s.loi.toFixed(1)} min</td>
                <td>{fmt.money(s.revenue)}</td>
                <td>{fmt.money(s.cost)}</td>
                <td className={marginTone(s.margin)}>{fmt.pct(s.margin)}</td>
              </tr>
            ))} />
        </CardBody>
      </Card>

      <Card className="mb-[15px]">
        <CardHeader icon={<Icon name="fas fa-truck" />} iconTone="green" title="Supplier Performance" description="Supply contribution within this project" />
        <CardBody>
          <PagedTable colSpan={11} entity="suppliers" empty="No supplier traffic in this period."
            head={<thead><tr>{["Supplier", "Traffic", "Completes", "Share", "Conversion", "IR", "Quality", "Rejections", "Supplier CPI", "Cost", "Margin"].map((h) => <th key={h}>{h}</th>)}</tr></thead>}
            rows={r.supplierRows.map((s) => (
              <tr key={s.id}>
                <td><span className="font-semibold text-primary">{s.name}</span><div className="text-[10px] text-[#8d95a7]">{s.code}</div></td>
                <td>{fmt.num(s.traffic)}</td>
                <td>{fmt.num(s.completes)}</td>
                <td>{fmt.pct(s.share)}</td>
                <td>{fmt.pct(s.conversion)}</td>
                <td>{fmt.pct(s.ir)}</td>
                <td className={s.quality >= 92 ? POS : s.quality < 85 ? WARN : ""}>{s.quality.toFixed(1)}</td>
                <td>{fmt.pct(s.rejectionRate)}</td>
                <td>{fmt.money(s.avgCpi)}</td>
                <td>{fmt.money(s.cost)}</td>
                <td className={marginTone(s.margin)}>{fmt.pct(s.margin)}</td>
              </tr>
            ))} />
        </CardBody>
      </Card>

      <div className="mb-[15px] grid grid-cols-1 gap-[15px] xl:grid-cols-2">
        <Card>
          <CardHeader icon={<Icon name="fas fa-shield-alt" />} iconTone="orange" title="Quality Summary" description="Project quality and security outcomes" />
          <CardBody>
            <div className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-4">
              <MiniStat value={fmt.num(t.securityTerms)} label="Security Terminates" />
              <MiniStat value={fmt.num(t.rejected)} label="Client Rejections" />
              <MiniStat value={fmt.num(t.duplicates)} label="Duplicates Blocked" />
              <MiniStat value={fmt.pct(t.rejectionRate)} label="Rejection Rate" />
            </div>
            <QualityTrendChart data={r.quality} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader icon={<Icon name="fas fa-dollar-sign" />} iconTone="green" title="Financial Summary" description="Revenue, cost and margin performance" />
          <CardBody>
            <div className="mb-3 grid grid-cols-3 gap-2">
              <MiniStat value={fmt.moneyCompact(t.revenue)} label="Revenue" sub="Client billable" />
              <MiniStat value={fmt.moneyCompact(t.cost)} label="Supplier Cost" sub="Payable estimate" />
              <MiniStat value={fmt.moneyCompact(t.contribution)} label="Gross Margin" sub={`${fmt.pct(t.margin)} margin`} />
            </div>
            <FinancialChart data={r.surveyRows.map((s) => ({ survey: s.code, revenue: Math.round(s.revenue), cost: Math.round(s.cost) }))} />
          </CardBody>
        </Card>
      </div>

      <Card className="mb-[15px]">
        <CardHeader icon={<Icon name="fas fa-list" />} title="Transaction Detail" description="Transaction-level drill-down for this project" actions={<span className="text-[11px] text-[#8d95a7]">Most recent transactions</span>} />
        <CardBody><TransactionTable rows={r.transactions} /></CardBody>
      </Card>
    </>
  );
}
