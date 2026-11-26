import "server-only";
import { desc } from "drizzle-orm";
import { headers } from "next/headers";
import { db, auditLogs } from "@/db";
import { GENESIS, entryHash } from "./audit-chain";

/** Writes an audit record, chained to the one before it (audit-logs.php Log Integrity).
    `change` keeps the before/after values of a configuration change. */
export async function audit(
  userId: number | null, action: string, entityType: string, entityId: number | null, summary: string,
  change?: { previous?: string | null; next?: string | null },
) {
  let ip: string | null = null;
  try { ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "127.0.0.1"; } catch { /* outside a request */ }
  const entry = {
    userId, action, entityType, entityId, summary: summary.slice(0, 500),
    previousValue: change?.previous?.slice(0, 300) ?? null, newValue: change?.next?.slice(0, 300) ?? null,
    createdAt: new Date(Math.floor(Date.now() / 1000) * 1000),
  };
  await db.transaction(async (tx) => {
    /* lock the newest entry so two writers cannot chain to the same one */
    const [last] = await tx.select({ hash: auditLogs.hash }).from(auditLogs).orderBy(desc(auditLogs.id)).limit(1).for("update");
    const prevHash = last?.hash ?? GENESIS;
    await tx.insert(auditLogs).values({ ...entry, ipAddress: ip, prevHash, hash: entryHash(prevHash, entry) });
  });
}
