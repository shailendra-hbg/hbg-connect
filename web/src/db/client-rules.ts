/* PRD 11.5: redirect rules and quality requirements for each client. Adds the columns when missing and fills
   defaults where empty. Run standalone with: npx tsx src/db/client-rules.ts */

import { sql } from "drizzle-orm";
import type { MySql2Database } from "drizzle-orm/mysql2";
import { DEFAULT_QUALITY, defaultRedirects } from "../config/client-rules";

type Exec = Pick<MySql2Database, "execute">;
type Row = Record<string, unknown>;

export async function seedClientRules(db: Exec) {
  const [cols] = (await db.execute(sql`SHOW COLUMNS FROM clients LIKE 'redirect_rules'`)) as unknown as [Row[]];
  if (!cols.length) await db.execute(sql`ALTER TABLE clients ADD COLUMN redirect_rules TEXT NULL, ADD COLUMN quality_requirements TEXT NULL`);
  const [rows] = (await db.execute(sql`SELECT id, code, type FROM clients WHERE redirect_rules IS NULL OR quality_requirements IS NULL`)) as unknown as [Row[]];
  for (const [i, r] of rows.entries()) {
    const q = { ...DEFAULT_QUALITY, maxRejectionPct: [5, 3, 8, 5, 10][i % 5], minSupplierQuality: [80, 85, 75, 80, 70][i % 5], dedupeDays: [30, 60, 30, 90, 30][i % 5], blockVpn: i % 4 !== 3,
      restrictions: i % 3 === 0 ? "No river sample. No respondents under 18." : "" };
    await db.execute(sql`UPDATE clients SET redirect_rules = COALESCE(redirect_rules, ${JSON.stringify(defaultRedirects(String(r.code)))}),
      quality_requirements = COALESCE(quality_requirements, ${JSON.stringify(q)}) WHERE id = ${Number(r.id)}`);
  }
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("db/client-rules.ts")) {
  (async () => {
    (await import("./guard")).refuseInProduction("db/client-rules.ts");
    const { config } = await import("dotenv"); config({ path: ".env.local" }); config();
    const { drizzle } = await import("drizzle-orm/mysql2"); const mysql = (await import("mysql2/promise")).default;
    const conn = mysql.createPool({ uri: process.env.DATABASE_URL! });
    await seedClientRules(drizzle(conn)); await conn.end(); console.log("client rules ok");
  })();
}
