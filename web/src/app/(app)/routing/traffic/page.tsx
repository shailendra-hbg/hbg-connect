import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { loadTrafficDistribution } from "@/lib/traffic-distribution";
import { supColor } from "@/config/allocation-policies";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { BarChartBox } from "@/components/charts";
import { DistTable } from "./dist-table";

export const metadata: Metadata = { title: "Traffic Distribution" };

const n0 = (v: number) => v.toLocaleString("en-US");
const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();
const RANGES: [string, string][] = [["today", "Today"], ["7", "7 Days"], ["30", "30 Days"], ["all", "To Date"]];

/* traffic-distribution.php: Traffic Distribution */
export default async function TrafficDistribution({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("routing");
  const sp = flat(await searchParams);
  const d = await loadTrafficDistribution(sp);
  const k = d.kpi;
  const filtered = !!(sp.q || sp.supplier || sp.client || sp.drift);

  return (
    <>
      <PageHeader title="Traffic Distribution" crumbs={[{ label: "Routing & Allocation" }, { label: "Traffic Distribution" }]}
        description={`How respondent traffic is actually split across suppliers, compared with each survey's target split. ${d.isToday ? "" : `Latest traffic ${d.anchor.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" })}.`}`}
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb]">
            {RANGES.map(([v, l]) => <Link key={v} href={`/routing/traffic?${qs(sp, { range: v === "today" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.range === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>
          <ButtonLink href={`/api/export/traffic-distribution?${qs(sp)}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />Export</ButtonLink>
          <ButtonLink href="/routing/supplier-allocation" variant="light" size="sm"><Icon name="fas fa-random" className="mr-1" />Supplier Allocation</ButtonLink>
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Entries" value={n0(k.entries)} hint={`${n0(k.starts)} starts, ${d.rangeText}`} hintTone="plain" tone="info" icon={<Icon name="fas fa-sign-in-alt" />} />
        <StatCard label="Completes" value={n0(k.completes)} hint={`${pc(k.completes, k.starts).toFixed(1)}% of starts completed`} hintTone="plain" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Off-Target Splits" value={k.off} hint={`of ${k.measured} surveys with traffic are over 10 pts from target`} hintTone={k.off ? "red" : "plain"} tone="warning" icon={<Icon name="fas fa-balance-scale" />} />
        <StatCard label="Rejected at Entry" value={n0(k.rejects)} hint={`${pc(k.rejects, k.entries).toFixed(1)}% of entries failed security or routing checks`} hintTone="plain" tone="danger" icon={<Icon name="fas fa-ban" />} />
      </div>

      <Card className="mb-4">
        <FilterBar search="Search survey, client or supplier..." filters={[
          { name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers },
          { name: "client", label: "Client", placeholder: "All Clients", options: d.opts.clients },
          { name: "drift", label: "Drift", placeholder: "All Surveys", options: [{ value: "bad", label: "Off target (over 10 pts)" }, { value: "warn", label: "Drifting (5 to 10 pts)" }, { value: "ok", label: "On target (under 5 pts)" }, { value: "live", label: "Live surveys only" }] },
        ]} />
      </Card>

      <div className="mb-4 grid gap-4 xl:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader title="Entries by Supplier" description={`${d.hourly ? "Hourly" : "Daily"} entries, ${d.rangeText}`} icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4">{d.chartSeries.length ? <BarChartBox data={d.chart} x="label" stacked series={d.chartSeries.map((s) => ({ key: `s${s.id}`, label: s.name, color: supColor(s.id) }))} /> : <p className="py-20 text-center text-xs text-muted">No traffic in this range.</p>}</div>
        </Card>
        <Card>
          <CardHeader title="Share of Traffic" description="Entries per supplier across the surveys shown" icon={<Icon name="fas fa-chart-pie" />} />
          <div className="space-y-3 p-4 text-xs">
            {d.shareList.map((s) => (
              <div key={s.id}>
                <div className="flex items-center justify-between"><span className="inline-flex items-center gap-1.5 font-semibold text-primary"><span className="size-2 rounded-full" style={{ background: supColor(s.id) }} />{s.name}</span><span className="font-semibold">{s.pct.toFixed(1)}%</span></div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#eef1f5]"><div className="h-full" style={{ width: `${s.pct}%`, background: supColor(s.id) }} /></div>
                <div className="mt-0.5 text-[11px] text-[#8d95a7]">{n0(s.entries)} entries • {n0(s.completes)} completes • {s.conv.toFixed(1)}% conv. • {s.surveys} survey{s.surveys === 1 ? "" : "s"}</div>
              </div>
            ))}
            {!d.shareList.length && <p className="py-10 text-center text-muted">No traffic in this range.</p>}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Distribution by Survey" description="Target split against actual starts. Open a row to see each supplier's funnel." icon={<Icon name="fas fa-stream" />} />
        <DistTable list={d.list} supplierFilter={sp.supplier} canEdit={canDo(user.permissions, "Routing.Edit")} rangeText={d.rangeText ?? ""}
          empty={filtered ? "No surveys match the selected filters." : "No survey traffic yet."} />
      </Card>
    </>
  );
}
