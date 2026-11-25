import type { Metadata } from "next";
import { and, desc, eq } from "drizzle-orm";
import { db, auditLogs, supplierActivities, suppliers, users } from "@/db";
import { requirePermission } from "@/lib/auth";
import { SupplierActivityView, type Category, type SupplierEvent } from "./activity-view";

export const metadata: Metadata = { title: "Supplier Activity" };

const LIMIT = 1000;

/* user changes recorded in audit_logs → the activity categories of supplier-activity.php */
function fromAudit(action: string, summary: string): { category: Category; title: string; source?: string; severity?: SupplierEvent["severity"]; previous?: string; next?: string } {
  if (action === "created") return { category: "status", title: "Supplier created", next: "Active" };
  if (action === "status_changed") {
    const off = summary.startsWith("deactivated");
    return { category: "status", title: off ? "Supplier deactivated" : "Supplier activated", severity: off ? "warning" : "normal", previous: off ? "Active" : "Inactive", next: off ? "Inactive" : "Active" };
  }
  if (action === "rotated_credential") return { category: "api", title: "Credential reference rotated", source: "Secure Credential Service" };
  if (action === "viewed_credentials") return { category: "api", title: "Credentials viewed", source: "Secure Credential Service" };
  if (action === "tested") return { category: "api", title: "Integration test run" };
  if (action === "feasibility_requested") return { category: "allocation", title: "Feasibility requested" };
  if (/integration|endpoint|IP whitelist/i.test(summary)) return { category: "api", title: "API configuration updated" };
  if (/document/i.test(summary)) return { category: "note", title: "Document added" };
  if (/notes/i.test(summary)) return { category: "note", title: "Notes updated" };
  return { category: "status", title: "Supplier profile updated" };
}

export default async function SupplierActivity({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("suppliers");
  const id = Number((await params).id);

  const [[s], acts, audits] = await Promise.all([
    db.select({ code: suppliers.code, status: suppliers.status, createdAt: suppliers.createdAt }).from(suppliers).where(eq(suppliers.id, id)),
    db.select().from(supplierActivities).where(eq(supplierActivities.supplierId, id)).orderBy(desc(supplierActivities.createdAt)).limit(LIMIT),
    db.select({ a: auditLogs, by: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id))
      .where(and(eq(auditLogs.entityType, "supplier"), eq(auditLogs.entityId, id))).orderBy(desc(auditLogs.createdAt)).limit(LIMIT),
  ]);

  const events: SupplierEvent[] = [
    ...acts.map((e): SupplierEvent => ({
      key: `sa-${e.id}`, category: e.category as Category, actorType: e.actorType as SupplierEvent["actorType"], actor: e.actorName,
      severity: e.severity as SupplierEvent["severity"], title: e.title, description: e.description, reference: e.reference, referenceLabel: e.referenceLabel,
      previous: e.previousValue, next: e.newValue, source: e.source, correlation: e.correlationId, itemStatus: e.itemStatus, priority: e.priority, at: e.createdAt.toISOString(),
    })),
    ...audits.map(({ a, by }): SupplierEvent => {
      const m = fromAudit(a.action, a.summary);
      return {
        key: `audit-${a.id}`, category: m.category, actorType: "user", actor: by ?? "System", severity: m.severity ?? "normal", title: m.title,
        description: `${by ?? "System"} ${a.summary}.`, reference: s.code, referenceLabel: "Supplier",
        previous: a.previousValue ?? m.previous ?? null, next: a.newValue ?? m.next ?? null, source: m.source ?? "Web UI",
        correlation: `COR-A${a.id.toString(16).toUpperCase().padStart(5, "0")}`, itemStatus: null, priority: null, at: a.createdAt.toISOString(),
      };
    }),
  ].sort((x, y) => y.at.localeCompare(x.at));

  const created = audits.find(({ a }) => a.action === "created");
  return <SupplierActivityView events={events} info={{ code: s.code, status: s.status, created: s.createdAt.toISOString(), createdBy: created?.by ?? "System Admin" }} />;
}
