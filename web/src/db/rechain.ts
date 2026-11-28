/* npm run db:rechain: rebuild and verify the audit log hash chain (after editing audit_logs by hand). */
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as s from "./schema";
import { utcSessions } from "./utc";
import { rechain, verifyChain } from "../lib/audit-chain";

config({ path: ".env.local" });
config();

async function main() {
  const pool = utcSessions(mysql.createPool({ uri: process.env.DATABASE_URL! }));
  const db = drizzle(pool, { schema: s, mode: "default" });
  await rechain(db);
  console.log(await verifyChain(db));
  await pool.end();
}
main();
