/* Shared supplier-allocation rules (survey_suppliers). Not a server action module. */

import { and, eq } from "drizzle-orm";
import { db, alerts, surveys, surveySuppliers } from "@/db";


/** Sum of active shares for a survey; raises an allocation_exception alert when it passes 100%. */
export async function checkAllocationTotal(userId: number, surveyId: number) {
  const rows = await db.select({ pct: surveySuppliers.allocationPct }).from(surveySuppliers).where(and(eq(surveySuppliers.surveyId, surveyId), eq(surveySuppliers.status, "active")));
  const total = rows.reduce((s, r) => s + r.pct, 0);
  if (total > 100) {
    const [sv] = await db.select({ code: surveys.code }).from(surveys).where(eq(surveys.id, surveyId));
    await db.insert(alerts).values({ severity: "medium", category: "allocation_exception", title: "Allocation exceeds 100%", message: `Survey ${sv?.code} supplier allocations total ${total}%.`, entityType: "survey", entityId: surveyId, ownerId: userId });
  }
  return total;
}
