import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { MATCH_TYPES, loadDuplicates } from "@/lib/duplicates";
import { supColor } from "@/config/allocation-policies";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PagedTable } from "@/components/client-pagination";
import { ClusterLink, ClusterMenu, DuplicateProvider, RulesButton } from "./duplicate-dialogs";

export const metadata: Metadata = { title: "Duplicate Detection" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const n0 = (v: number) => v.toLocaleString("en-US");
const when = (d: Date) => d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const STATUS_TONE: Record<string, "warning" | "neutral" | "danger"> = { Open: "warning", Reviewed: "neutral", Blocklisted: "danger" };
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();

/* duplicate-detection.php: Duplicate Detection */
export default async function DuplicateDetection({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("quality");
  const sp = flat(await searchParams);
  const d = await loadDuplicates(sp);
  const k = d.kpi;
  const maxT = Math.max(1, ...d.typeList.map((x) => x.n)), maxS = Math.max(1, ...d.supList.map((x) => x.n));

  return (
    <DuplicateProvider cfg={d.ruleCfg} canEdit={canDo(user.permissions, "Quality.Configure")}>
      <PageHeader title="Duplicate Detection" crumbs={[{ label: "Quality & Fraud" }, { label: "Duplicate Detection" }]}
        description="Repeat entries caught by respondent ID, supplier PID, device fingerprint, IP address or session."
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb]">
            {([["1", "Today"], ["7", "7 Days"], ["30", "30 Days"]] as const).map(([v, l]) => <Link key={v} href={`/quality/duplicates?${qs(sp, { range: v === "7" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${String(d.range) === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>
          <ButtonLink href={`/api/export/duplicate-clusters?${qs(sp)}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />Export</ButtonLink>
          <RulesButton />
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Duplicates Caught" value={n0(k.caught)} hint={`in ${k.clusters} clusters, ${d.rangeText}`} hintTone="plain" tone="danger" icon={<Icon name="fas fa-clone" />} />
        <StatCard label="Duplicate Rate" value={`${k.rate.toFixed(2)}%`} hint={`of ${n0(k.entries)} routed entries`} hintTone="plain" tone="warning" icon={<Icon name="fas fa-percent" />} />
        <StatCard label="Cross-Supplier" value={n0(k.cross)} hint={`${k.clusters ? Math.round((k.cross / k.clusters) * 100) : 0}% of clusters came through more than one supplier`} hintTone="plain" tone="info" icon={<Icon name="fas fa-random" />} />
        <StatCard label="Open Clusters" value={n0(k.open)} hint={k.open ? "waiting for review" : "nothing waiting for review"} hintTone={k.open ? "red" : "plain"} tone="purple" icon={<Icon name="fas fa-folder-open" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="By Match Type" description="Duplicate attempts by what linked them to an earlier entry" icon={<Icon name="fas fa-link" />} />
          <div className="space-y-2.5 p-4 text-xs">{d.typeList.some((x) => x.n) ? d.typeList.map((x) => <div key={x.key}><div className="flex justify-between"><span><Icon name={MATCH_TYPES[x.key].icon} className="mr-1.5 w-4 text-[#8d95a7]" />{x.name}</span><span><span className="font-semibold">{n0(x.n)}</span> <span className="text-[#8d95a7]">{x.pct.toFixed(0)}%</span></span></div>
            <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-[#eef1f5]"><div className="h-full bg-[#3f4bb0]" style={{ width: `${(x.n / maxT) * 100}%` }} /></div></div>)
            : <p className="py-8 text-center text-muted">No duplicates for the selected filters.</p>}</div>
        </Card>
        <Card>
          <CardHeader title="By Supplier" description="Duplicate attempts per supplier, and per 1,000 of its entries" icon={<Icon name="fas fa-truck" />} />
          <div className="space-y-2.5 p-4 text-xs">{d.supList.length ? d.supList.map((x) => <div key={x.id}><div className="flex justify-between"><span><span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: supColor(x.id) }} />{x.name}</span><span><span className="font-semibold">{n0(x.n)}</span> <span className="text-[#8d95a7]">{x.per1k == null ? "" : `${x.per1k.toFixed(1)} per 1k`}</span></span></div>
            <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-[#eef1f5]"><div className="h-full" style={{ width: `${(x.n / maxS) * 100}%`, background: supColor(x.id) }} /></div></div>)
            : <p className="py-8 text-center text-muted">No duplicates for the selected filters.</p>}</div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Duplicate Clusters" description="Entries linked by the same respondent, PID, device, IP or session. The first entry is allowed, later ones are caught." icon={<Icon name="fas fa-clone" />} />
        <FilterBar search="Search cluster, key or PID..." filters={[
          { name: "type", label: "Match Type", placeholder: "All Match Types", options: d.opts.types },
          { name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers },
          { name: "status", label: "Status", placeholder: "All Status", options: [{ value: "Open", label: "Open" }, { value: "Reviewed", label: "Reviewed" }, { value: "Blocklisted", label: "Blocklisted" }] },
          { name: "mix", label: "Supplier Mix", placeholder: "Any Supplier Mix", options: [{ value: "cross", label: "Cross-supplier only" }, { value: "single", label: "Single supplier only" }] },
        ]} />
        <PagedTable colSpan={8} entity="clusters" empty={sp.q || sp.type || sp.supplier || sp.status || sp.mix ? "No clusters match the selected filters." : "No duplicate clusters."}
          head={<thead><tr className="bg-[#f7f9fc]">{["Cluster", "Matched On", "Suppliers", "Surveys", "Attempts", "Last Seen", "Status", "Actions"].map((c, i) => <th key={c} className={`${th} ${i === 4 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>}
          rows={d.rows.map((c) => {
            const view = { id: c.id, code: c.code, type: c.type, typeName: MATCH_TYPES[c.type]?.name ?? c.type, noun: MATCH_TYPES[c.type]?.noun ?? c.type, key: c.key, status: c.status, first: c.first?.toISOString() ?? null, last: c.last?.toISOString() ?? null, cross: c.cross, supplierCount: c.suppliers.length, attempts: c.attempts.map((a) => ({ ...a, at: a.at.toISOString() })) };
            return (
              <tr key={c.id} className="text-xs">
                <td className={td}><ClusterLink c={view} /><div className={sub}>first {c.first ? when(c.first) : "-"}</div></td>
                <td className={td}><Badge tone="info"><Icon name={MATCH_TYPES[c.type]?.icon ?? "fas fa-link"} className="mr-1" />{MATCH_TYPES[c.type]?.name}</Badge><div className="mt-0.5 font-mono text-[11px] text-[#4b5468]">{c.key}</div></td>
                <td className={td}>{c.suppliers.map((s) => <div key={s.id} className="whitespace-nowrap"><span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: supColor(s.id) }} />{s.name}</div>)}{c.cross && <Badge tone="warning">Cross-supplier</Badge>}</td>
                <td className={td}>{c.surveys.join(", ")}</td>
                <td className={`${td} text-right`}>{c.attempts.length}<div className={sub}>{c.flagged ? `${c.flagged} flagged` : `${c.attempts.length - 1} blocked`}</div></td>
                <td className={`${td} whitespace-nowrap`}>{c.last ? when(c.last) : "-"}</td>
                <td className={td}><Badge tone={STATUS_TONE[c.status]}>{c.status}</Badge>{c.note && <div className={sub} title={c.reason ?? undefined}>{c.note}</div>}</td>
                <td className={td}><ClusterMenu c={view} /></td>
              </tr>
            );
          })} />
      </Card>
    </DuplicateProvider>
  );
}
