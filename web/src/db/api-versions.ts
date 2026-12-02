/* PRD 11.7: the partner API versions behind each integration. The current version is the integration's api_version;
   earlier versions are kept as history and some partners have released a newer one that is being migrated to.
   Run standalone with: npx tsx src/db/api-versions.ts */

import { sql } from "drizzle-orm";
import type { MySql2Database } from "drizzle-orm/mysql2";

type Exec = Pick<MySql2Database, "execute">;
type Row = Record<string, unknown>;
const day = (base: string, add: number) => new Date(Date.parse(`${base}T00:00:00Z`) + add * 864e5).toISOString().slice(0, 10);
const TODAY = new Date().toISOString().slice(0, 10);
const bump = (v: string, minor: number) => { const [a, b] = v.replace(/^v/, "").split(".").map(Number); const m = (b ?? 0) + minor; return m < 0 ? `v${a - 1}.${10 + m}` : `v${a}.${m}`; };

/* code: [current deprecated in days (sunset), upcoming version, migration due in days, migration status, changelog] */
const PLAN: Record<string, [number | null, string | null, number | null, string | null, string]> = {
  "INT-000001": [null, "v2.5", 45, "Not started", "v2.5 adds batch quota updates and a respondent status webhook."],
  "INT-000002": [null, null, null, null, ""],
  "INT-000003": [21, "v2.0", 14, "Testing", "v1.x is sunset by NorthStar on the date shown. v2.0 moves auth to OAuth2 and renames quota fields."],
  "INT-000005": [null, "v2.5", 60, "Not started", "Acme v2.5: new survey close reason codes."],
  "INT-000007": [null, "v2.3", -4, "In progress", "Toluna v2.3 adds the Reconciling status and changes the postback signature."],
  "INT-000010": [null, "v2.3", 30, "In progress", "SampleConnect v2.3: paging on project lists, larger rate limit."],
  "INT-000011": [40, "v2.0", 25, "Not started", "Audience Hub retires v1.9 with the date shown. v2.0 requires signed redirects."],
  "INT-000012": [9, "v1.1", 6, "Ready", "Mobile Pulse v1.1 changes the postback secret rotation."],
};

export async function seedApiVersions(db: Exec) {
  await db.execute(sql`CREATE TABLE IF NOT EXISTS integration_versions (id INT AUTO_INCREMENT PRIMARY KEY, integration_id INT NOT NULL, version VARCHAR(20) NOT NULL,
    stage VARCHAR(12) NOT NULL, released_on DATE NULL, deprecated_on DATE NULL, sunset_on DATE NULL, migration_due DATE NULL, migration_status VARCHAR(20) NULL,
    owner_id INT NULL, changelog VARCHAR(500) NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, KEY iv_integration (integration_id))`);
  await db.execute(sql`DELETE FROM integration_versions`);
  const [ints] = (await db.execute(sql`SELECT id, code, api_version, owner_id, created_at FROM integrations ORDER BY id`)) as unknown as [Row[]];
  for (const [i, it] of ints.entries()) {
    const code = String(it.code), cur = String(it.api_version), since = new Date(String(it.created_at)).toISOString().slice(0, 10), owner = it.owner_id == null ? null : Number(it.owner_id);
    const [depIn, next, dueIn, status, log] = PLAN[code] ?? [null, null, null, null, ""];
    const rows: Row[] = [];
    /* one or two earlier versions, replaced when this integration moved to the current one */
    for (let k = (i % 2) + 1; k >= 1; k--) {
      const v = bump(cur, -k); if (!/^v\d+\.\d+$/.test(v) || v === "v0.9") continue;
      rows.push({ version: v, stage: "previous", released_on: day(since, -300 * k), deprecated_on: day(since, -30 * (k - 1)), sunset_on: day(since, 90 - 60 * (k - 1)), migration_due: null, migration_status: null, changelog: null });
    }
    rows.push({ version: cur, stage: "current", released_on: day(since, -20), deprecated_on: depIn == null ? null : day(TODAY, -60), sunset_on: depIn == null ? null : day(TODAY, depIn), migration_due: null, migration_status: null, changelog: depIn == null ? null : "Deprecated by the partner." });
    if (next) rows.push({ version: next, stage: "upcoming", released_on: day(TODAY, -35 - i), deprecated_on: null, sunset_on: null, migration_due: day(TODAY, dueIn ?? 30), migration_status: status, changelog: log });
    for (const r of rows) await db.execute(sql`INSERT INTO integration_versions (integration_id, version, stage, released_on, deprecated_on, sunset_on, migration_due, migration_status, owner_id, changelog)
      VALUES (${Number(it.id)}, ${r.version}, ${r.stage}, ${r.released_on}, ${r.deprecated_on}, ${r.sunset_on}, ${r.migration_due}, ${r.migration_status}, ${owner}, ${r.changelog})`);
  }
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("db/api-versions.ts")) {
  (async () => {
    (await import("./guard")).refuseInProduction("db/api-versions.ts");
    const { config } = await import("dotenv"); config({ path: ".env.local" }); config();
    const mysql = (await import("mysql2/promise")).default; const { drizzle } = await import("drizzle-orm/mysql2"); const { utcSessions } = await import("./utc");
    const pool = utcSessions(mysql.createPool({ uri: process.env.DATABASE_URL! }));
    await seedApiVersions(drizzle(pool)); await pool.end(); console.log("api versions ok");
  })();
}
