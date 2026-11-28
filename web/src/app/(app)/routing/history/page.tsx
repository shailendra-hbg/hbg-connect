import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { flat, type SP } from "@/lib/query";
import { OUTCOMES, loadRoutingHistory } from "@/lib/routing-history";
import { FINAL_TONE, OUTCOME_COLOR, OUTCOME_TONE } from "@/config/routing-history";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PagedTable } from "@/components/client-pagination";
import { BarChartBox } from "@/components/charts";
import { DecisionOpen, DecisionProvider, SupDot } from "./decision-modal";

export const metadata: Metadata = { title: "Routing History" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);
const stamp = (d: Date) => `${d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}, ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;
const qs = (sp: Record<string, string | undefined>) => new URLSearchParams(Object.entries(sp).filter((e): e is [string, string] => !!e[1])).toString();

/* routing-history.php: Routing History */
export default async function RoutingHistory({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("routing");
  const sp = flat(await searchParams);
  /* ?session=RS-… (from Allocation Exceptions) searches for the session and opens it */
  const d = await loadRoutingHistory(sp.session && !sp.q ? { ...sp, q: sp.session } : sp);
  const k = d.kpi, maxWhy = Math.max(1, ...d.why.map((w) => w.count));
  const view = d.rows.map((r) => ({ ...r, at: r.createdAt.toISOString(), createdAt: undefined }));
  const initial = sp.session ? d.rows.find((r) => r.sessionRef === sp.session)?.id : undefined;

  return (
    <DecisionProvider rows={view} initial={initial}>
      <PageHeader title="Routing History" crumbs={[{ label: "Routing & Allocation" }, { label: "Routing History" }]}
        description={`Every routing decision: which surveys a respondent was checked against, which rules applied, fallback attempts and the final outcome.${d.isToday ? "" : ` Latest decision ${d.lastAt.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" })}.`}`}
        actions={<div className="flex gap-2">
          <ButtonLink href={`/api/export/routing-history?${qs(sp)}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />Export</ButtonLink>
          <ButtonLink href="/routing/rules" variant="light" size="sm"><Icon name="fas fa-list-ol" className="mr-1" />Routing Rules</ButtonLink>
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Routing Decisions" value={k.total.toLocaleString("en-US")} hint={`respondent sessions ${d.rangeText}`} hintTone="plain" tone="info" icon={<Icon name="fas fa-route" />} />
        <StatCard label="Routed First Try" value={`${pc(k.routed, k.total).toFixed(1)}%`} hint={`${k.routed.toLocaleString("en-US")} sessions qualified on the first survey`} hintTone="plain" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Routed by Fallback" value={k.fallback} hint={`${pc(k.fallback, k.total).toFixed(1)}% needed a second or third survey`} hintTone="plain" tone="warning" icon={<Icon name="fas fa-redo" />} />
        <StatCard label="Not Routed" value={k.noMatch + k.blocked} hint={`${k.noMatch} no match • ${k.blocked} blocked at security`} hintTone={k.noMatch + k.blocked ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-ban" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Why Attempts Failed" description="Failed survey attempts, no-match results and security blocks for the decisions shown" icon={<Icon name="fas fa-exclamation-circle" />} />
          <div className="space-y-2 p-4 text-xs">
            {d.why.map((w) => <div key={w.reason}><div className="flex justify-between"><span>{w.reason}</span><span className="font-semibold">{w.count}</span></div>
              <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-[#eef1f5]"><div className="h-full bg-[#d9534f]" style={{ width: `${(w.count / maxWhy) * 100}%` }} /></div></div>)}
            {!d.why.length && <p className="py-10 text-center text-muted">No failed attempts.</p>}
          </div>
        </Card>
        <Card>
          <CardHeader title="Outcome by Supplier" description={`Decisions ${d.rangeText}`} icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4">{d.bySup.length ? <BarChartBox data={d.bySup} x="label" stacked horizontal height={Math.max(180, d.bySup.length * 34)} series={OUTCOMES.map((o) => ({ key: o, label: o, color: OUTCOME_COLOR[o] }))} /> : <p className="py-16 text-center text-xs text-muted">No decisions in this range.</p>}</div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Decision Log" description="One row per respondent session that reached the router" icon={<Icon name="fas fa-history" />} />
        <FilterBar search="Search session, transaction or survey..." filters={[
          { name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers },
          { name: "survey", label: "Survey", placeholder: "All Surveys", options: d.opts.surveys },
          { name: "outcome", label: "Outcome", placeholder: "All Outcomes", options: OUTCOMES.map((o) => ({ value: o, label: o })) },
          { name: "range", label: "Range", placeholder: "Last 7 days", options: [{ value: "today", label: "Today" }, { value: "yesterday", label: "Yesterday" }] },
        ]} />
        <PagedTable colSpan={8} entity="decisions" empty={sp.q || sp.supplier || sp.survey || sp.outcome || sp.session ? "No routing decisions match the selected filters." : "No routing decisions yet."}
          head={<thead><tr className="bg-[#f7f9fc]">{["Time", "Session", "Supplier", "Market", "Surveys Tried", "Routing", "Final Status", "Action"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>}
          rows={d.rows.map((r) => (
            <tr key={r.id} className="text-xs">
              <td className={`${td} whitespace-nowrap`}>{stamp(r.createdAt)}</td>
              <td className={td}><div className="font-mono text-[11px] font-semibold text-primary">{r.sessionRef}</div><div className={sub}>{r.txnRef}</div><div className={sub}>ref {r.respondentRef}</div></td>
              <td className={`${td} whitespace-nowrap`}><SupDot id={r.supplierId} />{r.supplier}</td>
              <td className={td}>{r.country}<div className={sub}>{r.language} • {r.device}</div></td>
              <td className={td}>{r.attempts.length ? <div className="flex flex-wrap items-center gap-1">{r.attempts.map((a, i) => <span key={i} className="inline-flex items-center gap-1">{i > 0 && <Icon name="fas fa-angle-right" className="text-[#adb5bd]" />}
                <span className={`rounded px-1.5 py-0.5 font-mono text-[11px] ${a.ok ? "bg-[#e6f4f1] text-[#1e7b6a]" : "bg-[#fdecee] text-[#a3262f]"}`} title={`${a.name}: ${a.text}`}>{a.code.slice(-6)} <Icon name={a.ok ? "fas fa-check" : "fas fa-times"} /></span></span>)}</div>
                : <span className={sub}>{r.reasons[0] ?? ""}</span>}</td>
              <td className={td}><Badge tone={OUTCOME_TONE[r.outcome]}>{r.outcome}</Badge></td>
              <td className={td}><Badge tone={FINAL_TONE[r.finalStatus] ?? "neutral"}>{r.finalStatus}</Badge>{r.survey && <div className={sub}>{r.survey}</div>}</td>
              <td className={td}><DecisionOpen id={r.id} /></td>
            </tr>
          ))} />
      </Card>
    </DecisionProvider>
  );
}
