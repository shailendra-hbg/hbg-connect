import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { flat, type SP } from "@/lib/query";
import { POSTBACK_STATES, REDIRECT_STATES, TRAFFIC_RANGES, TXN_PAGE, TXN_STATUSES, loadTransactionList } from "@/lib/traffic";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { Pagination } from "@/components/pagination";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { STATUS_TONE } from "../sessions/session-view";

export const metadata: Metadata = { title: "Transactions" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();
const when = (d: string) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
const FLOW: Record<string, string> = { Sent: "text-[#2a9d88]", Delivered: "text-[#2a9d88]", Failed: "text-[#d9534f]", Pending: "text-[#d9a800]", "Not sent": "text-[#8d95a7]" };

/* PRD 11.13 Transactions: one row per survey attempt, with the client, HBG and supplier statuses */
export default async function Transactions({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("routing");
  const sp = flat(await searchParams);
  const d = await loadTransactionList(sp);
  const filtered = !!(sp.q || sp.client || sp.supplier || sp.status || sp.reason || sp.redirect || sp.postback || sp.exception);

  return (
    <>
      <PageHeader title="Transactions" crumbs={[{ label: "Traffic & Operations" }, { label: "Transactions" }]}
        description="Every survey attempt: the status the client returned, the HBG status it was mapped to, and what was sent back to the supplier. Click one for the full respondent journey. Times are UTC."
        actions={<div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb] bg-white">
          {TRAFFIC_RANGES.map(([v, l]) => <Link key={v} href={`/traffic/transactions?${qs(sp, { range: v === "7d" ? undefined : v, page: undefined })}`} scroll={false}
            className={`px-3 py-1.5 text-xs font-semibold ${d.range === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Transactions" value={d.total.toLocaleString("en-US")} hint={filtered ? "matching the filters" : "survey attempts in this period"} hintTone="plain" tone="info" icon={<Icon name="fas fa-exchange-alt" />} />
        <StatCard label="Completes" value={d.completes.toLocaleString("en-US")} hint={`${d.total ? ((d.completes / d.total) * 100).toFixed(1) : "0.0"}% of these transactions`} hintTone="plain" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Revenue" value={money(d.revenue)} hint="client CPI on completes, before reconciliation" hintTone="plain" tone="warning" icon={<Icon name="fas fa-dollar-sign" />} />
        <StatCard label="Supplier Cost" value={money(d.cost)} hint={`${d.revenue ? (((d.revenue - d.cost) / d.revenue) * 100).toFixed(1) : "0.0"}% margin`} hintTone="plain" tone="info" icon={<Icon name="fas fa-truck-loading" />} />
      </div>

      <Card>
        <CardHeader title="Survey Transactions" description={`${d.total.toLocaleString("en-US")} transaction${d.total === 1 ? "" : "s"}`} icon={<Icon name="fas fa-exchange-alt" />} />
        <FilterBar search="Transaction, session, respondent or survey ID..." filters={[
          { name: "client", label: "Client", placeholder: "All Clients", options: d.opts.clients },
          { name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers },
          { name: "status", label: "HBG Status", placeholder: "All Statuses", options: TXN_STATUSES.map((s) => ({ value: s, label: s })) },
          { name: "reason", label: "Termination Reason", placeholder: "Any Reason", options: d.opts.reasons },
          { name: "redirect", label: "Supplier Redirect", placeholder: "Any Redirect", options: REDIRECT_STATES.map((s) => ({ value: s, label: s })) },
          { name: "postback", label: "Postback", placeholder: "Any Postback", options: POSTBACK_STATES.map((s) => ({ value: s, label: s })) },
          { name: "exception", label: "Exceptions", placeholder: "With or without", options: [{ value: "open", label: "Open exception" }] },
        ]} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1150px] text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["Transaction", "Survey and Client", "Supplier", "Entry", "LOI", "Client Status", "HBG Status", "Supplier Status", "Redirect and Postback"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>
            <tbody>
              {d.rows.map((t) => (
                <tr key={t.id} className="hover:bg-[#fafbfd]">
                  <td className={td}><Link href={`/traffic/transactions/${t.code}`} className="font-mono text-[11px] font-semibold text-primary hover:text-gold">{t.code}</Link>
                    <div className={sub}><Link href={`/traffic/sessions?session=${t.session}`} className="hover:text-primary">{t.session}</Link>{t.attempt > 1 ? ` • attempt ${t.attempt}` : ""}</div></td>
                  <td className={td}>{t.survey ? <><span className="font-semibold text-primary">{t.survey}</span><div className={sub}>{t.client}{t.project ? ` • ${t.project}` : ""}</div></> : t.partner ? <><span className="font-semibold text-primary">{t.partner.detail || "Partner survey"}</span><div className={sub}>{t.partner.name}</div></> : <span className={sub}>blocked before routing</span>}</td>
                  <td className={td}>{t.supplier}<div className={`${sub} font-mono`}>{t.respondent}</div></td>
                  <td className={`${td} whitespace-nowrap`}>{when(t.entry)}</td>
                  <td className={td}>{t.loi == null ? <span className={sub}>—</span> : `${(t.loi / 60).toFixed(1)} min`}</td>
                  <td className={`${td} font-mono`}>{t.clientStatus || <span className={sub}>none</span>}</td>
                  <td className={td}><Badge tone={STATUS_TONE[t.hbg] ?? "neutral"}>{t.hbg}</Badge>{t.reason && <div className={sub}>{t.reason}</div>}
                    {t.exception && <div className="mt-1 text-[11px] text-[#d9534f]"><Icon name="fas fa-exclamation-triangle" className="mr-1" />{t.exception}</div>}</td>
                  <td className={`${td} font-mono`}>{t.supplierStatus || <span className={sub}>not sent</span>}</td>
                  <td className={td}><span className={FLOW[t.redirect]}>Redirect {t.redirect.toLowerCase()}</span><div className={`text-[11px] ${FLOW[t.postback]}`}>Postback {t.postback.toLowerCase()}</div></td>
                </tr>
              ))}
              {!d.rows.length && <tr><td colSpan={9} className="py-12 text-center text-muted">{filtered ? "No transactions match the selected filters." : "No transactions in this period."}</td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination page={d.page} pageSize={TXN_PAGE} total={d.total} searchParams={sp} entity="transactions" />
      </Card>
    </>
  );
}
