/* project-reports.php: everything the page and its Export menu show, from supplier_performance_daily
   (delivery, quality, commercials) and routing_events (transaction detail). */

import { and, asc, desc, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { db, projects, routingEvents, supplierPerformanceDaily as spd, suppliers, surveySuppliers, surveys } from "@/db";
import { summarize, type PerfRow } from "@/lib/supplier-performance";
import { CUSTOM, customRange, isoDate } from "@/lib/date-range";
import { OUTCOMES } from "@/lib/report-options";

const DAY = 86400000;
const OUTCOME_LABEL: Record<string, string> = { ...Object.fromEntries(OUTCOMES), routed: "In Progress" };

export type ReportFilters = { range?: string; from?: string; to?: string; survey?: string; supplier?: string; status?: string };

/** [start, end) of the selected period and the equal-length period before it */
function period(f: ReportFilters, projectStart: Date | null) {
  const today = new Date(new Date().setHours(0, 0, 0, 0));
  const end = new Date(today.getTime() + DAY);
  const custom = f.range === CUSTOM ? customRange(f.from, f.to) : null;
  if (custom) return { start: custom.start, end: custom.end };
  if (f.range === "7" || f.range === "30") return { start: new Date(end.getTime() - Number(f.range) * DAY), end };
  return { start: projectStart && projectStart < end ? projectStart : new Date(end.getTime() - 180 * DAY), end };
}

export async function loadProjectReport(projectId: number, f: ReportFilters) {
  const [p] = await db.select().from(projects).where(eq(projects.id, projectId));
  if (!p) return null;
  const allSurveys = await db.select().from(surveys).where(eq(surveys.projectId, projectId)).orderBy(asc(surveys.code));
  const svs = f.survey ? allSurveys.filter((s) => s.id === Number(f.survey)) : allSurveys;
  const ids = svs.map((s) => s.id);
  const { start, end } = period(f, p.startDate);
  const prevStart = new Date(start.getTime() - (end.getTime() - start.getTime()));
  const supplierId = f.supplier ? Number(f.supplier) : null;

  const perfWhere = (a: Date, b: Date) => and(inArray(spd.surveyId, ids.length ? ids : [0]), gte(spd.day, a), lt(spd.day, b), supplierId ? eq(spd.supplierId, supplierId) : undefined);
  const cols = {
    traffic: spd.traffic, starts: spd.starts, qualified: spd.qualified, completes: spd.completes, terminates: spd.terminates, quotaFull: spd.quotaFull,
    securityTerms: spd.securityTerms, fraud: spd.fraud, duplicates: spd.duplicates, rejected: spd.rejected, loiMinutes: spd.loiMinutes, cost: spd.cost, revenue: spd.revenue,
  };
  const [rows, prevTraffic, supplierList, txns] = await Promise.all([
    db.select({ ...cols, day: spd.day, surveyId: spd.surveyId, supplierId: spd.supplierId, supplier: suppliers.name, supplierCode: suppliers.code, expectedIr: surveys.ir, expectedLoi: surveys.loi })
      .from(spd).innerJoin(surveys, eq(spd.surveyId, surveys.id)).innerJoin(suppliers, eq(spd.supplierId, suppliers.id)).where(perfWhere(start, end)),
    db.select({ n: sql<number>`coalesce(sum(${spd.traffic}),0)` }).from(spd).where(perfWhere(prevStart, start)),
    /* suppliers allocated to the project, for the Supplier filter */
    allSurveys.length ? db.selectDistinct({ id: suppliers.id, name: suppliers.name }).from(surveySuppliers).innerJoin(suppliers, eq(surveySuppliers.supplierId, suppliers.id))
      .where(inArray(surveySuppliers.surveyId, allSurveys.map((s) => s.id))).orderBy(asc(suppliers.name)) : [],
    ids.length ? db.select({ e: routingEvents, survey: surveys.code, clientCpi: surveys.cpi, supplier: suppliers.name, supplierCpi: surveySuppliers.cpi })
      .from(routingEvents).innerJoin(surveys, eq(routingEvents.surveyId, surveys.id)).innerJoin(suppliers, eq(routingEvents.supplierId, suppliers.id))
      .leftJoin(surveySuppliers, and(eq(surveySuppliers.surveyId, routingEvents.surveyId), eq(surveySuppliers.supplierId, routingEvents.supplierId)))
      .where(and(inArray(routingEvents.surveyId, ids), gte(routingEvents.createdAt, start), lt(routingEvents.createdAt, end),
        supplierId ? eq(routingEvents.supplierId, supplierId) : undefined, f.status ? eq(routingEvents.outcome, f.status) : undefined))
      .orderBy(desc(routingEvents.createdAt)).limit(200) : [],
  ]);
  const perf = rows as (PerfRow & { day: Date; surveyId: number; supplierId: number; supplier: string; supplierCode: string })[];
  const total = summarize(perf);
  const required = svs.reduce((t, s) => t + s.requiredCompletes, 0);
  /* delivery % uses the surveys’ delivered completes (as on Project Details); period metrics come from the daily data */
  const delivered = svs.reduce((t, s) => t + s.completes, 0);

  /* Delivery Trend: daily, or weekly past 60 days */
  const spanDays = Math.round((end.getTime() - start.getTime()) / DAY);
  const step = spanDays > 60 ? 7 : 1;
  const buckets = new Map<number, { traffic: number; starts: number; completes: number }>();
  for (let t = start.getTime(); t < end.getTime(); t += step * DAY) buckets.set(t, { traffic: 0, starts: 0, completes: 0 });
  const bucketOf = (d: Date) => start.getTime() + Math.floor((new Date(d).getTime() - start.getTime()) / (step * DAY)) * step * DAY;
  for (const r of perf) {
    const b = buckets.get(bucketOf(r.day));
    if (b) { b.traffic += r.traffic; b.starts += r.starts; b.completes += r.completes; }
  }
  const label = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const trend = [...buckets].map(([t, v]) => ({ label: label(t), ...v }));
  /* today has no data until the nightly load: drop empty trailing points */
  while (trend.length > 1 && !trend[trend.length - 1].traffic) trend.pop();

  /* Quality chart: weekly quality score (W1…), last 8 weeks of the period */
  const weeks = new Map<number, typeof perf>();
  for (const r of perf) {
    const w = Math.floor((new Date(r.day).getTime() - start.getTime()) / (7 * DAY));
    weeks.set(w, [...(weeks.get(w) ?? []), r]);
  }
  const quality = [...weeks.keys()].sort((a, b) => a - b).slice(-8).map((w, i) => ({ label: `W${i + 1}`, score: Number(summarize(weeks.get(w)!).quality.toFixed(1)) }));

  const group = <K extends number>(key: (r: (typeof perf)[number]) => K) => {
    const m = new Map<K, typeof perf>();
    for (const r of perf) m.set(key(r), [...(m.get(key(r)) ?? []), r]);
    return m;
  };
  const bySurvey = group((r) => r.surveyId);
  const surveyRows = svs.map((s) => {
    const x = summarize(bySurvey.get(s.id) ?? []);
    return { id: s.id, code: s.code, name: s.name, status: s.status, required: s.requiredCompletes, delivery: s.requiredCompletes ? (s.completes / s.requiredCompletes) * 100 : 0, ...x };
  });
  const supplierRows = [...group((r) => r.supplierId)].map(([id, list]) => {
    const x = summarize(list);
    return { id, name: list[0].supplier, code: list[0].supplierCode, share: total.completes ? (x.completes / total.completes) * 100 : 0, ...x };
  }).sort((a, b) => b.completes - a.completes);

  const transactions = txns.map(({ e, ...x }) => {
    const done = e.outcome === "complete";
    const d = new Date(e.createdAt);
    return {
      id: e.id, code: `TXN-${isoDate(d).replace(/-/g, "")}-${String(e.id).padStart(6, "0")}`, at: d.toISOString(), survey: x.survey, supplier: x.supplier,
      outcome: e.outcome, status: OUTCOME_LABEL[e.outcome] ?? e.outcome, reason: e.terminationReason, loi: e.loiSeconds == null ? null : e.loiSeconds / 60,
      clientCpi: done ? x.clientCpi : null, supplierCpi: done ? x.supplierCpi : null, margin: done && x.supplierCpi != null ? x.clientCpi - x.supplierCpi : null,
      reconciliation: e.reconciliation,
    };
  });

  return {
    project: p, start, end, surveys: allSurveys.map((s) => ({ id: s.id, code: s.code, name: s.name })), suppliers: supplierList,
    total, required, delivered, trafficChange: prevTraffic[0].n ? ((total.traffic - Number(prevTraffic[0].n)) / Number(prevTraffic[0].n)) * 100 : null,
    trend, quality, surveyRows, supplierRows, transactions,
  };
}
export type ProjectReport = NonNullable<Awaited<ReturnType<typeof loadProjectReport>>>;
