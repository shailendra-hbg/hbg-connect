import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { flat, type SP } from "@/lib/query";
import { SESSION_PAGE, SESSION_STATUSES, TRAFFIC_RANGES, loadSession, loadSessions } from "@/lib/traffic";
import { PageHeader } from "@/components/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { Pagination } from "@/components/pagination";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { STATUS_TONE, SessionView } from "./session-view";

export const metadata: Metadata = { title: "Respondent Sessions" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();
const when = (d: string) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
const dur = (a: string, b: string) => { if (!a || !b) return ""; const s = Math.max(0, (Date.parse(b) - Date.parse(a)) / 1000); return s < 90 ? `${Math.round(s)} s` : s < 5400 ? `${(s / 60).toFixed(1)} min` : `${(s / 3600).toFixed(1)} h`; };

/* PRD 11.13 Respondent Sessions */
export default async function RespondentSessions({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("routing");
  const sp = flat(await searchParams);
  const [d, detail] = await Promise.all([loadSessions(sp), sp.session ? loadSession(sp.session) : Promise.resolve(null)]);
  const filtered = !!(sp.q || sp.supplier || sp.status || sp.country || sp.device);
  const now = new Date().toISOString();

  return (
    <>
      <PageHeader title="Respondent Sessions" crumbs={[{ label: "Traffic & Operations" }, { label: "Respondent Sessions" }]}
        description="Every respondent who entered HBG: where they came from, how they were routed and where the session ended. Times are UTC; the session log covers the last 7 days."
        actions={<div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb] bg-white">
          {TRAFFIC_RANGES.map(([v, l]) => <Link key={v} href={`/traffic/sessions?${qs(sp, { range: v === "7d" ? undefined : v, page: undefined, session: undefined })}`} scroll={false}
            className={`px-3 py-1.5 text-xs font-semibold ${d.range === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
        </div>} />

      <Card>
        <CardHeader title="Sessions" description={`${d.total.toLocaleString("en-US")} session${d.total === 1 ? "" : "s"}. Click one for its routing steps and survey attempts.`} icon={<Icon name="fas fa-user-clock" />} />
        <FilterBar search="Session, respondent or transaction ID..." filters={[
          { name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers },
          { name: "status", label: "Status", placeholder: "All Statuses", options: SESSION_STATUSES.map((s) => ({ value: s, label: s })) },
          { name: "country", label: "Country", placeholder: "All Countries", options: d.opts.countries },
          { name: "device", label: "Device", placeholder: "All Devices", options: d.opts.devices },
        ]} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["Session", "Supplier", "Respondent", "Market", "Entry", "Survey Attempts", "Duration", "Status"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>
            <tbody>
              {d.rows.map((r) => (
                <tr key={r.id} className="hover:bg-[#fafbfd]">
                  <td className={td}><Link href={`/traffic/sessions?${qs(sp, { session: r.session })}`} scroll={false} className="font-mono text-[11px] font-semibold text-primary hover:text-gold">{r.session}</Link><div className={sub}>{r.txn}</div></td>
                  <td className={td}>{r.supplier}<div className={sub}>{r.supplierCode}</div></td>
                  <td className={`${td} font-mono text-[11px]`}>{r.respondent}</td>
                  <td className={td}>{r.country}<div className={sub}>{r.language} • {r.device}</div></td>
                  <td className={`${td} whitespace-nowrap`}>{when(r.entry)}</td>
                  <td className={td}>{r.attempts ? <>{r.attempts}{r.survey && <div className={sub}>last: {r.survey}</div>}</> : <span className={sub}>{r.outcome === "Blocked" ? "blocked at entry" : "no survey matched"}</span>}</td>
                  <td className={td}>{r.status === "In Survey" || r.status === "Pending" ? <>{dur(r.entry, now)}<div className={sub}>so far</div></> : dur(r.entry, r.last) || <span className={sub}>{r.ms} ms</span>}</td>
                  <td className={td}><Badge tone={STATUS_TONE[r.status] ?? "neutral"}>{r.status}</Badge>{r.exceptions > 0 && <div className="mt-1 text-[11px] text-[#d9534f]"><Icon name="fas fa-exclamation-triangle" className="mr-1" />{r.exceptions} open exception{r.exceptions === 1 ? "" : "s"}</div>}</td>
                </tr>
              ))}
              {!d.rows.length && <tr><td colSpan={8} className="py-12 text-center text-muted">{filtered ? "No sessions match the selected filters." : "No sessions in this period."}</td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination page={d.page} pageSize={SESSION_PAGE} total={d.total} searchParams={sp} entity="sessions" />
      </Card>
      {detail && <SessionView s={detail} closeHref={`/traffic/sessions?${qs(sp, { session: undefined })}`} />}
    </>
  );
}
