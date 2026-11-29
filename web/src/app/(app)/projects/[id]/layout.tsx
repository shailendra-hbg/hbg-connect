import { notFound } from "next/navigation";
import { count, eq } from "drizzle-orm";
import { ArrowLeft, Building2, ClipboardList, MapPin, Pencil, Plug } from "lucide-react";
import { db, projects, clients, surveys } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { PageHeader } from "@/components/page-header";
import { ProfileHero } from "@/components/profile-hero";
import { TabsNav } from "@/components/tabs-nav";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { CopyButtons } from "./copy-buttons";

export default async function ProjectLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const user = await requirePermission("projects");
  const id = Number((await params).id);
  const [row] = Number.isInteger(id) ? await db.select({ p: projects, client: clients.name }).from(projects).innerJoin(clients, eq(projects.clientId, clients.id)).where(eq(projects.id, id)) : [];
  if (!row) notFound();
  const [{ n }] = await db.select({ n: count() }).from(surveys).where(eq(surveys.projectId, id));
  const base = `/projects/${id}`;
  const canWrite = hasPermission(user.permissions, "projects", "write");
  return (
    <>
      <PageHeader title="Project Details" card={false} crumbs={[{ label: "Projects", href: "/projects" }, { label: row.p.code }]} />
      <ProfileHero
        name={row.p.name}
        status={<StatusBadge value={row.p.status} />}
        meta={[<><Building2 /> {row.client}</>, <><MapPin /> {row.p.country}</>, <><ClipboardList /> {n} Surveys</>, <><Plug /> {row.p.source === "api" ? "API Source" : "Manual"}</>]}
        actions={<>
          <ButtonLink href="/projects" variant="secondary"><ArrowLeft /> Project List</ButtonLink>
          {canWrite && <CopyButtons projectId={id} name={row.p.name} surveys={n} />}
          {canWrite && <ButtonLink href={`${base}/edit`}><Pencil /> Edit Project</ButtonLink>}
        </>}
      />
      <TabsNav tabs={[
        { label: "Overview & Surveys", href: base },
        { label: "Configuration", href: `${base}/edit` },
        { label: "Survey Setup", href: `${base}/surveys` },
        { label: "Supplier Allocation", href: `${base}/allocation` },
        { label: "Project Report", href: `${base}/report` },
      ]} />
      {children}
    </>
  );
}
