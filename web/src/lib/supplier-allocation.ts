import "server-only";
import { desc, eq, ne } from "drizzle-orm";
import { db, allocationChanges, allocationPolicies, clients, suppliers, surveys, surveySuppliers, users } from "@/db";
import { policyStatus } from "@/config/allocation-policies";

/* supplier-allocation.php: one row per supplier per survey with CPI, margin, share, caps and progress.
   The margin floor is the survey's allocation policy (or the default policy). */

type Sp = Record<string, string | undefined>;
export const OPEN_STATUSES = ["live", "paused", "ready", "testing"];
export const allocRef = (id: number) => `AL-${String(id).padStart(5, "0")}`;
const iso = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : null);

export async function loadSupplierAllocation(sp: Sp) {
  const [rows, pols, people, changes] = await Promise.all([
    db.select({
      id: surveySuppliers.id, surveyId: surveySuppliers.surveyId, supplierId: surveySuppliers.supplierId, status: surveySuppliers.status, cpi: surveySuppliers.cpi, pct: surveySuppliers.allocationPct,
      cap: surveySuppliers.trafficCap, daily: surveySuppliers.dailyCap, priority: surveySuppliers.priority, quality: surveySuppliers.qualityThreshold, start: surveySuppliers.startDate, end: surveySuppliers.endDate,
      starts: surveySuppliers.entrants, completes: surveySuppliers.completes,
      code: surveys.code, survey: surveys.name, country: surveys.country, clientCpi: surveys.cpi, surveyStatus: surveys.status, required: surveys.requiredCompletes, policyId: surveys.allocationPolicyId,
      clientId: surveys.clientId, client: clients.name, supplier: suppliers.name, supCode: suppliers.code, supStatus: suppliers.status, supQuality: suppliers.qualityScore, supFraud: suppliers.fraudRate,
    }).from(surveySuppliers).innerJoin(surveys, eq(surveys.id, surveySuppliers.surveyId)).innerJoin(suppliers, eq(suppliers.id, surveySuppliers.supplierId)).leftJoin(clients, eq(clients.id, surveys.clientId))
      .orderBy(surveys.code, surveySuppliers.priority, suppliers.name),
    db.select().from(allocationPolicies).where(ne(allocationPolicies.status, "deleted")),
    db.select({ id: users.id, name: users.name }).from(users),
    db.select().from(allocationChanges).orderBy(desc(allocationChanges.createdAt), desc(allocationChanges.id)).limit(400),
  ]);
  const day = new Date().toISOString().slice(0, 10);
  const def = pols.find((p) => p.isDefault);
  const floorOf = (pid: number | null) => {
    const p = pid ? pols.find((x) => x.id === pid) : undefined;
    const use = p && policyStatus(p, day) === "Active" ? p : def;
    return { margin: use?.commercial.margin ?? 30, policy: use ? `${use.code} ${use.name}` : "No policy" };
  };
  const person = new Map(people.map((p) => [p.id, p.name]));
  const split = new Map<number, number>();
  for (const r of rows) if (r.status === "active") split.set(r.surveyId, (split.get(r.surveyId) ?? 0) + r.pct);
  const all = rows.map((r) => {
    const f = floorOf(r.policyId), margin = r.clientCpi ? Math.round(((r.clientCpi - r.cpi) / r.clientCpi) * 10000) / 100 : 0;
    return {
      ...r, ref: allocRef(r.id), client: r.client ?? "—", start: iso(r.start), end: iso(r.end), margin, floor: f.margin, policy: f.policy,
      capPct: r.cap ? (r.starts / r.cap) * 100 : null, split: split.get(r.surveyId) ?? 0,
      history: changes.filter((c) => c.allocationId === r.id).slice(0, 8).map((c) => ({ at: c.createdAt.toISOString(), field: c.field, from: c.previousValue, to: c.newValue, by: c.userId ? person.get(c.userId) ?? "—" : "System", reason: c.reason })),
    };
  });
  const q = sp.q?.trim().toLowerCase(), is = sp.issue;
  const list = all.filter((a) => {
    if (sp.supplier && String(a.supplierId) !== sp.supplier) return false;
    if (sp.client && String(a.clientId) !== sp.client) return false;
    if (sp.survey_status && a.surveyStatus !== sp.survey_status) return false;
    if (is === "active" || is === "paused") { if (a.status !== is) return false; }
    else if (is === "margin") { if (a.margin >= a.floor) return false; }
    else if (is === "cap") { if (a.capPct == null || a.capPct < 90) return false; }
    else if (is === "split") { if (a.split === 100) return false; }
    if (q && ![a.code, a.survey, a.client, a.supplier, a.supCode, a.ref].some((v) => v.toLowerCase().includes(q))) return false;
    return true;
  });
  const open = all.filter((a) => OPEN_STATUSES.includes(a.surveyStatus)), act = open.filter((a) => a.status === "active");
  const cost = all.reduce((t, a) => t + a.completes * a.cpi, 0), rev = all.reduce((t, a) => t + a.completes * a.clientCpi, 0);
  const kpi = {
    active: act.length, suppliers: new Set(act.map((a) => a.supplierId)).size, surveys: new Set(open.map((a) => a.surveyId)).size,
    belowMargin: open.filter((a) => a.margin < a.floor).length, caps: act.filter((a) => a.capPct != null && a.capPct >= 90).length,
    cost, rev, marginPct: rev ? ((rev - cost) / rev) * 100 : null,
  };
  /* By Supplier view: grouped from the filtered rows */
  const bySup = [...new Map(list.map((a) => [a.supplierId, a])).values()].map((s) => {
    const l = list.filter((a) => a.supplierId === s.supplierId);
    const c = l.reduce((t, a) => t + a.completes * a.cpi, 0), r = l.reduce((t, a) => t + a.completes * a.clientCpi, 0);
    return { id: s.supplierId, name: s.supplier, code: s.supCode, status: s.supStatus, quality: s.supQuality, fraud: s.supFraud, count: l.length, active: l.filter((a) => a.status === "active").length,
      completes: l.reduce((t, a) => t + a.completes, 0), margin: r ? ((r - c) / r) * 100 : null, surveys: l.map((a) => ({ code: a.code, pct: a.pct, status: a.status })) };
  }).sort((a, b) => a.id - b.id);
  const opts = {
    suppliers: [...new Map(all.map((a) => [a.supplierId, { value: String(a.supplierId), label: a.supplier }])).values()].sort((a, b) => Number(a.value) - Number(b.value)),
    clients: [...new Map(all.map((a) => [a.clientId, { value: String(a.clientId), label: a.client }])).values()].sort((a, b) => a.label.localeCompare(b.label)),
  };
  return { rows: list, all, kpi, bySup, opts };
}
