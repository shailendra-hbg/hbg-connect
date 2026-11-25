import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, clients } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { ENVIRONMENT_LABELS } from "@/config/options";
import { PageHeader } from "@/components/page-header";
import { ProfileHero } from "@/components/profile-hero";
import { TabsNav } from "@/components/tabs-nav";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

const STATUS_TONE = { active: "success", pending: "warning", inactive: "danger", suspended: "danger" } as const;

export default async function ClientLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const user = await requirePermission("clients");
  const id = Number((await params).id);
  const [c] = Number.isInteger(id) ? await db.select().from(clients).where(eq(clients.id, id)) : [];
  if (!c) notFound();
  const base = `/clients/${id}`;
  return (
    <>
      <PageHeader title="Client Details" card={false} crumbs={[{ label: "Clients", href: "/clients" }, { label: c.code }]} />
      <ProfileHero
        name={c.name}
        status={<StatusBadge value={c.status} tone={STATUS_TONE[c.status as keyof typeof STATUS_TONE]} />}
        meta={[
          <><Icon name="far fa-building" />{c.industry ?? c.type}</>,
          <><Icon name="fas fa-fingerprint" />{c.code}</>,
          <><Icon name="fas fa-globe" />{ENVIRONMENT_LABELS[c.environment] ?? c.environment}</>,
        ]}
        actions={<>
          <ButtonLink href={`${base}/usage`} variant="light" size="sm"><Icon name="fas fa-chart-line" /> API Usage</ButtonLink>
          <ButtonLink href={`${base}/credentials`} variant="light" size="sm"><Icon name="fas fa-key" /> Credentials</ButtonLink>
          {hasPermission(user.permissions, "clients", "write") && (
            <ButtonLink href={`${base}/edit`} size="sm" className="rounded-[7px]"><Icon name="far fa-edit" /> Edit Client</ButtonLink>
          )}
        </>}
      />
      <TabsNav tabs={[
        { label: "Overview", href: base },
        { label: "API Credentials", href: `${base}/credentials` },
        { label: "API Usage", href: `${base}/usage` },
        { label: "Activity", href: `${base}/activity` },
      ]} />
      {children}
    </>
  );
}
