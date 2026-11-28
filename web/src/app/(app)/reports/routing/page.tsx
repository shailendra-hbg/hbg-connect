import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { TRAFFIC_RANGES, loadRoutingReport } from "@/lib/routing-reports";
import { loadSchedules } from "@/lib/report-schedules";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { SchedulesCard } from "../schedules-card";
import { ExportRows } from "../executive/export-rows";

export const metadata: Metadata = { title: "Routing Reports" };

const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";

/* PRD 11.15 Routing Reports: allocation, no-match, fallback and conversion by routing rule */
export default async function RoutingReports({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("reports");
  const sp = flat(await searchParams);
  const [d, schedules] = await Promise.all([loadRoutingReport(sp), loadSchedules("routing")]);
  const rangeLabel = TRAFFIC_RANGES.find(([r]) => r === d.range)![1];
  const maxReason = Math.max(1, ...d.reasons.map((r) => r.n));
  const head = ["Rule", "Name", "Type", "Status", "Sessions", "Stopped Here", "Routed", "Completes", "Conversion %"];
  const rows = d.byRule.map((r) => [r.code, r.name, r.type, r.status, r.sessions, r.stopped, r.routed, r.completes, r.conversion == null ? "" : +r.conversion.toFixed(1)]);
  const current = Object.fromEntries(Object.entries({ range: sp.range, supplier: sp.supplier }).filter((e): e is [string, string] => !!e[1]));

  return (
    <>
      <PageHeader title="Routing Reports" crumbs={[{ label: "Reports" }, { label: "Routing Reports" }]}
        description={`How routing handled traffic: how much was matched, why the rest was not, fallback, conversion by rule and whether suppliers kept to their allocation. ${rangeLabel}; the routing log covers the last 7 days.`}
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb] bg-white">
            {TRAFFIC_RANGES.map(([v, l]) => <Link key={v} href={`/reports/routing?${qs(sp, { range: v === "7d" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.range === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>
          {canDo(user.permissions, "Report.Export") && <ExportRows head={head} rows={rows} name="routing-rules-report" />}
        </div>} />
      <Card className="mb-4"><FilterBar search={false} filters={[{ name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers }]} /></Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Routing Decisions" value={n0(d.total)} hint={`${d.avgMs.toFixed(0)} ms on average • ${d.blocked} blocked at security`} hintTone="plain" tone="info" icon={<Icon name="fas fa-route" />} />
        <StatCard label="Matched" value={`${pc(d.routedTotal, d.total).toFixed(1)}%`} hint={`${n0(d.routedTotal)} sessions sent to a survey • ${pc(d.completes, d.routedTotal).toFixed(1)}% of them completed`} hintTone="plain" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="No Match" value={`${pc(d.noMatch, d.total).toFixed(1)}%`} hint={`${n0(d.noMatch)} sessions • top reason: ${d.reasons[0]?.reason ?? "none"}`} hintTone={pc(d.noMatch, d.total) > 30 ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-ban" />} />
        <StatCard label="Fallback" value={n0(d.fallback)} hint={`sessions that needed a second survey • ${d.attemptsAvg.toFixed(2)} attempts per routed session`} hintTone="plain" tone="warning" icon={<Icon name="fas fa-redo" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-2">
        <Card><CardHeader title="Why There Was No Match" description="The first reason routing recorded for each no-match session" icon={<Icon name="fas fa-ban" />} actions={<Link href="/routing/history?outcome=No%20Match" className="text-xs font-semibold text-primary hover:text-gold">Routing History</Link>} />
          <div className="space-y-2.5 p-4 text-xs">{d.reasons.map((r) => <div key={r.reason}><div className="flex justify-between"><span>{r.reason}</span><span className="font-semibold">{n0(r.n)} <span className="font-normal text-[#8d95a7]">{pc(r.n, d.noMatch).toFixed(0)}%</span></span></div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#eef1f5]"><div className="h-full bg-[#d9534f]" style={{ width: `${(r.n / maxReason) * 100}%` }} /></div></div>)}
            {!d.reasons.length && <p className="py-10 text-center text-muted">Every session found a survey.</p>}</div></Card>
        <Card><CardHeader title="Routing by Supplier" description="Sessions from each supplier and how routing handled them" icon={<Icon name="fas fa-truck" />} />
          <div className="overflow-x-auto"><table className="w-full min-w-[480px] text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["Supplier", "Sessions", "Matched", "No Match", "Blocked", "Completes"].map((c, i) => <th key={c} className={`${th} ${i ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
            <tbody>{d.bySupplier.map((s) => <tr key={s.id}><td className={td}><Link href={`/reports/routing?${qs(sp, { supplier: String(s.id) })}`} scroll={false} className="font-semibold text-primary hover:text-gold">{s.name}</Link></td>
              <td className={`${td} text-right`}>{n0(s.sessions)}</td><td className={`${td} text-right`}>{pc(s.routed, s.sessions).toFixed(0)}%</td>
              <td className={`${td} text-right ${pc(s.noMatch, s.sessions) > 40 ? "text-[#d9534f]" : ""}`}>{n0(s.noMatch)}</td><td className={`${td} text-right`}>{n0(s.blocked)}</td><td className={`${td} text-right`}>{n0(s.completes)}</td></tr>)}
              {!d.bySupplier.length && <tr><td colSpan={6} className="py-10 text-center text-muted">No routing in this period.</td></tr>}</tbody></table></div></Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Conversion by Routing Rule" description="Sessions whose routing steps cite the rule, how many it stopped, and how the ones it let through converted" icon={<Icon name="fas fa-list-ol" />} actions={<Link href="/routing/rules" className="text-xs font-semibold text-primary hover:text-gold">Routing Rules</Link>} />
        <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Rule", "Type", "Sessions", "Stopped Here", "Routed", "Completes", "Conversion"].map((c, i) => <th key={c} className={`${th} ${i >= 2 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
          <tbody>{d.byRule.map((r) => <tr key={r.id} className={r.sessions ? "" : "text-[#8d95a7]"}>
            <td className={td}><span className="font-mono text-[11px] font-semibold text-primary">{r.code}</span> {r.name}{r.status && r.status !== "active" && <> <Badge tone="neutral">{r.status}</Badge></>}</td>
            <td className={td}>{r.type}</td><td className={`${td} text-right`}>{n0(r.sessions)}</td><td className={`${td} text-right ${r.stopped ? "text-[#d9534f]" : ""}`}>{n0(r.stopped)}</td>
            <td className={`${td} text-right`}>{n0(r.routed)}</td><td className={`${td} text-right`}>{n0(r.completes)}</td><td className={`${td} text-right font-semibold`}>{r.conversion == null ? "—" : `${r.conversion.toFixed(1)}%`}</td></tr>)}</tbody>
        </table></div>
      </Card>

      <Card className="mb-4">
        <CardHeader title="Allocation" description={`Each live or paused survey's target split against the share of starts each supplier actually sent over the latest ${d.days} day${d.days === 1 ? "" : "s"} of Survey Performance. Surveys that drift most come first.`} icon={<Icon name="fas fa-sliders-h" />}
          actions={<Link href="/routing/supplier-allocation" className="text-xs font-semibold text-primary hover:text-gold">Supplier Allocation</Link>} />
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Survey", "Supplier", "Target", "Actual", "Gap", "Starts", "Completes"].map((c, i) => <th key={c} className={`${th} ${i >= 2 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
          <tbody>{d.allocation.flatMap((a) => a.lines.map((l, i) => (
            <tr key={`${a.surveyId}-${l.supplierId}`}>
              {i === 0 && <td className={td} rowSpan={a.lines.length}><Link href={`/surveys/${a.surveyId}/suppliers`} className="font-semibold text-primary hover:text-gold">{a.survey}</Link><div className={sub}>{a.name}</div><div className={sub}>{n0(a.starts)} starts • {a.status}</div></td>}
              <td className={td}>{l.supplier}</td><td className={`${td} text-right`}>{l.target.toFixed(0)}%</td><td className={`${td} text-right`}>{l.actual.toFixed(1)}%</td>
              <td className={`${td} text-right font-semibold ${Math.abs(l.gap) >= 10 ? "text-[#d9534f]" : Math.abs(l.gap) >= 5 ? "text-[#d9a800]" : "text-[#2a9d88]"}`}>{l.gap > 0 ? "+" : ""}{l.gap.toFixed(1)} pts</td>
              <td className={`${td} text-right`}>{n0(l.starts)}</td><td className={`${td} text-right`}>{n0(l.completes)}</td>
            </tr>)))}
            {!d.allocation.length && <tr><td colSpan={7} className="py-10 text-center text-muted">No live survey has a supplier allocation.</td></tr>}</tbody>
        </table></div>
      </Card>

      <SchedulesCard page="routing" schedules={schedules} today={new Date().toISOString().slice(0, 10)} current={current} canEdit={canDo(user.permissions, "Report.Export")}
        labels={{ range: { name: "Range", values: Object.fromEntries(TRAFFIC_RANGES) }, supplier: { name: "Supplier", values: Object.fromEntries(d.opts.suppliers.map((o) => [o.value, o.label])) } }} />
    </>
  );
}
