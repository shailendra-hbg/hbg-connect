import { Fragment } from "react";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, surveys, clients, projects } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { SURVEY_TRANSITIONS } from "@/config/options";
import { SURVEY_COUNTRIES } from "@/config/survey-create";
import { StatusBadge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { SurveyHeader } from "./survey-header";

/* survey-details.php header: name + status, ID / client / project / market / source, and
   Back to Surveys, Clone, Change Status and Edit Configuration. Shared by the survey's sub-pages. */
export default async function SurveyLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const user = await requirePermission("surveys");
  const id = Number((await params).id);
  const [row] = Number.isInteger(id)
    ? await db.select({ s: surveys, client: clients.name, project: projects.name, projectCode: projects.code }).from(surveys)
      .innerJoin(clients, eq(surveys.clientId, clients.id)).innerJoin(projects, eq(surveys.projectId, projects.id)).where(eq(surveys.id, id))
    : [];
  if (!row) notFound();
  const s = row.s;
  const canWrite = hasPermission(user.permissions, "surveys", "write");
  const country = SURVEY_COUNTRIES.find((c) => c.code === s.country)?.name ?? s.country;
  return (
    <>
      <SurveyHeader id={id} code={s.code} name={s.name} status={<StatusBadge value={s.status} />} canWrite={canWrite} moves={SURVEY_TRANSITIONS[s.status] ?? []}
        meta={[
          <Fragment key="id"><Icon name="fas fa-fingerprint" /> {s.code}</Fragment>, <Fragment key="client"><Icon name="fas fa-user-tie" /> {row.client}</Fragment>,
          <Fragment key="project"><Icon name="fas fa-briefcase" /> {row.projectCode} · {row.project}</Fragment>, <Fragment key="market"><Icon name="fas fa-globe" /> {country} · {s.language}</Fragment>,
          <Fragment key="source"><Icon name={s.source === "api" ? "fas fa-cloud-download-alt" : "fas fa-pen"} /> {s.source === "api" ? "API" : "Manual"}</Fragment>,
        ]} />
      {children}
    </>
  );
}
