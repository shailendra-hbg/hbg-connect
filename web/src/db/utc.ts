import type { Pool } from "mysql2/promise";

/** Drizzle writes and reads DATETIME values as UTC, so every session also runs in UTC: then column defaults
    (CURRENT_TIMESTAMP) and NOW() in SQL agree with what the app writes, whatever the server's own time zone is. */
export function utcSessions<T extends Pool>(pool: T): T {
  (pool as unknown as { pool: { on: (e: "connection", cb: (c: { query: (q: string) => void }) => void) => void } }).pool.on("connection", (c) => c.query("SET time_zone = '+00:00'"));
  return pool;
}
