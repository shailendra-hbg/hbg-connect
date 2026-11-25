import { readFile } from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import { db, supplierDocuments } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { DOCUMENT_ROOT } from "@/lib/document-storage";

/* Download a supplier document (any user who can read suppliers). */
export async function GET(_: Request, { params }: { params: Promise<{ docId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return new Response("Sign in required", { status: 401 });
  if (!hasPermission(user.permissions, "suppliers", "read")) return new Response("Forbidden", { status: 403 });
  const id = Number((await params).docId);
  const [doc] = Number.isInteger(id) ? await db.select().from(supplierDocuments).where(eq(supplierDocuments.id, id)) : [];
  if (!doc) return new Response("Not found", { status: 404 });

  const file = path.resolve(DOCUMENT_ROOT, doc.storagePath);
  if (!file.startsWith(DOCUMENT_ROOT + path.sep)) return new Response("Not found", { status: 404 });
  let body: Buffer;
  try { body = await readFile(file); } catch { return new Response("File is missing", { status: 404 }); }
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": doc.mimeType,
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(doc.fileName)}`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
