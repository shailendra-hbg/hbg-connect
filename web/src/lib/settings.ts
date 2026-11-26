import "server-only";
import { inArray } from "drizzle-orm";
import { db, settings } from "@/db";
import { fieldOf } from "@/config/system-settings";

/** System Settings values (falling back to each field's default) */
export async function getSettings<K extends string>(keys: K[]): Promise<Record<K, string>> {
  const rows = await db.select().from(settings).where(inArray(settings.key, keys));
  return Object.fromEntries(keys.map((k) => [k, rows.find((r) => r.key === k)?.value ?? fieldOf(k)?.def ?? ""])) as Record<K, string>;
}
