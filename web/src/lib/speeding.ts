import "server-only";
import { and, gte, inArray, lte, sql } from "drizzle-orm";
import { db, settings, speedingCompletes, speedingOverrides, supplierPerformanceDaily, suppliers, surveys, users } from "@/db";

/* speeding-detection.php: speed limits are a share of each survey's actual median LOI (default, or a survey override).
   Completes and the median come from supplier_performance_daily; ranges end at its latest day. */

type Sp = Record<string, string | undefined>;
const DAY = 86_400_000;
const iso = (d: Date) => d.toISOString().slice(0, 10);

export async function loadSpeeding(sp: Sp) {
  const range = sp.range === "30" ? "30" : sp.range === "all" ? "all" : "7";
  const [[{ last }], sets, overrides, sups, people] = await Promise.all([
    db.select({ last: sql<string | null>`MAX(${supplierPerformanceDaily.day})` }).from(supplierPerformanceDaily),
    db.select().from(settings).where(inArray(settings.key, ["speed_flag_pct", "speed_reject_pct", "speed_min_completes"])),
    db.select().from(speedingOverrides),
    db.select({ id: suppliers.id, name: suppliers.name }).from(suppliers).orderBy(suppliers.id),
    db.select({ id: users.id, name: users.name }).from(users),
  ]);
  const get = (k: string, d: number) => Number(sets.find((s) => s.key === k)?.value ?? d);
  const def = { flag: get("speed_flag_pct", 40), reject: get("speed_reject_pct", 25), min: get("speed_min_completes", 30) };
  const end = last ? new Date(`${String(last).slice(0, 10)}T00:00:00Z`) : new Date(iso(new Date()) + "T00:00:00Z");
  const from = range === "all" ? null : new Date(end.getTime() - (Number(range) - 1) * DAY);
  const person = new Map(people.map((p) => [p.id, p.name])), supName = new Map(sups.map((s) => [s.id, s.name]));
  const [perf, med, speeders] = await Promise.all([
    db.select({ surveyId: supplierPerformanceDaily.surveyId, supplierId: supplierPerformanceDaily.supplierId, comp: sql<number>`SUM(${supplierPerformanceDaily.completes})` }).from(supplierPerformanceDaily)
      .where(and(from ? gte(supplierPerformanceDaily.day, from) : undefined, lte(supplierPerformanceDaily.day, end))).groupBy(supplierPerformanceDaily.surveyId, supplierPerformanceDaily.supplierId),
    db.select({ surveyId: supplierPerformanceDaily.surveyId, med: sql<number>`SUM(${supplierPerformanceDaily.loiMinutes}) / NULLIF(SUM(${supplierPerformanceDaily.completes}), 0)`, comp: sql<number>`SUM(${supplierPerformanceDaily.completes})` })
      .from(supplierPerformanceDaily).groupBy(supplierPerformanceDaily.surveyId),
    db.select().from(speedingCompletes).where(and(from ? gte(speedingCompletes.day, iso(from)) : undefined, lte(speedingCompletes.day, iso(end)))),
  ]);
  const svIds = [...new Set(med.map((m) => m.surveyId))];
  const svs = svIds.length ? await db.select({ id: surveys.id, code: surveys.code, name: surveys.name, loi: surveys.loi }).from(surveys).where(inArray(surveys.id, svIds)).orderBy(surveys.id) : [];
  const limits = (id: number) => { const o = overrides.find((x) => x.surveyId === id); return o ? { flag: o.flagPct, reject: o.rejectPct, override: true, by: o.setBy ? person.get(o.setBy) ?? "—" : "—" } : { flag: def.flag, reject: def.reject, override: false, by: "" }; };
  const sup = sp.supplier ? Number(sp.supplier) : null;
  const surveyRows = svs.map((s) => {
    const m = med.find((x) => x.surveyId === s.id), trusted = Number(m?.comp ?? 0) >= def.min;
    const median = trusted ? Number(m?.med ?? s.loi) : s.loi;
    const sl = speeders.filter((r) => r.surveyId === s.id && (!sup || r.supplierId === sup));
    return { id: s.id, code: s.code, name: s.name, target: s.loi, median, trusted, lim: limits(s.id), completes: perf.filter((p) => p.surveyId === s.id && (!sup || p.supplierId === sup)).reduce((t, p) => t + Number(p.comp), 0),
      speeders: sl.length, rejected: sl.filter((r) => r.action === "Rejected" || r.review === "Upheld").length, pending: sl.filter((r) => r.review === "Pending").length };
  }).filter((s) => s.completes > 0 || s.speeders > 0);

  const sid = sp.survey ? Number(sp.survey) : null, q = sp.q?.trim().toLowerCase();
  const code = new Map(svs.map((s) => [s.id, s])), visSv = sid ? [sid] : surveyRows.map((s) => s.id);
  const list = speeders.filter((r) => visSv.includes(r.surveyId) && (!sup || r.supplierId === sup));
  const rows = list.filter((r) => (!sp.review || (sp.review === "Completed" ? r.review !== "Pending" : r.review === sp.review)) && (!q || [r.respondentRef, code.get(r.surveyId)?.code ?? ""].some((v) => v.toLowerCase().includes(q))))
    .sort((a, b) => b.day.localeCompare(a.day) || b.atTime.localeCompare(a.atTime))
    .map((r) => ({ ...r, survey: code.get(r.surveyId)?.name ?? "", surveyCode: code.get(r.surveyId)?.code ?? "", supplier: supName.get(r.supplierId) ?? "", reviewer: r.reviewBy ? person.get(r.reviewBy) ?? "—" : null }));
  const comp = surveyRows.filter((s) => visSv.includes(s.id)).reduce((t, s) => t + s.completes, 0);
  const auto = list.filter((r) => r.action === "Rejected").length, pend = list.filter((r) => r.review === "Pending").length;
  const upheld = list.filter((r) => r.action === "Flagged" && r.review === "Upheld").length, over = list.filter((r) => r.review === "Overturned").length;
  const kpi = { comp, speeders: list.length, rate: comp ? (list.length / comp) * 100 : 0, auto, upheld, over, pending: pend };

  /* speeders by supplier, as a share of its completes */
  const bySup = sups.map((s) => {
    const c = perf.filter((p) => p.supplierId === s.id && visSv.includes(p.surveyId)).reduce((t, p) => t + Number(p.comp), 0), n = list.filter((r) => r.supplierId === s.id).length;
    return { id: s.id, name: s.name, comp: c, n, pct: c ? (n / c) * 100 : 0 };
  }).filter((x) => x.comp && (!sup || x.id === sup)).sort((a, b) => b.pct - a.pct);

  /* interview length vs median, in 10% bins: speeders from their ratios, the rest spread over a normal curve around 100% */
  const lim = sid ? limits(sid) : def;
  const bins = Array.from({ length: 21 }, (_, i) => ({ label: i === 20 ? "200%+" : `${i * 10}%`, rejected: 0, flagged: 0, normal: 0 }));
  for (const r of list) { const b = Math.min(20, Math.floor(r.ratio * 10)); if (r.action === "Rejected") bins[b].rejected++; else bins[b].flagged++; }
  const normal = Math.max(0, comp - list.length), dens = bins.map((_, i) => (i * 10 < lim.flag ? 0 : Math.exp(-(((i * 10 + 5 - 100) / 28) ** 2) / 2)));
  const dsum = dens.reduce((t, v) => t + v, 0) || 1;
  dens.forEach((v, i) => (bins[i].normal = Math.round((normal * v) / dsum)));

  return {
    range, end, rangeText: range === "all" ? "fieldwork to date" : `last ${range} days`, def, lim, surveyRows, rows, kpi, bySup, bins,
    opts: { surveys: surveyRows.map((s) => ({ value: String(s.id), label: `${s.code} • ${s.name}` })), suppliers: sups.map((s) => ({ value: String(s.id), label: s.name })) },
  };
}
