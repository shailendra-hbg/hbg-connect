import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { loadAllocationPolicies } from "@/lib/allocation-policies";
import { METHODS, POLICY_STATUSES, guardText, scopeLines, shares } from "@/config/allocation-policies";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PagedTable } from "@/components/client-pagination";
import { AddPolicyButton, PolicyActions, PolicyProvider, PolicyToggle, SplitBar, SplitLegend } from "./policy-dialogs";

export const metadata: Metadata = { title: "Allocation Rules" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const STATUS_TONE: Record<string, "success" | "neutral" | "info" | "warning"> = { Active: "success", Inactive: "neutral", Scheduled: "info", Expired: "warning" };
const fmtDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const qs = (sp: Record<string, string | undefined>) => new URLSearchParams(Object.entries(sp).filter((e): e is [string, string] => !!e[1])).toString();

/* allocation-rules.php: Allocation Rules */
export default async function AllocationRules({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("routing");
  const sp = flat(await searchParams);
  const d = await loadAllocationPolicies(sp);
  const k = d.kpi;

  return (
    <PolicyProvider policies={d.all} sup={d.sup} opts={d.opts} clients={d.clients} canEdit={canDo(user.permissions, "Routing.Edit")}>
      <PageHeader title="Allocation Rules" crumbs={[{ label: "Routing & Allocation" }, { label: "Allocation Rules" }]}
        description="Reusable policies for splitting survey traffic between suppliers, with commercial guardrails, performance weighting and pacing."
        actions={<div className="flex flex-wrap gap-2">
          <ButtonLink href={`/api/export/allocation-policies?${qs(sp)}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />Export</ButtonLink>
          <AddPolicyButton />
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active Policies" value={k.active} hint={`${k.other} off, scheduled or expired`} hintTone="plain" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Surveys Covered" value={k.covered} hint={`${k.total - k.covered} of ${k.total} surveys use the default`} hintTone="plain" tone="info" icon={<Icon name="fas fa-poll" />} />
        <StatCard label="Default Policy" value={<span className="text-base">{k.def?.name ?? "None"}</span>} hint={k.def ? `${k.def.code} • ${k.def.method}` : "Set a default policy"} hintTone={k.def ? "plain" : "red"} tone="purple" icon={<Icon name="fas fa-star" />} />
        <StatCard label="Lowest Margin Floor" value={k.low ? `${k.low.margin}%` : "—"} hint={k.low?.name ?? "no active policies"} hintTone="plain" tone="warning" icon={<Icon name="fas fa-percent" />} />
      </div>

      <Card>
        <CardHeader title="Allocation Policies" description={<>A survey uses the policy applied to it, or the default policy. Per-survey overrides live in <Link href="/routing/supplier-allocation" className="text-primary hover:text-gold">Supplier Allocation</Link>.</>} icon={<Icon name="fas fa-sliders-h" />} />
        <FilterBar search="Search policies..." filters={[
          { name: "method", label: "Method", placeholder: "All Methods", options: Object.entries(METHODS).map(([v, m]) => ({ value: v, label: m.label })) },
          { name: "status", label: "Status", placeholder: "All Status", options: POLICY_STATUSES.map((s) => ({ value: s, label: s })) },
        ]} />
        <PagedTable colSpan={7} entity="policies" empty={d.all.length ? "No policies match the selected filters." : "No allocation policies yet."}
          head={<thead><tr className="bg-[#f7f9fc]">{["Policy", "Traffic Split", "Guardrails", "Scope", "Surveys", "Status & Dates", "Actions"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>}
          rows={d.rows.map((p) => {
            const s = shares(p, d.sup);
            return (
              <tr key={p.id} className="text-xs">
                <td className={`${td} min-w-[200px] whitespace-normal`}><div className="font-semibold text-primary">{p.name}{p.isDefault && <Badge tone="warning" className="ml-1.5">Default</Badge>}</div>
                  <div className="mt-0.5"><Badge tone={METHODS[p.method]?.tone ?? "info"}>{METHODS[p.method]?.label ?? p.method}</Badge></div><div className={sub}>{p.code} • v{p.version} • {p.by}</div></td>
                <td className={`${td} min-w-[220px] whitespace-normal`}><SplitBar items={s} /><SplitLegend items={s} sup={d.sup} /></td>
                <td className={`${td} min-w-[170px] whitespace-normal`}>{guardText(p.commercial, p.pacing).map((g) => <div key={g}>{g}</div>)}</td>
                <td className={`${td} min-w-[150px] whitespace-normal`}>{scopeLines(p.scope, d.clients).map((l) => <div key={l} className={l.startsWith("All") ? "text-[#8d95a7]" : ""}>{l}</div>)}</td>
                <td className={td}><div className="font-semibold">{p.surveys.length} survey{p.surveys.length === 1 ? "" : "s"}</div>{p.isDefault && <div className={sub}>plus all uncovered</div>}</td>
                <td className={td}><PolicyToggle p={p} /><div className="mt-1"><StatusBadge value={p.status} label={p.status} tone={STATUS_TONE[p.status]} /></div>
                  <div className={sub}>{p.startDate ? `From ${fmtDate(p.startDate)}` : "No start"}</div><div className={sub}>{p.endDate ? `Until ${fmtDate(p.endDate)}` : "No end date"}</div></td>
                <td className={td}><PolicyActions p={p} /></td>
              </tr>
            );
          })} />
      </Card>
    </PolicyProvider>
  );
}
