import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { loadInvoices } from "@/lib/invoices";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { DocsTable } from "./docs-table";

export const metadata: Metadata = { title: "Invoices" };

const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
const day = (d: string, yr = false) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(yr ? { year: "numeric" } : {}), timeZone: "UTC" });
const mLong = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const qs = (sp: Record<string, string | undefined>) => new URLSearchParams(Object.entries(sp).filter((e): e is [string, string] => !!e[1])).toString();
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";

/* invoices.php: Invoices */
export default async function Invoices({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("finance");
  const sp = flat(await searchParams);
  const d = await loadInvoices(sp), k = d.kpi, p = user.permissions;
  const filtered = !!(sp.q || sp.type || sp.party || sp.period || sp.state);
  const label = { Receivables: "Owed to HBG by clients", Payables: "Owed by HBG to suppliers, current month excluded" };

  return (
    <>
      <PageHeader title="Invoices" crumbs={[{ label: "Finance" }, { label: "Invoices" }]}
        description="Every client invoice, supplier invoice and credit note, matched to reconciled revenue or HBG's payable and sent to the accounting system in batches."
        actions={<div className="flex flex-wrap gap-2">
          {canDo(p, "Finance.Invoice.Export") && <ButtonLink href={`/api/export/finance-invoices?${qs(sp)}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />Export</ButtonLink>}
          <ButtonLink href="/finance/client-billing" variant="light" size="sm"><Icon name="fas fa-file-invoice-dollar" className="mr-1" />Client Billing</ButtonLink>
          <ButtonLink href="/finance/supplier-payments" size="sm"><Icon name="fas fa-hand-holding-usd" className="mr-1" />Supplier Payments</ButtonLink>
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Invoiced to Clients" value={money(k.sales)} hint={`${k.salesN} invoices since ${k.since ? mLong(k.since) : "—"} • ${k.salesOpen} not fully paid`} hintTone="plain" tone="success" icon={<Icon name="fas fa-arrow-up" />} />
        <StatCard label="Invoiced by Suppliers" value={money(k.bills)} hint={`${k.billsN} invoices • ${k.missing ? `${k.missing} not received` : "none missing"}`} hintTone={k.missing ? "red" : "plain"} tone="warning" icon={<Icon name="fas fa-arrow-down" />} />
        <StatCard label="Match Exceptions" value={k.exc.length} hint={k.exc.length ? k.exc.join(", ") : "every supplier invoice matches"} hintTone={k.exc.length ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-not-equal" />} />
        <StatCard label="Waiting for Accounting" value={k.waiting} hint={`next batch ${day(k.next)}${k.held ? ` • ${k.held} held` : ""}`} hintTone="plain" tone="info" icon={<Icon name="fas fa-cloud-upload-alt" />} />
      </div>

      <Card className="mb-4">
        <CardHeader title="Aging" description={`Unpaid amounts by days past due, as of ${day(d.today, true)}`} icon={<Icon name="fas fa-hourglass-half" />} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["", "Not Yet Due", "1 to 30 Days", "31 to 60 Days", "Over 60 Days", "Total Unpaid"].map((c, i) => <th key={i} className={`${th} ${i ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
            <tbody>{(Object.keys(d.aging) as (keyof typeof d.aging)[]).map((key) => {
              const r = d.aging[key], total = r.reduce((t, v) => t + v, 0);
              return <tr key={key}><td className={td}><div className="font-semibold text-primary">{key}</div><div className="text-[11px] text-[#8d95a7]">{label[key]}</div></td>
                {r.map((v, i) => <td key={i} className={`${td} text-right ${!v ? "text-[#8d95a7]" : i ? "text-[#d9534f]" : ""}`}>{money(v)}</td>)}
                <td className={`${td} text-right font-semibold`}>{money(total)}</td></tr>;
            })}</tbody>
          </table>
        </div>
      </Card>

      <Card>
        <CardHeader title="Invoice Register" description="Sales, supplier bills and credit notes" icon={<Icon name="fas fa-file-invoice" />} />
        <FilterBar search="Invoice number, PO, batch..." filters={[
          { name: "type", label: "Document", placeholder: "All Documents", options: [{ value: "sale", label: "Client invoices" }, { value: "bill", label: "Supplier invoices" }, { value: "credit", label: "Credit notes" }] },
          { name: "party", label: "Client or Supplier", placeholder: "All Clients and Suppliers", options: d.opts.parties },
          { name: "period", label: "Period", placeholder: "All Periods", options: d.opts.months.map((m) => ({ value: m, label: mLong(m) })) },
          { name: "state", label: "State", placeholder: "Any Match or Export State", options: [{ value: "exception", label: "Match exceptions" }, { value: "unpaid", label: "Not fully paid" }, { value: "pending", label: "Waiting for accounting" }, { value: "held", label: "Held from accounting" }, { value: "exported", label: "Sent to accounting" }] },
        ]} />
        <DocsTable key={qs(sp)} rows={d.rows} today={d.today} next={k.next} empty={filtered ? "No documents match the selected filters." : "No documents."}
          perms={{ credit: canDo(p, "Finance.Invoice.Approve"), payable: canDo(p, "Finance.Payable.Approve"), chase: canDo(p, "Finance.Payable.View"), export: canDo(p, "Finance.Invoice.Export") }} />
      </Card>
    </>
  );
}
