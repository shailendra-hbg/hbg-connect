import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db, suppliers } from "@/db";
import { requirePermission } from "@/lib/auth";
import { userOptions } from "@/lib/lookups";
import { SupplierForm } from "../../supplier-form";
import { updateSupplier } from "../../actions";

export default async function EditSupplierPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("suppliers", "write");
  const id = Number((await params).id);
  const [[s], managers] = await Promise.all([db.select().from(suppliers).where(eq(suppliers.id, id)), userOptions()]);
  if (!s) notFound();
  return <SupplierForm mode="edit" action={updateSupplier.bind(null, id)} managers={managers} defaults={{ ...s, qualProfile: undefined, redirectUrls: undefined, entrySecret: undefined, requireSignedEntry: undefined }} code={s.code} cancelHref={`/suppliers/${id}`} />;
}
