import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { fmt } from "@/lib/utils";
import { loadApiExceptions } from "@/lib/api-exceptions";
import { EXC_STATUSES, HTTP, OUTCOMES, RETRY_POLICY, outcomeLabel } from "@/config/api-exceptions";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PagedTable } from "@/components/client-pagination";
import { CallActions, ExcActions, ExceptionProvider, SEV_TONE } from "./exception-dialogs";

export const metadata: Metadata = { title: "API Exceptions" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2";
const head = (cols: string[], right: number[] = []) => <thead><tr className="bg-[#f7f9fc]">{cols.map((c, i) => <th key={c} className={`${th} ${right.includes(i) ? "text-right" : ""}`}>{c}</th>)}</tr></thead>;
const short = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const OUT_TONE: Record<string, "success" | "info" | "danger" | "warning" | "neutral"> = { recovered: "success", retrying: "info", failed: "danger", not_retried: "warning", replayed: "neutral" };
const ST_TONE: Record<string, "danger" | "warning" | "info" | "success"> = { open: "danger", investigating: "warning", monitoring: "info", resolved: "success" };

/* api-exceptions.php: API Exceptions */
export default async function ApiExceptions({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("alerts");
  const sp = flat(await searchParams);
  const d = await loadApiExceptions(sp);
  const k = d.kpi;
  const perms = { edit: canDo(user.permissions, "Alert.Edit"), replay: canDo(user.permissions, "API.Logs.Configure") };
  const dayLabel = d.isToday ? "Today" : new Date(`${d.day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const view = d.exceptions.map((x) => ({ ...x, first: x.first.toISOString(), latest: x.latest.toISOString(), activity: x.activity.map((a) => ({ ...a, at: a.at.toISOString() })) }));
  const callView = d.calls.map((c) => ({ ...c, at: c.at.toISOString() }));

  return (
    <ExceptionProvider exceptions={view} calls={callView} owners={d.owners} perms={perms}>
      <PageHeader title="API Exceptions" crumbs={[{ label: "Alerts & Exceptions" }, { label: "API Exceptions" }]}
        actions={<div className="flex gap-2">
          <ButtonLink href={`/api/export/api-failed-calls?day=${d.day}`} variant="light" size="sm" prefetch={false}><Icon name="fas fa-download" className="mr-1" />Failed Calls CSV</ButtonLink>
          <ButtonLink href="/integrations/activity" variant="light" size="sm"><Icon name="fas fa-chart-line" className="mr-1" />API Reports</ButtonLink>
        </div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Open Exceptions" value={k.open} hint="Open, investigating or monitoring" hintTone={k.open ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-bug" />} />
        <StatCard label={d.isToday ? "Failed Calls Today" : `Failed Calls, ${dayLabel}`} value={fmt.num(k.failed)} hint="From the request and response log" hintTone="plain" icon={<Icon name="fas fa-times-circle" />} />
        <StatCard label="Recovered by Retry" value={fmt.num(k.recovered)} hint={k.failed ? `${((k.recovered / k.failed) * 100).toFixed(0)}% of failed calls` : "—"} hintTone="green" tone="success" icon={<Icon name="fas fa-redo" />} />
        <StatCard label="Need Replay" value={fmt.num(k.replay)} hint="Failed after retries or not retried" hintTone={k.replay ? "red" : "plain"} tone="warning" icon={<Icon name="fas fa-play-circle" />} />
      </div>

      <Card className="mb-4">
        <CardHeader title="Exceptions" description="Failures grouped by integration, endpoint and error category, last 30 days" icon={<Icon name="fas fa-layer-group" />} iconTone="red" />
        <FilterBar search={false} filters={[{ name: "estatus", label: "Open and Investigating", options: [...EXC_STATUSES.filter((s) => s.value === "resolved"), { value: "all", label: "All" }] }]} />
        <PagedTable colSpan={8} entity="exceptions" empty="No exceptions match the selected status."
          head={head(["Severity", "Exception", "Integration and Endpoint", "Occurrences", "First and Latest", "Retries", "Status", "Actions"], [3])}
          rows={d.exceptions.map((x) => (
            <tr key={x.id} className="text-xs">
              <td className={td}><StatusBadge value={x.severity} label={x.severity[0].toUpperCase() + x.severity.slice(1)} tone={SEV_TONE[x.severity]} /></td>
              <td className={td}><div className="font-semibold text-primary">{x.title}</div><div className="text-[11px] text-[#8d95a7]">{x.ref} • {x.category} • HTTP {x.http}</div></td>
              <td className={td}><div>{x.integration}</div><div className="font-mono text-[10px] text-[#8d95a7]">{x.endpoints}</div></td>
              <td className={`${td} text-right`}><div className="font-semibold">{fmt.num(x.count)}</div><div className="text-[11px] text-[#8d95a7]">{x.today ? `${x.today} on ${d.isToday ? "today" : dayLabel}` : "none on this day"}</div></td>
              <td className={`${td} whitespace-nowrap`}><div>{short(x.first)}{short(x.latest) !== short(x.first) ? ` to ${short(x.latest)}` : ""}</div><div className="text-[11px] text-[#8d95a7]">{x.status === "resolved" ? "ended" : "ongoing"}</div></td>
              <td className={td}><div>{x.retryText}</div><div className="text-[11px] text-[#8d95a7]">{x.attempts ? `${x.attempts} ${x.attempts === 1 ? "attempt" : "attempts"}` : "not retried"}</div></td>
              <td className={td}><StatusBadge value={x.status} label={EXC_STATUSES.find((s) => s.value === x.status)?.label ?? x.status} tone={ST_TONE[x.status]} /><div className="mt-0.5 text-[11px] text-[#8d95a7]">{x.owner}</div></td>
              <td className={`${td} whitespace-nowrap text-right`}><ExcActions id={x.id} code={x.code} excRef={x.ref} /></td>
            </tr>
          ))} />
      </Card>

      <Card className="mb-4" >
        <div id="failed-calls" />
        <CardHeader title={d.isToday ? "Failed Calls, Today" : `Failed Calls, ${dayLabel}`} description={`Each failed request from the API request and response log, with its retries. Payloads are masked.${d.isToday ? "" : " No traffic has been logged today, so the latest day with traffic is shown."}`} icon={<Icon name="fas fa-stream" />} />
        <FilterBar search="Search correlation ID or endpoint..." filters={[
          { name: "id", label: "All Integrations", options: d.integrations.map((i) => ({ value: String(i.id), label: i.name })) },
          { name: "category", label: "All Categories", options: Object.keys(RETRY_POLICY).filter((c) => c !== "Webhook failure").map((c) => ({ value: c, label: c })) },
          { name: "outcome", label: "All Retry Outcomes", options: OUTCOMES },
        ]} />
        {sp.exc && <p className="px-4 pb-2 text-[11px] text-[#657087]"><Icon name="fas fa-filter" className="mr-1" />Showing calls for ERR-{sp.exc.padStart(6, "0")}.</p>}
        <PagedTable colSpan={8} entity="failed calls" empty="No failed calls match the selected filters."
          head={head(["Time", "Integration", "Request", "Category", "HTTP", "Latency", "Retries", "Actions"], [5])}
          rows={d.calls.map((c) => (
            <tr key={c.id} className="text-xs">
              <td className={`${td} whitespace-nowrap`}>{c.at.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</td>
              <td className={td}><div>{c.integration}</div><div className="text-[11px] text-[#8d95a7]">{c.code}</div></td>
              <td className={td}><div className="font-mono text-[11px]">{c.method} {c.endpoint}</div><div className="font-mono text-[10px] text-[#8d95a7]">{c.correlation}</div></td>
              <td className={td}>{c.category}</td><td className={td}>{c.http}</td><td className={`${td} text-right`}>{fmt.num(c.latency)} ms</td>
              <td className={td}><StatusBadge value={c.outcome ?? ""} label={outcomeLabel(c.outcome)} tone={OUT_TONE[c.outcome ?? ""] ?? "neutral"} /><div className="mt-0.5 text-[11px] text-[#8d95a7]">{c.retries} of {c.attempts}{c.blocked ? " • held" : ""}</div></td>
              <td className={`${td} whitespace-nowrap text-right`}><CallActions c={{ id: c.id, outcome: c.outcome, blocked: c.blocked }} /></td>
            </tr>
          ))} />
      </Card>

      <Card>
        <CardHeader title="Retry Policy" description="How the platform retries each error category before a call needs a manual replay" icon={<Icon name="fas fa-redo-alt" />} />
        <div className="overflow-x-auto"><table className="w-full">
          {head(["Category", "HTTP", "Attempts", "Delay and Backoff", "After the Last Attempt"])}
          <tbody>{Object.entries(RETRY_POLICY).map(([cat, [n, delay, after]]) => (
            <tr key={cat} className="text-xs"><td className={`${td} font-semibold text-primary`}>{cat}</td><td className={td}>{HTTP[cat]}</td><td className={td}>{n || "—"}</td><td className={td}>{delay}</td><td className={td}>{after}</td></tr>
          ))}</tbody>
        </table></div>
      </Card>
    </ExceptionProvider>
  );
}
