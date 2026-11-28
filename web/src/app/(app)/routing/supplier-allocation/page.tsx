import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { loadSupplierAllocation } from "@/lib/supplier-allocation";
import { SURVEY_STATUSES } from "@/config/routing-rules";
import { supColor } from "@/config/allocation-policies";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { AllocTable } from "./alloc-table";

export const metadata: Metadata = { title: "Supplier Allocation" };

const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();

/* supplier-allocation.php: Supplier Allocation (all surveys, all suppliers) */
export default async function SupplierAllocation({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("routing");
  const sp = flat(await searchParams);
  /* ?id=<survey id> from other pages filters to one survey */
  const d = await loadSupplierAllocation(sp);
  const k = d.kpi;
  const view = sp.view === "supplier" ? "supplier" : "list";
  const rows = sp.id ? d.rows.filter((a) => String(a.surveyId) === sp.id) : d.rows;
  const filtered = !!(sp.q || sp.supplier || sp.client || sp.survey_status || sp.issue || sp.id);

  return (
    <>
      <PageHeader title="Supplier Allocation" crumbs={[{ label: "Routing & Allocation" }, { label: "Supplier Allocation" }]}
        description="Every supplier's access to every survey: CPI, share of traffic, caps and progress. A supplier relationship does not give access to every survey."
        actions={<div className="flex flex-wrap gap-2">
          <ButtonLink href={`/api/export/supplier-allocations?${qs(sp)}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />Export</ButtonLink>
          <ButtonLink href="/routing/allocation-rules" variant="light" size="sm"><Icon name="fas fa-sliders-h" className="mr-1" />Allocation Rules</ButtonLink>
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active Allocations" value={k.active} hint={`${k.suppliers} suppliers on ${k.surveys} open surveys`} hintTone="plain" tone="success" icon={<Icon name="fas fa-random" />} />
        <StatCard label="Below Margin" value={k.belowMargin} hint="under the survey's margin floor" hintTone={k.belowMargin ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-percent" />} />
        <StatCard label="Caps Nearly Used" value={k.caps} hint="active allocations at 90%+ of traffic cap" hintTone="plain" tone="warning" icon={<Icon name="fas fa-tachometer-alt" />} />
        <StatCard label="Supplier Cost to Date" value={money(k.cost)} hint={k.marginPct != null ? `${k.marginPct.toFixed(1)}% margin on ${money(k.rev)} revenue` : ""} hintTone="plain" tone="info" icon={<Icon name="fas fa-dollar-sign" />} />
      </div>

      <Card>
        <CardHeader title="Allocations" description="One row per supplier per survey" icon={<Icon name="fas fa-table" />}
          actions={<div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb]">
            {(["list", "supplier"] as const).map((v) => <Link key={v} href={`/routing/supplier-allocation?${qs(sp, { view: v === "list" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${view === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{v === "list" ? "List" : "By Supplier"}</Link>)}
          </div>} />
        {sp.id && <div className="flex items-center gap-2 border-b border-[#eef1f5] px-4 py-2 text-xs text-[#657087]"><Icon name="fas fa-filter" />Showing one survey. <Link href={`/routing/supplier-allocation?${qs(sp, { id: undefined })}`} className="font-semibold text-primary hover:text-gold">Show all surveys</Link></div>}
        <FilterBar search="Search survey, client or supplier..." filters={[
          { name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers },
          { name: "client", label: "Client", placeholder: "All Clients", options: d.opts.clients },
          { name: "survey_status", label: "Survey Status", placeholder: "All Survey Status", options: SURVEY_STATUSES.map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) })) },
          { name: "issue", label: "Allocations", placeholder: "All Allocations", options: [{ value: "active", label: "Active only" }, { value: "paused", label: "Paused only" }, { value: "margin", label: "Below margin" }, { value: "cap", label: "Cap nearly used" }, { value: "split", label: "Survey split not 100%" }] },
        ]} />
        {view === "list" ? (
          <AllocTable rows={rows} all={d.all} canEdit={canDo(user.permissions, "Routing.Edit")} empty={filtered ? "No allocations match the selected filters." : "No supplier allocations yet."} />
        ) : (
          <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">
            {d.bySup.map((s) => (
              <div key={s.id} className="rounded-md border border-[#e3e8f0] p-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div><div className="flex items-center gap-1.5 font-semibold text-primary"><span className="size-2.5 rounded-full" style={{ background: supColor(s.id) }} />{s.name}</div>
                    <div className="text-[11px] text-[#8d95a7]">{s.code} • quality {s.quality} • fraud {s.fraud}%</div></div>
                  <StatusBadge value={s.status} label={s.status[0].toUpperCase() + s.status.slice(1)} />
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                  <div><div className="text-sm font-semibold text-primary">{s.count}</div><div className="text-[11px] text-[#8d95a7]">surveys ({s.active} active)</div></div>
                  <div><div className="text-sm font-semibold text-primary">{s.completes.toLocaleString("en-US")}</div><div className="text-[11px] text-[#8d95a7]">completes</div></div>
                  <div><div className="text-sm font-semibold text-primary">{s.margin == null ? "—" : `${s.margin.toFixed(0)}%`}</div><div className="text-[11px] text-[#8d95a7]">margin</div></div>
                </div>
                <div className="mt-2 text-[11px] text-[#657087]">{s.surveys.map((x) => <span key={x.code} className={x.status === "active" ? "" : "text-[#adb5bd]"}>{x.code} {x.pct}%</span>).reduce<React.ReactNode[]>((a, el, i) => (i ? [...a, " • ", el] : [el]), [])}</div>
                <Link href={`/routing/supplier-allocation?${qs(sp, { view: undefined, supplier: String(s.id) })}`} className="mt-2 inline-block text-[11px] font-semibold text-primary hover:text-gold">Show in list</Link>
              </div>
            ))}
            {!d.bySup.length && <p className="col-span-full py-6 text-center text-muted">No allocations match the selected filters.</p>}
          </div>
        )}
      </Card>
    </>
  );
}
