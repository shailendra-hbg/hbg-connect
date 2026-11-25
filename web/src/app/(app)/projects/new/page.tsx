import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { db, projects } from "@/db";
import { requirePermission } from "@/lib/auth";
import { clientOptions, userOptions } from "@/lib/lookups";
import { PageHeader } from "@/components/page-header";
import { createProject } from "../actions";
import { ProjectCreateForm } from "./project-create-form";

export const metadata: Metadata = { title: "Create Project" };

export default async function NewProjectPage() {
  await requirePermission("projects", "write");
  const [c, u, [last]] = await Promise.all([clientOptions(), userOptions(), db.select({ id: projects.id }).from(projects).orderBy(desc(projects.id)).limit(1)]);
  const nextCode = `PRJ-${new Date().getFullYear()}-${String((last?.id ?? 0) + 1).padStart(6, "0")}`;
  return (
    <>
      <PageHeader title="Create Project" card={false} crumbs={[{ label: "Projects", href: "/projects" }, { label: "Create Project" }]} />
      <ProjectCreateForm action={createProject} clients={c} users={u} nextCode={nextCode} />
    </>
  );
}
