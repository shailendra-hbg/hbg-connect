import "server-only";
import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { EVENT_TYPES, levelOf } from "@/config/quality-events";
import { db, clients, qualityEvents, respondentChecks, supplierPerformanceDaily, supplierQualityActions, suppliers, surveys, users } from "@/db";

/* quality-dashboard.php: fraud rate, security terminations, client rejections and supplier quality from supplier_performance_daily.
   Quality score = 100 − fraud − duplicate − security-termination − client-rejection rates (as on Supplier Performance).
   Ranges end at the latest day with data and compare with the period before. */

type Sp = Record<string, string | undefined>;
const DAY = 86_400_000;
export const qClass = (q: number) => (q >= 90 ? "Excellent" : q >= 80 ? "Good" : q >= 70 ? "Watch" : "Poor");
type T = { traffic: number; starts: number; sec: number; fraud: number; dup: number; geo: number; comp: number; rej: number; speed: number; straight: number };
const zero = (): T => ({ traffic: 0, starts: 0, sec: 0, fraud: 0, dup: 0, geo: 0, comp: 0, rej: 0, speed: 0, straight: 0 });
const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);
export const scoreOf = (t: T) => (t.starts ? Math.max(0, 100 - pc(t.fraud, t.starts) - pc(t.dup, t.starts) - pc(t.sec, t.starts) - pc(t.rej, t.comp)) : null);
const iso = (d: Date) => d.toISOString().slice(0, 10);

export async function loadQualityDashboard(sp: Sp) {
  const range = [7, 90].includes(Number(sp.range)) ? Number(sp.range) : 30;
  const [[{ last }], sups, cls, people, acts] = await Promise.all([
    db.select({ last: sql<string | null>`MAX(${supplierPerformanceDaily.day})` }).from(supplierPerformanceDaily),
    db.select({ id: suppliers.id, name: suppliers.name, code: suppliers.code, status: suppliers.status }).from(suppliers).orderBy(suppliers.id),
    db.select({ id: clients.id, name: clients.name }).from(clients).orderBy(clients.name),
    db.select({ id: users.id, name: users.name }).from(users),
    db.select().from(supplierQualityActions).orderBy(desc(supplierQualityActions.createdAt), desc(supplierQualityActions.id)),
  ]);
  const end = last ? new Date(`${String(last).slice(0, 10)}T00:00:00Z`) : new Date(iso(new Date()) + "T00:00:00Z");
  const from = new Date(end.getTime() - (range - 1) * DAY), prevFrom = new Date(from.getTime() - range * DAY);
  const rows = await db.select({
    day: supplierPerformanceDaily.day, supplierId: supplierPerformanceDaily.supplierId, clientId: surveys.clientId,
    traffic: sql<number>`SUM(${supplierPerformanceDaily.traffic})`, starts: sql<number>`SUM(${supplierPerformanceDaily.starts})`, sec: sql<number>`SUM(${supplierPerformanceDaily.securityTerms})`,
    fraud: sql<number>`SUM(${supplierPerformanceDaily.fraud})`, dup: sql<number>`SUM(${supplierPerformanceDaily.duplicates})`, geo: sql<number>`SUM(${supplierPerformanceDaily.geoMismatch})`,
    comp: sql<number>`SUM(${supplierPerformanceDaily.completes})`, rej: sql<number>`SUM(${supplierPerformanceDaily.rejected})`,
    speed: sql<number>`SUM(${supplierPerformanceDaily.speeders})`, straight: sql<number>`SUM(${supplierPerformanceDaily.straightliners})`,
  }).from(supplierPerformanceDaily).innerJoin(surveys, eq(surveys.id, supplierPerformanceDaily.surveyId))
    .where(and(gte(supplierPerformanceDaily.day, prevFrom), lte(supplierPerformanceDaily.day, end), sp.client ? eq(surveys.clientId, Number(sp.client)) : undefined))
    .groupBy(supplierPerformanceDaily.day, supplierPerformanceDaily.supplierId, surveys.clientId);
  const person = new Map(people.map((p) => [p.id, p.name]));
  const add = (t: T, r: (typeof rows)[number]) => { (Object.keys(t) as (keyof T)[]).forEach((k) => (t[k] += Number(r[k]))); };
  const dayKey = (d: Date | string) => (typeof d === "string" ? d.slice(0, 10) : iso(d));
  const days = Array.from({ length: range }, (_, i) => iso(new Date(from.getTime() + i * DAY)));

  const stats = sups.map((s) => {
    const now = zero(), prev = zero(), byDay = new Map(days.map((d) => [d, zero()]));
    for (const r of rows.filter((x) => x.supplierId === s.id)) {
      const k = dayKey(r.day as unknown as Date);
      if (k >= iso(from)) { add(now, r); add(byDay.get(k) ?? zero(), r); } else add(prev, r);
    }
    const q = scoreOf(now), q0 = scoreOf(prev);
    const spark = days.map((d) => scoreOf(byDay.get(d)!)).filter((v): v is number => v != null);
    const a = acts.find((x) => x.supplierId === s.id);
    const state = a && a.action !== "Normal" ? { action: a.action, cap: a.cap, note: `${a.action === "Capped" ? `Capped at ${a.cap} per hour` : a.action === "Suspended" ? "Suspended" : a.action === "Escalated" ? "Escalated for review" : "Warning sent"} ${a.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short" })} by ${a.userId ? person.get(a.userId) ?? "—" : "System"}`, reason: a.reason } : { action: "Normal", cap: null, note: "", reason: "" };
    return { id: s.id, name: s.name, code: s.code, status: s.status, now, prev, q, q0, spark, state };
  });
  const cf = sp.class;
  const vis = stats.filter((s) => (!sp.supplier || String(s.id) === sp.supplier) && (!cf || (s.q != null && qClass(s.q) === cf)));

  const sum = (k: "now" | "prev") => vis.reduce((t, s) => { (Object.keys(t) as (keyof T)[]).forEach((x) => (t[x] += s[k][x])); return t; }, zero());
  const now = sum("now"), prev = sum("prev");
  const w = vis.filter((s) => s.q != null && s.now.starts);
  const wq = w.reduce((t, s) => t + s.q! * s.now.starts, 0) / (w.reduce((t, s) => t + s.now.starts, 0) || 1);
  const w0 = vis.filter((s) => s.q0 != null && s.prev.starts);
  const wq0 = w0.length ? w0.reduce((t, s) => t + s.q0! * s.prev.starts, 0) / w0.reduce((t, s) => t + s.prev.starts, 0) : null;
  const kpi = {
    fraud: pc(now.fraud, now.starts), fraud0: pc(prev.fraud, prev.starts), sec: now.sec, secRate: pc(now.sec, now.starts), secRate0: pc(prev.sec, prev.starts), starts: now.starts,
    rej: now.rej, rejRate: pc(now.rej, now.comp), rejRate0: pc(prev.rej, prev.comp), comp: now.comp, quality: w.length ? wq : null, quality0: wq0, poor: vis.filter((s) => s.q != null && s.q < 70).length,
  };

  /* daily trend over the visible suppliers */
  const visIds = new Set(vis.map((s) => s.id));
  const trend = days.map((d) => {
    const t = zero();
    for (const r of rows) if (visIds.has(r.supplierId) && dayKey(r.day as unknown as Date) === d) add(t, r);
    return { label: new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }), sec: +pc(t.sec, t.starts).toFixed(2), rej: +pc(t.rej, t.comp).toFixed(2) };
  });
  /* security terminations by reason (the performance columns split security_terms) */
  const secOther = Math.max(0, now.sec - now.fraud - now.dup - now.geo - now.speed - now.straight);
  const reasons = (l: [string, number][]) => { const tot = l.reduce((t, x) => t + x[1], 0); return l.filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n, pct: pc(n, tot) })); };
  const secReasons = reasons([["Fraud score or bot", now.fraud], ["Duplicate respondent", now.dup], ["Geo-IP mismatch", now.geo], ["Speeding at entry checks", now.speed], ["Straight-lining at entry checks", now.straight], ["VPN, device or velocity", secOther]]);

  /* recent high-risk events: quality events of the last 3 days (Suspicious Activity), and the open review queue */
  const [{ lastCheck }] = await db.select({ lastCheck: sql<string | null>`MAX(${respondentChecks.createdAt})` }).from(respondentChecks);
  const ev = await db.select({ id: qualityEvents.id, code: qualityEvents.code, respondentId: qualityEvents.respondentRef, supplierId: qualityEvents.supplierId, type: qualityEvents.type, score: qualityEvents.score,
    action: qualityEvents.action, review: qualityEvents.status, at: qualityEvents.at, client: clients.name, clientId: surveys.clientId, survey: surveys.code })
    .from(qualityEvents).innerJoin(surveys, eq(surveys.id, qualityEvents.surveyId)).leftJoin(clients, eq(clients.id, surveys.clientId))
    .where(gte(qualityEvents.at, new Date(Date.now() - 3 * DAY))).orderBy(desc(qualityEvents.at));
  const events = ev.filter((e) => visIds.has(e.supplierId) && (!sp.client || String(e.clientId) === sp.client))
    .map((e) => ({ ...e, details: EVENT_TYPES[e.type]?.name ?? e.type, supplier: sups.find((x) => x.id === e.supplierId)?.name ?? "", level: levelOf(e.score) }));
  const pending = events.filter((e) => e.review === "Pending" || e.review === "In Review").length;
  /* client rejection reasons: confirmed quality and speeding checks for the suppliers shown */
  const rejRows = lastCheck ? await db.select({ details: sql<string>`CASE WHEN ${respondentChecks.checkType} = 'speeding' THEN 'Speeding' WHEN ${respondentChecks.details} LIKE '%traight%' THEN 'Straight-lining' WHEN ${respondentChecks.details} LIKE '%ttention%' THEN 'Failed attention check or poor open-ends' ELSE COALESCE(${respondentChecks.details}, 'Other') END`, supplierId: respondentChecks.supplierId, clientId: surveys.clientId, n: sql<number>`COUNT(*)` })
    .from(respondentChecks).innerJoin(surveys, eq(surveys.id, respondentChecks.surveyId))
    .where(and(eq(respondentChecks.reviewStatus, "Confirmed"), sql`${respondentChecks.checkType} IN ('quality', 'speeding')`)).groupBy(sql`1`, respondentChecks.supplierId, surveys.clientId) : [];
  const rejMap = new Map<string, number>();
  for (const r of rejRows) if (visIds.has(r.supplierId) && (!sp.client || String(r.clientId) === sp.client)) rejMap.set(r.details ?? "Other", (rejMap.get(r.details ?? "Other") ?? 0) + Number(r.n));
  const rejReasons = reasons([...rejMap.entries()]);

  return {
    range, end, stats: vis, kpi, trend, secReasons, rejReasons, events: events.filter((e) => e.level === "High" || e.level === "Critical").slice(0, 6), pending,
    opts: { clients: cls.map((c) => ({ value: String(c.id), label: c.name })), suppliers: sups.map((s) => ({ value: String(s.id), label: s.name })) },
  };
}
