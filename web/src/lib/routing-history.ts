import "server-only";
import { and, desc, gte, lt, sql } from "drizzle-orm";
import { db, routingDecisions, suppliers, surveys } from "@/db";

/* routing-history.php: decision log with KPIs, failure reasons and outcome by supplier.
   Day ranges end at the latest decision when nothing was routed today. */

type Sp = Record<string, string | undefined>;
const DAY = 86_400_000;
export const OUTCOMES = ["Routed", "Fallback", "No Match", "Blocked"];

export async function loadRoutingHistory(sp: Sp) {
  const range = ["today", "yesterday"].includes(sp.range ?? "") ? sp.range! : "7";
  const [[{ last }], sups, svs] = await Promise.all([
    db.select({ last: sql<string | null>`MAX(${routingDecisions.createdAt})` }).from(routingDecisions),
    db.select({ id: suppliers.id, name: suppliers.name }).from(suppliers).orderBy(suppliers.id),
    db.select({ id: surveys.id, code: surveys.code, name: surveys.name, status: surveys.status }).from(surveys).orderBy(surveys.id),
  ]);
  const now = new Date(), today = new Date(now.toISOString().slice(0, 10) + "T00:00:00Z");
  const lastAt = last ? new Date(String(last).replace(" ", "T") + "Z") : now;
  const anchor = lastAt < today ? new Date(lastAt.toISOString().slice(0, 10) + "T00:00:00Z") : today;
  const from = range === "today" ? anchor : range === "yesterday" ? new Date(anchor.getTime() - DAY) : new Date(anchor.getTime() - 6 * DAY);
  const to = range === "yesterday" ? anchor : new Date(anchor.getTime() + DAY);
  const all = await db.select().from(routingDecisions).where(and(gte(routingDecisions.createdAt, from), lt(routingDecisions.createdAt, to))).orderBy(desc(routingDecisions.createdAt), desc(routingDecisions.id));
  const supName = new Map(sups.map((s) => [s.id, s.name])), sv = new Map(svs.map((s) => [s.id, s]));
  const q = sp.q?.trim().toLowerCase();
  const rows = all.filter((r) =>
    (!sp.supplier || String(r.supplierId) === sp.supplier) && (!sp.survey || r.attempts.some((a) => String(a.surveyId) === sp.survey)) && (!sp.outcome || r.outcome === sp.outcome) &&
    (!q || [r.sessionRef, r.txnRef, r.respondentRef, ...r.attempts.map((a) => `${a.code} ${a.name}`)].some((v) => v.toLowerCase().includes(q))),
  ).map((r) => ({ ...r, supplier: supName.get(r.supplierId) ?? `Supplier #${r.supplierId}`, survey: r.surveyId ? sv.get(r.surveyId)?.code ?? null : null }));

  const n = (o: string) => rows.filter((r) => r.outcome === o).length;
  const kpi = { total: rows.length, routed: n("Routed"), fallback: n("Fallback"), noMatch: n("No Match"), blocked: n("Blocked") };
  const reasons = new Map<string, number>();
  for (const r of rows) for (const x of r.reasons) reasons.set(x, (reasons.get(x) ?? 0) + 1);
  const why = [...reasons.entries()].sort((a, b) => b[1] - a[1]).map(([reason, count]) => ({ reason, count }));
  const bySup = [...new Set(rows.map((r) => r.supplierId))].map((id) => {
    const l = rows.filter((r) => r.supplierId === id);
    return { label: supName.get(id) ?? String(id), Routed: l.filter((r) => r.outcome === "Routed").length, Fallback: l.filter((r) => r.outcome === "Fallback").length, "No Match": l.filter((r) => r.outcome === "No Match").length, Blocked: l.filter((r) => r.outcome === "Blocked").length, total: l.length };
  }).sort((a, b) => b.total - a.total);
  const rangeText = { today: anchor.getTime() === today.getTime() ? "today" : `on ${anchor.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}`, yesterday: `on ${new Date(anchor.getTime() - DAY).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}`, "7": "in the last 7 days" }[range];
  const attempted = new Set(all.flatMap((r) => r.attempts.map((a) => a.surveyId)));
  return {
    range, rangeText, isToday: anchor.getTime() === today.getTime(), lastAt, rows, kpi, why, bySup,
    opts: { suppliers: sups.map((s) => ({ value: String(s.id), label: s.name })), surveys: svs.filter((s) => s.status === "live" || attempted.has(s.id)).map((s) => ({ value: String(s.id), label: `${s.code} • ${s.name}` })) },
  };
}
