import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { db, clients, routingRules, suppliers, surveys, surveySuppliers, surveySupplierExclusions, users } from "@/db";
import { DEVICE_TYPES, devicesOf } from "@/config/options";
import { allocationRulesOf, marketsOf, type EligibilityState, type SupplierInfo, type SurveyFacts } from "@/config/eligibility";
import { toDateInput } from "@/lib/utils";

/** everything supplier-eligibility.php edits, plus the facts the checks need */
export async function eligibilityStateOf(s: typeof surveys.$inferSelect) {
  const [supRows, allocRows, exclRows, [client], blockRows] = await Promise.all([
    db.select().from(suppliers).orderBy(asc(suppliers.code)),
    db.select().from(surveySuppliers).where(eq(surveySuppliers.surveyId, s.id)).orderBy(asc(surveySuppliers.priority), asc(surveySuppliers.id)),
    db.select({ x: surveySupplierExclusions, by: users.name }).from(surveySupplierExclusions).leftJoin(users, eq(surveySupplierExclusions.createdBy, users.id))
      .where(eq(surveySupplierExclusions.surveyId, s.id)),
    db.select({ name: clients.name }).from(clients).where(eq(clients.id, s.clientId)),
    /* client rules live in Routing & Allocation > Exclusion Rules ("client = <name>") */
    db.select().from(routingRules).where(and(eq(routingRules.kind, "exclusion"), eq(routingRules.status, "active"))),
  ]);
  const sups: SupplierInfo[] = supRows.map((x) => ({
    id: x.id, code: x.code, name: x.name, status: x.status, markets: marketsOf(x.markets), quality: x.qualityScore, fraud: x.fraudRate, cpi: x.defaultCpi,
    devices: DEVICE_TYPES.filter((d) => x[d.toLowerCase() as "desktop" | "mobile" | "tablet"]),
  }));
  const listed = (s.excludedSuppliers ?? "").split(",").map(Number).filter(Boolean);
  const state: EligibilityState = {
    alloc: allocRows.map((a) => ({
      id: String(a.id), supplierId: a.supplierId, status: a.status, cpi: a.cpi, pct: a.allocationPct, cap: a.trafficCap ?? "", daily: a.dailyCap || "",
      priority: a.priority, quality: a.qualityThreshold, start: a.startDate ? toDateInput(a.startDate) : "", end: a.endDate ? toDateInput(a.endDate) : "", starts: a.entrants, completes: a.completes,
    })),
    /* the id list on the survey (set at creation) plus the reasoned exclusions */
    excluded: [...new Set([...exclRows.map((r) => r.x.supplierId), ...listed])].map((sid) => {
      const r = exclRows.find((e) => e.x.supplierId === sid);
      return { supplierId: sid, reason: r?.x.reason ?? "Excluded when the survey was created", by: r?.by ?? "System", at: (r?.x.createdAt ?? s.createdAt).toISOString() };
    }),
    rules: allocationRulesOf(s.allocationRules),
  };
  const facts: SurveyFacts = { country: s.country, devices: devicesOf(s.device), cpi: s.cpi, ir: s.ir, required: s.requiredCompletes, completes: s.completes };
  const clientBlocks = blockRows.filter((r) => r.targetSupplierId && r.conditions.trim() === `client = ${client?.name}`).map((r) => ({ supplierId: r.targetSupplierId!, reason: r.action }));
  return { state, facts, suppliers: sups, clientBlocks, client: client?.name ?? "" };
}
