import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { QUALITY_RANGES, QUALITY_VIEWS, loadQualityReport } from "@/lib/quality-reports";
import { loadSchedules } from "@/lib/report-schedules";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { LineChartBox } from "@/components/charts";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { SchedulesCard } from "../schedules-card";
import { ExportRows } from "../executive/export-rows";

export const metadata: Metadata = { title: "Quality Reports" };

const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const FRAUD_MAX = 5, QUALITY_MIN = 70;

function Delta({ now, prev }: { now: number; prev: number }) {
  const d = now - prev;
  if (Math.abs(d) < 0.01) return <span className="text-[#8d95a7]">no change</span>;
  return <span className={d < 0 ? "text-[#2a9d88]" : "text-[#d9534f]"}>{d > 0 ? "+" : ""}{d.toFixed(2)} pts</span>;
}

/* PRD 11.15 / 11.14 Quality Reports: fraud, security, client rejection and supplier quality */
export default async function QualityReports({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("reports");
  const sp = flat(await searchParams);
  const [d, schedules] = await Promise.all([loadQualityReport(sp), loadSchedules("quality")]);
  const a = d.total, b = d.prev, cmp = d.hasPrev, viewName = QUALITY_VIEWS.find(([v]) => v === d.view)![1];
  const head = [viewName, "Starts", "Completes", "Security Terms", "Security %", "Fraud", "Fraud %", "Duplicates", "Speeders", "Straightliners", "Geo Mismatch", "Client Rejected", "Rejection %", ...(d.view === "supplier" ? ["Quality Score"] : [])];
  const rows = d.rows.map((r) => [r.name, r.a.starts, r.a.rec, r.a.sec, +pc(r.a.sec, r.a.starts).toFixed(2), r.a.fraud, +pc(r.a.fraud, r.a.starts).toFixed(2), r.a.dup, r.a.speed, r.a.straight, r.a.geo, r.a.rej, +pc(r.a.rej, r.a.rec).toFixed(2), ...(d.view === "supplier" ? [r.quality ?? ""] : [])]);
  const current = Object.fromEntries(Object.entries({ range: sp.range, view: sp.view, supplier: sp.supplier }).filter((e): e is [string, string] => !!e[1]));

  return (
    <>
      <PageHeader title="Quality Reports" crumbs={[{ label: "Reports" }, { label: "Quality Reports" }]}
        description={`Fraud, security terminations, client rejections and supplier quality, by ${viewName.toLowerCase()}. ${day(d.from)} to ${day(d.to)}, the latest days of Survey Performance${cmp ? ", compared with the same span before" : ""}.`}
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb] bg-white">
            {QUALITY_RANGES.map(([v, l]) => <Link key={v} href={`/reports/quality?${qs(sp, { range: v === "30" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.range === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>
          {canDo(user.permissions, "Report.Export") && <ExportRows head={head} rows={rows} name={`quality-by-${d.view}`} />}
        </div>} />
      <Card className="mb-4"><FilterBar search={false} filters={[{ name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers }]} /></Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Fraud Rate" value={`${pc(a.fraud, a.starts).toFixed(2)}%`} hint={<>{n0(a.fraud)} of {n0(a.starts)} starts{cmp && <> • <Delta now={pc(a.fraud, a.starts)} prev={pc(b.fraud, b.starts)} /></>}</>} hintTone="plain" tone="danger" icon={<Icon name="fas fa-user-secret" />} />
        <StatCard label="Security Terminations" value={`${pc(a.sec, a.starts).toFixed(2)}%`} hint={<>{n0(a.sec)} starts • {n0(a.dup)} duplicates • {n0(a.geo)} geo mismatch{cmp && <> • <Delta now={pc(a.sec, a.starts)} prev={pc(b.sec, b.starts)} /></>}</>} hintTone="plain" tone="warning" icon={<Icon name="fas fa-shield-alt" />} />
        <StatCard label="Client Rejection" value={`${pc(a.rej, a.rec).toFixed(2)}%`} hint={<>{n0(a.rej)} of {n0(a.rec)} completes • {n0(a.speed)} speeders • {n0(a.straight)} straightliners{cmp && <> • <Delta now={pc(a.rej, a.rec)} prev={pc(b.rej, b.rec)} /></>}</>} hintTone="plain" tone="danger" icon={<Icon name="fas fa-user-times" />} />
        <StatCard label="Supplier Quality" value={d.weighted == null ? "—" : d.weighted.toFixed(1)} hint={d.weighted == null ? "switch the view to Supplier" : `weighted by completes • floor ${QUALITY_MIN}`} hintTone="plain" tone="success" icon={<Icon name="fas fa-star" />} />
      </div>

      <Card className="mb-4"><CardHeader title="Quality by Day" description="Fraud and security terminations as a share of starts; client rejection as a share of completes" icon={<Icon name="fas fa-chart-line" />} />
        <div className="p-4"><LineChartBox data={d.trend} x="label" height={260} unit="%" series={[{ key: "fraud", label: "Fraud %", color: "#a33b3b" }, { key: "security", label: "Security term %", color: "#d9a800" }, { key: "rejection", label: "Client rejection %", color: "#3f4bb0" }]} /></div></Card>

      <Card className="mb-4">
        <CardHeader title={`Quality by ${viewName}`} description="Highest fraud and security share first" icon={<Icon name="fas fa-table" />}
          actions={<div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb]">
            {QUALITY_VIEWS.map(([v, l]) => <Link key={v} href={`/reports/quality?${qs(sp, { view: v === "supplier" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.view === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>} />
        <div className="overflow-x-auto"><table className="w-full min-w-[1050px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{[viewName, "Starts", "Fraud", "Security Terms", "Duplicates", "Speeders", "Straightliners", "Geo Mismatch", "Client Rejection", ...(d.view === "supplier" ? ["Quality"] : [])].map((c, i) => <th key={c} className={`${th} ${i ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
          <tbody>{d.rows.map((r) => { const f = pc(r.a.fraud, r.a.starts); return (
            <tr key={r.key}>
              <td className={td}><div className="font-semibold text-primary">{d.view === "supplier" ? <Link href={`/reports/suppliers?supplier=${r.key}`} className="hover:text-gold">{r.name}</Link> : r.name}</div>{r.sub && <div className={sub}>{r.sub}</div>}{d.view === "supplier" && r.status !== "active" && <Badge tone="danger">{r.status}</Badge>}</td>
              <td className={`${td} text-right`}>{n0(r.a.starts)}</td>
              <td className={`${td} text-right ${f > FRAUD_MAX ? "font-semibold text-[#d9534f]" : ""}`}>{f.toFixed(2)}%<div className={sub}>{n0(r.a.fraud)}{r.b.starts ? <> • <Delta now={f} prev={pc(r.b.fraud, r.b.starts)} /></> : ""}</div></td>
              <td className={`${td} text-right`}>{pc(r.a.sec, r.a.starts).toFixed(2)}%<div className={sub}>{n0(r.a.sec)}</div></td>
              <td className={`${td} text-right`}>{n0(r.a.dup)}</td><td className={`${td} text-right`}>{n0(r.a.speed)}</td><td className={`${td} text-right`}>{n0(r.a.straight)}</td><td className={`${td} text-right`}>{n0(r.a.geo)}</td>
              <td className={`${td} text-right ${pc(r.a.rej, r.a.rec) > 5 ? "text-[#d9534f]" : ""}`}>{pc(r.a.rej, r.a.rec).toFixed(2)}%<div className={sub}>{n0(r.a.rej)} of {n0(r.a.rec)}</div></td>
              {d.view === "supplier" && <td className={`${td} text-right ${r.quality != null && r.quality < QUALITY_MIN ? "text-[#d9534f]" : ""}`}>{r.quality ?? "—"}</td>}
            </tr>); })}
            {!d.rows.length && <tr><td colSpan={10} className="py-10 text-center text-muted">No traffic in this period.</td></tr>}</tbody>
        </table></div>
      </Card>

      <Card className="mb-4">
        <CardHeader title="Quality by Rule" description="Hits on each fraud rule in the period, and how many were cleared on review" icon={<Icon name="fas fa-list-ol" />} actions={<Link href="/quality/fraud" className="text-xs font-semibold text-primary hover:text-gold">Fraud Dashboard</Link>} />
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Rule", "Layer", "Severity", "Action", "Hits", "Cleared", "Upheld"].map((c, i) => <th key={c} className={`${th} ${i >= 4 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
          <tbody>{d.rules.map((r) => <tr key={r.id} className={r.active ? "" : "text-[#8d95a7]"}>
            <td className={td}><span className="font-mono text-[11px] font-semibold text-primary">{r.code}</span> {r.name}{!r.active && <> <Badge tone="neutral">off</Badge></>}</td>
            <td className={td}>{r.layer}</td><td className={td}>{r.severity}</td><td className={td}>{r.action}</td>
            <td className={`${td} text-right font-semibold`}>{n0(r.hits)}</td><td className={`${td} text-right`}>{n0(r.cleared)}</td><td className={`${td} text-right`}>{r.hits ? `${pc(r.hits - r.cleared, r.hits).toFixed(0)}%` : "—"}</td></tr>)}</tbody>
        </table></div>
      </Card>

      <SchedulesCard page="quality" schedules={schedules} today={new Date().toISOString().slice(0, 10)} current={current} canEdit={canDo(user.permissions, "Report.Export")}
        labels={{ range: { name: "Range", values: Object.fromEntries(QUALITY_RANGES) }, view: { name: "View", values: Object.fromEntries(QUALITY_VIEWS) }, supplier: { name: "Supplier", values: Object.fromEntries(d.opts.suppliers.map((o) => [o.value, o.label])) } }} />
    </>
  );
}
