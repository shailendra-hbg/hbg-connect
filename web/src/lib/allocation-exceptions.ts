import "server-only";
import { desc, eq, inArray, or } from "drizzle-orm";
import { db, allocationExceptionEvents, allocationExceptions, clients, suppliers, surveys, users } from "@/db";
import { AEX_CATS, AEX_SEVS } from "@/config/allocation-exceptions";

/* allocation-exceptions.php: session exceptions (stuck, missing status, invalid redirect, unresolved transaction) and
   allocation exceptions, with session trace and activity. KPIs count every open exception, not just the filtered ones. */

type Sp = Record<string, string | undefined>;
const MIN = 60_000;

export async function loadAllocationExceptions(sp: Sp) {
  const [all, people, sups, live] = await Promise.all([
    db.select().from(allocationExceptions).orderBy(desc(allocationExceptions.raisedAt)),
    db.select({ id: users.id, name: users.name }).from(users),
    db.select({ id: suppliers.id, code: suppliers.code, name: suppliers.name }).from(suppliers).orderBy(suppliers.id),
    db.select({ id: surveys.id }).from(surveys).where(eq(surveys.status, "live")),
  ]);
  const sids = [...new Set([...all.map((x) => x.surveyId).filter((v): v is number => !!v), ...live.map((s) => s.id)])];
  const [svs, events] = await Promise.all([
    sids.length ? db.select({ id: surveys.id, code: surveys.code, name: surveys.name, loi: surveys.loi, cpi: surveys.cpi, ext: surveys.externalRef, client: clients.name })
      .from(surveys).leftJoin(clients, eq(clients.id, surveys.clientId)).where(inArray(surveys.id, sids)).orderBy(surveys.id) : [],
    all.length ? db.select().from(allocationExceptionEvents).where(or(inArray(allocationExceptionEvents.exceptionId, all.map((x) => x.id)))).orderBy(desc(allocationExceptionEvents.createdAt), desc(allocationExceptionEvents.id)) : [],
  ]);
  const person = new Map(people.map((p) => [p.id, p.name]));
  const sup = new Map(sups.map((s) => [s.id, s]));
  const sv = new Map(svs.map((s) => [s.id, s]));
  const now = Date.now();

  const rows = all.map((x) => {
    const s = x.surveyId ? sv.get(x.surveyId) : undefined, p = x.supplierId ? sup.get(x.supplierId) : undefined;
    const activity = events.filter((e) => e.exceptionId === x.id).map((e) => ({ at: e.createdAt, by: e.userId ? person.get(e.userId) ?? "Unknown" : "System", note: e.note }));
    const trace: { at: Date; text: string }[] = [];
    if (x.enteredAt && s) {
      const t = (m: number) => new Date(x.enteredAt!.getTime() + m * MIN);
      trace.push({ at: t(0), text: `Entry from ${p?.name ?? "supplier"} • ${x.country} • ${x.device} • ${x.respondentRef}` });
      trace.push({ at: t(0), text: "Security checks passed: fingerprint, duplicate and geo-IP" });
      trace.push({ at: t(1), text: `${x.attempt === 2 ? "First survey was quota full; fallback to " : "Routed to "}${s.code} (allocation ${p?.name ?? ""})` });
      trace.push({ at: t(1), text: `Redirected to ${s.client ?? "client"} survey ${s.ext ?? s.code}` });
      for (const [m, text] of x.trace ?? []) trace.push({ at: t(m), text });
    }
    return {
      id: x.id, code: x.code, category: x.category, scope: AEX_CATS[x.category]?.scope ?? "Allocation", severity: x.severity, title: x.title, message: x.message,
      surveyId: x.surveyId, survey: s ? `${s.code} • ${s.name}` : null, client: s?.client ?? null, clientRef: s?.ext ?? null, loi: s?.loi ?? null, cpi: s?.cpi ?? null,
      supplierId: x.supplierId, supplier: p?.name ?? null, supplierCode: p?.code ?? null,
      session: x.sessionRef, txn: x.txnRef, respondent: x.respondentRef, device: x.device, enteredAt: x.enteredAt,
      raisedAt: x.raisedAt, ageMin: Math.max(0, Math.round((now - x.raisedAt.getTime()) / MIN)), inSurveyMin: x.enteredAt ? Math.round((now - x.enteredAt.getTime()) / MIN) : null,
      owner: x.ownerId ? person.get(x.ownerId) ?? "Unassigned" : "Unassigned", status: x.status, finalStatus: x.finalStatus, decision: x.decision,
      resolvedBy: x.resolvedBy ? person.get(x.resolvedBy) ?? null : null, chasedBy: x.status === "Waiting on Client" ? activity[0]?.by ?? null : null,
      trace, activity,
    };
  });

  const act = rows.filter((x) => x.status !== "Resolved");
  const stuck = act.filter((x) => x.category === "Stuck session");
  const missing = act.filter((x) => x.category === "Missing status").length, invalid = act.filter((x) => x.category === "Invalid redirect").length;
  const txns = act.filter((x) => x.category === "Unresolved transaction");
  const kpi = {
    open: act.length, sessions: act.filter((x) => x.scope === "Session").length, allocations: act.filter((x) => x.scope === "Allocation").length,
    stuck: stuck.length, longest: Math.max(0, ...stuck.map((x) => x.inSurveyMin ?? 0)),
    status: missing + invalid, missing, invalid,
    txns: txns.length, unbooked: txns.reduce((t, x) => t + (x.cpi ?? 0), 0),
  };

  const q = sp.q?.trim().toLowerCase(), state = sp.state || "active";
  const list = rows.filter((x) =>
    (state === "all" || (state === "active" ? x.status !== "Resolved" : x.status === state)) &&
    (!sp.category || x.category === sp.category) && (!sp.survey || String(x.surveyId) === sp.survey) && (!sp.supplier || String(x.supplierId) === sp.supplier) &&
    (!q || [x.code, x.title, x.category, x.message, x.session, x.txn, x.respondent].some((v) => v?.toLowerCase().includes(q))))
    .sort((a, b) => (a.status === "Resolved" ? 4 : 0) + AEX_SEVS.indexOf(a.severity) - ((b.status === "Resolved" ? 4 : 0) + AEX_SEVS.indexOf(b.severity)) || b.raisedAt.getTime() - a.raisedAt.getTime());

  return { rows: list, kpi, surveys: svs.map((s) => ({ value: String(s.id), label: `${s.code} • ${s.name}` })), suppliers: sups.map((s) => ({ value: String(s.id), label: s.name })) };
}
