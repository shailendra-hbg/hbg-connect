import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { userOptions } from "@/lib/lookups";
import { PageHeader } from "@/components/page-header";
import { SupplierForm, SUPPLIER_DEFAULTS } from "../supplier-form";
import { createSupplier } from "../actions";

export const metadata: Metadata = { title: "Add Supplier" };

export default async function NewSupplierPage() {
  await requirePermission("suppliers", "write");
  const managers = await userOptions();
  return (
    <>
      <PageHeader title="Add Supplier" card={false} crumbs={[{ label: "Supplier", href: "/suppliers" }, { label: "Add Supplier" }]} />
      <SupplierForm mode="create" action={createSupplier} managers={managers} defaults={SUPPLIER_DEFAULTS} cancelHref="/suppliers" />
    </>
  );
}
