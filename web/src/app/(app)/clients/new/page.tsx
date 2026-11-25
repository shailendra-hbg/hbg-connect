import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { userOptions } from "@/lib/lookups";
import { PageHeader } from "@/components/page-header";
import { ClientForm, CLIENT_DEFAULTS } from "../client-form";
import { createClient } from "../actions";

export const metadata: Metadata = { title: "Add Client" };

export default async function NewClientPage() {
  await requirePermission("clients", "write");
  const owners = await userOptions();
  return (
    <>
      <PageHeader title="Client Add" card={false} crumbs={[{ label: "Clients", href: "/clients" }, { label: "Client Add" }]} />
      <ClientForm mode="create" action={createClient} owners={owners} defaults={CLIENT_DEFAULTS} cancelHref="/clients" />
    </>
  );
}
