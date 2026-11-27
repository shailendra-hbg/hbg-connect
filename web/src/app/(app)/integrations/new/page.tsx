import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db, clients, integrations, suppliers, users } from "@/db";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { nextCode } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { AddIntegrationForm } from "./add-integration-form";

export const metadata: Metadata = { title: "Add Integration" };

export default async function AddIntegrationPage() {
  const user = await requirePermission("integrations");
  if (!canDo(user.permissions, "API.Integration.Create")) redirect("/forbidden");
  const [clientRows, supplierRows, owners, [last]] = await Promise.all([
    db.select({ id: clients.id, name: clients.name, code: clients.code }).from(clients).where(inArray(clients.status, ["active", "pending"])).orderBy(asc(clients.name)),
    db.select({ id: suppliers.id, name: suppliers.name, code: suppliers.code }).from(suppliers).where(inArray(suppliers.status, ["active", "pending"])).orderBy(asc(suppliers.name)),
    db.select({ id: users.id, name: users.name }).from(users).where(eq(users.status, "active")).orderBy(asc(users.name)),
    db.select({ id: integrations.id }).from(integrations).orderBy(desc(integrations.id)).limit(1),
  ]);
  return (
    <>
      <PageHeader title="Add API Integration" description="Configure a standardized HBG connection to an external demand or supply partner."
        crumbs={[{ label: "API Integrations", href: "/integrations" }, { label: "Add Integration" }]} />
      <AddIntegrationForm clients={clientRows} suppliers={supplierRows} owners={owners} nextCode={nextCode("INT", last?.id)} />
    </>
  );
}
