/* A member status notification: completes carry Revenue (hundredths), terminates carry Reason. AdditionalData is the
   query string of the invite link, so it has our trackId. */

import { config } from "../../config.js";
import { exec, now, q } from "../../db/pool.js";
import { findSession, recordOutcome, type Outcome } from "../../engine/session.js";
import { checkNotification } from "./signature.js";

const REASONS: Record<string, [Outcome, string]> = { Terminated: ["terminate", "2"], QuotaFull: ["quota_full", "3"], SurveyTaken: ["terminate", "2"], QualityTerminate: ["security", "4"] };

export async function tolunaNotification(integrationId: number, n: Record<string, unknown>, ip: string) {
  const fail = (code: number, error: string, type: string) => ({ code, error: type, body: { ok: false, error } });
  const member = String(n.UniqueCode ?? ""), surveyId = String(n.SurveyId ?? ""), waveId = String(n.WaveId ?? "");
  const { mode, hashSecret } = config.toluna;
  /* a real partner must prove itself; mock mode may run without a secret */
  if ((hashSecret || mode !== "mock") && !(hashSecret && checkNotification(n.EncryptedValue, surveyId, waveId, member, hashSecret))) return fail(403, "signature", "SIGNATURE");

  const token = new URLSearchParams(String(n.AdditionalData ?? "")).get("trackId");
  const mapped: [Outcome, string] | undefined = n.Reason == null ? (n.Revenue == null ? undefined : ["complete", "1"]) : REASONS[String(n.Reason)];
  if (!member || !token || !mapped) return fail(400, "UniqueCode, AdditionalData trackId and Revenue or a known Reason are required", "VALIDATION");

  /* the signature covers survey, wave and member only, so all three must be the ones this session was sent to */
  const session = await findSession(token);
  const [survey] = session ? await q<{ raw: string }>(
    "SELECT p.raw FROM partner_sessions s JOIN partner_surveys p ON p.id = s.partner_survey_id WHERE s.id = ? AND s.integration_id = ?", [session.id, integrationId]) : [];
  const raw = survey ? JSON.parse(survey.raw) as { surveyId: number; waveId: number } : null;
  if (!session || !raw || session.pid !== member || String(raw.surveyId) !== surveyId || String(raw.waveId) !== waveId) return fail(404, "no matching session", "NOT_FOUND");

  const revenue = mapped[0] === "complete" && Number(n.Revenue) >= 0 ? Number(n.Revenue) / 100 : null;
  /* completes can be sent again on an end page refresh: count the repeats */
  const r = await exec(
    `INSERT INTO partner_postbacks (integration_id, token, pid, partner_status, status, revenue, external_survey_id, track_id, signature, ip, query, received_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE repeats = repeats + 1, last_received_at = VALUES(received_at)`,
    [integrationId, token, member, mapped[1], mapped[0], revenue, surveyId.slice(0, 40), token, hashSecret ? "valid" : "unchecked", ip, JSON.stringify(n), now()]);
  const { changed } = await recordOutcome(session, mapped[0], mapped[1], revenue, "postback");
  return { code: 200, error: undefined, body: { ok: true, status: mapped[0], duplicate: r.affectedRows === 2, session: changed ? "updated" : "unchanged" } };
}
