import type { Metadata } from "next";
import { and, asc, eq, sql } from "drizzle-orm";
import { db, projects, supplierPerformanceDaily as spd, suppliers, surveySuppliers, surveys } from "@/db";
import { requirePermission } from "@/lib/auth";
import { fmt } from "@/lib/utils";
import { BAND_LABEL, RISK_LABEL, bandOf, summarize, type PerfRow, type PerfSummary } from "@/lib/supplier-performance";
import { MARKET_OPTIONS } from "@/config/options";
import { CUSTOM, customRange, isoDate } from "@/lib/date-range";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { StatCard, StatGrid } from "@/components/stat-card";
import { MiniStat, ScoreCircle } from "@/components/quality-widgets";
import { StatusBadge } from "@/components/ui/badge";
import { PagedTable } from "@/components/client-pagination";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";
import { CommercialChart, ConversionChart, OutcomeChart, PerformanceShell, QualityChart, TrafficChart, type SurveyPerf, type TrendPoint } from "./performance-view";

export const metadata: Metadata = { title: "Supplier Performance" };

const RANGES = { "7d": 7, "30d": 30, "90d": 90 } as const;
const COUNTRY_NAME = new Map<string, string>(MARKET_OPTIONS);
const OUTCOME_COLORS = { complete: "#19b66a", terminate: "#1677ff", quotaFull: "#f5a623", security: "#ff4055", dropout: "#7950df" };
const POS = "font-medium !text-[#17815b]";
const WARN = "!text-[#a1760a]";

/* .positive / .warning cells: better or worse than the supplier's own average for the period */
const vsAvg = (v: number, avg: number) => (v >= avg * 1.05 ? POS : v < avg * 0.85 ? WARN : "");
const qualityTone = (s: PerfSummary) => ({ good: POS, watch: "", risk: WARN })[bandOf(s)];
const marginTone = (m: number) => (m >= 30 ? POS : m < 25 ? WARN : "");

/* trend buckets: weekdays (7d), W1–W4 (30d), months (90d); a custom range uses days up to 14 days, weeks up to 60, then months */
function bucketing(range: string, n: number, end: Date) {
  const dayOf = (ago: number) => new Date(end.getFullYear(), end.getMonth(), end.getDate() - ago);
  const byDay = (fmt: Intl.DateTimeFormatOptions) => ({ count: n, of: (i: number) => i, labels: Array.from({ length: n }, (_, i) => dayOf(n - 1 - i).toLocaleDateString("en-GB", fmt)) });
  if (range === "7d") return byDay({ weekday: "short" });
  if (range === CUSTOM && n <= 14) return byDay({ day: "2-digit", month: "short" });
  if (range === "30d" || (range === CUSTOM && n <= 60)) {
    const count = range === "30d" ? 4 : Math.ceil(n / 7);
    return { count, of: (i: number) => Math.floor((i * count) / n), labels: Array.from({ length: count }, (_, k) => `W${k + 1}`) };
  }
  const count = range === "90d" ? 3 : Math.ceil(n / 30);
  const labels = Array.from({ length: count }, (_, k) => dayOf(n - Math.ceil(((k + 1) * n) / count)).toLocaleDateString("en-US", { month: "short" }));
  return { count, of: (i: number) => Math.floor((i * count) / n), labels };
}

export default async function SupplierPerformancePage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ range?: string; from?: string; to?: string; country?: string; project?: string }>;
}) {
  await requirePermission("suppliers");
  const id = Number((await params).id);
  const sp = await searchParams;
  const custom = sp.range === CUSTOM ? customRange(sp.from, sp.to) : null;
  const range = custom ? CUSTOM : sp.range && sp.range in RANGES ? sp.range : "30d";
  const n = custom ? custom.days : RANGES[range as keyof typeof RANGES];
  /* last day of the period (inclusive) and the same-length prior period before it */
  const endDay = custom ? new Date(custom.end.getTime() - 86400000) : new Date();
  const endStr = isoDate(endDay);

  const filters = [eq(spd.supplierId, id), sql`${spd.day} BETWEEN DATE_SUB(${endStr}, INTERVAL ${2 * n - 1} DAY) AND ${endStr}`];
  if (sp.country) filters.push(eq(surveys.country, sp.country));
  if (sp.project) filters.push(eq(surveys.projectId, Number(sp.project)));

  const [[s], options, raw] = await Promise.all([
    db.select({ currency: suppliers.currency }).from(suppliers).where(eq(suppliers.id, id)),
    db.selectDistinct({ country: surveys.country, projectId: projects.id, project: projects.name }).from(surveySuppliers)
      .innerJoin(surveys, eq(surveySuppliers.surveyId, surveys.id)).innerJoin(projects, eq(surveys.projectId, projects.id))
      .where(eq(surveySuppliers.supplierId, id)).orderBy(asc(projects.name)),
    db.select({
      ago: sql<number>`DATEDIFF(${endStr}, ${spd.day})`.mapWith(Number),
      traffic: spd.traffic, starts: spd.starts, qualified: spd.qualified, completes: spd.completes, terminates: spd.terminates,
      quotaFull: spd.quotaFull, securityTerms: spd.securityTerms, fraud: spd.fraud, duplicates: spd.duplicates, rejected: spd.rejected,
      loiMinutes: spd.loiMinutes, cost: spd.cost, revenue: spd.revenue, expectedIr: surveys.ir, expectedLoi: surveys.loi,
      surveyId: surveys.id, surveyCode: surveys.code, surveyName: surveys.name, country: surveys.country, project: projects.name,
      cpi: surveySuppliers.cpi,
    }).from(spd)
      .innerJoin(surveys, eq(spd.surveyId, surveys.id)).innerJoin(projects, eq(surveys.projectId, projects.id))
      .leftJoin(surveySuppliers, and(eq(surveySuppliers.surveyId, spd.surveyId), eq(surveySuppliers.supplierId, spd.supplierId)))
      .where(and(...filters)),
  ]);
  const currency = s?.currency ?? "USD";
  const money = (v: number) => fmt.money(v, currency);
  const moneyK = (v: number) => fmt.moneyCompact(v, currency);
  const whole = new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 });

  const current = raw.filter((r) => r.ago < n);
  const t = summarize(current);
  const prior = summarize(raw.filter((r) => r.ago >= n));
  const trafficChange = prior.traffic ? ((t.traffic - prior.traffic) / prior.traffic) * 100 : null;
  const band = bandOf(t);

  /* trend buckets: days (7d), weeks (30d) or months (90d) */
  const b = bucketing(range, n, endDay);
  const buckets: PerfRow[][] = Array.from({ length: b.count }, () => []);
  for (const r of current) buckets[b.of(n - 1 - r.ago)].push(r);
  const trend: TrendPoint[] = buckets.map((rows, i) => {
    const x = summarize(rows);
    const r1 = (v: number) => Math.round(v * 10) / 10;
    return {
      label: b.labels[i], traffic: x.traffic, starts: x.starts, completes: x.completes, conversion: r1(x.conversion), ir: r1(x.ir),
      expectedIr: r1(x.expectedIr), quality: r1(x.quality), rejection: r1(x.rejectionRate), cost: r1(x.cost / 1000), revenue: r1(x.revenue / 1000),
    };
  });

  const group = <K extends string | number>(key: (r: (typeof current)[number]) => K) => {
    const m = new Map<K, typeof current>();
    for (const r of current) m.set(key(r), [...(m.get(key(r)) ?? []), r]);
    return m;
  };
  const byCountry = [...group((r) => r.country)].map(([code, rows]) => ({ code, name: COUNTRY_NAME.get(code) ?? code, s: summarize(rows) }))
    .sort((a, c) => c.s.traffic - a.s.traffic);
  const surveyRows = [...group((r) => r.surveyId)].map(([, rows]): SurveyPerf => {
    const x = summarize(rows);
    const r0 = rows[0];
    const good = bandOf(x) === "good" && x.conversion >= t.conversion * 0.85;
    return {
      name: r0.surveyName, code: r0.surveyCode, project: r0.project, country: COUNTRY_NAME.get(r0.country) ?? r0.country,
      traffic: x.traffic, completes: x.completes, conversion: x.conversion, ir: x.ir, loi: x.loi, quality: x.quality,
      cpi: money(r0.cpi ?? x.avgCpi), cost: whole.format(x.cost), margin: x.margin, performance: good ? "Good" : "Watch",
      tones: { conversion: vsAvg(x.conversion, t.conversion), quality: qualityTone(x), margin: marginTone(x.margin) },
    };
  }).sort((a, c) => c.traffic - a.traffic);

  const countries = [...new Map(options.map((o) => [o.country, COUNTRY_NAME.get(o.country) ?? o.country]))].map(([value, label]) => ({ value, label }));
  const projectOpts = [...new Map(options.map((o) => [String(o.projectId), o.project]))].map(([value, label]) => ({ value, label }));

  return (
    <PerformanceShell countries={countries} projects={projectOpts} rows={surveyRows}>

      <StatGrid at="xl">
        <StatCard label="Traffic" value={fmt.compact(t.traffic)} tone="navy" icon={<Icon name="fas fa-sign-in-alt" />}
          hint={trafficChange == null ? "No prior period data" : `${Math.abs(trafficChange).toFixed(1)}% vs prior period`}
          hintIcon={trafficChange == null ? undefined : trafficChange >= 0 ? "fas fa-arrow-up" : "fas fa-arrow-down"}
          hintTone={trafficChange == null ? "plain" : trafficChange >= 0 ? "green" : "red"} />
        <StatCard label="Starts" value={fmt.compact(t.starts)} hint={`${fmt.pct(t.startRate)} of incoming traffic`} hintTone="plain" tone="success" icon={<Icon name="fas fa-play" />} />
        <StatCard label="Completes" value={fmt.num(t.completes)} hint={`${fmt.pct(t.conversion)} traffic conversion`} hintTone="green" tone="warning" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Observed IR" value={fmt.pct(t.ir)} hint={`Expected IR: ${fmt.pct(t.expectedIr)}`} hintTone="plain" tone="purple" icon={<Icon name="fas fa-percentage" />} />
        <StatCard label="Observed LOI" value={`${t.loi.toFixed(1)} min`} hint={`Expected: ${t.expectedLoi.toFixed(1)} min`} hintTone="plain" tone="warning" icon={<Icon name="far fa-clock" />} />
        <StatCard label="Quality Score" value={t.quality.toFixed(1)} hint={`${BAND_LABEL[band]} • ${RISK_LABEL[band]}`} hintTone="plain" tone="success" icon={<Icon name="fas fa-shield-alt" />} />
        <StatCard label="Client Rejection" value={fmt.pct(t.rejectionRate)} hint={`${fmt.num(t.rejected)} rejected completes`} hintTone="plain" tone="danger" icon={<Icon name="fas fa-times-circle" />} />
        <StatCard label="Gross Margin" value={fmt.pct(t.margin)} hint={`${moneyK(t.contribution)} contribution`} hintTone="plain" tone="purple" icon={<Icon name="fas fa-chart-line" />} />
      </StatGrid>

      <div className="grid grid-cols-1 gap-x-[15px] xl:grid-cols-3">
        <Card className="mb-[15px] xl:col-span-2">
          <CardHeader title="Traffic & Completes Trend" description="Incoming traffic, starts and completes" icon={<Icon name="fas fa-chart-line" />} />
          <CardBody><TrafficChart data={trend} /></CardBody>
        </Card>
        <Card className="mb-[15px]">
          <CardHeader title="Respondent Funnel" description="Current selected period" icon={<Icon name="fas fa-filter" />} iconTone="green" />
          <CardBody>
            <div className="py-[7px]">
              {([["Traffic", t.traffic, "w-full bg-[#1677ff]"], ["Starts", t.starts, "w-[88%] bg-[#438ff8]"], ["Qualified / Survey Entry", t.qualified, "w-[71%] bg-[#49ae9c]"], ["Completes", t.completes, "w-[57%] bg-[#19a963]"]] as const).map(([label, v, cls]) => (
                <div key={label} className={cn("relative mx-auto mb-[9px] flex min-h-10 items-center justify-between rounded-[7px] px-3.5 text-white", cls)}>
                  <span className="text-[11px] font-bold">{label}</span>
                  <span className="text-[13px] font-extrabold">{fmt.num(v)}</span>
                </div>
              ))}
            </div>
            <div className="mt-2 text-[10px] leading-[1.6] text-[#6c757d]">A Session may create multiple survey Transactions through quota-full, termination or fallback routing before the respondent ultimately completes.</div>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-x-[15px] lg:grid-cols-12">
        <Card className="mb-[15px] lg:col-span-7">
          <CardHeader title="Conversion & Incidence Trend" description="Conversion rate vs observed and expected IR" icon={<Icon name="fas fa-percentage" />} iconTone="purple" />
          <CardBody><ConversionChart data={trend} /></CardBody>
        </Card>
        <Card className="mb-[15px] lg:col-span-5">
          <CardHeader title="Transaction Outcomes" description="Standardized HBG outcome distribution" icon={<Icon name="fas fa-chart-pie" />} iconTone="orange" />
          <CardBody>
            {(() => {
              const outcomes = [
                { name: "Complete", value: t.completes, color: OUTCOME_COLORS.complete },
                { name: "Terminate", value: t.terminates, color: OUTCOME_COLORS.terminate },
                { name: "Quota Full", value: t.quotaFull, color: OUTCOME_COLORS.quotaFull },
                { name: "Security Terminate", value: t.securityTerms, color: OUTCOME_COLORS.security },
                { name: "Dropout / Other", value: t.dropouts, color: OUTCOME_COLORS.dropout },
              ];
              return (
                <>
                  <OutcomeChart data={outcomes} />
                  <div className="mt-2">
                    {outcomes.map((o) => (
                      <div key={o.name} className="flex items-center justify-between border-b border-[#f0f2f5] py-[7px] text-[10px] last:border-b-0">
                        <span><i className="mr-1.5 inline-block size-2 rounded-full align-middle" style={{ background: o.color }} />{o.name}</span>
                        <strong>{fmt.num(o.value)}</strong>
                      </div>
                    ))}
                  </div>
                </>
              );
            })()}
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-x-[15px] lg:grid-cols-2">
        <Card className="mb-[15px]">
          <CardHeader title="Quality Performance" description="Supplier quality score and rejection indicators" icon={<Icon name="fas fa-shield-alt" />} iconTone="green" />
          <CardBody>
            <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-4">
              <div>
                <ScoreCircle score={t.quality} />
                <div className="mt-2 text-center"><StatusBadge value={band} label={BAND_LABEL[band]} tone={band === "good" ? "success" : band === "watch" ? "warning" : "danger"} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3 md:col-span-3">
                <MiniStat value={fmt.pct(t.fraudRate)} label="Fraud Rate" />
                <MiniStat value={fmt.pct(t.duplicateRate)} label="Duplicate Rate" />
                <MiniStat value={fmt.pct(t.securityRate)} label="Security Termination" />
                <MiniStat value={fmt.pct(t.rejectionRate)} label="Client Rejection" />
              </div>
            </div>
            <div className="mt-3"><QualityChart data={trend} /></div>
          </CardBody>
        </Card>
        <Card className="mb-[15px]">
          <CardHeader title="Commercial Performance" description="Supplier cost, revenue contribution and margin" icon={<Icon name="fas fa-dollar-sign" />} iconTone="orange" />
          <CardBody>
            <div className="mb-3 grid grid-cols-1 gap-3 md:grid-cols-3">
              {([["Supplier Cost", moneyK(t.cost), "Payable estimate", ""], ["Revenue Contribution", moneyK(t.revenue), "Client revenue", ""], ["Gross Margin", moneyK(t.contribution), `${fmt.pct(t.margin)} margin`, "!text-[#28a745]"]] as const).map(([label, value, note, tone]) => (
                <div key={label} className="rounded-lg border border-[#e3e8ee] bg-[#f8fafc] px-3.5 py-[13px]">
                  <div className="text-[10px] font-semibold text-[#8d95a7]">{label}</div>
                  <div className={cn("text-[15px] font-bold text-primary", tone)}>{value}</div>
                  <div className="text-[10px] text-[#8d95a7]">{note}</div>
                </div>
              ))}
            </div>
            <CommercialChart data={trend} />
          </CardBody>
        </Card>
      </div>

      <Card className="mb-[15px]">
        <CardHeader title="Performance by Country" description="Supply performance across primary markets" icon={<Icon name="fas fa-globe-americas" />} iconTone="orange" />
        <PagedTable colSpan={11} entity="countries"
          head={<thead>
            <tr>{["Country", "Traffic", "Starts", "Completes", "Conversion", "Observed IR", "LOI", "Quality", "Avg CPI", "Cost", "Margin"].map((h) => <th key={h}>{h}</th>)}</tr>
          </thead>}
          rows={byCountry.map(({ code, name, s: x }) => (
              <tr key={code}>
                <td><div className="font-semibold text-primary">{name}</div></td>
                <td>{fmt.num(x.traffic)}</td>
                <td>{fmt.num(x.starts)}</td>
                <td>{fmt.num(x.completes)}</td>
                <td className={vsAvg(x.conversion, t.conversion)}>{fmt.pct(x.conversion)}</td>
                <td>{fmt.pct(x.ir)}</td>
                <td>{x.loi.toFixed(1)} min</td>
                <td className={qualityTone(x)}>{x.quality.toFixed(1)}</td>
                <td>{money(x.avgCpi)}</td>
                <td>{whole.format(x.cost)}</td>
                <td className={marginTone(x.margin)}>{fmt.pct(x.margin)}</td>
              </tr>
            ))} />
      </Card>
    </PerformanceShell>
  );
}
