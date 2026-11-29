import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { db, projects, projectTemplates, users } from "@/db";
import { requirePermission } from "@/lib/auth";
import { clientOptions, userOptions } from "@/lib/lookups";
import { fmt } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { createProject } from "../actions";
import { ProjectCreateForm } from "./project-create-form";
import { TemplatesCard } from "./templates-card";

export const metadata: Metadata = { title: "Create Project" };

export default async function NewProjectPage() {
  await requirePermission("projects", "write");
  const [c, u, [last], tpl] = await Promise.all([clientOptions(), userOptions(), db.select({ id: projects.id }).from(projects).orderBy(desc(projects.id)).limit(1),
    db.select({ t: projectTemplates, by: users.name, source: projects.code }).from(projectTemplates).leftJoin(users, eq(users.id, projectTemplates.createdBy)).leftJoin(projects, eq(projects.id, projectTemplates.sourceProjectId)).orderBy(desc(projectTemplates.id))]);
  const nextCode = `PRJ-${new Date().getFullYear()}-${String((last?.id ?? 0) + 1).padStart(6, "0")}`;
  return (
    <>
      <PageHeader title="Create Project" card={false} crumbs={[{ label: "Projects", href: "/projects" }, { label: "Create Project" }]} />
      <TemplatesCard clients={c} users={u} templates={tpl.map(({ t, by, source }) => ({ id: t.id, name: t.name, description: t.description, surveys: t.surveys, source, by, at: fmt.date(t.createdAt) }))} />
      <ProjectCreateForm action={createProject} clients={c} users={u} nextCode={nextCode} />
    </>
  );
}
