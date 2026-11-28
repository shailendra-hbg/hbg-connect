import "server-only";
import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { db, duplicateAttempts, duplicateClusters, fraudRules, routingEvents, settings, suppliers, surveys, users } from "@/db";

/* duplicate-detection.php: clusters show when one of their caught attempts (any after the first) falls in the range.
   The duplicate rate is caught attempts per routed entry (routing_events) in the same range. */

type Sp = Record<string, string | undefined>;
export const MATCH_TYPES: Record<string, { name: string; noun: string; icon: string }> = {
  respondent: { name: "Respondent ID", noun: "respondent ID", icon: "fas fa-user" }, pid: { name: "Supplier PID", noun: "supplier PID", icon: "fas fa-hashtag" },
  device: { name: "Device", noun: "device", icon: "fas fa-mobile-alt" }, ip: { name: "IP address", noun: "IP address", icon: "fas fa-network-wired" }, session: { name: "Session", noun: "session", icon: "fas fa-link" },
};

export async function loadDuplicates(sp: Sp) {
  const range = ["1", "30"].includes(sp.range ?? "") ? Number(sp.range) : 7;
  const now = new Date();
  const start = range === 1 ? new Date(now.toISOString().slice(0, 10) + "T00:00:00Z") : new Date(now.getTime() - range * 86_400_000);
  const [clusters, sups, svs, people, rules, sets] = await Promise.all([
    db.select().from(duplicateClusters).orderBy(duplicateClusters.id),
    db.select({ id: suppliers.id, name: suppliers.name }).from(suppliers).orderBy(suppliers.id),
    db.select({ id: surveys.id, code: surveys.code }).from(surveys),
    db.select({ id: users.id, name: users.name }).from(users),
    db.select({ param: fraudRules.param }).from(fraudRules).where(eq(fraudRules.code, "FR-0001")),
    db.select().from(settings).where(inArray(settings.key, ["dup_ip_window_hours", "dup_cross_supplier", "dup_ip_action"])),
  ]);
  const ids = clusters.map((c) => c.id);
  const attempts = ids.length ? await db.select().from(duplicateAttempts).where(inArray(duplicateAttempts.clusterId, ids)).orderBy(duplicateAttempts.at, duplicateAttempts.id) : [];
  const supName = new Map(sups.map((s) => [s.id, s.name])), svCode = new Map(svs.map((s) => [s.id, s.code])), person = new Map(people.map((p) => [p.id, p.name]));
  const byCluster = new Map<number, typeof attempts>();
  for (const a of attempts) byCluster.set(a.clusterId, [...(byCluster.get(a.clusterId) ?? []), a]);
  const all = clusters.map((c) => {
    const at = byCluster.get(c.id) ?? [];
    const supIds = [...new Set(at.map((a) => a.supplierId))], surveyCodes = [...new Set(at.map((a) => svCode.get(a.surveyId) ?? ""))];
    const caught = at.slice(1).filter((a) => a.at >= start && a.at <= now);
    return {
      id: c.id, code: c.code, type: c.matchType, key: c.matchKey, status: c.status, reason: c.statusReason, blocklistId: c.blocklistId,
      note: c.status === "Open" ? "" : `${c.status} by ${c.statusBy ? person.get(c.statusBy) ?? "—" : "—"}`,
      first: at[0]?.at ?? null, last: at.at(-1)?.at ?? null, cross: supIds.length > 1, supIds, suppliers: supIds.map((s) => ({ id: s, name: supName.get(s) ?? "" })), surveys: surveyCodes,
      caught, flagged: at.filter((a) => a.result === "Flagged").length,
      attempts: at.map((a) => ({ at: a.at, supplierId: a.supplierId, supplier: supName.get(a.supplierId) ?? "", pid: a.pid, survey: svCode.get(a.surveyId) ?? "", ip: a.ip, device: a.device, result: a.result })),
    };
  });
  const q = sp.q?.trim().toLowerCase(), sup = sp.supplier ? Number(sp.supplier) : null;
  const rows = all.filter((c) => c.caught.length && (!sp.type || c.type === sp.type) && (!sup || c.supIds.includes(sup)) && (!sp.status || c.status === sp.status)
    && (sp.mix !== "cross" || c.cross) && (sp.mix !== "single" || !c.cross) && (!q || [c.code, c.key, ...c.attempts.map((a) => a.pid)].some((v) => v.toLowerCase().includes(q))))
    .sort((a, b) => (b.last?.getTime() ?? 0) - (a.last?.getTime() ?? 0));

  /* entries routed in the range, per supplier */
  const ent = await db.select({ supplierId: routingEvents.supplierId, n: sql<number>`COUNT(*)` }).from(routingEvents).where(and(gte(routingEvents.createdAt, start))).groupBy(routingEvents.supplierId);
  const entOf = (s: number | null) => ent.filter((e) => !s || e.supplierId === s).reduce((t, e) => t + Number(e.n), 0);
  let caught = 0;
  const byType: Record<string, number> = {}, bySup: Record<number, number> = {};
  for (const c of rows) {
    const l = c.caught.filter((a) => !sup || a.supplierId === sup);
    caught += l.length; byType[c.type] = (byType[c.type] ?? 0) + l.length;
    for (const a of l) bySup[a.supplierId] = (bySup[a.supplierId] ?? 0) + 1;
  }
  const entries = entOf(sup);
  const kpi = { caught, clusters: rows.length, entries, rate: entries ? (caught / entries) * 100 : 0, cross: rows.filter((c) => c.cross).length, open: rows.filter((c) => c.status === "Open").length };
  const typeList = Object.keys(MATCH_TYPES).map((k) => ({ key: k, name: MATCH_TYPES[k].name, n: byType[k] ?? 0, pct: caught ? ((byType[k] ?? 0) / caught) * 100 : 0 })).sort((a, b) => b.n - a.n);
  const supList = Object.entries(bySup).map(([id, n]) => { const e = entOf(Number(id)); return { id: Number(id), name: supName.get(Number(id)) ?? "", n, per1k: e ? (n / e) * 1000 : null }; }).sort((a, b) => b.n - a.n);
  const setv = (k: string, d: string) => sets.find((s) => s.key === k)?.value ?? d;
  const ruleCfg = { device: Number(rules[0]?.param ?? 30), ip: Number(setv("dup_ip_window_hours", "24")), cross: setv("dup_cross_supplier", "on") === "on", ipAction: setv("dup_ip_action", "Flag") };
  return {
    range, rangeText: range === 1 ? "today so far" : `last ${range} days`, rows, kpi, typeList, supList, ruleCfg,
    opts: { suppliers: sups.map((s) => ({ value: String(s.id), label: s.name })), types: Object.entries(MATCH_TYPES).map(([value, t]) => ({ value, label: t.name })) },
  };
}
