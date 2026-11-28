import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { flat, type SP } from "@/lib/query";
import { MIN_MARGIN, PERIODS, loadFinanceDashboard, monthLabel } from "@/lib/finance-dashboard";
import { supColor } from "@/config/allocation-policies";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { FinanceTrendChart } from "./finance-charts";

export const metadata: Metadata = { title: "Finance Dashboard" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2";
const sub = "text-[11px] text-[#8d95a7]";
const money = (v: number, dp = 0) => `${v < 0 ? "−" : ""}$${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;
const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);
const RECON_TONE: Record<string, "danger" | "warning" | "info" | "success" | "neutral"> = { Discrepancy: "danger", Open: "warning", "In Progress": "info", Reconciled: "success", "In Field": "neutral" };
const STATE_TONE: Record<string, "success" | "info" | "danger" | "neutral" | "warning"> = { Paid: "success", Sent: "info", Overdue: "danger", Draft: "neutral", "Not invoiced": "warning", Reconciled: "success", Approved: "info", Scheduled: "info", Pending: "warning", "On Hold": "danger" };
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();
function Delta({ now, before, good, pts }: { now: number; before: number | null; good: boolean; pts?: boolean }) {
  if (before == null || (!pts && !before)) return <span className="text-[#8d95a7]">no earlier data</span>;
  const d = pts ? now - before : ((now - before) / before) * 100;
  if (Math.abs(d) < 0.05) return <span className="text-[#8d95a7]">no change</span>;
  const ok = good ? d > 0 : d < 0;
  return <span className={ok ? "text-[#1e7b34]" : "text-[#d9534f]"}><Icon name={d > 0 ? "fas fa-arrow-up" : "fas fa-arrow-down"} className="mr-0.5 text-[9px]" />{Math.abs(d).toFixed(1)}{pts ? " pts" : "%"}</span>;
}

/* finance-dashboard.php: Finance Dashboard */
export default async function FinanceDashboard({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("finance");
  const sp = flat(await searchParams);
  const d = await loadFinanceDashboard(sp);
  const k = d.kpi, view = sp.view === "supplier" ? "supplier" : "client";
  const plabel = d.from === d.to ? monthLabel(d.from, true) + (d.from === d.cur ? " to date" : "") : `${monthLabel(d.from)} to ${monthLabel(d.to)}`;
  const vs = d.period === "month" ? " vs last month" : d.period === "last" ? " vs the month before" : d.period === "3m" ? " vs the 3 months before" : "";
  const tot = d.byClient.reduce((t, c) => ({ rec: t.rec + c.rec, appr: t.appr + c.appr, rev: t.rev + c.rev, cost: t.cost + c.cost }), { rec: 0, appr: 0, rev: 0, cost: 0 });
  const stot = d.bySupplier.reduce((t, s) => ({ rec: t.rec + s.rec, rej: t.rej + s.rej, rev: t.rev + s.rev, cost: t.cost + s.cost, unpaid: t.unpaid + s.unpaid }), { rec: 0, rej: 0, rev: 0, cost: 0, unpaid: 0 });
  const maxRev = Math.max(1, ...d.byClient.map((c) => c.rev));

  return (
    <>
      <PageHeader title="Finance Dashboard" crumbs={[{ label: "Finance" }, { label: "Finance Dashboard" }]}
        description="Revenue, supplier cost, gross margin and reconciliation across every client and supplier. All amounts in USD."
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb]">
            {PERIODS.map(([v, l]) => <Link key={v} href={`/finance?${qs(sp, { period: v === "month" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.period === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>
          <ButtonLink href={`/api/export/finance-summary?${qs(sp)}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />Export</ButtonLink>
          <ButtonLink href="/finance/reconciliation" variant="light" size="sm"><Icon name="fas fa-balance-scale" className="mr-1" />Reconciliation</ButtonLink>
        </div>} />

      <Card className="mb-4"><FilterBar search={false} filters={[{ name: "client", label: "Client", placeholder: "All Clients", options: d.opts.clients }]} /></Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Revenue" value={money(k.rev)} hint={<><Delta now={k.rev} before={k.prevRev} good />{vs}</>} hintTone="plain" tone="success" icon={<Icon name="fas fa-dollar-sign" />} />
        <StatCard label="Supplier Cost" value={money(k.cost)} hint={<>{pc(k.cost, k.rev).toFixed(1)}% of revenue • <Delta now={k.cost} before={k.prevCost} good={false} />{vs}</>} hintTone="plain" tone="warning" icon={<Icon name="fas fa-truck" />} />
        <StatCard label="Gross Margin" value={money(k.margin)} hint={<><span className={k.marginPct < MIN_MARGIN ? "font-semibold text-[#d9534f]" : ""}>{k.marginPct.toFixed(1)}% margin</span> • <Delta now={k.marginPct} before={k.prevMarginPct} good pts />{vs}</>} hintTone="plain" tone="info" icon={<Icon name="fas fa-percentage" />} />
        <StatCard label="Approved Completes" value={n0(k.approved)} hint={`${pc(k.approved, k.rec).toFixed(1)}% of ${n0(k.rec)} HBG completes • ${n0(k.rej)} rejected by clients`} hintTone="plain" tone="purple" icon={<Icon name="fas fa-check-double" />} />
        <StatCard label="Reconciliation Discrepancies" value={n0(k.disc)} hint={k.disc ? `${money(k.stake)} revenue at stake across ${k.disc} survey${k.disc === 1 ? "" : "s"}` : "every count matches"} hintTone={k.disc ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-exclamation-triangle" />} />
        <StatCard label="Outstanding Reconciliations" value={n0(k.out)} hint={k.out ? `${k.outList.join(", ")}${k.out > 4 ? "…" : ""}` : "nothing outstanding"} hintTone="plain" tone="warning" icon={<Icon name="fas fa-hourglass-half" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-[3fr_2fr]">
        <Card>
          <CardHeader title="Revenue, Cost and Margin by Month" description={`Last 12 months. The selected period is highlighted; ${monthLabel(d.cur)} is to date.`} icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4"><FinanceTrendChart rows={d.trend} highlight={[d.from, d.to]} minMargin={MIN_MARGIN} /></div>
        </Card>
        <Card>
          <CardHeader title="Margin by Client" description={`${plabel}. The mark on each bar is the ${MIN_MARGIN}% minimum margin.`} icon={<Icon name="fas fa-users" />} />
          <div className="space-y-2.5 p-4 text-xs">{d.byClient.slice(0, 10).map((c) => { const m = pc(c.rev - c.cost, c.rev); return (
            <div key={c.id}><div className="flex justify-between"><span>{c.name}</span><span><span className={`font-semibold ${m < MIN_MARGIN ? "text-[#d9534f]" : ""}`}>{m.toFixed(1)}%</span> <span className="text-[#8d95a7]">{money(c.rev)}</span></span></div>
              <div className="relative mt-0.5 h-1.5 overflow-visible rounded-full bg-[#eef1f5]"><div className={`h-full rounded-full ${m < MIN_MARGIN ? "bg-[#d9534f]" : "bg-[#2a9d88]"}`} style={{ width: `${Math.min(100, (m / 60) * 100)}%` }} />
                <span className="absolute -top-0.5 h-2.5 w-0.5 bg-[#a33b3b]" style={{ left: `${(MIN_MARGIN / 60) * 100}%` }} /></div></div>); })}
            {!d.byClient.length && <p className="py-8 text-center text-muted">No revenue in this period.</p>}</div>
        </Card>
      </div>

      <Card className="mb-4">
        <CardHeader title={view === "client" ? "Revenue by Client" : "Cost by Supplier"} description={`${plabel}. Reconciliation, invoice and payable states are for ${monthLabel(d.closed, true)}, the last closed month.`} icon={<Icon name="fas fa-table" />}
          actions={<div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb]">
            {([["client", "By Client"], ["supplier", "By Supplier"]] as const).map(([v, l]) => <Link key={v} href={`/finance?${qs(sp, { view: v === "client" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${view === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>} />
        <div className="overflow-x-auto">{view === "client" ? (
          <table className="w-full text-xs"><thead><tr className="bg-[#f7f9fc]">{["Client", "HBG Completes", "Client Approved", "Revenue", "Supplier Cost", "Gross Margin", "Reconciliation", "Invoices"].map((c, i) => <th key={c} className={`${th} ${i >= 1 && i <= 5 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
            <tbody>{d.byClient.map((c) => (
              <tr key={c.id}><td className={td}><Link href={`/clients/${c.id}`} className="font-semibold text-primary hover:text-gold">{c.name}</Link><div className={sub}>{c.terms}</div>
                <div className="mt-1 h-1 w-24 overflow-hidden rounded-full bg-[#eef1f5]"><div className="h-full bg-[#3f4bb0]" style={{ width: `${(c.rev / maxRev) * 100}%` }} /></div></td>
                <td className={`${td} text-right`}>{n0(c.rec)}</td><td className={`${td} text-right`}>{n0(c.appr)}<div className={sub}>{pc(c.appr, c.rec).toFixed(1)}%</div></td>
                <td className={`${td} text-right`}>{money(c.rev)}</td><td className={`${td} text-right`}>{money(c.cost)}</td>
                <td className={`${td} text-right`}>{money(c.rev - c.cost)}<div className={`text-[11px] ${pc(c.rev - c.cost, c.rev) < MIN_MARGIN ? "font-semibold text-[#d9534f]" : "text-[#8d95a7]"}`}>{pc(c.rev - c.cost, c.rev).toFixed(1)}%</div></td>
                <td className={td}><Badge tone={STATE_TONE[c.recon] ?? "warning"}>{c.recon}</Badge></td><td className={td}><Badge tone={STATE_TONE[c.invoice] ?? "neutral"}>{c.invoice}</Badge></td></tr>))}</tbody>
            <tfoot><tr className="border-t-2 border-[#dce3eb] font-semibold"><td className="px-3 py-2">Total</td><td className="px-3 py-2 text-right">{n0(tot.rec)}</td><td className="px-3 py-2 text-right">{n0(tot.appr)}</td><td className="px-3 py-2 text-right">{money(tot.rev)}</td><td className="px-3 py-2 text-right">{money(tot.cost)}</td>
              <td className="px-3 py-2 text-right">{money(tot.rev - tot.cost)} • {pc(tot.rev - tot.cost, tot.rev).toFixed(1)}%</td><td colSpan={2} /></tr></tfoot></table>
        ) : (
          <table className="w-full text-xs"><thead><tr className="bg-[#f7f9fc]">{["Supplier", "HBG Completes", "Payable", "Not Paid", "Avg CPI", "Supplier Cost", "Margin Earned", "Payables"].map((c, i) => <th key={c} className={`${th} ${i >= 1 && i <= 6 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
            <tbody>{d.bySupplier.map((s) => (
              <tr key={s.id}><td className={td}><span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: supColor(s.id) }} /><Link href={`/suppliers/${s.id}`} className="font-semibold text-primary hover:text-gold">{s.name}</Link></td>
                <td className={`${td} text-right`}>{n0(s.rec)}</td><td className={`${td} text-right`}>{n0(s.rec - s.rej)}</td><td className={`${td} text-right`}>{n0(s.rej)}</td>
                <td className={`${td} text-right`}>{money(s.rec - s.rej ? s.cost / (s.rec - s.rej) : 0, 2)}</td><td className={`${td} text-right`}>{money(s.cost)}</td><td className={`${td} text-right`}>{money(s.rev - s.cost)}</td>
                <td className={td}><Badge tone={STATE_TONE[s.payable] ?? "neutral"}>{s.payable}</Badge>{s.unpaid > 0 && <div className={sub}>{money(s.unpaid)} not paid</div>}</td></tr>))}</tbody>
            <tfoot><tr className="border-t-2 border-[#dce3eb] font-semibold"><td className="px-3 py-2">Total</td><td className="px-3 py-2 text-right">{n0(stot.rec)}</td><td className="px-3 py-2 text-right">{n0(stot.rec - stot.rej)}</td><td className="px-3 py-2 text-right">{n0(stot.rej)}</td>
              <td className="px-3 py-2 text-right">{money(stot.rec - stot.rej ? stot.cost / (stot.rec - stot.rej) : 0, 2)}</td><td className="px-3 py-2 text-right">{money(stot.cost)}</td><td className="px-3 py-2 text-right">{money(stot.rev - stot.cost)}</td><td className="px-3 py-2">{money(stot.unpaid)} not paid</td></tr></tfoot></table>
        )}</div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[3fr_2fr]">
        <Card>
          <CardHeader title="Reconciliation Queue" description="HBG-recorded vs client-approved vs supplier-reported completes, by survey and period" icon={<Icon name="fas fa-balance-scale" />}
            actions={<Link href="/finance/reconciliation" className="text-xs font-semibold text-primary hover:text-gold">View All</Link>} />
          <div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr className="bg-[#f7f9fc]">{["Survey", "HBG", "Client", "Supplier", "Revenue at Stake", "Status"].map((c, i) => <th key={c} className={`${th} ${i >= 1 && i <= 4 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
            <tbody>{d.queue.map((r) => (
              <tr key={r.id}><td className={td}><Link href={`/finance/reconciliation?record=${r.code}`} className="font-semibold text-primary hover:text-gold">{r.survey}</Link><div className={sub}>{r.client} • {monthLabel(r.month)}</div></td>
                <td className={`${td} text-right`}>{n0(r.hbg)}</td><td className={`${td} text-right ${r.status === "Open" ? "text-[#8d95a7]" : Number(r.appr) < Number(r.hbg) ? "" : ""}`}>{r.status === "Open" ? "—" : n0(Number(r.appr))}</td>
                <td className={`${td} text-right ${Number(r.claimed) > Number(r.hbg) ? "font-semibold text-[#c26a00]" : ""}`}>{n0(Number(r.claimed))}</td><td className={`${td} text-right`}>{money(Number(r.stake))}</td>
                <td className={td}><Badge tone={RECON_TONE[r.status]}>{r.status}</Badge></td></tr>))}
              {!d.queue.length && <tr><td colSpan={6} className={`${td} text-center text-muted`}>Nothing waiting for reconciliation.</td></tr>}</tbody></table></div>
        </Card>
        <Card>
          <CardHeader title="Invoices and Payables" description="Open amounts today, whatever the period selected" icon={<Icon name="fas fa-file-invoice-dollar" />} />
          <div className="grid gap-4 p-4 text-xs sm:grid-cols-2">
            <div><div className="mb-2 font-semibold text-primary"><Link href="/finance/invoices" className="hover:text-gold">Client invoices</Link></div>
              {d.billing.map((b) => <div key={b.label} className="flex justify-between border-b border-[#eef1f5] py-1.5"><span><Badge tone={STATE_TONE[b.label]}>{b.label}</Badge><div className={sub}>{b.n} • {b.note}</div></span><span className="font-semibold">{money(b.amount)}</span></div>)}</div>
            <div><div className="mb-2 font-semibold text-primary"><Link href="/finance/supplier-payments" className="hover:text-gold">Supplier payables</Link></div>
              {d.payStates.map((b) => <div key={b.label} className="flex justify-between border-b border-[#eef1f5] py-1.5"><span><Badge tone={STATE_TONE[b.label]}>{b.label}</Badge><div className={sub}>{b.n} • {b.note}</div></span><span className="font-semibold">{money(b.amount)}</span></div>)}</div>
          </div>
        </Card>
      </div>
    </>
  );
}
