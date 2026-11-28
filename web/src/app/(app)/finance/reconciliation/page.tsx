import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { RECON_STATUSES, loadReconciliation } from "@/lib/reconciliation";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { AdjTable, RECON, RecTable, ReconProvider } from "./recon-ui";

export const metadata: Metadata = { title: "Reconciliation" };

const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
const day = (d: string) => new Date(`${d.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const mLong = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";

/* reconciliation.php: Reconciliation */
export default async function Reconciliation({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("finance");
  const sp = flat(await searchParams);
  const d = await loadReconciliation(sp), k = d.kpi;
  const filtered = !!(sp.q || sp.client || sp.period || sp.status);
  const deep = sp.record ? d.all.find((r) => r.code === sp.record) : undefined;
  const ids = new Set([...d.rows.map((r) => r.id), ...d.adjustments.map((a) => a.recordId), ...(deep ? [deep.id] : [])]);

  return (
    <ReconProvider records={d.all.filter((r) => ids.has(r.id))} owners={d.owners} initial={deep?.id}
      perms={{ edit: canDo(user.permissions, "Finance.Reconcile.Edit"), approve: canDo(user.permissions, "Finance.Reconcile.Approve"), userId: user.id }}>
      <PageHeader title="Reconciliation" crumbs={[{ label: "Finance" }, { label: "Reconciliation" }]}
        description="Each survey's month is settled against the client's file and the suppliers' claims, with adjustments approved by a second person."
        actions={<div className="flex flex-wrap gap-2">
          <ButtonLink href={`/api/export/finance-reconciliation?${qs(sp)}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />Export</ButtonLink>
          <ButtonLink href="/finance/transactions" variant="light" size="sm"><Icon name="fas fa-exchange-alt" className="mr-1" />Transactions</ButtonLink>
          <ButtonLink href="/finance" size="sm"><Icon name="fas fa-chart-pie" className="mr-1" />Finance Dashboard</ButtonLink>
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Open Reconciliations" value={k.open} hint={`${money(k.atStake)} revenue waiting • ${k.discrepancy} with a discrepancy`} hintTone={k.discrepancy ? "red" : "plain"} tone="warning" icon={<Icon name="fas fa-balance-scale" />} />
        <StatCard label="Rejected by Clients" value={k.rej.toLocaleString("en-US")} hint={`${money(k.rejVal)} revenue lost • ${money(k.notPaid)} not paid to suppliers`} hintTone="plain" tone="danger" icon={<Icon name="fas fa-user-times" />} />
        <StatCard label="Unmatched Supplier Claims" value={k.unm > 0 ? `+${k.unm}` : k.unm} hint={k.unm ? `${money(k.unmVal)} claimed • ${k.sups.join(", ")}` : "every supplier matches HBG"} hintTone="plain" tone="info" icon={<Icon name="fas fa-not-equal" />} />
        <StatCard label="Adjustments to Approve" value={k.pend} hint={k.pend ? `${money(k.pendNet)} net • oldest ${day(k.oldest)}` : "nothing waiting"} hintTone="plain" tone="success" icon={<Icon name="fas fa-sliders-h" />} />
      </div>

      <Card className="mb-4">
        <CardHeader title="Month Close by Client" description="Select a month to see its records" icon={<Icon name="fas fa-calendar-check" />} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-xs">
            <thead><tr className="bg-[#f7f9fc]"><th className={th}>Client</th>{d.months.map((m) => <th key={m} className={th}>{mLong(m)}</th>)}</tr></thead>
            <tbody>{d.grid.map((g) => (
              <tr key={g.id}><td className={`${td} font-semibold text-primary`}>{g.name}</td>
                {g.cells.map((c) => {
                  const on = sp.client === String(g.id) && sp.period === c.month;
                  return <td key={c.month} className={`${td} ${on ? "bg-[#f4f6fb]" : ""}`}>{c.status ? (c.month === d.cur
                    ? <span><Badge tone={RECON[c.status]}>{c.status}</Badge> <span className="text-[11px] text-[#8d95a7]">{c.sub}</span></span>
                    : <Link scroll={false} href={`/finance/reconciliation?${qs(sp, on ? { client: undefined, period: undefined } : { client: String(g.id), period: c.month, status: "all" })}`} className="hover:opacity-80"><Badge tone={RECON[c.status]}>{c.status}</Badge> <span className="text-[11px] text-[#8d95a7]">{c.sub}</span></Link>)
                    : <span className="text-[#c4c9d2]">—</span>}</td>;
                })}</tr>
            ))}</tbody>
          </table>
        </div>
      </Card>

      <Card className="mb-4">
        <CardHeader title="Reconciliation Records" description="One record per survey per month" icon={<Icon name="fas fa-clipboard-list" />} />
        <FilterBar search="Record, survey ID or name..." filters={[
          { name: "client", label: "Client", placeholder: "All Clients", options: d.opts.clients },
          { name: "period", label: "Period", placeholder: "All Periods", options: d.opts.periods.map((m) => ({ value: m, label: mLong(m) })) },
          { name: "status", label: "Status", placeholder: "Not reconciled", options: [{ value: "all", label: "All Statuses" }, ...RECON_STATUSES.map((s) => ({ value: s, label: s }))] },
        ]} />
        <RecTable key={qs(sp)} rows={d.rows} empty={filtered ? "No records match the selected filters." : "Every closed month is reconciled."} />
      </Card>

      <Card>
        <CardHeader title="Adjustments" description="Changes to revenue or cost after the client file, waiting ones first" icon={<Icon name="fas fa-sliders-h" />} />
        <AdjTable rows={d.adjustments} />
      </Card>
    </ReconProvider>
  );
}
