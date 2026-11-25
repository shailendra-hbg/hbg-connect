import type { Metadata } from "next";
import { and, desc, eq, gte, like, sql } from "drizzle-orm";
import { db, apiLogs, auditLogs, integrations, supplierPerformanceDaily as spd, surveys, users } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { CONFIG_READ_ONLY } from "@/config/survey-config";
import { QuotaView } from "./quota-view";
import { quotaStateOf } from "./state";

export const metadata: Metadata = { title: "Quota Management" };
const DAY = 86_400_000;

export default async function SurveyQuotas({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("surveys");
  const id = Number((await params).id);
  const [s] = await db.select().from(surveys).where(eq(surveys.id, id));
  const since = new Date(new Date().setHours(0, 0, 0, 0) - 6 * DAY);
  const [state, days, history, integration, errors] = await Promise.all([
    quotaStateOf(s),
    db.select({ day: spd.day, completes: sql<number>`sum(${spd.completes})` }).from(spd).where(and(eq(spd.surveyId, id), gte(spd.day, since))).groupBy(spd.day).orderBy(spd.day),
    /* Quota History: target, status and count changes from the survey's audit trail */
    db.select({ a: auditLogs, by: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id))
      .where(and(eq(auditLogs.entityType, "survey"), eq(auditLogs.entityId, id), like(auditLogs.summary, "%quota%"))).orderBy(desc(auditLogs.createdAt), desc(auditLogs.id)).limit(20),
    s.integrationId ? db.select({ name: integrations.name }).from(integrations).where(eq(integrations.id, s.integrationId)).then(([r]) => r?.name ?? null) : null,
    s.integrationId ? db.select().from(apiLogs).where(and(eq(apiLogs.integrationId, s.integrationId), gte(apiLogs.statusCode, 400), gte(apiLogs.createdAt, new Date(Date.now() - 7 * DAY)), like(apiLogs.endpoint, "%quota%")))
      .orderBy(desc(apiLogs.createdAt)).limit(5) : [],
  ]);
  return (
    <QuotaView
      survey={{ id, code: s.code, name: s.name, status: s.status, required: s.requiredCompletes, completes: s.completes, end: s.endDate?.toISOString() ?? null,
        api: s.source === "api", daysLeft: Math.max(1, Math.ceil(((s.endDate?.getTime() ?? 0) + DAY - 1000 - new Date().setHours(0, 0, 0, 0)) / DAY)), integration: integration ?? (s.source === "api" ? "Client API" : null), version: s.quotaVersion }}
      initial={{ quotas: state.quotas, settings: state.settings, caps: state.caps }}
      syncedAt={state.syncedAt?.toISOString() ?? null}
      days={days.map((d) => ({ label: new Date(d.day).toLocaleDateString("en-GB", { day: "numeric", month: "short" }), completes: Number(d.completes) }))}
      syncErrors={errors.map((e) => ({ at: e.createdAt.toISOString(), text: `${e.method} ${e.endpoint} returned ${e.statusCode}${e.errorType ? ` (${e.errorType})` : ""}.` }))}
      history={history.map((h) => ({ id: h.a.id, action: h.a.action, title: h.a.summary, by: h.by ?? "System", at: h.a.createdAt.toISOString(), previous: h.a.previousValue, next: h.a.newValue }))}
      canEdit={hasPermission(user.permissions, "surveys", "write") && !CONFIG_READ_ONLY.includes(s.status)}
    />
  );
}
