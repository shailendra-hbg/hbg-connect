/* Tables owned by the API service, plus the InnovateMR integration row the admin app shows.
   Safe to run again: everything is CREATE IF NOT EXISTS / insert-if-missing. Run with: npm run db:migrate */

import { exec, pool, q } from "./pool.js";

export const INNOVATEMR_CODE = "INT-IMR-001";
export const OPNION_CODE = "INT-OPN-001";
export const RFG_CODE = "INT-RFG-001";
export const TOLUNA_CODE = "INT-TOL-001";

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

  /* one row per respondent sent to a partner survey; the token travels to the partner as trackId and comes back
     on their redirect and postback. Links the admin's Transactions (traffic_transactions) to the partner survey. */
  await exec(`CREATE TABLE IF NOT EXISTS partner_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY, token VARCHAR(40) NOT NULL, integration_id INT NOT NULL, partner_survey_id INT NOT NULL,
    transaction_id INT NOT NULL, decision_id INT NOT NULL, supplier_id INT NOT NULL, rid VARCHAR(80) NOT NULL, pid VARCHAR(40) NOT NULL,
    ip VARCHAR(45) NULL, status VARCHAR(20) NOT NULL DEFAULT 'in_survey', partner_status VARCHAR(10) NULL, revenue DECIMAL(10,2) NULL,
    supplier_cpi DECIMAL(10,2) NULL, created_at DATETIME NOT NULL, finished_at DATETIME NULL,
    UNIQUE KEY psn_token (token), KEY psn_pid (pid, partner_survey_id), KEY psn_created (created_at))`);

  /* where each supplier wants its respondents sent back, per outcome ({rid} is replaced) */
  if (!(await q("SHOW COLUMNS FROM suppliers LIKE 'redirect_urls'")).length)
    await exec("ALTER TABLE suppliers ADD COLUMN redirect_urls TEXT NULL");
  /* signed entry links: the supplier signs each link with this shared secret (HMAC-SHA256, &sig= last) */
  if (!(await q("SHOW COLUMNS FROM suppliers LIKE 'entry_secret'")).length)
    await exec("ALTER TABLE suppliers ADD COLUMN entry_secret VARCHAR(64) NULL, ADD COLUMN require_signed_entry TINYINT(1) NOT NULL DEFAULT 0");
  /* admin Live Test: a one-time ticket lets an admin walk a test respondent through the real flow.
     Test sessions earn and cost nothing and never reach the supplier. */
  await exec(`CREATE TABLE IF NOT EXISTS partner_test_tickets (
    id INT AUTO_INCREMENT PRIMARY KEY, ticket VARCHAR(40) NOT NULL, supplier_id INT NOT NULL, created_by INT NULL, profile VARCHAR(300) NULL,
    created_at DATETIME NOT NULL, expires_at DATETIME NOT NULL, used_at DATETIME NULL, session_ref VARCHAR(30) NULL, transaction_code VARCHAR(24) NULL,
    UNIQUE KEY ptt_ticket (ticket), KEY ptt_created (created_at))`);
  if (!(await q("SHOW COLUMNS FROM partner_sessions LIKE 'is_test'")).length)
    await exec("ALTER TABLE partner_sessions ADD COLUMN is_test TINYINT(1) NOT NULL DEFAULT 0");

  /* sessions can also go to HBG's own surveys (Supply API entry links), not only partner surveys */
  if (!(await q("SHOW COLUMNS FROM partner_sessions LIKE 'survey_id'")).length)
    await exec("ALTER TABLE partner_sessions ADD COLUMN survey_id INT NULL AFTER partner_survey_id, MODIFY integration_id INT NULL, MODIFY partner_survey_id INT NULL");

  /* the respondent profile sent on entry, so a complete can be counted against the right quotas */
  if (!(await q("SHOW COLUMNS FROM partner_sessions LIKE 'age'")).length)
    await exec("ALTER TABLE partner_sessions ADD COLUMN age INT NULL, ADD COLUMN gender VARCHAR(20) NULL, ADD COLUMN country VARCHAR(2) NULL, ADD COLUMN device VARCHAR(10) NULL");

  /* supplier postbacks: attempts so far, for retries */
  if (!(await q("SHOW COLUMNS FROM partner_sessions LIKE 'postback_attempts'")).length)
    await exec("ALTER TABLE partner_sessions ADD COLUMN postback_attempts INT NOT NULL DEFAULT 0, ADD COLUMN postback_next_at DATETIME NULL");
  if (!(await q("SHOW COLUMNS FROM partner_surveys LIKE 'country_code'")).length)
    await exec("ALTER TABLE partner_surveys ADD COLUMN country_code VARCHAR(2) NULL AFTER country");

  for (const p of PARTNER_ROWS) await ensurePartner(p);
}

const PARTNER_ROWS = [
  { code: INNOVATEMR_CODE, integration: "InnovateMR Supplier API", client: "InnovateMR", legal: "InnovateMR LLC", website: "https://www.innovatemr.com",
    docs: "https://developer.innovatemr.com/supplier-api-4846619f0", about: "Pulls InnovateMR survey inventory (surveys, targeting, quotas) and receives their status postbacks." },
  { code: OPNION_CODE, integration: "Opnion Supplier API", client: "Opnion", legal: "Opnion", website: "https://opnion.io",
    docs: "https://developer.opnion.io/", about: "Pulls Opnion survey inventory (surveys, qualifications, quotas); outcomes come back on signed redirects." },
  { code: RFG_CODE, integration: "Research For Good API", client: "Research For Good", legal: "Research For Good", website: "https://www.researchforgood.com",
    docs: "https://docs.researchforgood.com/RFGAPI/livealert/apidocs/index.html", about: "Pulls Research For Good projects (targeting, quotas, entry links); outcomes come back on signed redirects." },
  { code: TOLUNA_CODE, integration: "Toluna External Sample API", client: "Toluna", legal: "Toluna", website: "https://www.toluna.com",
    docs: "https://docs.integratedpanel.toluna.com/", about: "Pulls Toluna open quotas, registers respondents and gets their invite links; outcomes come back on redirects and notifications." },
];

/* A demand partner is the buyer of the work routed to its surveys, so it gets an integration and a client like Toluna
   or PureSpectrum: its completes then show under that client in Transactions, Client Billing and the client filters. */
async function ensurePartner(p: (typeof PARTNER_ROWS)[number]) {
  let [it] = await q<{ id: number; client_id: number | null }>("SELECT id, client_id FROM integrations WHERE code = ?", [p.code]);
  if (!it) {
    const r = await exec(
      `INSERT INTO integrations (code, name, type, environment, api_version, auth_type, status, health, lifecycle_stage,
        requests_per_minute, requests_per_hour, timeout_sec, description, documentation_url, created_at, updated_at)
       VALUES (?, ?, 'demand', 'sandbox', 'v1', 'API Key', 'testing', 'not monitored', 'sandbox', 60, 3000, 30, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())`,
      [p.code, p.integration, p.about, p.docs]);
    it = { id: r.insertId, client_id: null };
  }
  if (it.client_id) return;
  let [c] = await q<{ id: number }>("SELECT id FROM clients WHERE name = ?", [p.client]);
  if (!c) {
    const [{ n }] = await q<{ n: number }>("SELECT COALESCE(MAX(CAST(SUBSTRING(code, 4) AS UNSIGNED)), 0) + 1 AS n FROM clients WHERE code LIKE 'CL-%'");
    const r = await exec(`INSERT INTO clients (code, name, type, status, country, region, api_enabled, integration_type, api_health, industry, website, environment, currency, payment_terms, notes, created_at, updated_at)
      VALUES (?, ?, 'Sample Marketplace', 'active', 'United States', 'North America', 1, 'REST API', 'healthy', 'Market Research', ?, 'sandbox', 'USD', 'Net 30', ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())`,
      [`CL-${String(n).padStart(6, "0")}`, p.client, p.website, `Demand partner: surveys come from the ${p.integration} (${p.code}).`]);
    c = { id: r.insertId };
    const [{ m }] = await q<{ m: number }>("SELECT COALESCE(MAX(CAST(SUBSTRING(code, 5) AS UNSIGNED)), 0) + 1 AS m FROM organizations WHERE code LIKE 'ORG-%'");
    await exec(`INSERT INTO organizations (code, name, legal_name, type, country, status, created_at, client_id, client_type, currency, payment_terms, entity_id, website, api_connected, updated_at)
      VALUES (?, ?, ?, 'Client', 'United States', 'Active', UTC_TIMESTAMP(), ?, 'Sample marketplace', 'USD', 'Net 30', 1, ?, 1, UTC_TIMESTAMP())`,
      [`ORG-${String(m).padStart(4, "0")}`, p.client, p.legal, c.id, p.website]);
  }
  await exec("UPDATE integrations SET client_id = ? WHERE id = ?", [c.id, it.id]);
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
