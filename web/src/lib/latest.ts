import { desc } from "drizzle-orm";
import type { AnyMySqlColumn, MySqlTable } from "drizzle-orm/mysql-core";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { requirePermission } from "@/lib/auth";
import type { ModuleKey } from "@/lib/permissions";

/**
 * Sidebar shortcuts such as "Client Details" or "Survey Configuration" have no record of their own in
 * the URL (the original linked to a sample ID). They open the most recently updated record instead,
 * or fall back to the list when there is none.
 */
export async function redirectToLatest(
  module: ModuleKey,
  table: MySqlTable & { id: AnyMySqlColumn; updatedAt: AnyMySqlColumn },
  to: (id: number) => string,
  fallback: string,
): Promise<never> {
  await requirePermission(module);
  const [row] = await db.select({ id: table.id }).from(table).orderBy(desc(table.updatedAt)).limit(1);
  redirect(row ? to(Number(row.id)) : fallback);
}
