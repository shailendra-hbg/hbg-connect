import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { loadPartnerInventory, PAGE_SIZES } from "@/lib/partner-inventory";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { PagedTable } from "@/components/client-pagination";
import { Pagination } from "@/components/pagination";
import { Table } from "@/components/ui/table";
import { FilterBar } from "@/components/filter-bar";
import Link from "next/link";
import { SurveyDetailButton, SyncNowButton, TestEntryButton } from "./inventory-ui";

export const metadata: Metadata = { title: "Partner Inventory" };
export const dynamic = "force-dynamic";

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "—");
const ago = (iso: string | null) => {
  if (!iso) return "";
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`;
};
const money = (v: number | null) => (v == null ? "—" : `$${v.toFixed(2)}`);
const OUTCOME: Record<string, string> = { success: "active", partial: "warning", failed: "failed", queued: "pending", running: "testing" };
const POSTBACK: Record<string, string> = { complete: "active", terminate: "closed", quota_full: "paused", security: "failed", drop: "draft" };

/* only the page on screen is sent: these tables grow with every sync */
const Rows = ({ heads, empty, children }: { heads: string[]; empty: string; children: React.ReactNode[] }) => (
  <Table><thead><tr className="bg-[#f7f9fc]">{heads.map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>
    <tbody>{children.length ? children : <tr><td colSpan={heads.length} className="text-center">{empty}</td></tr>}</tbody></Table>
);

/* Live survey inventory pulled from demand partners by the API service, its sync runs and the partners' status postbacks */
export default async function PartnerInventory({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("integrations");
  const sp = flat(await searchParams), partner = Number(sp.partner) || undefined;
  const d = await loadPartnerInventory(partner, { surveys: sp.page, runs: sp.runs, postbacks: sp.postbacks });
  const canSync = canDo(user.permissions, "API.Integration.Edit");
  const crumbs = [{ label: "API Integrations", href: "/integrations" }, { label: "Partner Inventory" }];
  const description = "Surveys our demand partners have allocated to us, pulled by the API service with their targeting and quotas.";

  if (!d) return (
    <>
      <PageHeader title="Partner Inventory" crumbs={crumbs} description={description} />
      <Card><div className="px-6 py-10 text-center text-sm text-[#606980]">
        <Icon name="fas fa-plug" className="mb-2 text-2xl text-[#8d95a7]" />
        <p className="font-semibold text-[#3a4256]">The API service has not been set up yet.</p>
        <p className="mt-1">Run <code className="rounded bg-[#f3f5f9] px-1">npm run db:migrate</code> in <code className="rounded bg-[#f3f5f9] px-1">api-service/</code>, then start it with <code className="rounded bg-[#f3f5f9] px-1">npm run dev</code>.</p>
      </div></Card>
    </>
  );

  const k = d.kpi, last = k.lastSync;
  return (
    <>
      <PageHeader title="Partner Inventory" crumbs={crumbs} description={description}
        actions={canSync && <div className="flex flex-wrap gap-1.5">
          <TestEntryButton suppliers={d.suppliers} countries={d.countries} surveys={d.liveSurveys} />
          <SyncNowButton partners={d.integrations.filter((i) => !partner || i.id === partner)} busy={d.queued} />
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Live Partner Surveys" value={k.live} hint={`${k.closed24h} closed in the last 24 h`} hintTone="plain" tone="success" icon={<Icon name="fas fa-poll" />} />
        <StatCard label="Completes Still Needed" value={k.remaining.toLocaleString("en-US")} hint="remaining N across live surveys" hintTone="plain" tone="info" icon={<Icon name="fas fa-bullseye" />} />
        <StatCard label="Average CPI" value={money(k.avgCpi)} hint="live surveys, before our margin" hintTone="plain" tone="warning" icon={<Icon name="fas fa-dollar-sign" />} />
        <StatCard label="Last Sync" value={last ? ago(last.finishedAt ?? last.startedAt) : "—"} hint={last ? `${last.outcome} • ${last.fetched} surveys • ${last.mode} mode` : "no sync has run yet"}
          hintTone={last && last.outcome !== "success" ? "red" : "plain"} tone={last && last.outcome === "failed" ? "danger" : "navy"} icon={<Icon name="fas fa-sync-alt" />} />
      </div>

      <Card className="mb-4">
        <CardHeader title="Survey Inventory" description="Live surveys first. A survey is closed when the partner stops allocating it to us." icon={<Icon name="fas fa-list" />} />
        <FilterBar search={false} filters={[{ name: "partner", label: "Partner", placeholder: "All Partners", options: d.integrations.map((i) => ({ value: String(i.id), label: i.name })) }]} />
        <div className="overflow-x-auto">
          <Rows heads={["Survey", "Market", "CPI", "LOI / IR", "Progress", "Quotas", "Last Synced", "Status", ""]} empty="No partner surveys yet. Run a sync.">
            {d.list.map((s) => {
              const done = s.target != null && s.remaining != null ? s.target - s.remaining : null, pct = done != null && s.target ? Math.round((done / s.target) * 100) : null;
              const closedQ = s.quotas.filter((q) => !q.open).length;
              return (
                <tr key={s.id}>
                  <td className={td}><div className="font-semibold text-primary">{s.name}</div><div className={sub}>#{s.externalId} • {s.integration}</div></td>
                  <td className={td}>{s.country ?? "—"}<div className={sub}>{s.language} • {s.device}</div></td>
                  <td className={`${td} whitespace-nowrap font-semibold`}>{money(s.cpi)}</td>
                  <td className={`${td} whitespace-nowrap`}>{s.loi ?? "—"} min<div className={sub}>IR {s.ir ?? "—"}%</div></td>
                  <td className={`${td} min-w-[130px]`}>
                    <div className="flex justify-between text-[11px]"><span>{done ?? "—"} / {s.target ?? "—"}</span><span className={sub}>{pct ?? 0}%</span></div>
                    <div className="mt-1 h-1.5 rounded bg-[#eef1f5]"><div className="h-1.5 rounded bg-primary" style={{ width: `${Math.min(100, pct ?? 0)}%` }} /></div>
                    <div className={sub}>{s.remaining ?? "—"} remaining</div>
                  </td>
                  <td className={td}>{s.quotas.length ? <>{s.quotas.length}{closedQ > 0 && <div className="text-[11px] font-semibold text-[#d9534f]">{closedQ} closed</div>}</> : <span className={sub}>none</span>}</td>
                  <td className={`${td} whitespace-nowrap`}>{when(s.lastSynced)}<div className={sub}>first seen {when(s.firstSeen)}</div></td>
                  <td className={td}><StatusBadge value={s.status === "live" ? "live" : "closed"} label={s.status === "live" ? "Live" : "Closed"} /></td>
                  <td className={td}><SurveyDetailButton s={s} /></td>
                </tr>);
            })}
          </Rows>
        </div>
        <Pagination {...d.pages.surveys} pageSize={PAGE_SIZES.surveys} searchParams={sp} entity="surveys" />
      </Card>

      {d.tests.length > 0 && <Card className="mb-4">
        <CardHeader title="Recent Test Entries" description="Admin test respondents: what routing did with each and how it ended. Tests earn and cost nothing and are never sent to the supplier." icon={<Icon name="fas fa-vial" />} />
        <div className="overflow-x-auto">
          <PagedTable colSpan={5} entity="tests" pageSize={5}
            head={<thead><tr className="bg-[#f7f9fc]">{["Created", "Supplier and Profile", "Result", "Journey", ""].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>}
            rows={d.tests.map((t) => (
              <tr key={t.id}>
                <td className={`${td} whitespace-nowrap`}>{when(t.createdAt)}<div className={sub}>by {t.by ?? "—"}</div></td>
                <td className={td}>{t.supplier}<div className={sub}>{t.profile}</div></td>
                <td className={td}>{t.status ? <StatusBadge value={t.status === "Complete" ? "active" : t.status === "In Survey" ? "pending" : t.outcome === "Blocked" ? "failed" : "closed"} label={`${t.outcome === "Routed" ? "" : `${t.outcome} • `}${t.status}`} />
                  : <span className={sub}>{t.expired ? "Link expired unused" : t.usedAt ? "Opened" : "Link not opened yet"}</span>}</td>
                <td className={td}>{t.txn ? <Link href={`/traffic/transactions/${t.txn}`} className="font-semibold text-primary hover:text-gold">{t.txn}</Link> : t.session ? <Link href={`/traffic/sessions?session=${t.session}`} className="font-semibold text-primary hover:text-gold">{t.session}</Link> : "—"}</td>
                <td className={td}>{t.txn && <Link href={`/traffic/sessions?session=${t.session}`} className={sub}>session</Link>}</td>
              </tr>))} />
        </div>
      </Card>}

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Sync Runs" description="Each inventory pull: surveys fetched, added, updated and closed" icon={<Icon name="fas fa-history" />} />
          <div className="overflow-x-auto">
            <Rows heads={["Started", "Partner", "Result", "Changes", "Calls"]} empty="No sync has run yet.">
              {d.syncRuns.map((r) => (
                <tr key={r.id}>
                  <td className={`${td} whitespace-nowrap`}>{when(r.startedAt)}<div className={sub}>{r.ms != null ? `${(r.ms / 1000).toFixed(1)} s` : ""} • {r.mode}</div></td>
                  <td className={td}>{r.integration}</td>
                  <td className={td}><StatusBadge value={OUTCOME[r.outcome] ?? r.outcome} label={r.outcome[0].toUpperCase() + r.outcome.slice(1)} />{r.error && <div className="mt-1 max-w-[220px] text-[11px] text-[#d9534f]">{r.error}</div>}</td>
                  <td className={`${td} whitespace-nowrap`}>{r.fetched} fetched<div className={sub}>+{r.created} new • {r.updated} updated • {r.closed} closed</div></td>
                  <td className={td}>{r.calls}</td>
                </tr>))}
            </Rows>
          </div>
          <Pagination {...d.pages.runs} pageSize={PAGE_SIZES.runs} searchParams={sp} entity="runs" param="runs" />
        </Card>
        <Card>
          <CardHeader title="Status Postbacks" description="Outcomes partners send back for our respondents. Unsigned or wrongly signed ones are rejected." icon={<Icon name="fas fa-exchange-alt" />} />
          <div className="overflow-x-auto">
            <Rows heads={["Received", "Respondent", "Outcome", "Revenue", "Signature"]} empty="No postbacks received yet.">
              {d.postbacks.map((b) => (
                <tr key={b.id}>
                  <td className={`${td} whitespace-nowrap`}>{when(b.receivedAt)}<div className={sub}>{b.integration}</div></td>
                  <td className={td}>{b.pid ?? "—"}<div className={sub}>survey #{b.survey ?? "—"} • {b.token}</div></td>
                  <td className={td}><StatusBadge value={POSTBACK[b.status] ?? b.status} label={`${b.status.replace("_", " ")} (${b.partnerStatus})`} />{b.repeats > 0 && <div className={sub}>sent {b.repeats + 1} times</div>}</td>
                  <td className={td}>{money(b.revenue)}</td>
                  <td className={td}><span className={b.signature === "valid" ? "text-[#2a9d88]" : "text-[#e08a1e]"}>{b.signature === "valid" ? "Verified" : "Not checked"}</span></td>
                </tr>))}
            </Rows>
          </div>
          <Pagination {...d.pages.postbacks} pageSize={PAGE_SIZES.postbacks} searchParams={sp} entity="postbacks" param="postbacks" />
        </Card>
      </div>
    </>
  );
}
