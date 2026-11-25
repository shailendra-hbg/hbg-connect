import type { Metadata } from "next";
import { and, desc, eq, lt } from "drizzle-orm";
import { db, apiLogs, integrations, projects } from "@/db";
import { requirePermission } from "@/lib/auth";
import { clientOptions, userOptions } from "@/lib/lookups";
import { fmt, toDateInput } from "@/lib/utils";
import { updateProject } from "../../actions";
import { ProjectConfigForm, type SyncInfo } from "./project-config-form";

export const metadata: Metadata = { title: "Project Configuration" };

const list = (s: string | null) => (s ?? "").split(/\s*,\s*/).filter(Boolean);
const str = (v: number | null) => (v == null ? "" : String(v));

export default async function ProjectConfig({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("projects", "write");
  const id = Number((await params).id);
  const [[p], c, u] = await Promise.all([db.select().from(projects).where(eq(projects.id, id)), clientOptions(), userOptions()]);
  /* sync details come from the client's production integration (API projects only) */
  let sync: SyncInfo = null;
  if (p.source === "api") {
    const [int] = await db.select({ id: integrations.id, code: integrations.code, health: integrations.health }).from(integrations)
      .where(and(eq(integrations.clientId, p.clientId), eq(integrations.environment, "production"))).limit(1);
    if (int) {
      const [ok] = await db.select({ at: apiLogs.createdAt }).from(apiLogs).where(and(eq(apiLogs.integrationId, int.id), lt(apiLogs.statusCode, 400))).orderBy(desc(apiLogs.createdAt)).limit(1);
      sync = { integration: int.code, health: int.health, lastSync: ok ? fmt.ago(ok.at) : "Never" };
    }
  }
  return (
    <ProjectConfigForm action={updateProject.bind(null, id)} clients={c} users={u} sync={sync} project={{
      id, code: p.code, status: p.status, source: p.source, clientId: p.clientId, externalRef: p.externalRef ?? "", name: p.name, projectType: p.projectType ?? "",
      description: p.description ?? "", countries: list(p.country), languages: list(p.language), startDate: toDateInput(p.startDate), endDate: toDateInput(p.endDate),
      requiredCompletes: p.requiredCompletes, expectedIr: str(p.expectedIr), expectedLoi: str(p.expectedLoi), currency: p.currency, revenue: p.revenue,
      minTargetMargin: str(p.minTargetMargin), managerId: str(p.managerId), accountOwnerId: str(p.accountOwnerId), supplyOwnerId: str(p.supplyOwnerId),
      apiOwnerId: str(p.apiOwnerId), qualityOwnerId: str(p.qualityOwnerId),
      syncProject: p.syncProject, syncSurveys: p.syncSurveys, syncCommercial: p.syncCommercial, syncStatus: p.syncStatus,
    }} />
  );
}
