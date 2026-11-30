/* Tables owned by the API service, plus the InnovateMR integration row the admin app shows.
   Safe to run again: everything is CREATE IF NOT EXISTS / insert-if-missing. Run with: npm run db:migrate */

import { exec, pool, q } from "./pool.js";

export const INNOVATEMR_CODE = "INT-IMR-001";

export async function migrate() {
  /* the partner's live survey inventory, one row per partner survey */
  await exec(`CREATE TABLE IF NOT EXISTS partner_surveys (
    id INT AUTO_INCREMENT PRIMARY KEY, integration_id INT NOT NULL, external_id VARCHAR(40) NOT NULL, name VARCHAR(200) NULL,
    country VARCHAR(60) NULL, language VARCHAR(40) NULL, device VARCHAR(30) NULL, cpi DECIMAL(10,2) NULL, loi INT NULL, ir INT NULL,
    target_n INT NULL, remaining_n INT NULL, completes INT NULL, entry_link VARCHAR(500) NULL, is_quota TINYINT(1) NOT NULL DEFAULT 0,
    targeting MEDIUMTEXT NULL, quotas MEDIUMTEXT NULL, status VARCHAR(12) NOT NULL DEFAULT 'live', raw MEDIUMTEXT NULL,
    first_seen_at DATETIME NOT NULL, last_synced_at DATETIME NOT NULL, closed_at DATETIME NULL,
    UNIQUE KEY ps_ext (integration_id, external_id), KEY ps_status (integration_id, status))`);

  /* one row per sync run, so the admin can see when inventory last refreshed and why it failed */
  await exec(`CREATE TABLE IF NOT EXISTS partner_sync_runs (
    id INT AUTO_INCREMENT PRIMARY KEY, integration_id INT NOT NULL, kind VARCHAR(20) NOT NULL, mode VARCHAR(12) NOT NULL,
    started_at DATETIME NOT NULL, finished_at DATETIME NULL, outcome VARCHAR(10) NOT NULL DEFAULT 'running',
    fetched INT NOT NULL DEFAULT 0, created INT NOT NULL DEFAULT 0, updated INT NOT NULL DEFAULT 0, closed INT NOT NULL DEFAULT 0,
    calls INT NOT NULL DEFAULT 0, error VARCHAR(500) NULL, KEY psr_int (integration_id, started_at))`);

  /* every status postback a partner fires at us; the token makes repeats harmless */
  await exec(`CREATE TABLE IF NOT EXISTS partner_postbacks (
    id INT AUTO_INCREMENT PRIMARY KEY, integration_id INT NOT NULL, token VARCHAR(80) NOT NULL, pid VARCHAR(80) NULL,
    partner_status VARCHAR(10) NULL, status VARCHAR(20) NOT NULL, revenue DECIMAL(10,2) NULL, external_survey_id VARCHAR(40) NULL,
    track_id VARCHAR(80) NULL, signature VARCHAR(12) NOT NULL, ip VARCHAR(45) NULL, query MEDIUMTEXT NULL,
    received_at DATETIME NOT NULL, repeats INT NOT NULL DEFAULT 0, last_received_at DATETIME NULL,
    UNIQUE KEY pp_token (integration_id, token), KEY pp_received (received_at))`);

  const [found] = await q<{ id: number }>("SELECT id FROM integrations WHERE code = ?", [INNOVATEMR_CODE]);
  if (!found) {
    await exec(
      `INSERT INTO integrations (code, name, type, environment, api_version, auth_type, base_url, sandbox_base_url, status, health, lifecycle_stage,
        requests_per_minute, requests_per_hour, timeout_sec, description, documentation_url, created_at, updated_at)
       VALUES (?, 'InnovateMR Supplier API', 'demand', 'sandbox', 'v1', 'API Key', NULL, NULL, 'testing', 'not monitored', 'sandbox',
        60, 3000, 30, 'Pulls InnovateMR survey inventory (surveys, targeting, quotas) and receives their status postbacks.',
        'https://developer.innovatemr.com/supplier-api-4846619f0', UTC_TIMESTAMP(), UTC_TIMESTAMP())`,
      [INNOVATEMR_CODE],
    );
  }
}

export async function integrationId(code: string): Promise<number> {
  const [r] = await q<{ id: number }>("SELECT id FROM integrations WHERE code = ?", [code]);
  if (!r) throw new Error(`Integration ${code} is missing. Run: npm run db:migrate`);
  return r.id;
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("db/migrate.ts")) {
  migrate()
    .then(() => console.log("migrate ok"))
    .catch((e) => { console.error(e); process.exitCode = 1; })
    .finally(() => pool.end());
}
