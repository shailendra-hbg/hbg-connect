import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { flat, type SP } from "@/lib/query";
import { MIN_MARGIN, PERIODS, loadExecutive } from "@/lib/executive-dashboard";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { FinanceTrendChart } from "../../finance/finance-charts";
import { DashboardTabs } from "../dashboard-tabs";

export const metadata: Metadata = { title: "Executive Dashboard" };

const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";

function Delta({ now, prev, good = true, pts }: { now: number; prev: number; good?: boolean; pts?: boolean }) {
  if (!prev && !pts) return <span className="text-[#8d95a7]">no comparison</span>;
  const d = pts ? now - prev : ((now - prev) / prev) * 100;
  if (Math.abs(d) < (pts ? 0.05 : 0.5)) return <span className="text-[#8d95a7]">no change</span>;
  return <span className={(d > 0) === good ? "text-[#2a9d88]" : "text-[#d9534f]"}>{d > 0 ? "+" : ""}{d.toFixed(1)}{pts ? " pts" : "%"}</span>;
}

/* PRD 11.4 A: Executive Dashboard */
export default async function ExecutiveDashboard({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("dashboard");
  const sp = flat(await searchParams);
  const d = await loadExecutive(sp), k = d.kpi;
  const tiles: [string, string, string, string, string][] = [
    ["Active Clients", `${k.activeClients}`, `of ${k.clients}`, "/clients", "fas fa-building"], ["Active Suppliers", `${k.activeSuppliers}`, `of ${k.suppliers}`, "/suppliers", "fas fa-truck"],
    ["Live Projects", `${k.liveProjects}`, `of ${k.projects}`, "/projects", "fas fa-folder-open"], ["Live Surveys", `${k.liveSurveys}`, `of ${k.surveys}`, "/surveys", "fas fa-poll"],
    ["Open Alerts", `${k.critical + k.high}`, `${k.critical} critical • ${k.high} high`, "/alerts/critical", "fas fa-bell"], ["Client Months to Reconcile", `${k.reconOpen}`, `${k.reconDisc} record${k.reconDisc === 1 ? "" : "s"} with a discrepancy`, "/finance/reconciliation", "fas fa-balance-scale"],
  ];

  return (
    <>
      <PageHeader title="Executive Dashboard" crumbs={[{ label: "Dashboard" }, { label: "Executive" }]}
        description={`The health, growth, quality and commercial performance of the API business. ${d.label}, compared with ${d.prevLabel}. Amounts in USD.`}
        actions={<div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb] bg-white">
          {PERIODS.map(([v, l]) => <Link key={v} href={`/dashboard/executive${v === "month" ? "" : `?period=${v}`}`} scroll={false}
            className={`px-3 py-1.5 text-xs font-semibold ${d.period === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
        </div>} />
      <DashboardTabs active="/dashboard/executive" />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue" value={money(k.rev)} hint={<><Delta now={k.rev} prev={k.revPrev} /> vs {d.prevLabel}</>} hintTone="plain" tone="success" icon={<Icon name="fas fa-dollar-sign" />} />
        <StatCard label="Supplier Cost" value={money(k.cost)} hint={<>{k.rev ? ((k.cost / k.rev) * 100).toFixed(1) : "0.0"}% of revenue • <Delta now={k.cost} prev={k.costPrev} good={false} /></>} hintTone="plain" tone="warning" icon={<Icon name="fas fa-truck-loading" />} />
        <StatCard label="Gross Margin" value={money(k.margin)} hint={<><span className={k.marginPct < MIN_MARGIN ? "text-[#d9534f]" : ""}>{k.marginPct.toFixed(1)}%</span> • <Delta now={k.marginPct} prev={k.marginPctPrev} pts /></>} hintTone="plain" tone="info" icon={<Icon name="fas fa-percentage" />} />
        <StatCard label="Completes" value={n0(k.rec)} hint={<>{k.conversion.toFixed(1)}% conversion • <Delta now={k.rec} prev={k.recPrev} /></>} hintTone="plain" tone="success" icon={<Icon name="fas fa-check-circle" />} />
      </div>
      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Traffic" value={n0(k.traffic)} hint={<>{n0(k.starts)} starts • <Delta now={k.traffic} prev={k.trafficPrev} /></>} hintTone="plain" tone="info" icon={<Icon name="fas fa-random" />} />
        <StatCard label="Supplier Quality" value={k.quality.toFixed(1)} hint={`weighted by completes • ${k.fraud.toFixed(2)}% fraud`} hintTone="plain" tone={k.quality < 85 ? "warning" : "success"} icon={<Icon name="fas fa-shield-alt" />} />
        <StatCard label="Client Rejection" value={`${k.rejection.toFixed(1)}%`} hint="of completes rejected by clients" hintTone="plain" tone="danger" icon={<Icon name="fas fa-user-times" />} />
        <StatCard label="API Health" value={`${k.healthy} of ${k.monitored}`} hint={`integrations healthy • ${k.apiError.toFixed(2)}% calls failed in the last 7 days of logs`} hintTone={k.healthy < k.monitored ? "red" : "plain"} tone="info" icon={<Icon name="fas fa-heartbeat" />} />
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {tiles.map(([l, v, s, href, icon]) => <Link key={l} href={href} className="rounded-lg border border-[#e6ebf2] bg-white px-3 py-2.5 hover:border-primary">
          <div className="flex items-center gap-1.5 text-[11px] text-[#7b8497]"><Icon name={icon} />{l}</div><div className="mt-0.5 text-lg font-semibold text-primary">{v}</div><div className={sub}>{s}</div></Link>)}
      </div>

      <Card className="mb-4"><CardHeader title="Revenue, Cost and Margin, Last 12 Months" description="The selected period is highlighted. The current month is to date." icon={<Icon name="fas fa-chart-bar" />} />
        <div className="p-4"><FinanceTrendChart rows={d.trend} highlight={d.highlight} minMargin={MIN_MARGIN} /></div></Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card><CardHeader title="Top Clients" description={`By revenue, ${d.label}`} icon={<Icon name="fas fa-building" />} actions={<Link href="/reports/clients" className="text-xs font-semibold text-primary hover:text-gold">Client Reports</Link>} />
          <div className="overflow-x-auto"><table className="w-full min-w-[520px] text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["Client", "Revenue", "Share", "Margin"].map((c, i) => <th key={c} className={`${th} ${i ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
            <tbody>{d.topClients.map((c) => <tr key={c.id}><td className={td}><Link href={`/reports/clients?client=${c.id}`} className="font-semibold text-primary hover:text-gold">{c.name}</Link></td>
              <td className={`${td} text-right`}>{money(c.rev)}<div className={sub}><Delta now={c.rev} prev={c.prev} /></div></td><td className={`${td} text-right`}>{c.share.toFixed(1)}%</td>
              <td className={`${td} text-right ${c.margin < MIN_MARGIN ? "text-[#d9534f]" : ""}`}>{c.margin.toFixed(1)}%</td></tr>)}
              {!d.topClients.length && <tr><td colSpan={4} className="py-10 text-center text-muted">No revenue in this period.</td></tr>}</tbody></table></div></Card>
        <Card><CardHeader title="Top Suppliers" description={`By completes, ${d.label}`} icon={<Icon name="fas fa-truck" />} actions={<Link href="/reports/suppliers" className="text-xs font-semibold text-primary hover:text-gold">Supplier Reports</Link>} />
          <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["Supplier", "Completes", "Conversion", "Quality", "Margin Contribution"].map((c, i) => <th key={c} className={`${th} ${i ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
            <tbody>{d.topSuppliers.map((s) => <tr key={s.id}><td className={td}><Link href={`/reports/suppliers?supplier=${s.id}`} className="font-semibold text-primary hover:text-gold">{s.name}</Link>{s.status !== "active" && <> <Badge tone="danger">{s.status}</Badge></>}</td>
              <td className={`${td} text-right`}>{n0(s.rec)}</td><td className={`${td} text-right`}>{s.conv.toFixed(1)}%</td><td className={`${td} text-right`}>{s.quality.toFixed(1)}<div className={sub}>{s.rejection.toFixed(1)}% rejected</div></td>
              <td className={`${td} text-right`}>{money(s.margin)}</td></tr>)}
              {!d.topSuppliers.length && <tr><td colSpan={5} className="py-10 text-center text-muted">No completes in this period.</td></tr>}</tbody></table></div></Card>
      </div>
    </>
  );
}
