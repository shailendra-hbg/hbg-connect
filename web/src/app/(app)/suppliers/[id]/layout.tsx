import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, suppliers, users } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { PageHeader } from "@/components/page-header";
import { ProfileHero } from "@/components/profile-hero";
import { TabsNav } from "@/components/tabs-nav";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

const STATUS_TONE = { active: "success", pending: "warning", inactive: "danger", suspended: "danger" } as const;

export default async function SupplierLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const user = await requirePermission("suppliers");
  const id = Number((await params).id);
  const [row] = Number.isInteger(id)
    ? await db.select({ s: suppliers, manager: users.name }).from(suppliers).leftJoin(users, eq(suppliers.supplyManagerId, users.id)).where(eq(suppliers.id, id))
    : [];
  if (!row) notFound();
  const { s, manager } = row;
  const markets = s.markets.split(/\s*,\s*/).filter(Boolean).length;
  const base = `/suppliers/${id}`;
  return (
    <>
      <PageHeader title="Supplier Details" card={false} crumbs={[{ label: "Supplier", href: "/suppliers" }, { label: s.code }]} />
      <ProfileHero
        name={s.name}
        status={<>
          <StatusBadge value={s.status} tone={STATUS_TONE[s.status as keyof typeof STATUS_TONE]} />
          <StatusBadge value={s.type} label={s.type} tone="blue" />
        </>}
        meta={[
          <><Icon name="fas fa-fingerprint" />{s.code}</>,
          <><Icon name="fas fa-globe" />{markets} {markets === 1 ? "Market" : "Markets"}</>,
          <><Icon name="fas fa-plug" />{s.integrationType}</>,
          ...(manager ? [<><Icon name="fas fa-user-tie" />{manager}</>] : []),
        ]}
        actions={<>
          <ButtonLink href={`${base}/performance`} variant="light" size="sm"><Icon name="fas fa-chart-line" /> Performance</ButtonLink>
          <ButtonLink href={`${base}/credentials`} variant="light" size="sm"><Icon name="fas fa-plug" /> API Configuration</ButtonLink>
          {hasPermission(user.permissions, "suppliers", "write") && (
            <ButtonLink href={`${base}/edit`} size="sm"><Icon name="far fa-edit" /> Edit Supplier</ButtonLink>
          )}
        </>}
      />
      <TabsNav tabs={[
        { label: "Overview", href: base },
        { label: "API Configuration", href: `${base}/credentials` },
        { label: "Feasibility", href: `${base}/feasibility` },
        { label: "Performance", href: `${base}/performance` },
        { label: "Activity", href: `${base}/activity` },
      ]} />
      {children}
    </>
  );
}
