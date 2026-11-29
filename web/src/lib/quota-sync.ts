import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { utcOf } from "@/lib/db-time";

/* PRD 11.9 quota sync: runs of the partner quota sync per survey, what each run changed, and errors that are still
   open (the latest runs of a survey failed) or were resolved. */

type Row = Record<string, string | number | null | Date>;
const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];
export type QuotaChange = { quota: string; from: number; to: number; target: number };
const d = utcOf;
const parse = (v: unknown): QuotaChange[] => { try { return v ? JSON.parse(String(v)) : []; } catch { return []; } };

export async function loadQuotaSync(sp: Record<string, string | undefined>) {
  const survey = sp.sync_survey ? Number(sp.sync_survey) : null, all = sp.sync_runs === "all";
  const [kpi, open, resolved, history, surveys] = await Promise.all([
    run(sql`SELECT COUNT(*) AS runs, SUM(outcome = 'success') AS ok, SUM(quotas_updated) AS updates, AVG(ms) AS ms, MAX(run_at) AS last, COUNT(DISTINCT survey_id) AS surveys FROM quota_sync_log`),
    run(sql`SELECT l.survey_id, s.code, s.name, i.name AS integration, COUNT(*) AS fails, MIN(l.run_at) AS since, MAX(l.run_at) AS latest, MAX(l.retry_queued_at) AS retry,
      SUBSTRING_INDEX(GROUP_CONCAT(l.error_code ORDER BY l.run_at DESC), ',', 1) AS err_code, SUBSTRING_INDEX(GROUP_CONCAT(l.error_message ORDER BY l.run_at DESC SEPARATOR '|'), '|', 1) AS message
      FROM quota_sync_log l JOIN surveys s ON s.id = l.survey_id LEFT JOIN integrations i ON i.id = l.integration_id
      WHERE l.outcome = 'failed' AND l.resolved_at IS NULL GROUP BY l.survey_id, s.code, s.name, i.name ORDER BY since`),
    run(sql`SELECT l.id, s.code, l.run_at, l.error_code, l.error_message, l.resolved_at, l.resolution, u.name AS by_name FROM quota_sync_log l JOIN surveys s ON s.id = l.survey_id
      LEFT JOIN users u ON u.id = l.resolved_by WHERE l.outcome = 'failed' AND l.resolved_at IS NOT NULL ORDER BY l.run_at DESC LIMIT 8`),
    run(sql`SELECT l.id, l.survey_id, s.code, l.run_at, l.outcome, l.quotas_checked, l.quotas_updated, l.changes, l.error_code, l.error_message, l.ms, l.resolved_at
      FROM quota_sync_log l JOIN surveys s ON s.id = l.survey_id WHERE 1 = 1 ${survey ? sql`AND l.survey_id = ${survey}` : sql``}
      ${all ? sql`` : sql`AND (l.quotas_updated > 0 OR l.outcome = 'failed')`} ORDER BY l.run_at DESC LIMIT 500`),
    run(sql`SELECT DISTINCT s.id, s.code, s.name FROM quota_sync_log l JOIN surveys s ON s.id = l.survey_id ORDER BY s.code`),
  ]);
  const k = kpi[0];
  return {
    kpi: { runs: Number(k.runs), ok: Number(k.ok ?? 0), updates: Number(k.updates ?? 0), ms: Number(k.ms ?? 0), last: d(k.last), surveys: Number(k.surveys), openSurveys: open.length },
    open: open.map((o) => ({ surveyId: Number(o.survey_id), code: String(o.code), name: String(o.name), integration: o.integration == null ? "—" : String(o.integration), fails: Number(o.fails),
      since: d(o.since)!, latest: d(o.latest)!, retry: d(o.retry), errorCode: String(o.err_code), message: String(o.message) })),
    resolved: resolved.map((r) => ({ id: Number(r.id), code: String(r.code), runAt: d(r.run_at)!, errorCode: String(r.error_code), message: String(r.error_message), resolvedAt: d(r.resolved_at)!, resolution: String(r.resolution ?? ""), by: r.by_name == null ? null : String(r.by_name) })),
    history: history.map((h) => ({ id: Number(h.id), surveyId: Number(h.survey_id), code: String(h.code), runAt: d(h.run_at)!, outcome: String(h.outcome), checked: Number(h.quotas_checked), updated: Number(h.quotas_updated),
      changes: parse(h.changes), errorCode: h.error_code == null ? null : String(h.error_code), message: h.error_message == null ? null : String(h.error_message), ms: Number(h.ms), open: h.outcome === "failed" && !h.resolved_at })),
    surveys: surveys.map((s) => ({ value: String(s.id), label: `${s.code} • ${s.name}` })), filter: { survey, all },
  };
}

/** surveys whose latest quota sync failed and is not resolved */
export async function openSyncErrors(): Promise<Set<number>> {
  return new Set((await run(sql`SELECT DISTINCT survey_id FROM quota_sync_log WHERE outcome = 'failed' AND resolved_at IS NULL`)).map((r) => Number(r.survey_id)));
}
