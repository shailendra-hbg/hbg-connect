import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { fmt } from "@/lib/utils";
import { loadAllocationExceptions } from "@/lib/allocation-exceptions";
import { AEX_CATS, AEX_SEV_TONE, AEX_STATE_TONE, AEX_STATES, linkOf, spanText } from "@/config/allocation-exceptions";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PagedTable } from "@/components/client-pagination";
import { AexOpen, AexProvider } from "./exception-modal";

export const metadata: Metadata = { title: "Allocation Exceptions" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const stamp = (d: Date) => {
  const today = new Date().toDateString() === d.toDateString();
  return `${today ? "Today" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}, ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
};
const exportQs = (sp: Record<string, string | undefined>) => new URLSearchParams(Object.entries(sp).filter((e): e is [string, string] => !!e[1])).toString();

/* allocation-exceptions.php: Allocation Exceptions */
export default async function AllocationExceptions({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("alerts");
  const sp = flat(await searchParams);
  const d = await loadAllocationExceptions(sp);
  const k = d.kpi;
  const view = d.rows.map((x) => ({ ...x, enteredAt: x.enteredAt?.toISOString() ?? null, raisedAt: x.raisedAt.toISOString(), trace: x.trace.map((t) => ({ ...t, at: t.at.toISOString() })), activity: x.activity.map((a) => ({ ...a, at: a.at.toISOString() })) }));
  const initial = sp.exception ? d.rows.find((x) => x.code === sp.exception)?.id : undefined;

  return (
    <AexProvider rows={view} canEdit={canDo(user.permissions, "Alert.Edit")} initial={initial}>
      <PageHeader title="Allocation Exceptions" crumbs={[{ label: "Alerts & Exceptions" }, { label: "Allocation Exceptions" }]}
        description={`Respondent sessions and supplier allocations that need a decision. Data to ${fmt.dateTime(new Date())}.`}
        actions={<div className="flex gap-2">
          <ButtonLink href={`/api/export/allocation-exceptions?${exportQs(sp)}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />CSV</ButtonLink>
          <ButtonLink href="/routing/history" variant="light" size="sm"><Icon name="fas fa-history" className="mr-1" />Routing History</ButtonLink>
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Open Exceptions" value={k.open} hint={`${k.sessions} sessions • ${k.allocations} allocations`} hintTone="plain" tone="danger" icon={<Icon name="fas fa-exclamation-triangle" />} />
        <StatCard label="Stuck Sessions" value={k.stuck} hint={k.stuck ? `longest in survey ${spanText(k.longest)}` : "none"} hintTone="plain" tone="warning" icon={<Icon name="fas fa-hourglass-half" />} />
        <StatCard label="Missing or Invalid Status" value={k.status} hint={`${k.missing} missing • ${k.invalid} invalid redirects`} hintTone="plain" tone="info" icon={<Icon name="fas fa-question-circle" />} />
        <StatCard label="Unresolved Transactions" value={k.txns} hint={k.txns ? `${fmt.money(k.unbooked)} revenue not booked` : "none"} hintTone={k.txns ? "red" : "plain"} tone="purple" icon={<Icon name="fas fa-receipt" />} />
      </div>

      <Card>
        <CardHeader title="Routing and Allocation Exceptions" description="Respondent sessions that need a decision, and allocations that are not behaving as set up" icon={<Icon name="fas fa-random" />} />
        <FilterBar search="Search exception, session or transaction..." filters={[
          { name: "category", label: "Category", placeholder: "All Categories", options: Object.keys(AEX_CATS).map((c) => ({ value: c, label: c })) },
          { name: "survey", label: "Survey", placeholder: "All Surveys", options: d.surveys },
          { name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.suppliers },
          { name: "state", label: "Status", placeholder: "Open and Waiting", options: AEX_STATES },
        ]} />
        <PagedTable colSpan={7} entity="exceptions" empty={sp.q || sp.category || sp.survey || sp.supplier || sp.state ? "No exceptions match the selected filters." : "No exceptions."}
          head={<thead><tr className="bg-[#f7f9fc]">{["Severity", "Exception", "Survey and Supplier", "Session or Scope", "Raised", "Status", "Actions"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>}
          rows={d.rows.map((x) => {
            const link = linkOf(x), active = x.status !== "Resolved";
            return (
              <tr key={x.id} className="text-xs">
                <td className={td}><StatusBadge value={x.severity} label={x.severity} tone={AEX_SEV_TONE[x.severity]} /></td>
                <td className={td}><div className="font-semibold text-primary">{x.title}</div><div className={sub}>{x.code} • {x.category}</div></td>
                <td className={td}><div>{x.survey ?? "All surveys"}</div><div className={sub}>{x.client ? `${x.client} • ` : ""}{x.supplier ?? "all suppliers"}</div></td>
                <td className={td}>{x.session ? <><div className="font-mono text-[11px]">{x.session}</div><div className={sub}>{x.txn} • entered {x.enteredAt ? stamp(x.enteredAt) : "-"}</div></> : <><div>Allocation</div><div className={sub}>{x.owner}</div></>}</td>
                <td className={td}><div>{stamp(x.raisedAt)}</div><div className={sub}>{spanText(x.ageMin)} ago</div></td>
                <td className={td}><StatusBadge value={x.status} label={x.status} tone={AEX_STATE_TONE[x.status]} />
                  <div className={sub}>{x.status === "Resolved" ? `${x.decision && x.decision !== "resolved" ? `${x.decision} • ` : ""}by ${x.resolvedBy ?? "-"}` : x.status === "Waiting on Client" ? `chased by ${x.chasedBy}` : `owner ${x.owner}`}</div></td>
                <td className={td}><div className="flex flex-wrap items-center gap-2"><AexOpen id={x.id} active={active} /><Link href={link.href} className="text-[11px] font-semibold text-primary hover:text-gold">{link.label}</Link></div></td>
              </tr>
            );
          })} />
      </Card>
    </AexProvider>
  );
}
