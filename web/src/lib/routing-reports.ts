import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { TRAFFIC_RANGES, trafficWindow } from "@/lib/traffic";

/* PRD 11.15 Routing Reports: allocation (target split against what suppliers actually sent), no-match and its
   reasons, fallback, and conversion by routing rule. Sessions come from the routing log (last 7 days); a rule
   counts for a session when its routing steps cite it. */

type Sp = Record<string, string | undefined>;
type Row = Record<string, string | number | null>;
export { TRAFFIC_RANGES };
const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];

export async function loadRoutingReport(sp: Sp = {}) {
  const range = TRAFFIC_RANGES.some(([r]) => r === sp.range) ? sp.range! : "7d";
  const { start, end } = trafficWindow(range);
  const days = Math.max(1, Math.round((end.getTime() - start.getTime()) / 864e5));
  const supId = sp.supplier ? Number(sp.supplier) : null;
  const [decisions, finals, rules, allocs, perf, sups] = await Promise.all([
    run(sql`SELECT d.id, d.session_ref, d.supplier_id, d.outcome, d.reasons, d.steps, d.attempts, d.ms FROM routing_decisions d WHERE d.created_at >= ${start} AND d.created_at < ${end} ${supId ? sql`AND d.supplier_id = ${supId}` : sql``}`),
    run(sql`SELECT t.session_ref, t.hbg_status, t.survey_id FROM traffic_transactions t WHERE t.entry_at >= ${start} AND t.entry_at < ${end} AND t.attempt_no = (SELECT MAX(t2.attempt_no) FROM traffic_transactions t2 WHERE t2.session_ref = t.session_ref)`),
    run(sql`SELECT id, code, name, rule_type, status FROM routing_rules WHERE code IS NOT NULL ORDER BY code`),
    run(sql`SELECT ss.survey_id, ss.supplier_id, ss.allocation_pct, ss.status, s.code AS survey, s.name AS survey_name, s.status AS survey_status, p.name AS supplier
      FROM survey_suppliers ss JOIN surveys s ON s.id = ss.survey_id JOIN suppliers p ON p.id = ss.supplier_id WHERE s.status IN ('live', 'paused') AND ss.status = 'active'`),
    run(sql`SELECT survey_id, supplier_id, SUM(starts) AS starts, SUM(completes) AS rec FROM supplier_performance_daily
      WHERE day >= (SELECT MAX(day) FROM supplier_performance_daily) - INTERVAL ${days - 1} DAY GROUP BY survey_id, supplier_id`),
    run(sql`SELECT id, name FROM suppliers ORDER BY name`),
  ]);
  const fin = new Map(finals.map((f) => [String(f.session_ref), String(f.hbg_status)]));
  const parse = <T,>(v: unknown, d: T): T => { try { return JSON.parse(String(v ?? "")) as T; } catch { return d; } };
  const total = decisions.length, count = (o: string) => decisions.filter((d) => d.outcome === o).length;
  const routed = decisions.filter((d) => d.outcome === "Routed" || d.outcome === "Fallback");
  const done = (d: Row) => fin.get(String(d.session_ref)) === "Complete";

  /* no-match: why no survey was offered (the first reason of each session) */
  const reasons = new Map<string, number>();
  for (const d of decisions.filter((x) => x.outcome === "No Match")) { const r = parse<string[]>(d.reasons, [])[0] ?? "Other"; reasons.set(r, (reasons.get(r) ?? 0) + 1); }
  /* fallback: sessions that needed more than one survey attempt */
  const attempts = decisions.map((d) => parse<unknown[]>(d.attempts, []).length);
  const multi = attempts.filter((n) => n > 1).length;

  /* conversion by rule: sessions whose steps cite the rule, and how they ended */
  const byRule = rules.map((r) => {
    const code = String(r.code), hit = decisions.filter((d) => parse<{ rule: string; res: string }[]>(d.steps, []).some((s) => (s.rule ?? "").includes(code)));
    const out = hit.filter((d) => parse<{ rule: string; res: string }[]>(d.steps, []).some((s) => (s.rule ?? "").includes(code) && s.res === "out")).length;
    const rt = hit.filter((d) => d.outcome === "Routed" || d.outcome === "Fallback"), c = rt.filter(done).length;
    return { id: Number(r.id), code, name: String(r.name), type: String(r.rule_type ?? ""), status: String(r.status ?? ""), sessions: hit.length, stopped: out, routed: rt.length, completes: c, conversion: rt.length ? (c / rt.length) * 100 : null };
  });

  /* allocation: the target split on each live survey against the share of starts each supplier sent */
  const bySurvey = new Map<number, Row[]>();
  for (const a of allocs) if (!supId || Number(a.supplier_id) === supId || allocs.some((x) => Number(x.survey_id) === Number(a.survey_id) && Number(x.supplier_id) === supId)) bySurvey.set(Number(a.survey_id), [...(bySurvey.get(Number(a.survey_id)) ?? []), a]);
  const allocation = [...bySurvey.entries()].map(([sid, list]) => {
    const tot = perf.filter((p) => Number(p.survey_id) === sid).reduce((t, p) => t + Number(p.starts), 0);
    const lines = list.map((a) => { const p = perf.find((x) => Number(x.survey_id) === sid && Number(x.supplier_id) === Number(a.supplier_id)), s = Number(p?.starts ?? 0), target = Number(a.allocation_pct ?? 0), actual = tot ? (s / tot) * 100 : 0;
      return { supplierId: Number(a.supplier_id), supplier: String(a.supplier), target, actual, gap: actual - target, starts: s, completes: Number(p?.rec ?? 0) }; }).sort((x, y) => y.target - x.target);
    return { surveyId: sid, survey: String(list[0].survey), name: String(list[0].survey_name), status: String(list[0].survey_status), starts: tot, lines, drift: Math.max(0, ...lines.map((l) => Math.abs(l.gap))) };
  }).sort((a, b) => b.drift - a.drift);

  return {
    range, days, total, routed: count("Routed"), fallback: count("Fallback") + multi, noMatch: count("No Match"), blocked: count("Blocked"),
    completes: routed.filter(done).length, routedTotal: routed.length, avgMs: total ? decisions.reduce((t, d) => t + Number(d.ms), 0) / total : 0,
    attemptsAvg: routed.length ? routed.reduce((t, d) => t + parse<unknown[]>(d.attempts, []).length, 0) / routed.length : 0,
    reasons: [...reasons.entries()].map(([reason, n]) => ({ reason, n })).sort((a, b) => b.n - a.n), byRule, allocation,
    bySupplier: sups.map((s) => { const ds = decisions.filter((d) => Number(d.supplier_id) === Number(s.id)), rt = ds.filter((d) => d.outcome === "Routed" || d.outcome === "Fallback");
      return { id: Number(s.id), name: String(s.name), sessions: ds.length, routed: rt.length, noMatch: ds.filter((d) => d.outcome === "No Match").length, blocked: ds.filter((d) => d.outcome === "Blocked").length, completes: rt.filter(done).length }; }).filter((s) => s.sessions > 0).sort((a, b) => b.sessions - a.sessions),
    opts: { suppliers: sups.map((s) => ({ value: String(s.id), label: String(s.name) })) },
  };
}
