import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { PAY_STATUSES, loadPayables } from "@/lib/supplier-payments";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PayTable } from "./pay-table";

export const metadata: Metadata = { title: "Supplier Payments" };

const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const mLong = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const qs = (sp: Record<string, string | undefined>) => new URLSearchParams(Object.entries(sp).filter((e): e is [string, string] => !!e[1])).toString();

/* supplier-payments.php: Supplier Payments */
export default async function SupplierPayments({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("finance");
  const sp = flat(await searchParams);
  const d = await loadPayables(sp), k = d.kpi;
  const filtered = !!(sp.q || sp.period || sp.supplier || sp.status);

  return (
    <>
      <PageHeader title="Supplier Payments" crumbs={[{ label: "Finance" }, { label: "Supplier Payments" }]}
        description="What HBG owes each supplier per month: approved after client reconciliation, matched to the supplier's invoice, then scheduled and paid."
        actions={<div className="flex flex-wrap gap-2">
          {canDo(user.permissions, "Finance.Payable.Export") && <ButtonLink href={`/api/export/supplier-payables?${qs(sp)}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />Export</ButtonLink>}
          <ButtonLink href="/finance/transactions" variant="light" size="sm"><Icon name="fas fa-receipt" className="mr-1" />Transactions</ButtonLink>
          <ButtonLink href="/finance/reconciliation" size="sm"><Icon name="fas fa-balance-scale" className="mr-1" />Reconciliation</ButtonLink>
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Approved, Not Paid" value={money(k.approved)} hint={k.approvedN ? `${k.approvedN} payable${k.approvedN === 1 ? "" : "s"}${k.scheduled ? ` • ${money(k.scheduled)} scheduled` : ""}${k.nextDue ? ` • next due ${day(k.nextDue)}` : ""}` : "nothing approved and unpaid"} hintTone="plain" tone="success" icon={<Icon name="fas fa-money-check-alt" />} />
        <StatCard label="Waiting on Reconciliation" value={money(k.pending)} hint={k.pending ? `waits on ${k.waits.join(", ")}` : "every closed month is reconciled"} hintTone="plain" tone="warning" icon={<Icon name="fas fa-hourglass-half" />} />
        <StatCard label="On Hold" value={money(k.hold)} hint={k.holdText.length ? k.holdText.join(", ") : "no payables on hold"} hintTone={k.hold ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-pause-circle" />} />
        <StatCard label="Paid, Last 90 Days" value={money(k.paid)} hint={`${k.paidN} payment${k.paidN === 1 ? "" : "s"} since ${day(k.since)}`} hintTone="plain" tone="info" icon={<Icon name="fas fa-check-circle" />} />
      </div>

      <Card>
        <CardHeader title="Supplier Payables" description={`${mLong(k.cur)} is accruing ${money(k.accruing)} so far and becomes payable after month end and reconciliation.`} icon={<Icon name="fas fa-truck-loading" />} />
        <FilterBar search="Payable, supplier, invoice, payment ref..." filters={[
          { name: "period", label: "Period", placeholder: "All Periods", options: d.opts.months.map((m) => ({ value: m, label: `${mLong(m)}${m === k.cur ? " (accruing)" : ""}` })) },
          { name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers },
          { name: "status", label: "Status", placeholder: "Not fully paid", options: [{ value: "all", label: "All Statuses" }, ...PAY_STATUSES.map((s) => ({ value: s, label: s }))] },
        ]} />
        <PayTable key={qs(sp)} rows={d.rows} today={d.today} canAct={canDo(user.permissions, "Finance.Payable.Approve")} empty={filtered ? "No payables match the selected filters." : "Every payable is paid."} />
      </Card>
    </>
  );
}
