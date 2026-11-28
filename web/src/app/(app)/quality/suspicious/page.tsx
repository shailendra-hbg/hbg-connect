import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { loadQualityEvents } from "@/lib/quality-events";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { EventsTable } from "./events-table";

export const metadata: Metadata = { title: "Suspicious Activity" };

const n0 = (v: number) => v.toLocaleString("en-US");
const when = (d: Date) => d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();

/* suspicious-activity.php: Suspicious Activity (?event=QE-… opens one event) */
export default async function SuspiciousActivity({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("quality");
  const sp = flat(await searchParams);
  const d = await loadQualityEvents(sp.event && !sp.q ? { ...sp, q: sp.event, queue: sp.queue ?? "all", range: sp.range ?? "30" } : sp, user.id);
  const k = d.kpi;
  const view = d.rows.map((e) => ({
    id: e.id, code: e.code, type: e.type, typeName: e.typeName, rule: e.rule, action: e.action, at: e.at.toISOString(), sessionRef: e.sessionRef, surveyCode: e.surveyCode, surveyName: e.surveyName,
    supplierId: e.supplierId, supplier: e.supplier, respondentRef: e.respondentRef, device: e.device, ip: e.ip, score: e.score, level: e.level, status: e.status, assignee: e.assignee, note: e.note, profile: e.profile,
    related: e.related.map((r) => ({ ...r, at: r.at.toISOString() })),
  }));
  const initial = sp.event ? d.rows.find((e) => e.code === sp.event)?.id : undefined;

  return (
    <>
      <PageHeader title="Suspicious Activity" crumbs={[{ label: "Quality & Fraud" }, { label: "Suspicious Activity" }]}
        description="Quality and fraud events from every rule and partner check, with the manual review queue for flagged cases."
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb]">
            {([["1", "Today"], ["7", "7 Days"], ["30", "30 Days"]] as const).map(([v, l]) => <Link key={v} href={`/quality/suspicious?${qs(sp, { range: v === "7" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${String(d.range) === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>
          <ButtonLink href={`/api/export/quality-events?${qs(sp)}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />Export</ButtonLink>
          <ButtonLink href="/quality/blocklist" variant="light" size="sm"><Icon name="fas fa-ban" className="mr-1" />Blocklist</ButtonLink>
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Waiting for Review" value={n0(k.open)} hint={`${k.unassigned} unassigned${k.oldest ? ` • oldest ${when(k.oldest)}` : ""}`} hintTone="plain" tone="warning" icon={<Icon name="fas fa-hourglass-half" />} />
        <StatCard label="Assigned to Me" value={n0(k.mine)} hint={k.mine ? `${k.mineHigh} of them high risk` : "nothing assigned to you"} hintTone="plain" tone="info" icon={<Icon name="fas fa-user-check" />} />
        <StatCard label="High-Risk Open" value={n0(k.high)} hint={`${k.critical} critical, ${k.high - k.critical} high`} hintTone={k.high ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-exclamation-triangle" />} />
        <StatCard label="Reviewed" value={n0(k.done)} hint={`${n0(k.confirmed)} confirmed, ${n0(k.done - k.confirmed)} cleared, ${d.rangeText}`} hintTone="plain" tone="success" icon={<Icon name="fas fa-clipboard-check" />} />
      </div>

      <Card>
        <CardHeader title="Quality Events" description={d.queue === "open" ? "Flagged events waiting for a decision, highest risk first. The date range does not hide open events." : "Every event in the date range, including ones blocked automatically."} icon={<Icon name="fas fa-user-secret" />}
          actions={<div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb]">
            {([["open", "Review Queue"], ["all", "All Events"]] as const).map(([v, l]) => <Link key={v} href={`/quality/suspicious?${qs(sp, { queue: v === "open" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.queue === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>} />
        <FilterBar search="Search event, session, respondent, device or IP..." filters={[
          { name: "type", label: "Event Type", placeholder: "All Event Types", options: d.opts.types },
          { name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers },
          { name: "risk", label: "Risk", placeholder: "All Risk Levels", options: ["Critical", "High", "Medium", "Low"].map((v) => ({ value: v, label: v })) },
          { name: "assignee", label: "Assignee", placeholder: "Anyone", options: [{ value: "me", label: "Assigned to me" }, { value: "none", label: "Unassigned" }] },
        ]} />
        <EventsTable rows={view} canReview={canDo(user.permissions, "Quality.Approve")} initial={initial}
          empty={d.queue === "open" ? "Nothing waiting for review." : "No events match the selected filters."} />
      </Card>
    </>
  );
}
