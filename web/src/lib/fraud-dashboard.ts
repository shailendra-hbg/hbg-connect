import "server-only";
import { and, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { db, blocklist, fraudPartners, fraudRuleDaily, fraudRules, fraudSources, qualityEvents, supplierPerformanceDaily, suppliers } from "@/db";

/* fraud-dashboard.php: fraud signals caught at entry. Rule hits are per rule, supplier and day; entries screened come from
   supplier_performance_daily. "Today" is the latest day with data. A respondent can trip several rules, so blocked and
   flagged entries count 80% of rule hits. */

type Sp = Record<string, string | undefined>;
const DAY = 86_400_000, OVERLAP = 0.8;
export const LAYERS: Record<string, { name: string; color: string }> = {
  duplicate: { name: "Duplicate", color: "#3f4bb0" }, ip: { name: "IP & VPN", color: "#2a9d88" }, device: { name: "Device", color: "#d9a800" },
  velocity: { name: "Velocity", color: "#b0478a" }, bot: { name: "Bot", color: "#e07b39" }, partner: { name: "Partner Score", color: "#8a8b8b" },
};
const iso = (d: Date) => d.toISOString().slice(0, 10);
const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);

export async function loadFraudDashboard(sp: Sp) {
  const range = ["1", "30"].includes(sp.range ?? "") ? Number(sp.range) : 7;
  const [[{ last }], rules, sups, partners, sources, blocked, [{ pending }]] = await Promise.all([
    db.select({ last: sql<string | null>`MAX(${fraudRuleDaily.day})` }).from(fraudRuleDaily),
    db.select().from(fraudRules).orderBy(fraudRules.code),
    db.select({ id: suppliers.id, name: suppliers.name }).from(suppliers).orderBy(suppliers.id),
    db.select().from(fraudPartners).orderBy(fraudPartners.id),
    db.select().from(fraudSources).orderBy(sql`${fraudSources.attempts7d} DESC`),
    db.select({ value: blocklist.value, id: blocklist.id }).from(blocklist).where(eq(blocklist.status, "active")),
    db.select({ pending: sql<number>`COUNT(*)` }).from(qualityEvents).where(inArray(qualityEvents.status, ["Pending", "In Review"])),
  ]);
  const end = last ? new Date(`${String(last).slice(0, 10)}T00:00:00Z`) : new Date(iso(new Date()) + "T00:00:00Z");
  const from = new Date(end.getTime() - (range - 1) * DAY), prevFrom = new Date(from.getTime() - range * DAY);
  const supIds = sp.supplier ? [Number(sp.supplier)] : sups.map((s) => s.id);
  const [hits, entries] = await Promise.all([
    db.select({ day: fraudRuleDaily.day, ruleId: fraudRuleDaily.ruleId, hits: sql<number>`SUM(${fraudRuleDaily.hits})`, cleared: sql<number>`SUM(${fraudRuleDaily.cleared})` }).from(fraudRuleDaily)
      .where(and(gte(fraudRuleDaily.day, iso(prevFrom)), lte(fraudRuleDaily.day, iso(end)), inArray(fraudRuleDaily.supplierId, supIds))).groupBy(fraudRuleDaily.day, fraudRuleDaily.ruleId),
    db.select({ day: supplierPerformanceDaily.day, traffic: sql<number>`SUM(${supplierPerformanceDaily.traffic})` }).from(supplierPerformanceDaily)
      .where(and(gte(supplierPerformanceDaily.day, prevFrom), lte(supplierPerformanceDaily.day, end), inArray(supplierPerformanceDaily.supplierId, supIds))).groupBy(supplierPerformanceDaily.day),
  ]);
  const cut = iso(from), inNow = (d: string) => d >= cut;
  const dk = (d: unknown) => (d instanceof Date ? iso(d) : String(d).slice(0, 10));
  const layer = sp.layer && LAYERS[sp.layer] ? sp.layer : "";
  const visRules = rules.filter((r) => !layer || r.layer === layer);
  const ruleRows = visRules.map((r) => {
    const h = hits.filter((x) => x.ruleId === r.id);
    const now = h.filter((x) => inNow(dk(x.day))), prev = h.filter((x) => !inNow(dk(x.day)));
    const n = now.reduce((t, x) => t + Number(x.hits), 0), cl = now.reduce((t, x) => t + Number(x.cleared), 0);
    return { ...r, hits: n, prevHits: prev.reduce((t, x) => t + Number(x.hits), 0), fp: n ? pc(cl, n) : 0 };
  });
  const e = entries.filter((x) => inNow(dk(x.day))).reduce((t, x) => t + Number(x.traffic), 0);
  const ep = entries.filter((x) => !inNow(dk(x.day))).reduce((t, x) => t + Number(x.traffic), 0);
  const outcome = (key: "hits" | "prevHits", list = ruleRows) => ({
    blocked: Math.round(list.filter((r) => r.action === "Block").reduce((t, r) => t + r[key], 0) * OVERLAP),
    flagged: Math.round(list.filter((r) => r.action === "Flag").reduce((t, r) => t + r[key], 0) * OVERLAP),
  });
  const o = outcome("hits"), op = outcome("prevHits");
  const healthy = partners.filter((p) => p.status === "Healthy").length;
  const kpi = { screened: e, blocked: o.blocked, blockRate: pc(o.blocked, e), blockRate0: ep ? pc(op.blocked, ep) : null, flagged: o.flagged, flagRate: pc(o.flagged, e), pending: Number(pending), healthy, partners: partners.length,
    partnerNote: partners.filter((p) => p.status !== "Healthy").map((p) => `${p.name} ${p.status.toLowerCase()}`).join(", ") || "All partners responding normally" };

  /* caught by layer per day (Score-only rules are not counted) */
  const days = Array.from({ length: range }, (_, i) => iso(new Date(from.getTime() + i * DAY)));
  const layerKeys = Object.keys(LAYERS).filter((k) => !layer || k === layer);
  const chart = days.map((d) => {
    const row: Record<string, string | number> = { label: new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }) };
    for (const k of layerKeys) row[k] = hits.filter((x) => dk(x.day) === d && rules.find((r) => r.id === x.ruleId && r.layer === k && r.action !== "Score")).reduce((t, x) => t + Number(x.hits), 0);
    return row;
  });
  const series = layerKeys.filter((k) => chart.some((r) => Number(r[k]) > 0)).map((k) => ({ key: k, label: LAYERS[k].name, color: LAYERS[k].color }));

  /* risk score distribution: passes fall off from low scores, flags fill 60 to 79, blocks fill 80 to 100 (estimated from the outcomes) */
  const all = outcome("hits", rules.map((r) => ruleRows.find((x) => x.id === r.id) ?? { ...r, hits: hits.filter((x) => x.ruleId === r.id && inNow(dk(x.day))).reduce((t, x) => t + Number(x.hits), 0), prevHits: 0, fp: 0 }));
  const pass = Math.max(0, e - all.blocked - all.flagged), pw = [34, 26, 17, 11, 7, 5];
  const bins = ["0-9", "10-19", "20-29", "30-39", "40-49", "50-59", "60-69", "70-79", "80-89", "90-100"];
  const vals = [...pw.map((w) => Math.round((pass * w) / 100)), Math.round(all.flagged * 0.62), all.flagged - Math.round(all.flagged * 0.62), Math.round(all.blocked * 0.45), all.blocked - Math.round(all.blocked * 0.45)];
  const risk = bins.map((b, i) => ({ label: b, pass: i < 6 ? vals[i] : 0, flag: i >= 6 && i < 8 ? vals[i] : 0, block: i >= 8 ? vals[i] : 0 }));

  const scale = range === 1 ? 0.12 : range === 7 ? 1 : 3.4;
  const bl = new Map(blocked.map((b) => [b.value, b.id]));
  const srcRows = sources.filter((s) => (!sp.supplier || String(s.supplierId) === sp.supplier) && (!layer || s.layer === layer)).map((s) => ({
    ...s, supplier: sups.find((x) => x.id === s.supplierId)?.name ?? "", attempts: Math.max(1, Math.round(s.attempts7d * scale)), blocklistId: bl.get(s.value) ?? null,
  }));
  return {
    range, end, rangeText: range === 1 ? `on ${end.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })} (latest day)` : `last ${range} days`,
    kpi, rules: ruleRows, chart, series, risk, sources: srcRows, partners, opts: { suppliers: sups.map((s) => ({ value: String(s.id), label: s.name })), layers: Object.entries(LAYERS).map(([value, l]) => ({ value, label: l.name })) },
  };
}
export const ruleText = (r: { text: string; param: number | null; unit: string | null }) => r.text.replace("{p}", r.param == null ? "" : String(r.param));
export { pc };
