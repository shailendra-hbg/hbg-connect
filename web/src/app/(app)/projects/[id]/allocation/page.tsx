import type { Metadata } from "next";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db, allocationChanges, projects, surveys, surveySuppliers, suppliers, users } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { Icon } from "@/components/ui/icon";
import { StatCard, StatGrid } from "@/components/stat-card";
import { fmt, toDateInput } from "@/lib/utils";
import { AllocationView, type AllocRow } from "./allocation-view";

export const metadata: Metadata = { title: "Supplier Allocation" };

/** completes still needed per day to finish by the survey end date */
function dailyNeed(remaining: number, end: Date | null) {
  if (remaining <= 0) return 0;
  const days = end ? Math.max(1, Math.ceil((end.getTime() - Date.now()) / 86400000)) : 1;
  return Math.ceil(remaining / days);
}

export default async function ProjectAllocation({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("projects");
  const id = Number((await params).id);
  const [[p], svs, supplierOpts] = await Promise.all([
    db.select({ code: projects.code }).from(projects).where(eq(projects.id, id)),
    db.select({ id: surveys.id, code: surveys.code, name: surveys.name, requiredCompletes: surveys.requiredCompletes, completes: surveys.completes, endDate: surveys.endDate })
      .from(surveys).where(eq(surveys.projectId, id)).orderBy(asc(surveys.code)),
    db.select({ id: suppliers.id, name: suppliers.name, status: suppliers.status, defaultCpi: suppliers.defaultCpi, threshold: suppliers.qualityThreshold }).from(suppliers).orderBy(asc(suppliers.name)),
  ]);
  const ids = svs.map((s) => s.id);
  const [allocs, changes] = ids.length ? await Promise.all([
    db.select({ a: surveySuppliers, supplier: suppliers.name, supplierCode: suppliers.code, supplierStatus: suppliers.status, quality: suppliers.qualityScore })
      .from(surveySuppliers).innerJoin(suppliers, eq(surveySuppliers.supplierId, suppliers.id))
      .where(inArray(surveySuppliers.surveyId, ids)).orderBy(asc(surveySuppliers.surveyId), asc(surveySuppliers.priority), desc(surveySuppliers.allocationPct)),
    db.select({ c: allocationChanges, supplier: suppliers.name, survey: surveys.code, by: users.name })
      .from(allocationChanges).innerJoin(suppliers, eq(allocationChanges.supplierId, suppliers.id)).innerJoin(surveys, eq(allocationChanges.surveyId, surveys.id))
      .leftJoin(users, eq(allocationChanges.userId, users.id))
      .where(inArray(allocationChanges.surveyId, ids)).orderBy(desc(allocationChanges.createdAt), desc(allocationChanges.id)),
  ]) : [[], []];

  const rows: AllocRow[] = allocs.map(({ a, ...s }) => ({
    id: a.id, surveyId: a.surveyId, supplierId: a.supplierId, supplier: s.supplier, supplierCode: s.supplierCode, supplierStatus: s.supplierStatus,
    quality: s.quality, status: a.status, cpi: a.cpi, allocationPct: a.allocationPct, priority: a.priority, dailyCap: a.dailyCap, maxCompletes: a.maxCompletes,
    qualityThreshold: a.qualityThreshold, startDate: toDateInput(a.startDate), endDate: toDateInput(a.endDate), notes: a.notes ?? "",
  }));
  const active = rows.filter((r) => r.status === "active");
  const warnings = rows.filter((r) => r.status === "restricted" || r.quality < r.qualityThreshold).length;
  const canWrite = hasPermission(user.permissions, "surveys", "write");

  return (
    <>
      <StatGrid>
        <StatCard label="Allocated Suppliers" value={fmt.num(new Set(rows.map((r) => r.supplierId)).size)} hint={`Across ${svs.length} project surveys`} hintTone="plain" icon={<Icon name="fas fa-users" />} />
        <StatCard label="Active Allocations" value={fmt.num(active.length)} hint="Currently eligible for traffic" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Daily Traffic Capacity" value={fmt.compact(active.reduce((t, r) => t + r.dailyCap, 0))} hint="Combined configured daily caps" hintTone="plain" icon={<Icon name="fas fa-tachometer-alt" />} />
        <StatCard label="Allocation Warnings" value={fmt.num(warnings)} hint="Quality / capacity restrictions" tone={warnings ? "warning" : "success"} icon={<Icon name="fas fa-exclamation-triangle" />} />
      </StatGrid>
      <AllocationView projectId={id} projectCode={p.code} canWrite={canWrite} rows={rows}
        surveys={svs.map((s) => ({ id: s.id, code: s.code, name: s.name, dailyNeed: dailyNeed(s.requiredCompletes - s.completes, s.endDate) }))}
        suppliers={supplierOpts.map((s) => ({ id: s.id, name: s.name, active: s.status === "active", defaultCpi: s.defaultCpi, threshold: s.threshold }))}
        changes={changes.map(({ c, ...x }) => ({ id: c.id, at: c.createdAt.toISOString(), supplier: x.supplier, survey: x.survey, field: c.field, previous: c.previousValue, next: c.newValue, by: x.by ?? "System", reason: c.reason ?? "" }))} />
    </>
  );
}
