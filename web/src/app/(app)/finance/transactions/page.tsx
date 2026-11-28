import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { TX_PAGE, loadTransactions } from "@/lib/finance-transactions";
import { monthLabel } from "@/lib/finance-dashboard";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Pagination } from "@/components/pagination";
import { TxnMenu, TxnOpen, TxnProvider } from "./txn-dialogs";

export const metadata: Metadata = { title: "Transactions" };

type Tone = "danger" | "warning" | "info" | "success" | "neutral";
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const money = (v: number, dp = 2) => `${v < 0 ? "−" : ""}$${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;
const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();
const REVIEW_TONE: Record<string, Tone> = { Approved: "success", Pending: "warning", Rejected: "danger" };
const RECON_TONE: Record<string, Tone> = { Discrepancy: "danger", Open: "warning", "In Progress": "info", Reconciled: "success", "In Field": "neutral" };
const INV_TONE: Record<string, Tone> = { Paid: "success", Sent: "info", Overdue: "danger", Draft: "neutral", "Not Invoiced": "warning", "Not Billable": "neutral" };

/* transactions.php: Transactions */
export default async function Transactions({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("finance");
  const sp = flat(await searchParams);
  const d = await loadTransactions(sp);
  const k = d.kpi, view = sp.view === "notrecon" || sp.view === "adjusted" ? sp.view : "";
  const rows = d.rows.map((r) => ({ ...r, at: r.at.toISOString(), adjustments: r.adjustments.map((a) => ({ ...a, at: new Date(a.at).toISOString() })) }));
  const filtered = !!(sp.q || sp.client || sp.supplier || sp.review || view);

  return (
    <TxnProvider canAdjust={canDo(user.permissions, "Finance.Reconcile.Edit")}>
      <PageHeader title="Transactions" crumbs={[{ label: "Finance" }, { label: "Transactions" }]}
        description="The financial side of every complete: client revenue, supplier cost, margin, and where it stands in reconciliation, invoicing and payment."
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb] bg-white">
            {d.months.map((m) => <Link key={m} href={`/finance/transactions?${qs(sp, { month: m === d.months[1] ? undefined : m, page: undefined })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.month === m ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{monthLabel(m)}</Link>)}
          </div>
          <ButtonLink href={`/api/export/finance-transactions?${qs(sp, { page: undefined })}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />Export</ButtonLink>
          <ButtonLink href="/finance" variant="light" size="sm"><Icon name="fas fa-chart-pie" className="mr-1" />Finance Dashboard</ButtonLink>
          <ButtonLink href="/finance/reconciliation" size="sm"><Icon name="fas fa-balance-scale" className="mr-1" />Reconciliation</ButtonLink>
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Transactions" value={n0(k.n)} hint={`${n0(k.appr)} approved • ${n0(k.pend)} pending • ${n0(k.rej)} rejected`} hintTone="plain" tone="info" icon={<Icon name="fas fa-receipt" />} />
        <StatCard label="Revenue" value={money(k.rev, 0)} hint={k.expected ? `+${money(k.expected, 0)} expected from pending` : `${n0(k.adjusted)} adjusted`} hintTone="plain" tone="success" icon={<Icon name="fas fa-dollar-sign" />} />
        <StatCard label="Supplier Cost" value={money(k.cost, 0)} hint={`${n0(k.payable)} payable • ${n0(k.n - k.payable)} not paid (supplier fault)`} hintTone="plain" tone="warning" icon={<Icon name="fas fa-truck-loading" />} />
        <StatCard label="Gross Margin" value={money(k.margin, 0)} hint={k.rev ? `${((k.margin / k.rev) * 100).toFixed(1)}% of revenue` : "no approved revenue yet"} hintTone={k.margin < 0 ? "red" : "plain"} tone="info" icon={<Icon name="fas fa-percentage" />} />
      </div>

      <Card>
        <CardHeader title="Financial Transactions" description={`One row per complete in ${monthLabel(d.month, true)}`} icon={<Icon name="fas fa-list-alt" />}
          actions={<div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb]">
            {([["", "All"], ["notrecon", "Not Reconciled"], ["adjusted", "Adjusted"]] as const).map(([v, l]) => <Link key={v} href={`/finance/transactions?${qs(sp, { view: v || undefined, page: undefined })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${view === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>} />
        <FilterBar search="FT or TXN ID, survey, respondent..." filters={[
          { name: "client", label: "Client", placeholder: "All Clients", options: d.opts.clients },
          { name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers },
          { name: "review", label: "Client Review", placeholder: "Any Client Review", options: ["Approved", "Pending", "Rejected"].map((v) => ({ value: v, label: v })) },
        ]} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px]">
            <thead><tr className="bg-[#f7f9fc]">{["Transaction", "Survey and Supplier", "Client Review", "Revenue", "Cost", "Margin", "Reconciliation", "Invoice and Payment", "Actions"].map((c) => <th key={c} className={`${th} ${["Revenue", "Cost", "Margin"].includes(c) ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="text-xs">
                  <td className={td}><TxnOpen t={r}>{r.code}</TxnOpen><div className={sub}>{new Date(r.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div><div className={sub}>ref {r.respondent}</div></td>
                  <td className={td}><div className="font-semibold text-primary">{r.survey}</div><div className={sub}>{r.client}</div><div className={sub}>{r.supplier}</div></td>
                  <td className={td}><Badge tone={REVIEW_TONE[r.review] ?? "neutral"}>{r.review}</Badge>{r.reason && <div className={`${sub} mt-1 max-w-[180px]`}>{r.fault === "supplier" ? "Supplier fault: " : ""}{r.reason}</div>}</td>
                  <td className={`${td} text-right`}>{money(r.revenue)}{r.review === "Pending" && <div className={sub}>exp. {money(r.cpi)}</div>}{r.adjRev !== 0 && <div className={sub}>adj. {money(r.adjRev)}</div>}</td>
                  <td className={`${td} text-right`}>{money(r.cost)}{r.adjCost !== 0 && <div className={sub}>adj. {money(r.adjCost)}</div>}</td>
                  <td className={`${td} text-right font-semibold ${r.revenue - r.cost < 0 ? "text-[#d9534f]" : ""}`}>{money(r.revenue - r.cost)}</td>
                  <td className={td}><Badge tone={RECON_TONE[r.recon] ?? "neutral"}>{r.recon}</Badge>{r.reconCode && <div className={sub}>{r.reconCode}</div>}{r.adjusted && <div className="mt-1"><Badge tone="info">Adjusted</Badge></div>}</td>
                  <td className={td}><Badge tone={INV_TONE[r.invoice] ?? "neutral"}>{r.invoice}</Badge><div className={sub}>Supplier: {r.pay}</div></td>
                  <td className={td}><TxnMenu t={r} /></td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={9} className="py-12 text-center text-xs text-muted">{filtered ? "No transactions match the selected filters." : "No transactions."}</td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination page={d.page} pageSize={TX_PAGE} total={k.n} searchParams={sp} entity="transactions" />
      </Card>
    </TxnProvider>
  );
}
