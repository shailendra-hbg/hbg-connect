/* PRD 11.8: the standard test cases for every integration. Live integrations passed all of them before UAT sign-off;
   integrations still in testing or UAT have some failed or not run. Run standalone with: npx tsx src/db/integration-tests.ts */

import { sql } from "drizzle-orm";
import type { MySql2Database } from "drizzle-orm/mysql2";
import { STANDARD_CASES } from "../config/integration-tests";

type Exec = Pick<MySql2Database, "execute">;
type Row = Record<string, unknown>;
const at = (base: Date, addMin: number) => new Date(base.getTime() + addMin * 6e4).toISOString().slice(0, 19).replace("T", " ");

/* code → [case codes that failed, case codes not run, actual status / response / evidence for the failures] */
const OPEN: Record<string, [string[], string[], Record<string, [number, string, string]>]> = {
  "INT-000004": [["QUOTA-01"], ["ERR-02"], { "QUOTA-01": [200, "quotas[] returned without the achieved field", "Sandbox log LOG-48211: response body attached to TKT-1031. Partner says achieved ships in v2.1."] }],
  "INT-000013": [["PB-03", "SEC-02"], ["PB-04", "SEC-01", "ERR-01"], { "PB-03": [404, "Supplier endpoint returned Not Found for status=quotafull", "Postback log PB-77310. Supplier has no quota full handler yet."], "SEC-02": [200, "Request from 203.0.113.50 was answered", "API log LOG-48390: IP allowlist not enforced in sandbox profile."] }],
  "INT-000015": [[], ["ERR-01"], {}],
};

export async function seedIntegrationTests(db: Exec) {
  await db.execute(sql`CREATE TABLE IF NOT EXISTS integration_test_cases (id INT AUTO_INCREMENT PRIMARY KEY, integration_id INT NOT NULL, code VARCHAR(20) NOT NULL, suite VARCHAR(40) NOT NULL,
    name VARCHAR(200) NOT NULL, method VARCHAR(8) NOT NULL, endpoint VARCHAR(300) NOT NULL, expected_status INT NOT NULL, expected_response VARCHAR(500) NOT NULL,
    priority VARCHAR(10) NOT NULL DEFAULT 'high', environment VARCHAR(12) NOT NULL DEFAULT 'sandbox', result VARCHAR(10) NOT NULL DEFAULT 'not_run', actual_status INT NULL,
    actual_response VARCHAR(1000) NULL, evidence VARCHAR(1000) NULL, run_by INT NULL, run_at DATETIME NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, KEY itc_integration (integration_id))`);
  await db.execute(sql`DELETE FROM integration_test_cases`);
  const [ints] = (await db.execute(sql`SELECT id, code, type, owner_id, uat_certified_at, created_at FROM integrations ORDER BY id`)) as unknown as [Row[]];
  for (const it of ints) {
    const code = String(it.code), [failed, notRun, actual] = OPEN[code] ?? [[], [], {}];
    const ran = it.uat_certified_at ? new Date(Date.parse(String(it.uat_certified_at instanceof Date ? it.uat_certified_at.toISOString().slice(0, 10) : it.uat_certified_at).slice(0, 10) + "T09:00:00Z") - 3 * 864e5) : new Date(Date.now() - 2 * 864e5);
    for (const [n, [c, suite, name, method, endpoint, exp, expResp, prio]] of STANDARD_CASES[it.type === "supply" ? "supply" : "demand"].entries()) {
      const res = failed.includes(c) ? "failed" : notRun.includes(c) ? "not_run" : "passed";
      const [aS, aR, ev] = actual[c] ?? (res === "passed" ? [exp, `As expected: ${expResp.charAt(0).toLowerCase()}${expResp.slice(1)}`, `Sandbox log LOG-${40000 + Number(it.id) * 97 + n}`] : [null, null, null]);
      await db.execute(sql`INSERT INTO integration_test_cases (integration_id, code, suite, name, method, endpoint, expected_status, expected_response, priority, result, actual_status, actual_response, evidence, run_by, run_at)
        VALUES (${Number(it.id)}, ${c}, ${suite}, ${name}, ${method}, ${endpoint}, ${exp}, ${expResp}, ${prio}, ${res}, ${aS}, ${aR}, ${ev}, ${res === "not_run" ? null : it.owner_id}, ${res === "not_run" ? null : at(ran, n * 7)})`);
    }
  }
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("db/integration-tests.ts")) {
  (async () => {
    (await import("./guard")).refuseInProduction("db/integration-tests.ts");
    const { config } = await import("dotenv"); config({ path: ".env.local" }); config();
    const mysql = (await import("mysql2/promise")).default; const { drizzle } = await import("drizzle-orm/mysql2"); const { utcSessions } = await import("./utc");
    const pool = utcSessions(mysql.createPool({ uri: process.env.DATABASE_URL! }));
    await seedIntegrationTests(drizzle(pool)); await pool.end(); console.log("integration tests ok");
  })();
}
