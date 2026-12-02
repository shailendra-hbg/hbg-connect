import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import type { SupplierLinks } from "@/config/supplier-links";

type Row = Record<string, unknown>;

/** null until the API service has added its columns (npm run db:migrate in api-service/) */
export async function loadSupplierLinks(supplierId: number): Promise<SupplierLinks | null> {
  const [cols] = (await db.execute(sql`SHOW COLUMNS FROM suppliers LIKE 'entry_secret'`)) as unknown as [Row[]];
  if (!cols.length) return null;
  const [[r]] = (await db.execute(sql`SELECT redirect_urls, entry_secret, require_signed_entry FROM suppliers WHERE id = ${supplierId}`)) as unknown as [Row[]];
  if (!r) return null;
  let urls: Record<string, string> = {};
  try { urls = r.redirect_urls ? JSON.parse(String(r.redirect_urls)) : {}; } catch { /* unreadable: treat as empty */ }
  const { postback = "", ...redirects } = urls;
  return { redirects, postbackUrl: postback, requireSigned: Number(r.require_signed_entry) === 1, hasSecret: !!r.entry_secret };
}

/** where suppliers send respondents: the API service's public address */
export const apiPublicUrl = () => (process.env.API_PUBLIC_URL || "http://localhost:4000").replace(/\/$/, "");
