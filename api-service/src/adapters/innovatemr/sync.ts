/* Inventory sync (InnovateMR "Inventory Ingestion Flow"): allocated surveys → targeting → quotas (only when isQuota),
   upserted into partner_surveys. Surveys that drop out of the allocation are marked closed. One partner_sync_runs row per run. */

import { exec, now, q } from "../../db/pool.js";
import { INNOVATEMR_CODE, integrationId } from "../../db/migrate.js";
import { createImrClient, ImrError } from "./client.js";

export type SyncResult = { runId: number; outcome: "success" | "partial" | "failed"; fetched: number; created: number; updated: number; closed: number; calls: number; error?: string };

let running = false;

/** queuedRunId: a run the admin app queued with Sync Now; it is taken over instead of starting a new row */
export async function syncInnovateMR(queuedRunId?: number): Promise<SyncResult> {
  if (running) throw new Error("An InnovateMR sync is already running");
  const intId = await integrationId(INNOVATEMR_CODE);
  const client = createImrClient(intId);
  let runId = queuedRunId ?? 0;
  if (runId) await exec("UPDATE partner_sync_runs SET outcome='running', mode=?, started_at=? WHERE id=?", [client.mode, now(), runId]);
  else ({ insertId: runId } = await exec(
    "INSERT INTO partner_sync_runs (integration_id, kind, mode, started_at, outcome) VALUES (?, 'inventory', ?, ?, 'running')", [intId, client.mode, now()]));
  running = true;
  const res: SyncResult = { runId, outcome: "success", fetched: 0, created: 0, updated: 0, closed: 0, calls: 0 };
  const errors: string[] = [];
  try {
    const surveys = await client.allocatedSurveys();
    res.fetched = surveys.length;
    const known = new Map((await q<{ external_id: string; status: string }>(
      "SELECT external_id, status FROM partner_surveys WHERE integration_id = ?", [intId])).map((r) => [r.external_id, r.status]));
    const ts = now();

    for (const s of surveys) {
      let targeting: unknown = null, quotas: unknown = null;
      try {
        targeting = await client.targeting(s.surveyId);
        if (s.isQuota) quotas = await client.quotas(s.surveyId);
      } catch (e) {
        /* one survey's detail failing should not stop the rest of the inventory */
        errors.push(`${s.surveyId}: ${e instanceof Error ? e.message : e}`);
      }
      const ext = String(s.surveyId);
      const vals = [s.surveyName, s.Country, s.CountryCode?.slice(0, 2).toUpperCase() ?? null, s.Language, s.deviceType, Number(s.CPI) || null, s.LOI, s.IR, s.N, s.remainingN, s.numberOfCompletes ?? null,
        s.entryLink, s.isQuota ? 1 : 0, targeting ? JSON.stringify(targeting) : null, quotas ? JSON.stringify(quotas) : null, JSON.stringify(s)];
      if (known.has(ext)) {
        await exec(`UPDATE partner_surveys SET name=?, country=?, country_code=?, language=?, device=?, cpi=?, loi=?, ir=?, target_n=?, remaining_n=?, completes=?, entry_link=?, is_quota=?,
          targeting=COALESCE(?, targeting), quotas=COALESCE(?, quotas), raw=?, status='live', closed_at=NULL, last_synced_at=? WHERE integration_id=? AND external_id=?`, [...vals, ts, intId, ext]);
        res.updated++;
        known.delete(ext);
      } else {
        await exec(`INSERT INTO partner_surveys (name, country, country_code, language, device, cpi, loi, ir, target_n, remaining_n, completes, entry_link, is_quota, targeting, quotas, raw,
          status, first_seen_at, last_synced_at, integration_id, external_id) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?, 'live', ?, ?, ?, ?)`, [...vals, ts, ts, intId, ext]);
        res.created++;
      }
    }
    /* whatever is left was live before and is no longer allocated to us */
    const gone = [...known].filter(([, st]) => st === "live").map(([id]) => id);
    if (gone.length) {
      await exec("UPDATE partner_surveys SET status='closed', closed_at=? WHERE integration_id=? AND external_id IN (?)", [ts, intId, gone]);
      res.closed = gone.length;
    }
    if (errors.length) { res.outcome = "partial"; res.error = errors.slice(0, 5).join("; "); }
  } catch (e) {
    res.outcome = "failed";
    res.error = e instanceof ImrError ? `${e.code}: ${e.message}` : e instanceof Error ? e.message : String(e);
  } finally {
    running = false;
    res.calls = client.calls;
    await exec(`UPDATE partner_sync_runs SET finished_at=?, outcome=?, fetched=?, created=?, updated=?, closed=?, calls=?, error=? WHERE id=?`,
      [now(), res.outcome, res.fetched, res.created, res.updated, res.closed, res.calls, res.error?.slice(0, 500) ?? null, runId]);
    /* the admin's Integration List / Health screens read these */
    await exec("UPDATE integrations SET health=?, last_test_at=?, last_test_result=? WHERE id=?",
      [res.outcome === "failed" ? "down" : res.outcome === "partial" ? "degraded" : "healthy", now(), `Inventory sync ${res.outcome}: ${res.fetched} surveys`.slice(0, 300), intId]);
  }
  return res;
}
