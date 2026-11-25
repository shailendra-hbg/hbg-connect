import "server-only";
import path from "node:path";

/* Supplier documents live outside public/ and are only served through a permission-checked route. */
export const DOCUMENT_ROOT = path.join(process.cwd(), "storage", "supplier-documents");
