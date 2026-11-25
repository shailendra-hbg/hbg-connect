import type { Metadata } from "next";
import { and, desc, eq, like, or } from "drizzle-orm";
import { db, auditLogs, surveys, users } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { CONFIG_READ_ONLY } from "@/config/survey-config";
import { EligibilityView } from "./eligibility-view";
import { eligibilityStateOf } from "./state";

export const metadata: Metadata = { title: "Supplier Eligibility" };

export default async function SurveySuppliers({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("surveys");
  const id = Number((await params).id);
  const [s] = await db.select().from(surveys).where(eq(surveys.id, id));
  const [data, history] = await Promise.all([
    eligibilityStateOf(s),
    /* Allocation History: suppliers added, excluded, re-priced or re-allocated */
    db.select({ a: auditLogs, by: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id))
      .where(and(eq(auditLogs.entityType, "survey"), eq(auditLogs.entityId, id), or(like(auditLogs.summary, "%allocat%"), like(auditLogs.summary, "%supplier%"))))
      .orderBy(desc(auditLogs.createdAt), desc(auditLogs.id)).limit(20),
  ]);
  return (
    <EligibilityView
      survey={{ id, code: s.code, name: s.name, status: s.status, client: data.client, version: s.allocationVersion }}
      facts={data.facts} suppliers={data.suppliers} clientBlocks={data.clientBlocks} initial={data.state}
      history={history.map((h) => ({ id: h.a.id, title: h.a.summary, by: h.by ?? "System", at: h.a.createdAt.toISOString(), previous: h.a.previousValue, next: h.a.newValue }))}
      canEdit={hasPermission(user.permissions, "surveys", "write") && !CONFIG_READ_ONLY.includes(s.status)}
    />
  );
}
