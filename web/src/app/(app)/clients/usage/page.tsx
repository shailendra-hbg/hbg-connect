import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { db, integrations } from "@/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { UsagePanel } from "@/components/usage-panel";

export const metadata: Metadata = { title: "Client API Usage" };

export default async function ClientsUsage() {
  await requirePermission("clients");
  const ints = await db.select({ id: integrations.id }).from(integrations).where(eq(integrations.type, "demand"));
  return (
    <>
      <PageHeader title="API Usage" description="Demand-side API traffic across all clients, last 14 days." crumbs={[{ label: "Clients", href: "/clients" }, { label: "API Usage" }]} />
      <UsagePanel integrationIds={ints.map((i) => i.id)} showBreakdown />
    </>
  );
}
