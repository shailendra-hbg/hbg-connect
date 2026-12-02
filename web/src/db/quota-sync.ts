/* PRD 11.9: three days of hourly quota sync runs for the API surveys that are in field or about to launch, ending at
   the latest quota sync. Achieved counts are walked back from today's so each run's changes add up. A few runs fail;
   most recover on the next run, two are still open. Run standalone with: npx tsx src/db/quota-sync.ts */

import { sql } from "drizzle-orm";
import type { MySql2Database } from "drizzle-orm/mysql2";

type Exec = Pick<MySql2Database, "execute">;
type Row = Record<string, unknown>;
const fmt = (d: Date) => d.toISOString().slice(0, 19).replace("T", " ");
const HOURS = 72;
const ERRORS: [string, string][] = [
  ["TIMEOUT", "Partner quota endpoint did not answer within 30 s"],
  ["HTTP_503", "Partner returned 503 Service Unavailable"],
  ["MAPPING", "Unknown quota criteria in the partner response: region = NE-2"],
  ["VALIDATION", "Partner target is below the achieved count"],
  ["AUTH_EXPIRED", "Access token expired during the sync"],
];
/* survey code → [hours before the end, error index] of the failures that are still open */
const OPEN: Record<string, [number, number]> = { "SUR-000004": [0, 0], "SUR-000010": [2, 2] };

export async function seedQuotaSync(db: Exec) {
  await db.execute(sql`CREATE TABLE IF NOT EXISTS quota_sync_log (id INT AUTO_INCREMENT PRIMARY KEY, survey_id INT NOT NULL, integration_id INT NULL, run_at DATETIME NOT NULL,
    outcome VARCHAR(10) NOT NULL, quotas_checked INT NOT NULL DEFAULT 0, quotas_updated INT NOT NULL DEFAULT 0, changes TEXT NULL, error_code VARCHAR(30) NULL, error_message VARCHAR(300) NULL,
    ms INT NOT NULL DEFAULT 0, resolved_at DATETIME NULL, resolved_by INT NULL, resolution VARCHAR(300) NULL, retry_queued_at DATETIME NULL, KEY qsl_survey (survey_id, run_at), KEY qsl_run (run_at))`);
  await db.execute(sql`DELETE FROM quota_sync_log`);
  const [svs] = (await db.execute(sql`SELECT s.id, s.code, s.status, (SELECT i.id FROM integrations i WHERE i.client_id = s.client_id ORDER BY i.id LIMIT 1) AS integration_id
    FROM surveys s WHERE s.status IN ('live', 'paused', 'testing', 'ready') AND EXISTS (SELECT 1 FROM survey_quotas q WHERE q.survey_id = s.id AND q.source = 'API') ORDER BY s.id`)) as unknown as [Row[]];
  const [[{ last }]] = (await db.execute(sql`SELECT DATE_FORMAT(MAX(synced_at), '%Y-%m-%dT%H:%i:%sZ') AS last FROM survey_quotas WHERE source = 'API'`)) as unknown as [Row[]];
  const end = new Date(String(last));
  for (const [si, s] of svs.entries()) {
    const [qs] = (await db.execute(sql`SELECT id, name, target, achieved FROM survey_quotas WHERE survey_id = ${Number(s.id)} AND source = 'API' ORDER BY id`)) as unknown as [Row[]];
    const live = s.status === "live", open = OPEN[String(s.code)];
    /* achieved h hours before the end: about 1.5 completes an hour per cell on live surveys */
    const at = (q: Row, h: number) => (live ? Math.max(0, Number(q.achieved) - Math.floor(h * (1.2 + ((Number(q.id) * 7) % 5) / 10))) : Number(q.achieved));
    let lastOk = HOURS, pendingFail: number | null = null;
    for (let h = HOURS; h >= 0; h--) {
      const runAt = new Date(end.getTime() - h * 36e5 - (si * 7 % 50) * 6e4);
      const isOpen = !!open && h <= open[0], seedFail = !isOpen && h >= 4 && (h * 31 + si * 17) % 41 === 0;
      const ms = 400 + ((h * 13 + si * 29) % 900);
      if (isOpen || seedFail) {
        const [code, msg] = ERRORS[isOpen ? open[1] : (h + si) % ERRORS.length];
        await db.execute(sql`INSERT INTO quota_sync_log (survey_id, integration_id, run_at, outcome, quotas_checked, error_code, error_message, ms)
          VALUES (${Number(s.id)}, ${s.integration_id == null ? null : Number(s.integration_id)}, ${fmt(runAt)}, 'failed', ${qs.length}, ${code}, ${msg}, ${code === "TIMEOUT" ? 30000 : ms})`);
        if (!isOpen) pendingFail = h;
        continue;
      }
      const changes = qs.map((q) => ({ quota: String(q.name), from: at(q, lastOk), to: at(q, h), target: Number(q.target) })).filter((c) => c.from !== c.to);
      await db.execute(sql`INSERT INTO quota_sync_log (survey_id, integration_id, run_at, outcome, quotas_checked, quotas_updated, changes, ms)
        VALUES (${Number(s.id)}, ${s.integration_id == null ? null : Number(s.integration_id)}, ${fmt(runAt)}, 'success', ${qs.length}, ${changes.length}, ${changes.length ? JSON.stringify(changes) : null}, ${ms})`);
      /* a failure clears itself when the next run succeeds */
      if (pendingFail != null) {
        await db.execute(sql`UPDATE quota_sync_log SET resolved_at = ${fmt(runAt)}, resolution = 'Recovered on the next run' WHERE survey_id = ${Number(s.id)} AND outcome = 'failed' AND resolved_at IS NULL`);
        pendingFail = null;
      }
      lastOk = h;
    }
  }
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("db/quota-sync.ts")) {
  (async () => {
    (await import("./guard")).refuseInProduction("db/quota-sync.ts");
    const { config } = await import("dotenv"); config({ path: ".env.local" }); config();
    const mysql = (await import("mysql2/promise")).default; const { drizzle } = await import("drizzle-orm/mysql2"); const { utcSessions } = await import("./utc");
    const pool = utcSessions(mysql.createPool({ uri: process.env.DATABASE_URL! }));
    await seedQuotaSync(drizzle(pool)); await pool.end(); console.log("quota sync ok");
  })();
}
