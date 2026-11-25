import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { flat, type SP } from "@/lib/query";
import { PageHeader } from "@/components/page-header";
import { ActivityFeed } from "@/components/activity-feed";

export const metadata: Metadata = { title: "Client Activity" };

export default async function ClientsActivity({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("clients");
  return (
    <>
      <PageHeader title="Client Activity" description="Changes to clients, credentials and settings." crumbs={[{ label: "Clients", href: "/clients" }, { label: "Activity" }]} />
      <ActivityFeed entityTypes={["client"]} sp={flat(await searchParams)} />
    </>
  );
}
