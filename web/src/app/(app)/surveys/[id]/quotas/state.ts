import "server-only";
import { asc, eq } from "drizzle-orm";
import { db, suppliers, surveys, surveyQuotas, surveySuppliers } from "@/db";
import { quotaSettingsOf, type QuotaRow, type QuotaSettings, type SupplierCap } from "@/config/quotas";

/** the saved quota setup in the shape the page edits (the Total quota is the survey's required completes) */
export async function quotaStateOf(s: typeof surveys.$inferSelect): Promise<{ quotas: QuotaRow[]; settings: QuotaSettings; caps: SupplierCap[]; syncedAt: Date | null }> {
  const [rows, caps] = await Promise.all([
    db.select().from(surveyQuotas).where(eq(surveyQuotas.surveyId, s.id)).orderBy(asc(surveyQuotas.id)),
    db.select({ id: surveySuppliers.id, code: suppliers.code, name: suppliers.name, pct: surveySuppliers.allocationPct, cap: surveySuppliers.maxCompletes, achieved: surveySuppliers.completes })
      .from(surveySuppliers).innerJoin(suppliers, eq(surveySuppliers.supplierId, suppliers.id)).where(eq(surveySuppliers.surveyId, s.id)).orderBy(asc(surveySuppliers.priority), asc(surveySuppliers.id)),
  ]);
  const quotas = rows.filter((q) => q.quotaType !== "Total");
  return {
    quotas: quotas.map((q) => ({
      id: String(q.id), name: q.name, type: q.quotaType, cond: q.criteria, target: q.target, achieved: q.achieved,
      flag: q.enforcement === "soft" ? "Soft" : "Hard", warn: q.warnPct, closed: q.status === "closed", source: q.source, extId: q.externalId,
    })),
    settings: quotaSettingsOf(s.quotaSettings, s.source === "api", s.requiredCompletes),
    caps,
    syncedAt: quotas.reduce<Date | null>((d, q) => (q.syncedAt && (!d || q.syncedAt > d) ? q.syncedAt : d), null),
  };
}
