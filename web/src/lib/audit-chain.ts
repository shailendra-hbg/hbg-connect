/* audit-logs.php Log Integrity: each entry's hash covers the entry before it, so a changed or removed entry
   breaks the chain. No "server-only" so the seed can re-chain after its bulk insert. */
import { createHash } from "node:crypto";
import { asc, eq } from "drizzle-orm";
import { auditLogs } from "../db/schema";

export const GENESIS = "0000000000000000";
type Entry = { id: number; userId: number | null; action: string; entityType: string; entityId: number | null; summary: string; previousValue: string | null; newValue: string | null; createdAt: Date };

/** created_at is stored to the second, so the hash uses whole seconds */
export const entryHash = (prev: string, e: Omit<Entry, "id">) =>
  createHash("sha256").update(prev + JSON.stringify([e.userId, e.action, e.entityType, e.entityId, e.summary, e.previousValue, e.newValue, Math.floor(e.createdAt.getTime() / 1000)])).digest("hex").slice(0, 16);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = any;

/** walk the log oldest first; returns the first entry whose stored hash does not match */
export async function verifyChain(db: Db): Promise<{ ok: boolean; checked: number; last: string; brokenAt?: number }> {
  const rows: (Entry & { prevHash: string | null; hash: string | null })[] = await db.select().from(auditLogs).orderBy(asc(auditLogs.id));
  let prev = GENESIS;
  for (const r of rows) {
    if (r.prevHash !== prev || r.hash !== entryHash(prev, r)) return { ok: false, checked: rows.length, last: prev, brokenAt: r.id };
    prev = r.hash!;
  }
  return { ok: true, checked: rows.length, last: prev };
}

/** (re)build the chain from the first entry, e.g. after the seed's bulk insert */
export async function rechain(db: Db) {
  const rows: Entry[] = await db.select().from(auditLogs).orderBy(asc(auditLogs.id));
  let prev = GENESIS;
  for (const r of rows) {
    const hash = entryHash(prev, r);
    await db.update(auditLogs).set({ prevHash: prev, hash }).where(eq(auditLogs.id, r.id));
    prev = hash;
  }
}
