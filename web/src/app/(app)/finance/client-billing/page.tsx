import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { BILL_STATUSES, loadBilling } from "@/lib/client-billing";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { BillingTable } from "./billing-table";

export const metadata: Metadata = { title: "Client Billing" };

const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
const day = (d: string, yr = false) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(yr ? { year: "numeric" } : {}), timeZone: "UTC" });
const mLong = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const mShort = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";

/* client-billing.php: Client Billing */
export default async function ClientBilling({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("finance");
  const sp = flat(await searchParams);
  const d = await loadBilling(sp), k = d.kpi;
  const filtered = !!(sp.q || sp.period || sp.client || sp.status);
  const tot = d.accounts.reduce((t, a) => ({ billed: t.billed + a.billed, open: t.open + a.open, over: t.over + a.over }), { billed: 0, open: 0, over: 0 });
  const active = d.accounts.find((a) => String(a.id) === sp.client);

  return (
    <>
      <PageHeader title="Client Billing" crumbs={[{ label: "Finance" }, { label: "Client Billing" }]}
        description="What each client owes per month: invoiced after reconciliation, then tracked until the payment comes in."
        actions={<div className="flex flex-wrap gap-2">
          {canDo(user.permissions, "Finance.Invoice.Export") && <ButtonLink href={`/api/export/client-billing?${qs(sp)}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />Export</ButtonLink>}
          <ButtonLink href="/finance/invoices" variant="light" size="sm"><Icon name="fas fa-file-invoice" className="mr-1" />Invoices</ButtonLink>
          <ButtonLink href="/finance/reconciliation" size="sm"><Icon name="fas fa-balance-scale" className="mr-1" />Reconciliation</ButtonLink>
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Unbilled Revenue" value={money(k.accruing + k.draft + k.ready)} hint={`${money(k.accruing)} accruing in ${mShort(k.cur)}${k.ready ? ` • ${money(k.ready)} ready to invoice` : ""}`} hintTone="plain" tone="info" icon={<Icon name="fas fa-file-signature" />} />
        <StatCard label="Waiting on Reconciliation" value={money(k.draft)} hint={k.draftText.length ? k.draftText.join(", ") : "every closed month is reconciled"} hintTone="plain" tone="warning" icon={<Icon name="fas fa-hourglass-half" />} />
        <StatCard label="Outstanding Receivables" value={money(k.open)} hint={`${k.openN} invoice${k.openN === 1 ? "" : "s"} • ${k.over ? `${money(k.over)} overdue` : "none overdue"}`} hintTone={k.over ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-file-invoice-dollar" />} />
        <StatCard label="Collected, Last 90 Days" value={money(k.got)} hint={`${k.gotN} payment${k.gotN === 1 ? "" : "s"} since ${day(k.since)}`} hintTone="plain" tone="success" icon={<Icon name="fas fa-hand-holding-usd" />} />
      </div>

      <Card className="mb-4">
        <CardHeader title="Client Accounts" description="Select a client to see only its billing periods" icon={<Icon name="fas fa-building" />}
          actions={active ? <Link href={`/finance/client-billing?${qs(sp, { client: undefined })}`} scroll={false} className="text-xs font-semibold text-primary hover:text-gold"><Icon name="fas fa-times mr-1" />Show all clients</Link> : undefined} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["Client", "Terms", "Billed This Year", "Outstanding", "Overdue", "Avg Days to Pay", "Last Payment"].map((c, i) => <th key={c} className={`${th} ${i > 1 && i < 6 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
            <tbody>
              {d.accounts.map((a) => (
                <tr key={a.id} className={String(a.id) === sp.client ? "bg-[#f4f6fb]" : ""}>
                  <td className={td}><Link href={`/finance/client-billing?${qs(sp, { client: String(a.id) === sp.client ? undefined : String(a.id) })}`} scroll={false} className="font-semibold text-primary hover:text-gold">{a.name}</Link>
                    {a.po && <span className="ml-1 rounded bg-[#eef1f5] px-1 text-[10px] text-[#657087]">PO</span>}<div className={sub}>{a.contact}</div></td>
                  <td className={td}>Net {a.terms}</td>
                  <td className={`${td} text-right`}>{money(a.billed)}</td>
                  <td className={`${td} text-right`}>{money(a.open)}</td>
                  <td className={`${td} text-right`}>{a.over > 0 ? <span className="text-[#d9534f]">{money(a.over)}</span> : <span className="text-[#8d95a7]">none</span>}</td>
                  <td className={`${td} text-right`}>{a.days == null ? <span className="text-[#8d95a7]">—</span> : <>{a.days} days<div className={a.days > a.terms ? "text-[11px] text-[#d9534f]" : sub}>{a.days > a.terms ? `${a.days - a.terms} over terms` : "within terms"}</div></>}</td>
                  <td className={td}>{a.last ? <>{money(a.last.amount)}<div className={sub}>{day(a.last.on, true)}</div></> : <span className="text-[#8d95a7]">none yet</span>}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr className="font-semibold"><td className={td} colSpan={2}>Total</td><td className={`${td} text-right`}>{money(tot.billed)}</td><td className={`${td} text-right`}>{money(tot.open)}</td><td className={`${td} text-right`}>{money(tot.over)}</td><td className={td} colSpan={2} /></tr></tfoot>
          </table>
        </div>
      </Card>

      <Card>
        <CardHeader title={active ? `Billing Periods • ${active.name}` : "Billing Periods"} description={`${mLong(k.cur)} is accruing and is invoiced after month end and reconciliation.`} icon={<Icon name="fas fa-calendar-alt" />} />
        <FilterBar search="Invoice number, PO, payment ref..." filters={[
          { name: "period", label: "Period", placeholder: "All Periods", options: d.opts.months.map((m) => ({ value: m, label: `${mLong(m)}${m === k.cur ? " (accruing)" : ""}` })) },
          { name: "client", label: "Client", placeholder: "All Clients", options: d.opts.clients },
          { name: "status", label: "Status", placeholder: "Not fully paid", options: [{ value: "all", label: "All Statuses" }, ...BILL_STATUSES.map((s) => ({ value: s, label: s }))] },
        ]} />
        <BillingTable key={qs(sp)} rows={d.rows} today={d.today} canIssue={canDo(user.permissions, "Finance.Invoice.Create")} canPay={canDo(user.permissions, "Finance.Invoice.Approve")}
          empty={filtered ? "No billing periods match the selected filters." : "Every invoice is paid."} />
      </Card>
    </>
  );
}
