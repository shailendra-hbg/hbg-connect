import "server-only";
import { asc, ne } from "drizzle-orm";
import { db, allocationPolicies, clients, suppliers, surveys, users } from "@/db";
import { METHODS, policyStatus, shares, type SupPerf } from "@/config/allocation-policies";

/* allocation-rules.php: policies, the surveys each one covers and the summary */

type Sp = Record<string, string | undefined>;

export async function loadAllocationPolicies(sp: Sp) {
  const [list, sups, svs, cls, people] = await Promise.all([
    db.select().from(allocationPolicies).where(ne(allocationPolicies.status, "deleted")).orderBy(asc(allocationPolicies.id)),
    db.select({ id: suppliers.id, name: suppliers.name, quality: suppliers.qualityScore, cpi: suppliers.defaultCpi, conv: suppliers.conversionPct }).from(suppliers).orderBy(suppliers.id),
    db.select({ id: surveys.id, code: surveys.code, name: surveys.name, country: surveys.country, clientId: surveys.clientId, policyId: surveys.allocationPolicyId }).from(surveys).orderBy(surveys.id),
    db.select({ id: clients.id, name: clients.name }).from(clients).orderBy(clients.name),
    db.select({ id: users.id, name: users.name }).from(users),
  ]);
  const sup: SupPerf = Object.fromEntries(sups.map((s) => [s.id, { name: s.name, quality: s.quality, cpi: s.cpi, conv: s.conv }]));
  const person = new Map(people.map((p) => [p.id, p.name]));
  const day = new Date().toISOString().slice(0, 10);
  const all = list.map((p) => ({
    id: p.id, code: p.code, name: p.name, method: p.method, isDefault: p.isDefault, splits: p.splits, perf: p.perf, commercial: p.commercial, pacing: p.pacing, scope: p.scope,
    startDate: p.startDate, endDate: p.endDate, active: p.status === "active", status: policyStatus(p, day), version: p.version, by: p.updatedBy ? person.get(p.updatedBy) ?? "—" : "—",
    surveys: svs.filter((s) => s.policyId === p.id).map((s) => s.id),
  }));
  const q = sp.q?.trim().toLowerCase();
  const rows = all.filter((p) => (!sp.method || p.method === sp.method) && (!sp.status || p.status === sp.status) &&
    (!q || [p.code, p.name, METHODS[p.method]?.label ?? "", ...shares(p, sup).map((x) => sup[x.sup]?.name ?? "")].some((t) => t.toLowerCase().includes(q))));
  const act = all.filter((p) => p.status === "Active");
  const covered = new Set(act.flatMap((p) => p.surveys));
  const def = all.find((p) => p.isDefault);
  const low = [...act].sort((a, b) => a.commercial.margin - b.commercial.margin)[0];
  const kpi = { active: act.length, other: all.length - act.length, covered: covered.size, total: svs.length, def: def ? { name: def.name, code: def.code, method: METHODS[def.method]?.label ?? def.method } : null, low: low ? { margin: low.commercial.margin, name: low.name } : null };
  return {
    rows, all, kpi, sup, clients: Object.fromEntries(cls.map((c) => [c.id, c.name])) as Record<string, string>,
    opts: {
      clients: cls.map((c) => ({ value: String(c.id), label: c.name })), countries: [...new Set(svs.map((s) => s.country))].sort(),
      surveys: svs.map((s) => ({ value: String(s.id), label: `${s.code} • ${s.name} (${s.country})`, country: s.country, clientId: s.clientId, policyId: s.policyId })),
      suppliers: sups.map((s) => ({ value: String(s.id), label: s.name })),
    },
  };
}
