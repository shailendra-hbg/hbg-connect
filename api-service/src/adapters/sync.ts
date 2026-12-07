/* Inventory sync shared by all demand partners: list surveys, fetch each one's targeting and quotas, upsert into
   partner_surveys, close what is no longer allocated. One partner_sync_runs row per run. Each adapter maps its
   API into PartnerSurvey, using the targeting / quota shapes engine/routing.ts reads. */

import { exec, now, q } from "../db/pool.js";
import { integrationId } from "../db/migrate.js";
import { PartnerError } from "../lib/partner-http.js";
import type { PartnerMode } from "../config.js";

export type PartnerSurvey = {
  externalId: string; name: string; country: string; countryCode: string | null; language: string; device: string;
  cpi: number | null; loi: number; ir: number; targetN: number; remainingN: number; completes: number | null;
  entryLink: string; isQuota: boolean; raw: object;
  detail: () => Promise<{ targeting: unknown; quotas: unknown; raw?: object; entryLink?: string }>;
};
export type SyncResult = { runId: number; outcome: "success" | "partial" | "failed"; fetched: number; created: number; updated: number; closed: number; calls: number; error?: string };

const running = new Set<string>();

/** queuedRunId: a run the admin app queued with Sync Now; it is taken over instead of starting a new row */
export async function syncPartner(code: string, connect: (integrationId: number) => { mode: PartnerMode; calls: () => number; surveys: () => Promise<PartnerSurvey[]> }, queuedRunId?: number): Promise<SyncResult> {
  if (running.has(code)) throw new Error(`A sync for ${code} is already running`);
  const intId = await integrationId(code);
  const client = connect(intId);
  let runId = queuedRunId ?? 0;
  if (runId) await exec("UPDATE partner_sync_runs SET outcome='running', mode=?, started_at=? WHERE id=?", [client.mode, now(), runId]);
  else ({ insertId: runId } = await exec(
    "INSERT INTO partner_sync_runs (integration_id, kind, mode, started_at, outcome) VALUES (?, 'inventory', ?, ?, 'running')", [intId, client.mode, now()]));
  running.add(code);
  const res: SyncResult = { runId, outcome: "success", fetched: 0, created: 0, updated: 0, closed: 0, calls: 0 };
  const errors: string[] = [];
  try {
    const surveys = await client.surveys();
    res.fetched = surveys.length;
    const known = new Map((await q<{ external_id: string; status: string }>(
      "SELECT external_id, status FROM partner_surveys WHERE integration_id = ?", [intId])).map((r) => [r.external_id, r.status]));
    const ts = now();

    for (const s of surveys) {
      let detail: Awaited<ReturnType<PartnerSurvey["detail"]>> | null = null;
      try { detail = await s.detail(); }
      catch (e) { errors.push(`${s.externalId}: ${e instanceof Error ? e.message : e}`); } // one survey must not stop the rest
      const vals = [s.name, s.country, s.countryCode, s.language, s.device, s.cpi, s.loi, s.ir, s.targetN, s.remainingN, s.completes,
        detail?.entryLink ?? s.entryLink, s.isQuota ? 1 : 0, detail?.targeting ? JSON.stringify(detail.targeting) : null, detail?.quotas ? JSON.stringify(detail.quotas) : null,
        detail ? JSON.stringify({ ...s.raw, ...detail.raw }) : null];
      if (known.has(s.externalId)) {
        await exec(`UPDATE partner_surveys SET name=?, country=?, country_code=?, language=?, device=?, cpi=?, loi=?, ir=?, target_n=?, remaining_n=?, completes=?, entry_link=COALESCE(NULLIF(?, ''), entry_link), is_quota=?,
          targeting=COALESCE(?, targeting), quotas=COALESCE(?, quotas), raw=COALESCE(?, raw), status='live', closed_at=NULL, last_synced_at=? WHERE integration_id=? AND external_id=?`, [...vals, ts, intId, s.externalId]);
        res.updated++;
        known.delete(s.externalId);
      } else if (detail) { // a new survey without its targeting would be routed to anyone, so it waits for the next sync
        await exec(`INSERT INTO partner_surveys (name, country, country_code, language, device, cpi, loi, ir, target_n, remaining_n, completes, entry_link, is_quota, targeting, quotas, raw,
          status, first_seen_at, last_synced_at, integration_id, external_id) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?, 'live', ?, ?, ?, ?)`, [...vals, ts, ts, intId, s.externalId]);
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
    res.error = e instanceof PartnerError ? `${e.code}: ${e.message}` : e instanceof Error ? e.message : String(e);
  } finally {
    running.delete(code);
    res.calls = client.calls();
    await exec(`UPDATE partner_sync_runs SET finished_at=?, outcome=?, fetched=?, created=?, updated=?, closed=?, calls=?, error=? WHERE id=?`,
      [now(), res.outcome, res.fetched, res.created, res.updated, res.closed, res.calls, res.error?.slice(0, 500) ?? null, runId]);
    /* the admin's Integration List / Health screens read these */
    await exec("UPDATE integrations SET health=?, last_test_at=?, last_test_result=? WHERE id=?",
      [res.outcome === "failed" ? "down" : res.outcome === "partial" ? "degraded" : "healthy", now(), `Inventory sync ${res.outcome}: ${res.fetched} surveys`.slice(0, 300), intId]);
  }
  return res;
}
