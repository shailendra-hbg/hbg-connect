import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { LAYERS, loadFraudDashboard, ruleText } from "@/lib/fraud-dashboard";
import { supColor } from "@/config/allocation-policies";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { BarChartBox } from "@/components/charts";
import { FraudProvider, RuleEdit, RuleToggle, SourceAction } from "./fraud-dialogs";

export const metadata: Metadata = { title: "Fraud Dashboard" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const n0 = (v: number) => v.toLocaleString("en-US");
const SEV: Record<string, "danger" | "warning" | "info" | "neutral"> = { Critical: "danger", High: "warning", Medium: "info", Low: "neutral" };
const ACT: Record<string, "danger" | "warning" | "neutral"> = { Block: "danger", Flag: "warning", Score: "neutral" };
const PARTNER: Record<string, "success" | "warning" | "danger"> = { Healthy: "success", Degraded: "warning", Down: "danger" };
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();
function Delta({ now, before, unit = "", lowerIsBetter = true, count }: { now: number; before: number | null; unit?: string; lowerIsBetter?: boolean; count?: boolean }) {
  if (before == null) return <span className="text-[#8d95a7]">no earlier data</span>;
  const d = now - before;
  if (count ? Math.round(d) === 0 : Math.abs(d) < 0.005) return <span className="text-[#8d95a7]">no change</span>;
  const good = lowerIsBetter ? d < 0 : d > 0;
  return <span className={good ? "text-[#1e7b34]" : "text-[#d9534f]"}><Icon name={d > 0 ? "fas fa-arrow-up" : "fas fa-arrow-down"} className="mr-0.5 text-[9px]" />{count ? n0(Math.abs(Math.round(d))) : `${Math.abs(d).toFixed(2)}${unit}`}</span>;
}

/* fraud-dashboard.php: Fraud Dashboard */
export default async function FraudDashboard({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("quality");
  const sp = flat(await searchParams);
  const d = await loadFraudDashboard(sp);
  const k = d.kpi, vs = d.range === 1 ? " vs the day before" : ` vs previous ${d.range} days`;

  return (
    <FraudProvider canEdit={canDo(user.permissions, "Quality.Configure")}>
      <PageHeader title="Fraud Dashboard" crumbs={[{ label: "Quality & Fraud" }, { label: "Fraud Dashboard" }]}
        description={`Fraud signals caught at entry: duplicates, IP and VPN checks, device risk, velocity, bots and partner scores. Data as of ${d.end.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}.`}
        actions={<div className="flex flex-wrap gap-2">
          <div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb]">
            {([["1", "Today"], ["7", "7 Days"], ["30", "30 Days"]] as const).map(([v, l]) => <Link key={v} href={`/quality/fraud?${qs(sp, { range: v === "7" ? undefined : v })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${String(d.range) === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>
          <ButtonLink href={`/api/export/fraud-rules?${qs(sp)}`} variant="light" size="sm"><Icon name="fas fa-file-csv" className="mr-1" />Export</ButtonLink>
          <ButtonLink href="/quality/blocklist" variant="light" size="sm"><Icon name="fas fa-ban" className="mr-1" />Blocklist</ButtonLink>
        </div>} />

      <Card className="mb-4">
        <FilterBar search={false} filters={[
          { name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers },
          { name: "layer", label: "Detection Layer", placeholder: "All Detection Layers", options: d.opts.layers },
        ]} />
      </Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Entries Screened" value={n0(k.screened)} hint={d.rangeText} hintTone="plain" tone="info" icon={<Icon name="fas fa-search" />} />
        <StatCard label="Blocked" value={n0(k.blocked)} hint={<>{k.blockRate.toFixed(2)}% of entries, <Delta now={k.blockRate} before={k.blockRate0} unit=" pts" />{vs}</>} hintTone="plain" tone="danger" icon={<Icon name="fas fa-ban" />} />
        <StatCard label="Flagged for Review" value={n0(k.flagged)} hint={`${k.flagRate.toFixed(2)}% of entries • ${n0(k.pending)} waiting for review`} hintTone="plain" tone="warning" icon={<Icon name="fas fa-flag" />} />
        <StatCard label="Security Partners" value={`${k.healthy} / ${k.partners} healthy`} hint={k.partnerNote} hintTone={k.healthy < k.partners ? "red" : "plain"} tone="purple" icon={<Icon name="fas fa-plug" />} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-[3fr_2fr]">
        <Card>
          <CardHeader title="Caught by Detection Layer" description={`Daily blocks and flags, ${d.rangeText}. Score-only rules are not counted.`} icon={<Icon name="fas fa-layer-group" />} />
          <div className="p-4">{d.series.length ? <BarChartBox data={d.chart} x="label" stacked series={d.series} /> : <p className="py-16 text-center text-xs text-muted">Nothing caught in this range.</p>}</div>
        </Card>
        <Card>
          <CardHeader title="Risk Score Distribution" description="Entries by combined risk score. Flag at 60, block at 80." icon={<Icon name="fas fa-chart-bar" />} />
          <div className="p-4"><BarChartBox data={d.risk} x="label" stacked logScale series={[{ key: "pass", label: "Pass", color: "#b5b6b6" }, { key: "flag", label: "Flag", color: "#d9a800" }, { key: "block", label: "Block", color: "#a33b3b" }]} /></div>
        </Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Fraud Rules" description="Detection rules with their severity, action and hits. False positives are flagged cases cleared on review." icon={<Icon name="fas fa-shield-alt" />} />
        <div className="overflow-x-auto"><table className="w-full text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Rule", "Layer", "Condition", "Severity", "Action", "Hits", "False Positives", "Active", "Actions"].map((c, i) => <th key={c} className={`${th} ${i === 5 || i === 6 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
          <tbody>{[...d.rules].sort((a, b) => b.hits - a.hits).map((r) => {
            const view = { id: r.id, code: r.code, name: r.name, text: r.text, param: r.param, unit: r.unit, minValue: r.minValue, maxValue: r.maxValue, action: r.action, severity: r.severity, active: r.active };
            return (
              <tr key={r.id} className={r.active ? "" : "opacity-60"}>
                <td className={td}><div className="font-semibold text-primary">{r.name}</div><div className={sub}>{r.code} • v{r.version}</div></td>
                <td className={td}><span className="inline-flex items-center gap-1.5 whitespace-nowrap"><span className="size-2 rounded-full" style={{ background: LAYERS[r.layer]?.color }} />{LAYERS[r.layer]?.name ?? r.layer}</span></td>
                <td className={`${td} min-w-[220px] whitespace-normal`}>{ruleText(r)}</td>
                <td className={td}><Badge tone={SEV[r.severity]}>{r.severity}</Badge></td>
                <td className={td}><Badge tone={ACT[r.action]}>{r.action}</Badge></td>
                <td className={`${td} text-right`}>{!r.active && !r.hits ? <span className={sub}>Off since {r.offSince ? new Date(`${r.offSince}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }) : "—"}</span>
                  : <>{n0(r.hits)}<div className={sub}><Delta now={r.hits} before={r.prevHits} count /></div></>}</td>
                <td className={`${td} text-right ${r.fp > 10 ? "font-semibold text-[#d9534f]" : ""}`} title={r.fp > 10 ? "Over 10% of flags are cleared on review. Worth checking the threshold." : undefined}>{r.fp.toFixed(1)}%{r.fp > 10 && <Icon name="fas fa-exclamation-circle" className="ml-1" />}</td>
                <td className={td}><RuleToggle r={view} /></td>
                <td className={td}><RuleEdit r={view} /></td>
              </tr>
            );
          })}
          {!d.rules.length && <tr><td colSpan={9} className={`${td} text-center text-muted`}>No rules in this layer.</td></tr>}</tbody>
        </table></div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[3fr_2fr]">
        <Card>
          <CardHeader title="Top Risk Sources" description="IPs, networks and devices with the most blocked attempts" icon={<Icon name="fas fa-crosshairs" />} />
          <div className="overflow-x-auto"><table className="w-full text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["Source", "Supplier", "Attempts", "Avg Risk", "Status", ""].map((c, i) => <th key={i} className={`${th} ${i === 2 || i === 3 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
            <tbody>{d.sources.map((s) => (
              <tr key={s.id}>
                <td className={td}><div className="font-mono text-[11px] font-semibold text-primary">{s.value}</div><div className={sub}>{s.type} • {LAYERS[s.layer]?.name}</div></td>
                <td className={`${td} whitespace-nowrap`}><span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: supColor(s.supplierId) }} />{s.supplier}</td>
                <td className={`${td} text-right`}>{n0(s.attempts)}</td>
                <td className={`${td} text-right`}><Badge tone={s.avgRisk >= 90 ? "danger" : s.avgRisk >= 80 ? "warning" : "info"}>{s.avgRisk}</Badge></td>
                <td className={td}><Badge tone={s.blocklistId ? "danger" : "neutral"}>{s.blocklistId ? "Blocklisted" : "Watching"}</Badge></td>
                <td className={td}><SourceAction id={s.id} value={s.value} type={s.type} blocklistId={s.blocklistId} /></td>
              </tr>
            ))}
            {!d.sources.length && <tr><td colSpan={6} className={`${td} text-center text-muted`}>No risk sources for the selected filters.</td></tr>}</tbody>
          </table></div>
        </Card>
        <Card>
          <CardHeader title="Security Partner Integrations" description="Third-party fraud tools called on every entry" icon={<Icon name="fas fa-plug" />} />
          <div className="space-y-3 p-4 text-xs">{d.partners.map((p) => (
            <div key={p.id} className="rounded-md border border-[#e3e8f0] p-3">
              <div className="flex items-start justify-between gap-2"><div><div className="font-semibold text-primary">{p.name}</div><div className={sub}>{p.role}</div></div><Badge tone={PARTNER[p.status] ?? "neutral"}>{p.status}</Badge></div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                <div><div className="font-semibold">{n0(k.screened)}</div><div className={sub}>calls</div></div>
                <div><div className={`font-semibold ${p.latencyMs > 500 ? "text-[#d9534f]" : ""}`}>{p.latencyMs} ms</div><div className={sub}>avg response</div></div>
                <div><div className={`font-semibold ${p.failPct > 2 ? "text-[#d9534f]" : ""}`}>{p.failPct.toFixed(1)}%</div><div className={sub}>failed or timed out</div></div>
              </div>
              <div className="mt-2 text-[11px] text-[#657087]">{p.mode} • {p.note}</div>
            </div>
          ))}</div>
        </Card>
      </div>
    </FraudProvider>
  );
}
