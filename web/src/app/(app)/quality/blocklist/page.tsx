import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { loadBlocklist } from "@/lib/blocklist";
import { BL_TYPES } from "@/config/blocklist";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { BarChartBox } from "@/components/charts";
import { BlocklistProvider, EntriesTable, HeaderButtons } from "./blocklist-ui";

export const metadata: Metadata = { title: "Blocklist" };

const n0 = (v: number) => v.toLocaleString("en-US");
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();

/* blocklist.php: Blocklist */
export default async function Blocklist({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("quality");
  const sp = flat(await searchParams);
  /* links from other pages pass ?q=<value>: show it whatever its status */
  const d = await loadBlocklist(sp.q && !sp.status ? { ...sp, status: "all" } : sp);
  const k = d.kpi, canEdit = canDo(user.permissions, "Quality.Configure");
  const ch = k.attempts - k.prevAttempts;
  const view = d.rows.map((e) => ({ ...e, added: e.added.toISOString(), expiresAt: e.expiresAt?.toISOString() ?? null, removedAt: e.removedAt?.toISOString() ?? null, history: e.history.map((h) => ({ ...h, at: h.at.toISOString() })) }));
  const maxTop = Math.max(1, ...d.top.map((t) => t.hits));

  return (
    <BlocklistProvider opts={d.opts} canEdit={canEdit} list={d.list}>
      <PageHeader title="Blocklist" crumbs={[{ label: "Quality & Fraud" }, { label: "Blocklist" }]}
        description="IPs, networks, devices, respondents and supplier PIDs stopped at the security layer, plus the allowlist of trusted exceptions."
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb]">
            {([["1", "Today"], ["7", "7 Days"], ["30", "30 Days"]] as const).map(([v, l]) => <Link key={v} href={`/quality/blocklist?${qs(sp, { range: v === "7" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${String(d.range) === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>
          <ButtonLink href={`/api/export/blocklist?${qs(sp)}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />Export</ButtonLink>
          <HeaderButtons />
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active Blocks" value={n0(k.active)} hint={`across ${k.types} entry types`} hintTone="plain" tone="danger" icon={<Icon name="fas fa-ban" />} />
        <StatCard label="Blocked Attempts" value={n0(k.attempts)} hint={<>{d.rangeText}, <span className={ch > 0 ? "text-[#d9534f]" : ch < 0 ? "text-[#1e7b34]" : ""}>{ch === 0 ? "no change" : `${ch > 0 ? "+" : "−"}${n0(Math.abs(ch))}`}</span> vs the period before</>} hintTone="plain" tone="warning" icon={<Icon name="fas fa-shield-alt" />} />
        <StatCard label="Expiring in 7 Days" value={n0(k.expiring)} hint={k.expiring ? "extend them or let them lapse" : "nothing expiring soon"} hintTone={k.expiring ? "red" : "plain"} tone="info" icon={<Icon name="far fa-clock" />} />
        <StatCard label="Allowlist Exceptions" value={n0(k.allow)} hint={`${n0(k.allowHits)} entries let through, ${d.rangeText}`} hintTone="plain" tone="success" icon={<Icon name="fas fa-check-circle" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-[3fr_2fr]">
        <Card>
          <CardHeader title="Blocked Attempts by Entry Type" description={`Daily, ${d.rangeText}`} icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4">{d.series.length ? <BarChartBox data={d.chart} x="label" stacked series={d.series} /> : <p className="py-16 text-center text-xs text-muted">No blocked attempts in this range.</p>}</div>
        </Card>
        <Card>
          <CardHeader title="Most Hit Entries" description={d.rangeText} icon={<Icon name="fas fa-crosshairs" />} />
          <div className="space-y-2.5 p-4 text-xs">{d.top.map((t) => (
            <div key={t.id}><div className="flex justify-between gap-2"><span className="truncate font-mono text-[11px]"><span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: BL_TYPES[t.type]?.color }} />{t.value}</span><span className="font-semibold">{n0(t.hits)}</span></div>
              <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-[#eef1f5]"><div className="h-full" style={{ width: `${(t.hits / maxTop) * 100}%`, background: BL_TYPES[t.type]?.color }} /></div>
              <div className="text-[11px] text-[#8d95a7]">{t.typeName}{t.label ? ` • ${t.label}` : ""} • {t.scopeText}</div></div>))}
            {!d.top.length && <p className="py-8 text-center text-muted">No blocked attempts in this range.</p>}</div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Blocklist Entries" description={d.list === "allow" ? "Trusted exceptions that skip some or all fraud checks." : "Entries stopped at the security layer."} icon={<Icon name="fas fa-list" />}
          actions={<div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb]">
            {([["block", "Blocklist"], ["allow", "Allowlist"]] as const).map(([v, l]) => <Link key={v} href={`/quality/blocklist?${qs(sp, { list: v === "block" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.list === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>} />
        <FilterBar search="Search value, label or reason..." filters={[
          { name: "type", label: "Entry Type", placeholder: "All Entry Types", options: d.opts.types },
          { name: "scope", label: "Scope", placeholder: "All Scopes", options: [{ value: "global", label: "Global" }, { value: "supplier", label: "One supplier" }, { value: "client", label: "One client" }] },
          { name: "source", label: "Source", placeholder: "All Sources", options: d.opts.sources },
          { name: "status", label: "Status", placeholder: "Active", options: [{ value: "Expiring", label: "Expiring in 7 days" }, { value: "Expired", label: "Expired" }, { value: "Removed", label: "Removed" }, { value: "all", label: "All statuses" }] },
        ]} />
        <EntriesTable rows={view} canEdit={canEdit} empty={d.list === "allow" ? "No allowlist entries match the selected filters." : "No blocklist entries match the selected filters."} />
      </Card>
    </BlocklistProvider>
  );
}
