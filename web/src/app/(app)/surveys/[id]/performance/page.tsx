import type { Metadata } from "next";
import { asc, eq } from "drizzle-orm";
import { db, suppliers, supplierPerformanceDaily as spd, surveys, surveySuppliers } from "@/db";
import { requirePermission } from "@/lib/auth";
import { toDateInput } from "@/lib/utils";
import { PerformanceView } from "./performance-view";

export const metadata: Metadata = { title: "Survey Performance" };

/* survey-performance.php: every day × supplier row of the survey; the page filters and totals them */
export default async function SurveyPerf({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("surveys");
  const id = Number((await params).id);
  const [[s], rows, allocs] = await Promise.all([
    db.select().from(surveys).where(eq(surveys.id, id)),
    db.select({ d: spd, name: suppliers.name, code: suppliers.code }).from(spd).innerJoin(suppliers, eq(spd.supplierId, suppliers.id)).where(eq(spd.surveyId, id)).orderBy(asc(spd.day)),
    db.select({ supplierId: surveySuppliers.supplierId, cpi: surveySuppliers.cpi }).from(surveySuppliers).where(eq(surveySuppliers.surveyId, id)),
  ]);
  return (
    <PerformanceView
      survey={{ id, code: s.code, name: s.name, cpi: s.cpi, ir: s.ir, loi: s.loi, required: s.requiredCompletes,
        start: s.startDate ? toDateInput(s.startDate) : null, end: s.endDate ? toDateInput(s.endDate) : null }}
      cpiOf={Object.fromEntries(allocs.map((a) => [a.supplierId, a.cpi]))}
      rows={rows.map(({ d, name, code }) => ({
        day: toDateInput(d.day), supplierId: d.supplierId, name, code, starts: d.starts, completes: d.completes, terminates: d.terminates, quotaFull: d.quotaFull,
        quality: d.securityTerms, reasons: [d.speeders, d.straightliners, d.duplicates, d.geoMismatch, d.fraud], loiMinutes: d.loiMinutes, cost: d.cost, revenue: d.revenue,
      }))}
    />
  );
}
