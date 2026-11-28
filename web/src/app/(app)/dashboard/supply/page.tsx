import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { flat, type SP } from "@/lib/query";
import { FRAUD_MAX, PERIODS, QUALITY_MIN, loadSupply } from "@/lib/supply-dashboard";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { BarChartBox } from "@/components/charts";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { DashboardTabs } from "../dashboard-tabs";

export const metadata: Metadata = { title: "Supply Dashboard" };

const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const CALL: Record<string, "success" | "neutral" | "warning" | "danger"> = { "More traffic": "success", Keep: "neutral", Watch: "warning", Restrict: "danger" };
const SEV: Record<string, "danger" | "warning" | "info" | "neutral"> = { critical: "danger", high: "danger", medium: "warning", low: "info" };

function Delta({ now, prev, pts }: { now: number; prev: number; pts?: boolean }) {
  if (!prev && !pts) return <span className="text-[#8d95a7]">no comparison</span>;
  const d = pts ? now - prev : ((now - prev) / prev) * 100;
  if (Math.abs(d) < (pts ? 0.05 : 0.5)) return <span className="text-[#8d95a7]">no change</span>;
  return <span className={d > 0 ? "text-[#2a9d88]" : "text-[#d9534f]"}>{d > 0 ? "+" : ""}{d.toFixed(1)}{pts ? " pts" : "%"}</span>;
}

/* PRD 11.4 D: Supply Dashboard */
export default async function SupplyDashboard({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("dashboard");
  const sp = flat(await searchParams);
  const d = await loadSupply(sp), k = d.kpi;
  const chart = d.rows.filter((s) => s.a.starts > 0);

  return (
    <>
      <PageHeader title="Supply Dashboard" crumbs={[{ label: "Dashboard" }, { label: "Supply" }]}
        description={`Who is sending traffic, how it converts, its quality, cost and margin, and which suppliers to grow or restrict. ${d.label}, compared with ${d.prevLabel}.`}
        actions={<div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb] bg-white">
          {PERIODS.map(([v, l]) => <Link key={v} href={`/dashboard/supply?${qs(sp, { period: v === "month" ? undefined : v })}`} scroll={false}
            className={`px-3 py-1.5 text-xs font-semibold ${d.period === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
        </div>} />
      <DashboardTabs active="/dashboard/supply" />
      <Card className="mb-4"><FilterBar search={false} filters={[{ name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers }]} /></Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active Suppliers" value={`${k.active} of ${k.total}`} hint={`${k.more} ready for more traffic • ${k.restricted} to restrict`} hintTone={k.restricted ? "red" : "plain"} tone="info" icon={<Icon name="fas fa-truck" />} />
        <StatCard label="Traffic" value={n0(k.starts)} hint={<><Delta now={k.starts} prev={k.pStarts} /> vs {d.prevLabel}</>} hintTone="plain" tone="info" icon={<Icon name="fas fa-random" />} />
        <StatCard label="Completes" value={n0(k.rec)} hint={<>{k.conv.toFixed(1)}% conversion • <Delta now={k.conv} prev={k.prevConv} pts /></>} hintTone="plain" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Supplier Cost" value={money(k.cost)} hint={`${money(k.margin)} margin contribution • ${k.mPct.toFixed(1)}%`} hintTone="plain" tone="warning" icon={<Icon name="fas fa-truck-loading" />} />
      </div>
      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Supplier Quality" value={k.quality.toFixed(1)} hint={`weighted by completes • floor ${QUALITY_MIN}`} hintTone="plain" tone={k.quality < 88 ? "warning" : "success"} icon={<Icon name="fas fa-shield-alt" />} />
        <StatCard label="Client Rejections" value={`${k.rejPct.toFixed(1)}%`} hint={`${n0(k.rej)} completes rejected`} hintTone="plain" tone="danger" icon={<Icon name="fas fa-user-times" />} />
        <StatCard label="Supplier Alerts" value={d.alerts.length} hint={d.alerts.length ? `${d.alerts.filter((a) => a.severity === "critical" || a.severity === "high").length} high or critical` : "nothing open"} hintTone={d.alerts.length ? "red" : "plain"} tone="warning" icon={<Icon name="fas fa-bell" />} />
        <StatCard label="Revenue Contribution" value={money(k.rev)} hint="client revenue on these suppliers' completes" hintTone="plain" tone="success" icon={<Icon name="fas fa-dollar-sign" />} />
      </div>

      <Card className="mb-4">
        <CardHeader title="Supplier Performance" description={`${d.label}. The call is a guide: restrict on fraud over ${FRAUD_MAX}% or quality under ${QUALITY_MIN}; watch on high rejections, low margin or slipping quality; more traffic when conversion is above average with capacity to spare.`} icon={<Icon name="fas fa-table" />} />
        <div className="overflow-x-auto"><table className="w-full min-w-[1150px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Supplier", "Markets", "Surveys", "Traffic", "Capacity Used", "Completes", "Quality", "Cost", "Margin", "Call"].map((c, i) => <th key={c} className={`${th} ${i >= 2 && i <= 8 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
          <tbody>{d.rows.map((s) => (
            <tr key={s.id}>
              <td className={td}><Link href={`/reports/suppliers?supplier=${s.id}`} className="font-semibold text-primary hover:text-gold">{s.name}</Link><div className={sub}>{s.code} • {s.type}</div>{s.status !== "Active" && <Badge tone="danger">{s.status}</Badge>}</td>
              <td className={`${td} max-w-[140px]`}>{s.markets}</td>
              <td className={`${td} text-right`}>{s.liveSurveys}<div className={sub}>live of {s.surveys}</div></td>
              <td className={`${td} text-right`}>{n0(s.a.starts)}<div className={sub}>{n0(s.perDay)} a day</div></td>
              <td className={`${td} text-right ${s.util >= 85 ? "text-[#d9534f]" : ""}`}>{s.capacity ? `${s.util.toFixed(0)}%` : "—"}<div className={sub}>of {n0(s.capacity)} a day</div></td>
              <td className={`${td} text-right`}>{n0(s.a.rec)}<div className={sub}>{s.conv.toFixed(1)}% conversion</div></td>
              <td className={`${td} text-right`}><span className={s.quality < QUALITY_MIN ? "text-[#d9534f]" : ""}>{s.quality}</span><div className={sub}><span className={s.fraud > FRAUD_MAX ? "text-[#d9534f]" : ""}>{s.fraud.toFixed(1)}% fraud</span> • {s.rej.toFixed(1)}% rej.</div></td>
              <td className={`${td} text-right`}>{money(s.a.cost)}<div className={sub}>CPI ${s.a.pay ? (s.a.cost / s.a.pay).toFixed(2) : "0.00"}</div></td>
              <td className={`${td} text-right`}>{money(s.margin)}<div className={s.mPct < 30 ? "text-[11px] text-[#d9534f]" : sub}>{s.mPct.toFixed(1)}%</div></td>
              <td className={`${td} max-w-[220px]`}><Badge tone={CALL[s.call]}>{s.call}</Badge><div className={sub}>{s.reasons.join("; ")}</div></td>
            </tr>))}
            {!d.rows.length && <tr><td colSpan={10} className="py-10 text-center text-muted">No suppliers.</td></tr>}</tbody></table></div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[3fr_2fr]">
        <Card><CardHeader title="Traffic and Completes by Supplier" description={d.label} icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4">{chart.length ? <BarChartBox data={chart.map((s) => ({ name: s.name, traffic: s.a.starts, completes: s.a.rec }))} x="name" horizontal height={Math.max(220, chart.length * 34)}
            series={[{ key: "traffic", label: "Traffic (starts)", color: "#3f4bb0" }, { key: "completes", label: "Completes", color: "#2a9d88" }]} /> : <p className="py-16 text-center text-xs text-muted">No supplier traffic in this period.</p>}</div></Card>
        <Card><CardHeader title="Supplier Alerts" description="Open and acknowledged" icon={<Icon name="fas fa-bell" />} actions={<Link href="/alerts/critical" className="text-xs font-semibold text-primary hover:text-gold">Critical Alerts</Link>} />
          <ul className="space-y-2.5 p-4 text-xs">{d.alerts.map((a) => <li key={a.id}><div className="flex items-start justify-between gap-2"><span className="font-semibold text-[#2b3350]">{a.title}</span><Badge tone={SEV[a.severity] ?? "neutral"}>{a.severity}</Badge></div>
            <div className={sub}>{a.supplier} • {a.status} • {new Date(a.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}</div>{a.message && <div className="text-[#4b5468]">{a.message}</div>}</li>)}
            {!d.alerts.length && <li className={sub}>No open supplier alerts.</li>}</ul></Card>
      </div>
    </>
  );
}
