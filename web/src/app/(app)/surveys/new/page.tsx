import type { Metadata } from "next";
import { asc, desc, eq } from "drizzle-orm";
import { db, clients, integrations, projects, suppliers, surveys } from "@/db";
import { requirePermission } from "@/lib/auth";
import { flat, type SP } from "@/lib/query";
import { nextCode } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { CreateSurveyForm } from "./create-survey-form";

export const metadata: Metadata = { title: "Create Survey" };

const MODES = ["manual", "api", "clone", "template"] as const;

export default async function NewSurveyPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("surveys", "write");
  const sp = flat(await searchParams);
  const mode = MODES.find((m) => m === sp.mode) ?? "manual";
  const [clientRows, projectRows, supplierRows, integrationRows, surveyRows, [last]] = await Promise.all([
    db.select({ id: clients.id, name: clients.name, code: clients.code }).from(clients).orderBy(asc(clients.name)),
    db.select({ id: projects.id, name: projects.name, code: projects.code, clientId: projects.clientId }).from(projects).orderBy(desc(projects.id)),
    db.select({ id: suppliers.id, name: suppliers.name, code: suppliers.code, defaultCpi: suppliers.defaultCpi }).from(suppliers).where(eq(suppliers.status, "active")).orderBy(asc(suppliers.name)),
    db.select({ id: integrations.id, name: integrations.name, code: integrations.code, clientId: integrations.clientId }).from(integrations).where(eq(integrations.type, "demand")).orderBy(asc(integrations.name)),
    db.select({ id: surveys.id, name: surveys.name, code: surveys.code }).from(surveys).orderBy(desc(surveys.id)),
    db.select({ id: surveys.id }).from(surveys).orderBy(desc(surveys.id)).limit(1),
  ]);
  const projectId = Number(sp.projectId) || 0;
  const proj = projectRows.find((p) => p.id === projectId);
  return (
    <>
      <PageHeader title="Create Survey" description="Set up a survey manually, ingest it from a client API, clone an existing survey or start from a template."
        crumbs={[{ label: "Surveys", href: "/surveys" }, { label: "Create Survey" }]} />
      <CreateSurveyForm mode={mode} nextCode={nextCode("SUR", last?.id)} clients={clientRows} projects={projectRows} suppliers={supplierRows}
        integrations={integrationRows.map((i) => ({ id: i.id, label: `${i.name} · ${i.code}` }))} surveys={surveyRows}
        initialClient={proj ? String(proj.clientId) : ""} initialProject={proj ? String(proj.id) : ""}
        cloneFrom={mode === "clone" && surveyRows.some((s) => s.id === Number(sp.from)) ? sp.from! : ""} />
    </>
  );
}
