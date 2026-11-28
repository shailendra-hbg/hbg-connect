import "server-only";
import { and, asc, desc, eq, gte, ne, sql } from "drizzle-orm";
import { db, clients, routingEvents, routingRules, routingRuleVersions, suppliers, surveys, surveySuppliers, users } from "@/db";
import { EMPTY_SCOPE, actionText, condText, isGlobal, ruleStatus, today, type Names, type RuleCond } from "@/config/routing-rules";

/* routing-rules.php: rule list, summary, version history and the routing simulation */

type Sp = Record<string, string | undefined>;
const DAY = 86_400_000;

async function names() {
  const [c, s, v] = await Promise.all([
    db.select({ id: clients.id, name: clients.name }).from(clients).orderBy(clients.name),
    db.select({ id: suppliers.id, name: suppliers.name, quality: suppliers.qualityScore }).from(suppliers).orderBy(suppliers.id),
    db.select({ id: surveys.id, code: surveys.code, name: surveys.name, country: surveys.country, language: surveys.language }).from(surveys).orderBy(surveys.id),
  ]);
  const n: Names = {
    clients: Object.fromEntries(c.map((x) => [x.id, x.name])), suppliers: Object.fromEntries(s.map((x) => [x.id, x.name])), surveys: Object.fromEntries(v.map((x) => [x.id, x.code])),
  };
  return { n, clients: c, suppliers: s, surveys: v };
}

export async function loadRoutingRules(sp: Sp) {
  const [{ n, clients: cl, suppliers: su, surveys: sv }, rules, people] = await Promise.all([
    names(),
    db.select().from(routingRules).where(and(eq(routingRules.kind, "routing"), ne(routingRules.status, "deleted"))).orderBy(asc(routingRules.priority), asc(routingRules.id)),
    db.select({ id: users.id, name: users.name }).from(users),
  ]);
  const person = new Map(people.map((p) => [p.id, p.name]));
  const versions = rules.length ? await db.select().from(routingRuleVersions).orderBy(desc(routingRuleVersions.createdAt), desc(routingRuleVersions.id)) : [];
  const day = today();
  const all = rules.map((r) => {
    const scope = r.scope ?? EMPTY_SCOPE, conds = r.conds ?? [];
    return {
      id: r.id, code: r.code ?? `RR-${String(r.id).padStart(4, "0")}`, name: r.name, type: r.ruleType ?? "Eligibility", priority: r.priority, conds, settings: r.settings ?? {}, scope,
      startDate: r.startDate, endDate: r.endDate, active: r.status === "active", status: ruleStatus(r, day), version: r.version, by: r.updatedBy ? person.get(r.updatedBy) ?? "—" : "—", modified: r.updatedAt,
      history: versions.filter((v) => v.ruleId === r.id).map((v) => ({ version: v.version, by: v.userId ? person.get(v.userId) ?? "—" : "System", at: v.createdAt, change: v.changeText, note: v.note })),
    };
  });
  const sc = sp.scope ?? "";
  const q = sp.q?.trim().toLowerCase();
  const rows = all.filter((r) => {
    if (sp.type && r.type !== sp.type) return false;
    if (sp.status && r.status !== sp.status) return false;
    if (sc === "global" && !isGlobal(r.scope)) return false;
    if (sc.startsWith("client:")) { const v = sc.slice(7); if (!r.scope.clients.map(String).includes(v) && !r.conds.some((c) => c[0] === "client" && c[2] === v)) return false; }
    if (sc.startsWith("supplier:")) { const v = sc.slice(9); if (!r.scope.suppliers.map(String).includes(v) && !r.conds.some((c) => c[0] === "supplier" && c[2] === v)) return false; }
    if (q && ![r.code, r.name, r.type, ...r.conds.map((c) => condText(c, n)), actionText(r.type, r.settings, n)].some((t) => t.toLowerCase().includes(q))) return false;
    return true;
  });
  const by = (s: string) => all.filter((r) => r.status === s);
  const soonDay = new Date(Date.now() + 7 * DAY).toISOString().slice(0, 10);
  const sched = by("Scheduled").sort((a, b) => (a.startDate ?? "").localeCompare(b.startDate ?? ""));
  const kpi = {
    active: by("Active").length, off: by("Inactive").length, expired: by("Expired").length,
    exclusion: by("Active").filter((r) => r.type === "Exclusion").length,
    scheduled: sched.length, nextStart: sched[0]?.startDate ?? null,
    ending: by("Active").filter((r) => r.endDate && r.endDate <= soonDay).map((r) => r.code),
  };
  const opts = {
    countries: [...new Set(sv.map((s) => s.country))].sort(), languages: [...new Set(sv.map((s) => s.language))].sort(),
    clients: cl.map((c) => ({ value: String(c.id), label: c.name })), suppliers: su.map((s) => ({ value: String(s.id), label: s.name, quality: s.quality })),
    surveys: sv.map((s) => ({ value: String(s.id), label: `${s.code} • ${s.name}` })),
  };
  return { rows, all, kpi, names: n, opts };
}

export type SimProfile = { supplier: number; country: string; language: string; device: "D" | "M" | "T" };

/** Candidates: every survey. Active rules run in priority order; each survey keeps the first reason it was excluded.
    Remaining surveys are ranked by expected conversion × margin per complete, plus Priority boosts. */
export async function simulateRouting(p: SimProfile) {
  const [{ n }, rules, list, sup, allocs, [{ last }]] = await Promise.all([
    names(),
    db.select().from(routingRules).where(and(eq(routingRules.kind, "routing"), eq(routingRules.status, "active"))).orderBy(asc(routingRules.priority), asc(routingRules.id)),
    db.select({ id: surveys.id, code: surveys.code, name: surveys.name, clientId: surveys.clientId, client: clients.name, country: surveys.country, language: surveys.language, cpi: surveys.cpi, device: surveys.device, status: surveys.status, required: surveys.requiredCompletes, completes: surveys.completes, ir: surveys.ir })
      .from(surveys).leftJoin(clients, eq(clients.id, surveys.clientId)).orderBy(surveys.id),
    db.select().from(suppliers).where(eq(suppliers.id, p.supplier)),
    db.select({ surveyId: surveySuppliers.surveyId, cpi: surveySuppliers.cpi }).from(surveySuppliers).where(eq(surveySuppliers.supplierId, p.supplier)),
    db.select({ last: sql<Date | null>`MAX(${routingEvents.createdAt})` }).from(routingEvents),
  ]);
  const s0 = sup[0];
  if (!s0) throw new Error("Supplier not found.");
  const lastAt = last ? new Date(last) : new Date();
  const [{ hourly }] = await db.select({ hourly: sql<number>`COUNT(*)` }).from(routingEvents).where(and(eq(routingEvents.supplierId, p.supplier), gte(routingEvents.createdAt, new Date(lastAt.getTime() - 3_600_000))));
  const hour = Number(hourly);
  const allocCpi = new Map(allocs.map((a) => [a.surveyId, a.cpi]));
  const quality = s0.qualityScore, devName = { D: "Desktop", M: "Mobile", T: "Tablet" }[p.device];
  const day = today();
  const supports = (d: string) => d === "All devices" || (p.device === "D" && d === "Desktop only") || (p.device === "M" && d === "Mobile only");

  const cands = list.map((s) => {
    const supCpi = +(allocCpi.get(s.id) ?? Math.min(s0.defaultCpi, s.cpi * 0.8)).toFixed(2);
    const margin = s.cpi ? ((s.cpi - supCpi) / s.cpi) * 100 : 0, conversion = +(s.ir * 0.82).toFixed(1);
    return { id: s.id, code: s.code, name: s.name, clientId: s.clientId, client: s.client ?? "—", country: s.country, language: s.language, cpi: s.cpi, supCpi, margin, conversion,
      device: s.device, status: s.status, quota: Math.max(0, s.required - s.completes), out: "", boost: 0, base: +(conversion * (s.cpi - supCpi)).toFixed(1) };
  });
  type C = (typeof cands)[number];
  const cmp = (op: string, a: number, v: number) => (op === ">" ? a > v : op === "≥" ? a >= v : a <= v);
  const match = (c: RuleCond, s: C) => {
    const [f, op, v] = c;
    switch (f) {
      case "country": return op === "matches survey" ? p.country === s.country : op === "is" ? p.country === v : p.country !== v;
      case "language": return op === "matches survey" ? p.language === s.language : op === "is" ? p.language === v : p.language !== v;
      case "device": return op === "supported by survey" ? supports(s.device) : op === "is" ? devName === v : devName !== v;
      case "status": return op === "is" ? s.status === v : s.status !== v;
      case "client": return op === "is" ? String(s.clientId) === v : String(s.clientId) !== v;
      case "supplier": return op === "is" ? String(p.supplier) === v : String(p.supplier) !== v;
      case "quota": return cmp(op, s.quota, +v);
      case "quality": return cmp(op, quality, +v);
      case "margin": return cmp(op, s.margin, +v);
      case "conversion": return cmp(op, s.conversion, +v);
    }
    return true;
  };
  const active = rules.filter((r) => ruleStatus(r, day) === "Active");
  const plain = (c: RuleCond) => condText(c, n);
  const steps: { priority: number; name: string; type: string; result: "ok" | "out" | "skip"; text: string }[] = [];
  for (const r of active) {
    const type = r.ruleType ?? "", a = r.settings ?? {}, conds = r.conds ?? [], sc = r.scope ?? EMPTY_SCOPE;
    if (type === "Fallback") continue;
    const live = cands.filter((s) => !s.out && (!sc.clients.length || sc.clients.includes(s.clientId)) && (!sc.surveys.length || sc.surveys.includes(s.id)) && (!sc.suppliers.length || sc.suppliers.includes(p.supplier)));
    let hit = 0;
    const code = r.code ?? "";
    for (const s of live) {
      const miss = conds.filter((c) => !match(c, s)), all = !miss.length;
      if (type === "Eligibility" && !all) { s.out = `${code}: ${plain(miss[0])} (no)`; hit++; }
      else if (type === "Exclusion" && all) { s.out = `${code}: ${r.name}`; hit++; }
      else if (type === "Commercial" && all && s.margin < (a.margin ?? 0)) { s.out = `${code}: margin ${s.margin.toFixed(0)}% under ${a.margin}%`; hit++; }
      else if (type === "Quality" && all && quality < (a.quality ?? 0)) { s.out = `${code}: supplier quality ${quality} under ${a.quality}`; hit++; }
      else if (type === "Traffic Cap" && all && a.per === "hour" && hour >= (a.cap ?? 0)) { s.out = `${code}: hourly cap of ${a.cap} reached`; hit++; }
      else if (type === "Priority" && all) { s.boost += a.boost ?? 0; hit++; }
      else if (type === "Allocation" && all) hit++;
    }
    let res: [typeof steps[number]["result"], string];
    if (!live.length) res = ["skip", "not in scope"];
    else if (type === "Priority") res = [hit ? "ok" : "skip", hit ? `+${a.boost} to ${hit}` : "no match"];
    else if (type === "Allocation") res = ["skip", hit ? actionText(type, a, n) : "no match"];
    else if (type === "Traffic Cap") res = [hit ? "out" : "ok", hit ? `${hit} excluded` : conds.length && !live.some((s) => conds.every((c) => match(c, s))) ? "does not apply" : `${hour} of ${a.cap} this hour`];
    else res = [hit ? "out" : "ok", hit ? `${hit} excluded` : "all passed"];
    steps.push({ priority: r.priority, name: r.name, type, result: res[0], text: res[1] });
  }
  const left = cands.filter((s) => !s.out).sort((a, b) => b.base + b.boost - (a.base + a.boost));
  const fb = active.find((r) => r.ruleType === "Fallback");
  const winner = left[0] ?? null;
  return {
    winner: winner && { code: winner.code, name: winner.name, client: winner.client, score: +(winner.base + winner.boost).toFixed(1), supCpi: winner.supCpi, cpi: winner.cpi, margin: Math.round(winner.margin) },
    more: Math.max(0, left.length - 1),
    fallback: fb ? { priority: fb.priority, code: fb.code ?? "", name: fb.name, text: actionText("Fallback", fb.settings ?? {}, n) } : null,
    steps, hour, quality,
    surveys: [...left, ...cands.filter((s) => s.out)].map((s) => ({ code: s.code, name: s.name, client: s.client, market: `${s.country} • ${s.language}`, status: s.status, score: s.out ? null : +(s.base + s.boost).toFixed(1), boost: s.boost, out: s.out, selected: s === winner })),
  };
}
