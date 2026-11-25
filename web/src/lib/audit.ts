import "server-only";
import { db, auditLogs } from "@/db";

/** Writes an audit record. `change` keeps the before/after values of a configuration change. */
export async function audit(
  userId: number | null, action: string, entityType: string, entityId: number | null, summary: string,
  change?: { previous?: string | null; next?: string | null },
) {
  await db.insert(auditLogs).values({
    userId, action, entityType, entityId, summary: summary.slice(0, 500),
    previousValue: change?.previous?.slice(0, 300) ?? null, newValue: change?.next?.slice(0, 300) ?? null,
  });
}
