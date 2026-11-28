import "server-only";
import { and, eq, gte, lt, notInArray, sql } from "drizzle-orm";
import { db, clients, routingEvents, suppliers, surveys, surveySuppliers } from "@/db";
import { allocRef } from "@/lib/supplier-allocation";

/* traffic-distribution.php: actual supplier split against each survey's target split, from routing events.
   blocked = rejected at entry, complete = complete, terminate = term, overquota = quota full, routed = dropout (no status back).
   "Today" is the latest day with traffic when nothing has been routed today, so the page still has data. */

type Sp = Record<string, string | undefined>;
const DAY = 86_400_000;
export const MIN_TRAFFIC = 20;
const HIDDEN = ["draft", "testing", "ready"];
type Tot = { entries: number; starts: number; completes: number; rejects: number; terms: number; qf: number; drop: number };
const zero = (): Tot => ({ entries: 0, starts: 0, completes: 0, rejects: 0, terms: 0, qf: 0, drop: 0 });
export const driftClass = (d: number | null) => (d == null ? "na" : d > 10 ? "bad" : d >= 5 ? "warn" : "ok");

export async function loadTrafficDistribution(sp: Sp) {
  const range = ["7", "30", "all"].includes(sp.range ?? "") ? sp.range! : "today";
  const [[{ last }], allocs] = await Promise.all([
    db.select({ last: sql<string | null>`MAX(${routingEvents.createdAt})` }).from(routingEvents),
    db.select({
      id: surveySuppliers.id, surveyId: surveySuppliers.surveyId, supplierId: surveySuppliers.supplierId, status: surveySuppliers.status, pct: surveySuppliers.allocationPct, daily: surveySuppliers.dailyCap,
      code: surveys.code, survey: surveys.name, country: surveys.country, surveyStatus: surveys.status, clientId: surveys.clientId, client: clients.name, supplier: suppliers.name,
    }).from(surveySuppliers).innerJoin(surveys, eq(surveys.id, surveySuppliers.surveyId)).innerJoin(suppliers, eq(suppliers.id, surveySuppliers.supplierId)).leftJoin(clients, eq(clients.id, surveys.clientId))
      .where(notInArray(surveys.status, HIDDEN)).orderBy(surveys.code, surveySuppliers.priority, suppliers.name),
  ]);
  const now = new Date(), today = new Date(now.toISOString().slice(0, 10) + "T00:00:00Z");
  const lastAt = last ? new Date(String(last).replace(" ", "T") + (String(last).endsWith("Z") ? "" : "Z")) : now;
  const anchorDay = lastAt < today ? new Date(lastAt.toISOString().slice(0, 10) + "T00:00:00Z") : today;
  const isToday = anchorDay.getTime() === today.getTime();
  const end = new Date(anchorDay.getTime() + DAY);
  const from = range === "today" ? anchorDay : range === "all" ? null : new Date(end.getTime() - Number(range) * DAY);
  const events = await db.select({ surveyId: routingEvents.surveyId, supplierId: routingEvents.supplierId, outcome: routingEvents.outcome, at: routingEvents.createdAt })
    .from(routingEvents).where(from ? and(gte(routingEvents.createdAt, from), lt(routingEvents.createdAt, end)) : lt(routingEvents.createdAt, end));
  /* today's starts per allocation (anchor day), for the daily cap column */
  const dayStart = anchorDay.getTime();

  const key = (s: number, p: number) => `${s}-${p}`;
  const tots = new Map<string, Tot & { today: number }>();
  for (const e of events) {
    const k = key(e.surveyId, e.supplierId), t = tots.get(k) ?? { ...zero(), today: 0 };
    t.entries++;
    if (e.outcome === "blocked") t.rejects++;
    else {
      t.starts++;
      if (e.outcome === "complete") t.completes++; else if (e.outcome === "terminate") t.terms++; else if (e.outcome === "overquota") t.qf++; else t.drop++;
      if (e.at.getTime() >= dayStart) t.today++;
    }
    tots.set(k, t);
  }
  const bySurvey = new Map<number, typeof allocs>();
  for (const a of allocs) bySurvey.set(a.surveyId, [...(bySurvey.get(a.surveyId) ?? []), a]);
  const all = [...bySurvey.values()].map((list) => {
    const s = list[0], tot = zero();
    const target = list.filter((a) => a.status === "active").reduce((x, a) => x + a.pct, 0);
    const rows = list.map((a) => {
      const t = tots.get(key(a.surveyId, a.supplierId)) ?? { ...zero(), today: 0 };
      (Object.keys(tot) as (keyof Tot)[]).forEach((k) => (tot[k] += t[k]));
      return { id: a.id, ref: allocRef(a.id), supplierId: a.supplierId, supplier: a.supplier, status: a.status, pct: a.pct, daily: a.daily, t, target: a.status === "active" && target ? (a.pct / target) * 100 : 0, actual: null as number | null, drift: null as number | null };
    });
    let drift: number | null = null;
    if (tot.starts >= MIN_TRAFFIC) {
      drift = 0;
      for (const r of rows) { r.actual = (r.t.starts / tot.starts) * 100; r.drift = r.actual - r.target; drift = Math.max(drift, Math.abs(r.drift)); }
    }
    return { surveyId: s.surveyId, code: s.code, survey: s.survey, client: s.client ?? "—", clientId: s.clientId, country: s.country, status: s.surveyStatus, rows, tot, drift };
  });
  const q = sp.q?.trim().toLowerCase(), dr = sp.drift;
  const list = all.filter((s) => {
    if (sp.supplier && !s.rows.some((r) => String(r.supplierId) === sp.supplier)) return false;
    if (sp.client && String(s.clientId) !== sp.client) return false;
    if (q && ![s.code, s.survey, s.client, ...s.rows.map((r) => r.supplier)].some((v) => v.toLowerCase().includes(q))) return false;
    if (dr === "live") return s.status === "live";
    if (dr) return s.drift != null && driftClass(s.drift) === dr;
    return s.status === "live" || s.status === "paused" || s.tot.entries > 0;
  }).sort((a, b) => b.tot.entries - a.tot.entries || (b.drift ?? -1) - (a.drift ?? -1));

  /* KPIs, chart and share list follow the filters (a supplier filter keeps only that supplier's allocations) */
  const vis = list.flatMap((s) => s.rows.filter((r) => !sp.supplier || String(r.supplierId) === sp.supplier).map((r) => ({ ...r, surveyId: s.surveyId })));
  const t = vis.reduce((x, r) => ({ entries: x.entries + r.t.entries, starts: x.starts + r.t.starts, completes: x.completes + r.t.completes, rejects: x.rejects + r.t.rejects }), { entries: 0, starts: 0, completes: 0, rejects: 0 });
  const kpi = { ...t, off: list.filter((s) => s.drift != null && s.drift > 10).length, measured: list.filter((s) => s.drift != null).length };

  const visKey = new Set(vis.map((r) => key(r.surveyId, r.supplierId)));
  const hourly = range === "today";
  const days = range === "all" ? Math.max(1, Math.ceil((end.getTime() - Math.min(end.getTime() - DAY, ...events.map((e) => e.at.getTime()))) / DAY)) : range === "today" ? 1 : Number(range);
  const buckets = hourly ? Array.from({ length: isToday ? now.getUTCHours() + 1 : 24 }, (_, h) => ({ label: `${String(h).padStart(2, "0")}:00`, t: dayStart + h * 3_600_000 }))
    : Array.from({ length: days }, (_, i) => { const d = new Date(end.getTime() - (days - i) * DAY); return { label: d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }), t: d.getTime() }; });
  const supNames = new Map(vis.map((r) => [r.supplierId, r.supplier]));
  const chart = buckets.map((b) => ({ label: b.label } as Record<string, string | number>));
  const share = new Map<number, { entries: number; starts: number; completes: number; surveys: Set<number> }>();
  for (const e of events) {
    if (!visKey.has(key(e.surveyId, e.supplierId))) continue;
    const i = hourly ? Math.floor((e.at.getTime() - dayStart) / 3_600_000) : Math.floor((e.at.getTime() - buckets[0].t) / DAY);
    if (i >= 0 && i < chart.length) chart[i][`s${e.supplierId}`] = Number(chart[i][`s${e.supplierId}`] ?? 0) + 1;
    const x = share.get(e.supplierId) ?? { entries: 0, starts: 0, completes: 0, surveys: new Set<number>() };
    x.entries++; if (e.outcome !== "blocked") x.starts++; if (e.outcome === "complete") x.completes++; x.surveys.add(e.surveyId);
    share.set(e.supplierId, x);
  }
  const sups = [...share.keys()].sort((a, b) => a - b);
  const totalEntries = [...share.values()].reduce((x, v) => x + v.entries, 0);
  const shareList = [...share.entries()].sort((a, b) => b[1].entries - a[1].entries).map(([id, v]) => ({ id, name: supNames.get(id) ?? String(id), pct: totalEntries ? (v.entries / totalEntries) * 100 : 0, entries: v.entries, completes: v.completes, conv: v.starts ? (v.completes / v.starts) * 100 : 0, surveys: v.surveys.size }));

  const rangeText = { today: isToday ? "today so far" : `on ${anchorDay.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })} (latest traffic)`, "7": "the last 7 days", "30": "the last 30 days", all: "fieldwork to date" }[range];
  const opts = {
    suppliers: [...new Map(allocs.map((a) => [a.supplierId, { value: String(a.supplierId), label: a.supplier }])).values()].sort((a, b) => Number(a.value) - Number(b.value)),
    clients: [...new Map(allocs.map((a) => [a.clientId, { value: String(a.clientId), label: a.client ?? "—" }])).values()].sort((a, b) => a.label.localeCompare(b.label)),
  };
  return { range, rangeText, isToday, anchor: lastAt, list, kpi, chart, chartSeries: sups.map((id) => ({ id, name: supNames.get(id) ?? String(id) })), hourly, shareList, opts };
}
