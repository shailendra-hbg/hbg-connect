import "server-only";
import { gte, inArray } from "drizzle-orm";
import { db, qualityEvents, respondents, suppliers, surveys, users } from "@/db";
import { EVENT_TYPES, isOpen, levelOf } from "@/config/quality-events";

/* suspicious-activity.php: every quality and fraud event, with the review queue for flagged ones. The Review Queue shows
   open events whatever the date range (highest risk first); All Events shows the range (newest first). */

type Sp = Record<string, string | undefined>;
const LEVELS = ["Critical", "High", "Medium", "Low"];

export async function loadQualityEvents(sp: Sp, userId: number) {
  const range = ["1", "30"].includes(sp.range ?? "") ? Number(sp.range) : 7;
  const queue = sp.queue === "all" ? "all" : "open";
  const now = new Date(), start = range === 1 ? new Date(now.toISOString().slice(0, 10) + "T00:00:00Z") : new Date(now.getTime() - range * 86_400_000);
  const [events, sups, people] = await Promise.all([
    db.select().from(qualityEvents).where(gte(qualityEvents.at, new Date(now.getTime() - 31 * 86_400_000))),
    db.select({ id: suppliers.id, name: suppliers.name }).from(suppliers).orderBy(suppliers.id),
    db.select({ id: users.id, name: users.name }).from(users),
  ]);
  const svIds = [...new Set(events.map((e) => e.surveyId))], refs = [...new Set(events.map((e) => e.respondentRef))];
  const [svs, resp] = await Promise.all([
    svIds.length ? db.select({ id: surveys.id, code: surveys.code, name: surveys.name }).from(surveys).where(inArray(surveys.id, svIds)) : [],
    refs.length ? db.select({ code: respondents.code }).from(respondents).where(inArray(respondents.code, refs)) : [],
  ]);
  const supName = new Map(sups.map((s) => [s.id, s.name])), person = new Map(people.map((p) => [p.id, p.name])), sv = new Map(svs.map((s) => [s.id, s])), known = new Set(resp.map((r) => r.code));
  const all = events.map((e) => {
    const T = EVENT_TYPES[e.type];
    return {
      ...e, typeName: T?.name ?? e.type, rule: T?.rule ?? "", keyType: T?.key ?? "device", level: levelOf(e.score), supplier: supName.get(e.supplierId) ?? "",
      surveyCode: sv.get(e.surveyId)?.code ?? "", surveyName: sv.get(e.surveyId)?.name ?? "", assignee: e.assigneeId ? (e.assigneeId === userId ? "You" : person.get(e.assigneeId) ?? "—") : "",
      note: e.decisionNote ? `${e.autoDecided ? "" : `${e.status} by ${e.reviewedBy ? (e.reviewedBy === userId ? "You" : person.get(e.reviewedBy) ?? "—") : "—"}: `}${e.decisionNote}` : "", profile: known.has(e.respondentRef),
    };
  });
  const q = sp.q?.trim().toLowerCase(), sup = sp.supplier ? Number(sp.supplier) : null;
  const base = (e: (typeof all)[number]) => (!sp.type || e.type === sp.type) && (!sup || e.supplierId === sup) && (!sp.risk || e.level === sp.risk)
    && (sp.assignee !== "me" || e.assigneeId === userId) && (sp.assignee !== "none" || !e.assigneeId)
    && (!q || [e.code, e.sessionRef, e.respondentRef, e.device, e.ip, e.surveyCode].some((v) => v.toLowerCase().includes(q)));
  const rows = (queue === "open" ? all.filter((e) => isOpen(e.status) && base(e)).sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || b.score - a.score || a.at.getTime() - b.at.getTime())
    : all.filter((e) => e.at >= start && base(e)).sort((a, b) => b.at.getTime() - a.at.getTime()));
  /* related events: same device, IP or respondent */
  const withRelated = rows.map((e) => ({ ...e, related: all.filter((x) => x.id !== e.id && (x.device === e.device || x.ip === e.ip || x.respondentRef === e.respondentRef)).sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, 6)
    .map((x) => ({ code: x.code, at: x.at, typeName: x.typeName, supplier: x.supplier, status: x.status, link: x.device === e.device ? "same device" : x.ip === e.ip ? "same IP" : "same respondent" })) }));

  const open = all.filter((e) => isOpen(e.status) && (!sup || e.supplierId === sup));
  const oldest = open.reduce<Date | null>((m, e) => (!m || e.at < m ? e.at : m), null);
  const mine = open.filter((e) => e.assigneeId === userId), hi = open.filter((e) => e.level === "Critical" || e.level === "High");
  const done = all.filter((e) => !isOpen(e.status) && !e.autoDecided && (e.reviewedAt ?? e.at) >= start && (!sup || e.supplierId === sup));
  const kpi = {
    open: open.length, unassigned: open.filter((e) => !e.assigneeId).length, oldest, mine: mine.length, mineHigh: mine.filter((e) => e.level === "Critical" || e.level === "High").length,
    high: hi.length, critical: hi.filter((e) => e.level === "Critical").length, done: done.length, confirmed: done.filter((e) => e.status === "Confirmed").length,
  };
  return {
    range, queue, rangeText: range === 1 ? "today" : `last ${range} days`, rows: withRelated, kpi,
    opts: { types: Object.entries(EVENT_TYPES).map(([value, t]) => ({ value, label: t.name })), suppliers: sups.map((s) => ({ value: String(s.id), label: s.name })) },
  };
}
