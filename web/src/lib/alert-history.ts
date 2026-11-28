import "server-only";
import { loadAlerts } from "@/lib/alerts";
import { ALERT_SEVERITIES, ALERT_TYPES } from "@/config/alerts";

/* alert-history.php: every alert raised in the last 7 / 30 / 90 days, with response times, by week, by type and by rule */

type Sp = Record<string, string | undefined>;
const DAY = 86_400_000, MIN = 60_000;
const median = (l: (number | null)[]) => { const s = l.filter((v): v is number => v != null).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null; };
const label = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export async function loadAlertHistory(sp: Sp) {
  const d = await loadAlerts({ status: "all" });
  const period = [7, 30, 90].includes(Number(sp.period)) ? Number(sp.period) : 90;
  const now = Date.now();
  const all = d.rows.map((a) => ({
    ...a,
    toAck: a.ackAt ? Math.round((a.ackAt.getTime() - a.raised.getTime()) / MIN) : null,
    toRes: a.resolvedAt ? Math.round((a.resolvedAt.getTime() - a.raised.getTime()) / MIN) : null,
    outcome: !a.resolvedAt ? "active" : a.resolvedBy === "System" ? "system" : "person",
    age: (now - a.raised.getTime()) / DAY,
  }));
  const q = sp.q?.trim().toLowerCase();
  const match = (a: (typeof all)[number]) => (!sp.type || a.type === sp.type) && (!sp.severity || a.severity === sp.severity) && (!sp.owner || String(a.ownerId) === sp.owner) && (!sp.outcome || a.outcome === sp.outcome);
  const base = all.filter(match);
  const list = base.filter((a) => a.age >= 0 && a.age < period);
  const prev = base.filter((a) => a.age >= period && a.age < 2 * period).length;
  const rows = (q ? list.filter((a) => [a.ref, a.title, a.rule, a.type, a.message, a.entity, a.entityRef].some((v) => v?.toLowerCase().includes(q))) : list).sort((x, y) => y.raised.getTime() - x.raised.getTime());

  const resolved = list.filter((a) => a.resolvedAt), sys = resolved.filter((a) => a.outcome === "system").length;
  const kpi = {
    raised: list.length, critical: list.filter((a) => a.severity === "critical").length, prev: period < 90 ? prev : null,
    toAck: median(list.map((a) => a.toAck)), waiting: list.filter((a) => a.status === "open").length,
    toRes: median(list.map((a) => a.toRes)), open: list.length - resolved.length,
    sysPct: resolved.length ? Math.round((sys * 100) / resolved.length) : null, sys, resolved: resolved.length,
  };

  /* by day (7 days) or by week, stacked by severity */
  const step = period === 7 ? 1 : 7, buckets = Math.ceil(period / step);
  const today = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z").getTime();
  const weeks = Array.from({ length: buckets }, (_, i) => {
    const b = buckets - 1 - i, start = new Date(today - (b * step + step - 1) * DAY);
    return { label: step === 1 ? label(start) : `Wk of ${label(start)}`, critical: 0, high: 0, medium: 0, low: 0 } as Record<string, string | number>;
  });
  for (const a of list) {
    const dayIdx = Math.floor((today + DAY - a.raised.getTime()) / DAY), i = buckets - 1 - Math.floor(Math.max(0, dayIdx) / step);
    if (i >= 0 && i < buckets) weeks[i][a.severity] = Number(weeks[i][a.severity] ?? 0) + 1;
  }
  const byType = ALERT_TYPES.map((t) => { const l = list.filter((a) => a.type === t); return { type: t, n: l.length, m: median(l.map((a) => (a.outcome === "person" ? a.toRes : null))) }; })
    .filter((x) => x.m != null).map((x) => ({ type: x.type, n: x.n, m: x.m!, hours: +(x.m! / 60).toFixed(1) }));

  /* by rule */
  const map = new Map<string, typeof list>();
  for (const a of list) map.set(a.rule, [...(map.get(a.rule) ?? []), a]);
  const rules = [...map.entries()].map(([rule, l]) => {
    const ent = new Map<string, number>();
    for (const a of l) ent.set(a.entity, (ent.get(a.entity) ?? 0) + 1);
    const [top, topN] = [...ent.entries()].sort((x, y) => y[1] - x[1])[0];
    const res = l.filter((a) => a.resolvedAt);
    return {
      rule, type: l[0].type, n: l.length, severe: l.filter((a) => a.severity === "critical" || a.severity === "high").length,
      toAck: median(l.map((a) => a.toAck)), toRes: median(l.map((a) => a.toRes)),
      sysPct: res.length ? Math.round((res.filter((a) => a.outcome === "system").length * 100) / res.length) : null, top, topN,
    };
  }).sort((x, y) => y.n - x.n || x.rule.localeCompare(y.rule));

  const owners = [...new Map(all.filter((a) => a.ownerId).map((a) => [a.ownerId!, { value: String(a.ownerId), label: `${a.owner} (${a.team})` }])).values()].sort((x, y) => x.label.localeCompare(y.label));
  return { period, rows, kpi, weeks, byType, rules, owners, severities: ALERT_SEVERITIES };
}
