import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { flat, type SP } from "@/lib/query";
import { OUTCOMES, OUTCOME_COLOR, TRAFFIC_RANGES, loadTrafficOverview } from "@/lib/traffic";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { BarChartBox } from "@/components/charts";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export const metadata: Metadata = { title: "Traffic Overview" };

const n0 = (v: number) => v.toLocaleString("en-US");
const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";

function Delta({ now, prev, good = true }: { now: number; prev: number | null | undefined; good?: boolean }) {
  if (prev == null) return null;
  if (!prev) return <span className="text-[#8d95a7]">no earlier traffic</span>;
  const d = ((now - prev) / prev) * 100;
  if (Math.abs(d) < 0.5) return <span className="text-[#8d95a7]">no change</span>;
  return <span className={(d > 0) === good ? "text-[#2a9d88]" : "text-[#d9534f]"}>{d > 0 ? "+" : ""}{d.toFixed(1)}%</span>;
}

/* PRD 11.13 Traffic Overview */
export default async function TrafficOverview({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("routing");
  const sp = flat(await searchParams);
  const d = await loadTrafficOverview(sp), a = d.a, b = d.b;
  const vs = b ? (d.range === "today" ? " vs yesterday" : " vs the 24 hours before") : "";
  const maxF = Math.max(1, d.funnel[0][1]);

  return (
    <>
      <PageHeader title="Traffic Overview" crumbs={[{ label: "Traffic & Operations" }, { label: "Traffic Overview" }]}
        description={`Respondent traffic coming into HBG and what happened to it, from entry to the final status. The session log covers the last 7 days; latest session ${d.lastAt ? new Date(d.lastAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) : "none"} UTC.`}
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb] bg-white">
            {TRAFFIC_RANGES.map(([v, l]) => <Link key={v} href={`/traffic?${qs(sp, { range: v === "7d" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.range === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>
          <ButtonLink href="/routing/history" variant="light" size="sm"><Icon name="fas fa-route" className="mr-1" />Routing History</ButtonLink>
        </div>} />

      <Card className="mb-4"><FilterBar search={false} filters={[
        { name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers },
        { name: "client", label: "Client", placeholder: "All Clients", options: d.opts.clients },
      ]} /></Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Incoming Traffic" value={n0(a.incoming)} hint={<>{n0(a.blocked)} blocked at security • {n0(a.noMatch)} no match{b && <> • <Delta now={a.incoming} prev={b.incoming} />{vs}</>}</>} hintTone="plain" tone="info" icon={<Icon name="fas fa-sign-in-alt" />} />
        <StatCard label="Active Sessions" value={n0(a.inSurvey)} hint={`in a client survey now${a.pending ? ` • ${a.pending} waiting for a status` : ""}`} hintTone={a.pending ? "red" : "plain"} tone="warning" icon={<Icon name="fas fa-user-clock" />} />
        <StatCard label="Starts" value={n0(a.starts)} hint={<>{pc(a.starts, a.incoming).toFixed(1)}% of incoming entered a client survey{b && <> • <Delta now={a.starts} prev={b.starts} /></>}</>} hintTone="plain" tone="info" icon={<Icon name="fas fa-play-circle" />} />
        <StatCard label="Completes" value={n0(a.complete)} hint={<>{a.conversion.toFixed(1)}% conversion{a.loi != null ? ` • ${a.loi.toFixed(1)} min LOI` : ""}{b && <> • <Delta now={a.complete} prev={b.complete} /></>}</>} hintTone="plain" tone="success" icon={<Icon name="fas fa-check-circle" />} />
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {([["Terminates", a.terminate, "Terminate"], ["Quota Fulls", a.quotaFull, "Quota Full"], ["Security Terminates", a.security, "Security Terminate"], ["Dropouts", a.dropout, "Dropout"], ["No Match", a.noMatch, "No Match"]] as [string, number, string][]).map(([l, v, k]) => (
          <div key={l} className="rounded-lg border border-[#e6ebf2] bg-white px-3 py-2.5"><div className="flex items-center gap-1.5 text-[11px] text-[#7b8497]"><span className="size-2 rounded-full" style={{ background: OUTCOME_COLOR[k] }} />{l}</div>
            <div className="mt-0.5 text-lg font-semibold text-primary">{n0(v)}</div><div className={sub}>{["No Match", "Security Terminate"].includes(k) ? `${pc(v, a.incoming).toFixed(1)}% of incoming` : `${pc(v, a.starts).toFixed(1)}% of starts`}</div></div>
        ))}
        <Link href="/traffic/exceptions" className="rounded-lg border border-[#e6ebf2] bg-white px-3 py-2.5 hover:border-primary"><div className="flex items-center gap-1.5 text-[11px] text-[#7b8497]"><Icon name="fas fa-exclamation-triangle text-[#d9534f]" />Open Exceptions</div>
          <div className={`mt-0.5 text-lg font-semibold ${d.openExc ? "text-[#d9534f]" : "text-primary"}`}>{n0(d.openExc)}</div><div className={sub}>need someone to act</div></Link>
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-[3fr_2fr]">
        <Card><CardHeader title={`Traffic by ${d.range === "7d" ? "Day" : "Hour"}`} description="Every session by its final status (UTC)" icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4"><BarChartBox data={d.trend} x="label" stacked height={280} series={OUTCOMES.map((o) => ({ key: o, label: o, color: OUTCOME_COLOR[o] }))} /></div></Card>
        <Card><CardHeader title="Respondent Funnel" description="How much traffic makes it through each step" icon={<Icon name="fas fa-filter" />} />
          <div className="space-y-3 p-4 text-xs">{d.funnel.map(([l, v], i) => (
            <div key={l}><div className="flex justify-between"><span className="text-[#4b5468]">{l}</span><span className="font-semibold text-primary">{n0(v)} <span className="font-normal text-[#8d95a7]">{i ? `${pc(v, d.funnel[i - 1][1]).toFixed(1)}% of the step before` : ""}</span></span></div>
              <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[#eef1f5]"><div className="h-full rounded-full bg-primary" style={{ width: `${pc(v, maxF)}%`, opacity: 1 - i * 0.12 }} /></div></div>))}</div></Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Traffic by Supplier" description="Where traffic came from and what happened to it" icon={<Icon name="fas fa-truck" />} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["Supplier", "Incoming", "Blocked", "No Match", "Starts", "Completes", "Terminates", "Quota Fulls", "Dropouts", "Conversion", "Exceptions"].map((c, i) => <th key={c} className={`${th} ${i ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
            <tbody>
              {d.bySupplier.map((s) => <tr key={s.id}>
                <td className={td}><Link href={`/traffic?${qs(sp, { supplier: String(s.id) })}`} scroll={false} className="font-semibold text-primary hover:text-gold">{s.name}</Link><div className={sub}>{s.code}</div></td>
                <td className={`${td} text-right`}>{n0(s.incoming)}</td><td className={`${td} text-right ${s.blocked ? "text-[#d9534f]" : ""}`}>{n0(s.blocked)}</td><td className={`${td} text-right`}>{n0(s.noMatch)}</td>
                <td className={`${td} text-right`}>{n0(s.starts)}</td><td className={`${td} text-right font-semibold`}>{n0(s.complete)}</td><td className={`${td} text-right`}>{n0(s.terminate)}</td>
                <td className={`${td} text-right`}>{n0(s.quotaFull)}</td><td className={`${td} text-right`}>{n0(s.dropout)}</td><td className={`${td} text-right`}>{s.starts ? `${s.conversion.toFixed(1)}%` : "—"}</td>
                <td className={`${td} text-right ${s.exceptions ? "font-semibold text-[#d9534f]" : "text-[#8d95a7]"}`}>{s.exceptions || "none"}</td>
              </tr>)}
              {!d.bySupplier.length && <tr><td colSpan={11} className="py-10 text-center text-muted">No traffic in this period for the selected filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <CardHeader title="Busiest Surveys" description="Survey attempts in this period" icon={<Icon name="fas fa-poll" />} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["Survey", "Attempts", "Starts", "Completes", "Conversion", "In Survey Now"].map((c, i) => <th key={c} className={`${th} ${i ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
            <tbody>
              {d.bySurvey.map((s) => <tr key={s.id}><td className={td}><Link href={`/surveys/${s.id}/performance`} className="font-semibold text-primary hover:text-gold">{s.code}</Link><div className={sub}>{s.name}</div></td>
                <td className={`${td} text-right`}>{n0(s.attempts)}</td><td className={`${td} text-right`}>{n0(s.starts)}</td><td className={`${td} text-right font-semibold`}>{n0(s.complete)}</td>
                <td className={`${td} text-right`}>{s.starts ? `${s.conversion.toFixed(1)}%` : "—"}</td><td className={`${td} text-right`}>{s.live || <span className="text-[#8d95a7]">none</span>}</td></tr>)}
              {!d.bySurvey.length && <tr><td colSpan={6} className="py-10 text-center text-muted">No survey attempts in this period.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
