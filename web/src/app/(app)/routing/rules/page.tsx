import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { loadRoutingRules } from "@/lib/routing-rules";
import { RULE_STATUSES, RULE_TYPES, actionText, condText, scopeText } from "@/config/routing-rules";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PagedTable } from "@/components/client-pagination";
import { HeaderButtons, RuleActions, RuleToggle, RulesProvider } from "./rule-dialogs";

export const metadata: Metadata = { title: "Routing Rules" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const STATUS_TONE: Record<string, "success" | "neutral" | "info" | "warning"> = { Active: "success", Inactive: "neutral", Scheduled: "info", Expired: "warning" };
const fmtDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const qs = (sp: Record<string, string | undefined>) => new URLSearchParams(Object.entries(sp).filter((e): e is [string, string] => !!e[1])).toString();

/* routing-rules.php: Routing Rules */
export default async function RoutingRules({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("routing");
  const sp = flat(await searchParams);
  const d = await loadRoutingRules(sp);
  const k = d.kpi, n = d.names;
  const view = d.all.map((r) => ({ ...r, modified: undefined, by: undefined, history: r.history.map((h) => ({ ...h, at: h.at.toISOString() })) }));
  const order = d.all.map((r) => r.id);

  return (
    <RulesProvider rules={view} opts={d.opts} names={n} canEdit={canDo(user.permissions, "Routing.Edit")}>
      <PageHeader title="Routing Rules" crumbs={[{ label: "Routing & Allocation" }, { label: "Routing Rules" }]}
        description="Decide which surveys each respondent can reach, in what order, and what happens when nothing matches."
        actions={<div className="flex flex-wrap gap-2">
          <ButtonLink href={`/api/export/routing-rules?${qs(sp)}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />Export</ButtonLink>
          <HeaderButtons />
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active Rules" value={k.active} hint={`${k.off} off, ${k.expired} expired`} hintTone="plain" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Exclusion Rules" value={k.exclusion} hint="active supplier/client blocks" hintTone="plain" tone="danger" icon={<Icon name="fas fa-ban" />} />
        <StatCard label="Scheduled" value={k.scheduled} hint={k.nextStart ? `next starts ${fmtDate(k.nextStart)}` : "nothing scheduled"} hintTone="plain" tone="info" icon={<Icon name="far fa-calendar-alt" />} />
        <StatCard label="Ending Soon" value={k.ending.length} hint={k.ending.length ? `${k.ending.join(", ")} within 7 days` : "none in the next 7 days"} hintTone={k.ending.length ? "red" : "plain"} tone="warning" icon={<Icon name="fas fa-hourglass-end" />} />
      </div>

      <Card>
        <CardHeader title="Rule List" description="Rules run in priority order for every respondent entry. Priority 1 runs first." icon={<Icon name="fas fa-list-ol" />} />
        <FilterBar search="Search rules..." filters={[
          { name: "type", label: "Type", placeholder: "All Types", options: Object.keys(RULE_TYPES).map((t) => ({ value: t, label: t })) },
          { name: "status", label: "Status", placeholder: "All Status", options: RULE_STATUSES.map((s) => ({ value: s, label: s })) },
          { name: "scope", label: "Scope", placeholder: "All Scopes", options: [{ value: "global", label: "Global (all traffic)" }, ...d.opts.clients.map((c) => ({ value: `client:${c.value}`, label: `Client: ${c.label}` })), ...d.opts.suppliers.map((s) => ({ value: `supplier:${s.value}`, label: `Supplier: ${s.label}` }))] },
        ]} />
        <PagedTable colSpan={7} entity="rules" empty={d.all.length ? "No rules match the selected filters." : "No routing rules yet."}
          head={<thead><tr className="bg-[#f7f9fc]">{["Rule", "Type", "Conditions", "Action", "Scope", "Status & Dates", "Actions"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>}
          rows={d.rows.map((r) => {
            const v = view.find((x) => x.id === r.id)!, i = order.indexOf(r.id);
            return (
              <tr key={r.id} className="text-xs">
                <td className={td}><div className="flex items-start gap-2"><span className="mt-0.5 inline-grid min-w-6 place-items-center rounded bg-[#eef1f7] px-1 text-[11px] font-semibold text-primary">{r.priority}</span>
                  <div><div className="font-semibold text-primary">{r.name}</div><div className={sub}>{r.code} • v{r.version}</div></div></div></td>
                <td className={td}><Badge tone={RULE_TYPES[r.type]?.tone ?? "neutral"}>{r.type}</Badge></td>
                <td className={`${td} min-w-[220px] max-w-[300px] whitespace-normal`}>{r.conds.length ? r.conds.map((c, j) => <span key={j}>{j > 0 && <span className="mx-1 text-[10px] font-semibold text-[#8d95a7]">AND</span>}<span className="inline-block rounded bg-[#f3f5f9] px-1.5 py-0.5">{condText(c, n)}</span></span>)
                  : <span className="italic text-[#8d95a7]">{r.type === "Fallback" ? "No survey left" : "Always"}</span>}</td>
                <td className={`${td} min-w-[180px] max-w-[240px] whitespace-normal`}>{actionText(r.type, r.settings, n)}</td>
                <td className={td}>{scopeText(r.scope, n).map((s) => <div key={s} className={s === "Global" ? "text-[#8d95a7]" : ""}>{s}</div>)}</td>
                <td className={td}><RuleToggle r={v} /><div className="mt-1"><StatusBadge value={r.status} label={r.status} tone={STATUS_TONE[r.status]} /></div>
                  <div className={sub}>{r.startDate ? `From ${fmtDate(r.startDate)}` : "No start"}</div><div className={sub}>{r.endDate ? `Until ${fmtDate(r.endDate)}` : "No end date"}</div></td>
                <td className={td}><RuleActions r={v} first={i === 0} last={i === order.length - 1} /></td>
              </tr>
            );
          })} />
      </Card>
    </RulesProvider>
  );
}
