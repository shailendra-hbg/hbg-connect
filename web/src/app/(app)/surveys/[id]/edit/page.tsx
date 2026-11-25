import type { Metadata } from "next";
import { desc, eq, sql } from "drizzle-orm";
import { db, clients, integrations, projects, surveys, surveyQualifications, surveyQuotas, surveySuppliers } from "@/db";
import { requirePermission } from "@/lib/auth";
import { ConfigForm } from "./config-form";
import { valuesOf } from "./values";

export const metadata: Metadata = { title: "Survey Configuration" };

const count = (t: typeof surveyQualifications | typeof surveyQuotas | typeof surveySuppliers, id: number) =>
  db.select({ n: sql<number>`count(*)` }).from(t).where(eq(t.surveyId, id)).then(([r]) => Number(r.n));

export default async function SurveyConfigPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("surveys", "write");
  const id = Number((await params).id);
  const [[row], quals, quotas, sups] = await Promise.all([
    db.select({ s: surveys, client: clients.name, integration: integrations.name }).from(surveys)
      .innerJoin(clients, eq(surveys.clientId, clients.id)).leftJoin(integrations, eq(surveys.integrationId, integrations.id)).where(eq(surveys.id, id)),
    count(surveyQualifications, id), count(surveyQuotas, id), count(surveySuppliers, id),
  ]);
  const s = row.s;
  const projectRows = await db.select({ id: projects.id, code: projects.code, name: projects.name }).from(projects).where(eq(projects.clientId, s.clientId)).orderBy(desc(projects.id));
  return (
    <ConfigForm
      survey={{ id, code: s.code, status: s.status, source: s.source, completes: s.completes, client: row.client, version: s.configVersion,
        integration: row.integration ?? `${row.client} API`, lastSynced: s.lastSyncedAt?.toISOString() ?? null }}
      initial={valuesOf(s)} projects={projectRows.map((p) => ({ value: String(p.id), label: `${p.code} · ${p.name}` }))}
      counts={{ quals, quotas, suppliers: sups }}
    />
  );
}
