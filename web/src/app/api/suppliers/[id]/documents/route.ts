import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, supplierDocuments, suppliers } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { audit } from "@/lib/audit";
import { DOCUMENT_CATEGORIES, DOCUMENT_TYPES, MAX_DOCUMENT_BYTES, extOf } from "@/lib/documents";
import { DOCUMENT_ROOT } from "@/lib/document-storage";

const fail = (error: string, status = 400) => Response.json({ error }, { status });

/* Add Document: multipart upload (name, category, file). Route handler instead of a server action
   so files up to 10 MB are not cut off by the server-action body limit. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return fail("Sign in required", 401);
  if (!hasPermission(user.permissions, "suppliers", "write")) return fail("You do not have permission to add documents.", 403);
  const supplierId = Number((await params).id);
  const [s] = Number.isInteger(supplierId) ? await db.select({ id: suppliers.id }).from(suppliers).where(eq(suppliers.id, supplierId)) : [];
  if (!s) return fail("Supplier not found", 404);

  const fd = await req.formData();
  const name = String(fd.get("name") ?? "").trim();
  const category = String(fd.get("category") ?? "");
  const file = fd.get("file");
  if (!name || name.length > 160) return fail("Enter a document name (up to 160 characters).");
  if (!DOCUMENT_CATEGORIES.includes(category as (typeof DOCUMENT_CATEGORIES)[number])) return fail("Select a document type.");
  if (!(file instanceof File) || file.size === 0) return fail("Choose a file to upload.");
  if (file.size > MAX_DOCUMENT_BYTES) return fail("The file is larger than 10 MB.");
  const ext = extOf(file.name);
  const mime = DOCUMENT_TYPES[ext];
  if (!mime) return fail("Upload a PDF, Word, Excel, CSV, text or image file.");

  const dir = path.join(DOCUMENT_ROOT, String(supplierId));
  const stored = `${randomUUID()}.${ext}`;
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, stored), Buffer.from(await file.arrayBuffer()));
  const [res] = await db.insert(supplierDocuments).values({
    supplierId, name, category, fileName: file.name.slice(0, 200), mimeType: mime, sizeBytes: file.size,
    storagePath: `${supplierId}/${stored}`, uploadedById: user.id,
  }).$returningId();
  await audit(user.id, "updated", "supplier", supplierId, `added document “${name}” (${category})`);
  revalidatePath(`/suppliers/${supplierId}`);
  return Response.json({ id: res.id });
}
