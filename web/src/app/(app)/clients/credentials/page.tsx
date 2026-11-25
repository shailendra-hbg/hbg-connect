import type { Metadata } from "next";
import { db, clients } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { clientOptions } from "@/lib/lookups";
import { PageHeader } from "@/components/page-header";
import { CredentialsPanel } from "@/components/credentials-panel";

export const metadata: Metadata = { title: "Client API Credentials" };

export default async function AllClientCredentials() {
  const user = await requirePermission("clients");
  const [list, options] = await Promise.all([db.select({ id: clients.id, name: clients.name }).from(clients), clientOptions()]);
  return (
    <>
      <PageHeader title="API Credentials" description="API keys issued to demand partners across all clients." crumbs={[{ label: "Clients", href: "/clients" }, { label: "API Credentials" }]} />
      <CredentialsPanel ownerType="client" ownerNames={new Map(list.map((c) => [c.id, c.name]))} ownerOptions={options} canWrite={hasPermission(user.permissions, "clients", "write")} />
    </>
  );
}
