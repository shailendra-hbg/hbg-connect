import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { loadQualityDashboard, qClass } from "@/lib/quality-dashboard";
import { supColor } from "@/config/allocation-policies";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { LineChartBox } from "@/components/charts";
import { PagedTable } from "@/components/client-pagination";
import { QualityActionProvider, QualityMenu } from "./quality-actions";

export const metadata: Metadata = { title: "Quality Dashboard" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const n0 = (v: number) => v.toLocaleString("en-US");
const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);
const Q_TONE: Record<string, "success" | "info" | "warning" | "danger"> = { Excellent: "success", Good: "info", Watch: "warning", Poor: "danger" };
const STATE_TONE: Record<string, "neutral" | "warning" | "danger" | "info"> = { Normal: "neutral", Warning: "warning", Capped: "warning", Suspended: "danger", Escalated: "info" };
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();
/** change against the previous period; lowerIsBetter: a fall in fraud is good, a fall in quality is bad */
function Delta({ now, before, unit, lowerIsBetter }: { now: number; before: number | null; unit: string; lowerIsBetter?: boolean }) {
  if (before == null) return <span className="text-[#8d95a7]">no earlier data</span>;
  const d = now - before;
  if (Math.abs(d) < 0.05) return <span className="text-[#8d95a7]">no change</span>;
  const good = lowerIsBetter ? d < 0 : d > 0;
  return <span className={good ? "text-[#1e7b34]" : "text-[#d9534f]"}><Icon name={d > 0 ? "fas fa-arrow-up" : "fas fa-arrow-down"} className="mr-0.5 text-[9px]" />{Math.abs(d).toFixed(1)}{unit}</span>;
}
function Spark({ vals, color }: { vals: number[]; color: string }) {
  if (vals.length < 2) return null;
  const min = Math.min(...vals) - 1, max = Math.max(...vals) + 1, w = 90, h = 22;
  const pts = vals.map((v, i) => `${((i / (vals.length - 1)) * w).toFixed(1)},${(h - ((v - min) / (max - min)) * h).toFixed(1)}`).join(" ");
  return <svg width={w} height={h} className="mt-1" aria-hidden><polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" /></svg>;
}

/* quality-dashboard.php: Quality Dashboard */
export default async function QualityDashboard({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("quality");
  const sp = flat(await searchParams);
  const d = await loadQualityDashboard(sp);
  const k = d.kpi, vs = ` vs previous ${d.range} days`;
  const asOf = d.end.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

  return (
    <QualityActionProvider canEdit={canDo(user.permissions, "Quality.Configure")}>
      <PageHeader title="Quality Dashboard" crumbs={[{ label: "Quality & Fraud" }, { label: "Quality Dashboard" }]}
        description={`Fraud rate, security terminations, client rejections and supplier quality across all traffic. Data as of ${asOf}.`}
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb]">
            {[7, 30, 90].map((r) => <Link key={r} href={`/quality?${qs(sp, { range: r === 30 ? undefined : String(r) })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.range === r ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{r} Days</Link>)}
          </div>
          <ButtonLink href={`/api/export/quality-suppliers?${qs(sp)}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />Export</ButtonLink>
          <ButtonLink href="/quality/suspicious" variant="light" size="sm"><Icon name="fas fa-tasks" className="mr-1" />Review Queue</ButtonLink>
        </div>} />

      <Card className="mb-4">
        <FilterBar search={false} filters={[
          { name: "client", label: "Client", placeholder: "All Clients", options: d.opts.clients },
          { name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers },
          { name: "class", label: "Quality Class", placeholder: "All Quality Classes", options: [{ value: "Excellent", label: "Excellent (90+)" }, { value: "Good", label: "Good (80 to 89)" }, { value: "Watch", label: "Watch (70 to 79)" }, { value: "Poor", label: "Poor (under 70)" }] },
        ]} />
      </Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Fraud Rate" value={`${k.fraud.toFixed(1)}%`} hint={<><Delta now={k.fraud} before={k.fraud0} unit=" pts" lowerIsBetter />{vs}</>} hintTone="plain" tone="danger" icon={<Icon name="fas fa-user-secret" />} />
        <StatCard label="Security Terminations" value={n0(k.sec)} hint={<>{k.secRate.toFixed(1)}% of {n0(k.starts)} entries, <Delta now={k.secRate} before={k.secRate0} unit=" pts" lowerIsBetter /></>} hintTone="plain" tone="warning" icon={<Icon name="fas fa-shield-alt" />} />
        <StatCard label="Client Rejections" value={n0(k.rej)} hint={<>{k.rejRate.toFixed(1)}% of {n0(k.comp)} completes, <Delta now={k.rejRate} before={k.rejRate0} unit=" pts" lowerIsBetter /></>} hintTone="plain" tone="info" icon={<Icon name="fas fa-times-circle" />} />
        <StatCard label="Supplier Quality" value={k.quality == null ? "-" : k.quality.toFixed(1)} hint={k.quality == null ? "no traffic in this range" : <>traffic-weighted score, <Delta now={k.quality} before={k.quality0} unit=" pts" />{k.poor ? ` • ${k.poor} poor` : ""}</>} hintTone="plain" tone="success" icon={<Icon name="fas fa-star" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader title="Quality Trend" description={`${d.trend[0]?.label} to ${d.trend.at(-1)?.label} • daily rates`} icon={<Icon name="fas fa-chart-line" />} />
          <div className="p-4"><LineChartBox data={d.trend} x="label" unit="%" series={[{ key: "sec", label: "Security terminations, % of entries", color: "#3f4bb0" }, { key: "rej", label: "Client rejections, % of completes", color: "#2a9d88" }]} /></div>
        </Card>
        <Card>
          <CardHeader title="Security Termination Reasons" description="Why respondents were stopped before routing" icon={<Icon name="fas fa-ban" />} />
          <Reasons list={d.secReasons} color="#3f4bb0" />
        </Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Supplier Quality" description="Score, trend and quality class per supplier, with the action currently applied" icon={<Icon name="fas fa-truck" />} />
        <PagedTable colSpan={8} entity="suppliers" empty="No suppliers match the selected filters."
          head={<thead><tr className="bg-[#f7f9fc]">{["Supplier", "Quality Score", "Entries", "Fraud Rate", "Security Terms", "Client Rejections", "Action State", "Actions"].map((c, i) => <th key={c} className={`${th} ${i >= 2 && i <= 5 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>}
          rows={[...d.stats].sort((a, b) => (a.q ?? 999) - (b.q ?? 999)).map((s) => {
            const c = s.q == null ? null : qClass(s.q), fr = pc(s.now.fraud, s.now.starts), rr = pc(s.now.rej, s.now.comp);
            return (
              <tr key={s.id} className="text-xs">
                <td className={td}><div className="flex items-center gap-1.5 font-semibold text-primary"><span className="size-2 rounded-full" style={{ background: supColor(s.id) }} /><Link href={`/suppliers/${s.id}`} className="hover:text-gold">{s.name}</Link></div><div className={sub}>{s.code}</div><Spark vals={s.spark} color={supColor(s.id)} /></td>
                <td className={td}>{s.q == null ? <span className={sub}>No traffic</span> : <><span className="text-sm font-semibold text-primary">{s.q.toFixed(0)}</span> <Badge tone={Q_TONE[c!]}>{c}</Badge>
                  <div className={sub}><Delta now={s.q} before={s.q0} unit=" pts" /> in {d.range} days</div></>}</td>
                <td className={`${td} text-right`}>{n0(s.now.traffic)}</td>
                <td className={`${td} text-right`}>{s.now.starts ? <><span className={fr > 5 ? "font-semibold text-[#d9534f]" : ""}>{fr.toFixed(1)}%</span><div className={sub}><Delta now={fr} before={s.prev.starts ? pc(s.prev.fraud, s.prev.starts) : null} unit=" pts" lowerIsBetter /></div></> : <span className={sub}>No traffic</span>}</td>
                <td className={`${td} text-right`}>{n0(s.now.sec)}<div className={sub}>{s.now.starts ? `${pc(s.now.sec, s.now.starts).toFixed(1)}% of entries` : ""}</div></td>
                <td className={`${td} text-right`}>{n0(s.now.rej)}<div className={`text-[11px] ${rr > 10 ? "font-semibold text-[#d9534f]" : "text-[#8d95a7]"}`}>{s.now.comp ? `${rr.toFixed(1)}% of completes` : ""}</div></td>
                <td className={`${td} min-w-[170px] whitespace-normal`}><Badge tone={STATE_TONE[s.state.action] ?? "neutral"}>{s.state.action}</Badge>{s.state.note && <div className={sub} title={s.state.reason}>{s.state.note}</div>}</td>
                <td className={td}><QualityMenu s={{ id: s.id, name: s.name, code: s.code, quality: s.q, state: { action: s.state.action, cap: s.state.cap } }} /></td>
              </tr>
            );
          })} />
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Client Rejection Reasons" description="Completes the client rejected after fieldwork (from confirmed respondent checks)" icon={<Icon name="fas fa-user-times" />} />
          <Reasons list={d.rejReasons} color="#2a9d88" />
        </Card>
        <Card>
          <CardHeader title="Recent High-Risk Events" description={`${d.pending} event${d.pending === 1 ? "" : "s"} waiting for review in the last 3 days`} icon={<Icon name="fas fa-exclamation-triangle" />}
            actions={<Link href="/quality/suspicious" className="text-xs font-semibold text-primary hover:text-gold">View all</Link>} />
          <ul className="divide-y divide-[#eef1f5] text-xs">
            {d.events.map((e) => (
              <li key={e.id} className="flex items-start justify-between gap-3 px-4 py-2.5">
                <div><div><Badge tone={e.level === "Critical" ? "danger" : "warning"}>{e.level}</Badge> <Link href={`/quality/suspicious?event=${e.code}`} className="font-semibold text-primary hover:text-gold">{e.details}</Link> • {e.supplier}</div>
                  <div className={sub}>{e.code} • {e.respondentId} • {e.client ?? "—"} • {e.survey} • risk {e.score}</div></div>
                <div className="text-right"><Badge tone={e.action === "Blocked" ? "danger" : "warning"}>{e.action}</Badge>
                  <div className={sub}>{e.review} • {e.at.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div></div>
              </li>
            ))}
            {!d.events.length && <li className="px-4 py-8 text-center text-muted">No high-risk events for the selected filters.</li>}
          </ul>
        </Card>
      </div>
    </QualityActionProvider>
  );
}

function Reasons({ list, color }: { list: { name: string; n: number; pct: number }[]; color: string }) {
  const max = Math.max(1, ...list.map((x) => x.n));
  return (
    <div className="space-y-2.5 p-4 text-xs">
      {list.map((x) => <div key={x.name}><div className="flex justify-between"><span>{x.name}</span><span><span className="font-semibold">{n0(x.n)}</span> <span className="text-[#8d95a7]">{x.pct.toFixed(0)}%</span></span></div>
        <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-[#eef1f5]"><div className="h-full" style={{ width: `${(x.n / max) * 100}%`, background: color }} /></div></div>)}
      {!list.length && <p className="py-8 text-center text-muted">None in this range.</p>}
    </div>
  );
}
