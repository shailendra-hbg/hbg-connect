import mysql from "mysql2/promise";
import { config } from "../config.js";

/** One pool for the service. Every session runs in UTC, like the admin app (web/src/db/utc.ts). */
export const pool = mysql.createPool({ uri: config.databaseUrl, connectionLimit: 10, timezone: "Z" });
(pool as unknown as { pool: { on: (e: "connection", cb: (c: { query: (q: string) => void }) => void) => void } }).pool.on("connection", (c) =>
  c.query("SET time_zone = '+00:00'"),
);

export type Row = Record<string, unknown>;

export async function q<T = Row>(sql: string, params: unknown[] = []): Promise<T[]> {
  const [rows] = await pool.query(sql, params);
  return rows as T[];
}

export async function exec(sql: string, params: unknown[] = []) {
  const [res] = await pool.query(sql, params);
  return res as mysql.ResultSetHeader;
}

/** UTC "YYYY-MM-DD HH:MM:SS" for DATETIME columns */
export const now = (d = new Date()) => d.toISOString().slice(0, 19).replace("T", " ");
