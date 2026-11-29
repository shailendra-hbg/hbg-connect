import Link from "next/link";
import { loadQuotaSync } from "@/lib/quota-sync";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { FilterBar } from "@/components/filter-bar";
import { PagedTable } from "@/components/client-pagination";
import { SyncErrorActions } from "./sync-ui";

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const when = (d: Date | null) => (d ? d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "—");
const ago = (from: Date, to: Date) => { const m = Math.round((to.getTime() - from.getTime()) / 6e4); return m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} d`; };

/* PRD 11.9: quota sync health, open errors, recently resolved errors and the run history */
export async function QuotaSyncPanel({ sp, canWrite }: { sp: Record<string, string | undefined>; canWrite: boolean }) {
  const d = await loadQuotaSync(sp);
  const k = d.kpi, last = k.last ?? new Date();
  return (
    <>
      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Quota Sync Runs" value={k.runs.toLocaleString("en-US")} hint={`${k.surveys} API surveys • last ${when(k.last)}`} hintTone="plain" tone="info" icon={<Icon name="fas fa-sync-alt" />} />
        <StatCard label="Sync Success" value={`${k.runs ? ((k.ok / k.runs) * 100).toFixed(1) : "0"}%`} hint={`${k.runs - k.ok} failed runs • ${Math.round(k.ms)} ms average`} hintTone="plain" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Quota Updates" value={k.updates.toLocaleString("en-US")} hint="achieved or target changes pulled from partners" hintTone="plain" tone="primary" icon={<Icon name="fas fa-exchange-alt" />} />
        <StatCard label="Open Sync Errors" value={k.openSurveys} hint={k.openSurveys ? "surveys whose quotas may be out of date" : "every survey synced on its last run"} hintTone={k.openSurveys ? "red" : "green"} tone="danger" icon={<Icon name="fas fa-exclamation-triangle" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader title="Quota Sync Errors" description="Surveys whose latest quota sync failed. Their quota counts are from the last good sync." icon={<Icon name="fas fa-exclamation-triangle" />} />
          <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["Survey", "Error", "Failing Since", ""].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>
            <tbody>{d.open.map((o) => (
              <tr key={o.surveyId}>
                <td className={td}><Link href={`/surveys/${o.surveyId}/quotas`} className="font-semibold text-primary hover:text-gold">{o.code}</Link><div className={`${sub} max-w-[200px] truncate`}>{o.name}</div><div className={sub}>{o.integration}</div></td>
                <td className={`${td} max-w-[240px]`}><Badge tone="danger">{o.errorCode}</Badge><div className="mt-1 text-[#606980]">{o.message}</div></td>
                <td className={`${td} whitespace-nowrap`}>{when(o.since)}<div className={sub}>{o.fails} failed run{o.fails === 1 ? "" : "s"} • {ago(o.since, last)}</div>{o.retry && <div className={`${sub} text-primary`}>retry queued {when(o.retry)}</div>}</td>
                <td className={td}>{canWrite && <SyncErrorActions surveyId={o.surveyId} code={o.code} queued={!!o.retry} />}</td>
              </tr>))}
              {!d.open.length && <tr><td colSpan={4} className="py-8 text-center text-muted">No open quota sync errors.</td></tr>}</tbody>
          </table></div>
        </Card>
        <Card className="xl:col-span-5">
          <CardHeader title="Recently Resolved" description="Earlier failures and how they cleared" icon={<Icon name="fas fa-check" />} />
          <div className="divide-y divide-[#eef1f5] text-xs">{d.resolved.map((r) => (
            <div key={r.id} className="px-4 py-2"><div className="flex justify-between gap-2"><span><b className="text-primary">{r.code}</b> <Badge tone="neutral">{r.errorCode}</Badge></span><span className={sub}>{when(r.runAt)}</span></div>
              <div className={sub}>{r.resolution}{r.by ? ` • ${r.by}` : ""} • after {ago(r.runAt, r.resolvedAt)}</div></div>))}
            {!d.resolved.length && <p className="py-8 text-center text-muted">Nothing resolved yet.</p>}</div>
        </Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Quota Sync History" description={d.filter.all ? "Every quota sync run, newest first" : "Runs that changed a quota or failed, newest first"} icon={<Icon name="fas fa-history" />} />
        <FilterBar search={false} filters={[
          { name: "sync_survey", label: "All API Surveys", options: d.surveys },
          { name: "sync_runs", label: "Changes and failures", placeholder: "Changes and failures", options: [{ value: "all", label: "All runs" }] },
        ]} />
        <div className="overflow-x-auto">
          <PagedTable colSpan={5} pageSize={15} entity="runs"
            head={<thead><tr className="bg-[#f7f9fc]">{["Run", "Survey", "Result", "Changes", "Duration"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>}
            rows={d.history.map((h) => (
              <tr key={h.id}>
                <td className={`${td} whitespace-nowrap`}>{when(h.runAt)}</td>
                <td className={td}><Link href={`/surveys/${h.surveyId}/quotas`} className="font-semibold text-primary hover:text-gold">{h.code}</Link></td>
                <td className={td}>{h.outcome === "success" ? <Badge tone="success">Synced</Badge> : <><Badge tone={h.open ? "danger" : "neutral"}>{h.errorCode}</Badge>{h.open && <span className={`${sub} ml-1`}>open</span>}</>}</td>
                <td className={td}>{h.outcome === "failed" ? <span className="text-[#606980]">{h.message}</span> : h.changes.length
                  ? h.changes.map((c) => <div key={c.quota}>{c.quota}: {c.from} <Icon name="fas fa-long-arrow-alt-right" className="mx-0.5 text-[#8d95a7]" /> <b>{c.to}</b> <span className={sub}>of {c.target}</span></div>)
                  : <span className={sub}>{h.checked} quotas checked, no change</span>}</td>
                <td className={`${td} whitespace-nowrap ${h.ms >= 30000 ? "text-[#d9534f]" : ""}`}>{(h.ms / 1000).toFixed(1)} s</td>
              </tr>))} />
        </div>
      </Card>
    </>
  );
}
