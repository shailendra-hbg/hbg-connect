import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth";
import { loadJourney } from "@/lib/traffic";
import { PageHeader } from "@/components/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { STATUS_TONE } from "../../sessions/session-view";

export const metadata: Metadata = { title: "Respondent Journey" };

const sub = "text-[11px] text-[#8d95a7]";
const when = (d: string, sec = true) => (d ? new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", ...(sec ? { second: "2-digit" } : {}), timeZone: "UTC" }) : "—");
const money = (v: number | null) => (v == null ? "—" : `$${v.toFixed(2)}`);
const gap = (a: string, b: string) => { const s = Math.max(0, (Date.parse(b) - Date.parse(a)) / 1000); return s < 1 ? `+${Math.round(s * 1000)} ms` : s < 90 ? `+${Math.round(s)} s` : s < 5400 ? `+${(s / 60).toFixed(1)} min` : `+${(s / 3600).toFixed(1)} h`; };
/* the PRD journey stages and the log stages that belong to each */
const STAGES: [string, string[]][] = [["Entry", ["Entry"]], ["Security", ["Security"]], ["Routing", ["Eligibility", "Device", "Allocation", "Quality", "Priority", "Attempt 1", "Attempt 2", "Attempt 3", "Fallback", "Redirect", "Qualification", "Quota"]],
  ["Client Survey", ["Client Redirect", "Client Return", "Dropout", "Monitoring"]], ["Status", ["Status Mapping", "Manual Status"]], ["Supplier", ["Supplier Redirect", "Postback"]]];

/* PRD 11.13 Respondent Journey: everything that happened to one transaction, from entry to the supplier postback */
export default async function JourneyPage({ params }: { params: Promise<{ code: string }> }) {
  await requirePermission("routing");
  const j = await loadJourney(decodeURIComponent((await params).code));
  if (!j) notFound();
  const stageState = STAGES.map(([name, keys]) => {
    const evs = j.timeline.filter((e) => keys.some((k) => e.stage === k || e.stage.startsWith(k)));
    return { name, state: !evs.length ? "skip" : evs.some((e) => e.res === "fail" || e.res === "out") && !evs.slice(-1).some((e) => e.res === "ok") ? "fail" : "ok" };
  });
  const info = (rows: [string, React.ReactNode][]) => <dl className="space-y-1.5 px-4 pb-4 text-xs">{rows.map(([k, v]) => <div key={k} className="grid grid-cols-[130px_1fr] gap-2"><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></div>)}</dl>;

  return (
    <>
      <PageHeader title="Respondent Journey" crumbs={[{ label: "Traffic & Operations" }, { label: "Transactions", href: "/traffic/transactions" }, { label: j.code }]}
        description={`Transaction ${j.code} from session ${j.session}: every step from the supplier's entry link to the final status and postback. Times are UTC.`}
        actions={<div className="flex gap-2"><ButtonLink href={`/traffic/sessions?session=${j.session}`} variant="light" size="sm"><Icon name="fas fa-user-clock" className="mr-1" />Session</ButtonLink>
          <ButtonLink href="/traffic/transactions" variant="light" size="sm"><Icon name="fas fa-arrow-left" className="mr-1" />All Transactions</ButtonLink></div>} />

      {j.exception && <div className={`mb-4 rounded-lg border px-4 py-3 text-xs ${j.exception.open ? "border-[#f3c2c4] bg-[#fdecee] text-[#8a1f26]" : "border-[#cfe8e2] bg-[#eef8f5] text-[#1e6b5c]"}`}>
        <b><Icon name={j.exception.open ? "fas fa-exclamation-triangle" : "fas fa-check-circle"} className="mr-1" />{j.exception.type}</b>{j.exception.open ? ` since ${when(j.exception.at, false)}. ` : ` resolved ${when(j.exception.resolvedAt, false)}${j.exception.by ? ` by ${j.exception.by}` : ""}. `}
        {j.exception.open ? <>{j.detail || [...j.timeline].reverse().find((e) => e.res === "fail")?.text} </> : <>{j.exception.resolution} </>}{j.exception.open && <Link href={`/traffic/exceptions?q=${j.code}`} className="font-semibold underline">Open in Operational Exceptions</Link>}
      </div>}

      <Card className="mb-4">
        <div className="flex flex-wrap items-center gap-2 px-4 py-4">
          {stageState.map((s, i) => <div key={s.name} className="flex items-center gap-2">
            {i > 0 && <span className="h-px w-6 bg-[#dce3eb]" />}
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${s.state === "ok" ? "border-[#cfe8e2] bg-[#eef8f5] text-[#1e6b5c]" : s.state === "fail" ? "border-[#f3c2c4] bg-[#fdecee] text-[#8a1f26]" : "border-[#e6ebf2] bg-[#f7f9fc] text-[#8d95a7]"}`}>
              <Icon name={s.state === "ok" ? "fas fa-check" : s.state === "fail" ? "fas fa-times" : "fas fa-minus"} />{s.name}</span>
          </div>)}
          <span className="ml-auto"><Badge tone={STATUS_TONE[j.hbg] ?? "neutral"}>{j.hbg}</Badge></span>
        </div>
      </Card>

      <div className="mb-4 grid gap-4 lg:grid-cols-3">
        <Card><CardHeader title="Who and Where" icon={<Icon name="fas fa-user" />} />
          {info([["Supplier", `${j.supplier} (${j.supplierCode})`], ["Respondent", <span key="r" className="font-mono">{j.respondent}</span>], ["Market", `${j.country} • ${j.language} • ${j.device}`],
            ["Survey", j.surveyId ? <Link key="s" href={`/surveys/${j.surveyId}`} className="hover:text-gold">{j.survey}<span className={`block ${sub}`}>{j.surveyName}</span></Link>
              : j.integration ? <span key="p">{j.detail || "Partner survey"}<span className={`block ${sub}`}>{j.integration}</span></span> : "None, blocked at entry"],
            ["Project", j.projectId ? <Link key="p" href={`/projects/${j.projectId}`} className="hover:text-gold">{j.project}</Link> : "—"], ["Client", j.client || "—"]])}</Card>
        <Card><CardHeader title="Statuses" icon={<Icon name="fas fa-exchange-alt" />} />
          {info([["Client Returned", j.clientStatus ? <span key="c" className="font-mono">status={j.clientStatus}</span> : "Nothing yet"], ["Mapped Through", j.integration || "HBG Status Dictionary"],
            ["HBG Status", <Badge key="h" tone={STATUS_TONE[j.hbg] ?? "neutral"}>{j.hbg}</Badge>], ["Termination", j.reason ? `${j.reason}${j.detail ? `: ${j.detail}` : ""}` : "—"],
            ["Sent to Supplier", j.supplierStatus ? <span key="s" className="font-mono">{j.supplierStatus}</span> : "Not sent"], ["Redirect / Postback", `${j.redirect} • ${j.postback}`]])}</Card>
        <Card><CardHeader title="Timing and Money" icon={<Icon name="fas fa-dollar-sign" />} />
          {info([["Entry", when(j.entry)], ["Entered Client", when(j.clientEntry)], ["Exit", when(j.exit)],
            ["LOI", j.loi == null ? "—" : `${(j.loi / 60).toFixed(1)} min${j.expLoi ? ` (expected ${j.expLoi} min)` : ""}`],
            ["Client / Supplier CPI", `${money(j.cpi)} / ${money(j.scpi)}`], ["Billable / Payable", j.billable ? `Yes: ${money(j.revenue)} revenue, ${money(j.cost)} cost` : "No"]])}</Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Journey Timeline" description="Routing at entry, then the client survey, status processing and the supplier return" icon={<Icon name="fas fa-stream" />} />
        <ol className="px-4 pb-4">{j.timeline.map((e, i) => (
          <li key={i} className="grid grid-cols-[64px_16px_84px_minmax(0,1fr)] gap-2 sm:grid-cols-[150px_20px_130px_1fr] border-l-0 py-1.5 text-xs">
            <span className="text-[#8d95a7]">{i === 0 ? when(e.at) : gap(j.timeline[i - 1].at, e.at)}</span>
            <Icon name={e.res === "ok" ? "fas fa-check-circle text-[#2a9d88]" : e.res === "fail" || e.res === "out" ? "fas fa-times-circle text-[#d9534f]" : "fas fa-circle text-[#adb5bd]"} className="mt-0.5" />
            <span className="font-semibold text-[#4b5468]">{e.stage}</span>
            <span className="text-[#4b5468] [overflow-wrap:anywhere]">{e.text}{e.rule && <span className={`block ${sub}`}>{e.rule}</span>}{e.by && <span className={`block ${sub}`}>by {e.by}</span>}</span>
          </li>))}</ol>
      </Card>

      {j.siblings.length > 1 && <Card>
        <CardHeader title="Other Attempts in This Session" icon={<Icon name="fas fa-list-ol" />} />
        <ul className="space-y-1 px-4 pb-4 text-xs">{j.siblings.map((s) => <li key={s.code}>{s.code === j.code ? <b className="font-mono">{s.code}</b> : <Link href={`/traffic/transactions/${s.code}`} className="font-mono text-primary hover:text-gold">{s.code}</Link>}
          <span className={sub}> • attempt {s.attempt} • {s.survey || "no survey"} • {s.status}</span></li>)}</ul>
      </Card>}
    </>
  );
}
