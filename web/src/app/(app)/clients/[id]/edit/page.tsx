import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db, clients } from "@/db";
import { requirePermission } from "@/lib/auth";
import { userOptions } from "@/lib/lookups";
import { ClientForm } from "../../client-form";
import { updateClient } from "../../actions";

export default async function EditClientPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("clients", "write");
  const id = Number((await params).id);
  const [[c], owners] = await Promise.all([db.select().from(clients).where(eq(clients.id, id)), userOptions()]);
  if (!c) notFound();
  // only form fields go to the browser: no timestamps, IP notes or the webhook secret hash
  const { createdAt: _c, updatedAt: _u, ipNotes: _n, webhookSecretHash: _h, webhookSecretRotatedAt: _r, qualMap: _q, redirectRules: _rr, qualityRequirements: _qr, ...values } = c;
  void _c; void _u; void _n; void _h; void _r; void _q; void _rr; void _qr;
  return <ClientForm mode="edit" action={updateClient.bind(null, id)} owners={owners} defaults={values} code={c.code} cancelHref={`/clients/${id}`} />;
}
