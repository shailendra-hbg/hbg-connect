/* Partner → HBG status postbacks. No API key here: the partner proves itself with the signed URL (HMAC-SHA256).
   Register with InnovateMR as:
   https://<api-host>/postbacks/innovatemr?token=%%token%%&pid=%%pid%%&status=%%status%%&revenue=%%revenue%%&surveyId=%%surveyId%%&trackId=%%trackId%%&hash= */

import type { FastifyInstance } from "fastify";
import { config } from "../config.js";
import { exec, now } from "../db/pool.js";
import { INNOVATEMR_CODE, TOLUNA_CODE, integrationId } from "../db/migrate.js";
import { STATUS_MAP } from "../adapters/innovatemr/types.js";
import { checkUrl } from "../lib/signature.js";
import { logCall } from "../lib/api-log.js";
import { findSession, recordOutcome, type Outcome } from "../engine/session.js";
import { tolunaNotification } from "../adapters/toluna/notification.js";

type PostbackQuery = { token?: string; pid?: string; status?: string; revenue?: string; surveyId?: string; trackId?: string; hash?: string };

export async function postbackRoutes(app: FastifyInstance) {
  /* Toluna member status notifications (completes and terminates), JSON */
  app.post<{ Body: Record<string, unknown> | undefined }>("/postbacks/toluna", async (req, reply) => {
    const started = Date.now();
    const intId = await integrationId(TOLUNA_CODE);
    const res = await tolunaNotification(intId, req.body ?? {}, req.ip);
    await logCall({ integrationId: intId, endpoint: "inbound:/postbacks/toluna", method: "POST", statusCode: res.code, latencyMs: Date.now() - started, errorType: res.error });
    return reply.code(res.code).send(res.body);
  });

  app.get<{ Querystring: PostbackQuery }>("/postbacks/innovatemr", async (req, reply) => {
    const started = Date.now();
    const intId = await integrationId(INNOVATEMR_CODE);
    const fullUrl = `${req.protocol}://${req.headers.host}${req.url}`;
    const signature = checkUrl(fullUrl, config.innovatemr.hashSecret);
    const p = req.query;
    const done = async (code: number, body: object, err?: string) => {
      await logCall({ integrationId: intId, endpoint: "inbound:/postbacks/innovatemr", method: "GET", statusCode: code, latencyMs: Date.now() - started, errorType: err });
      return reply.code(code).send(body);
    };

    /* a secret is configured: only correctly signed postbacks count */
    if (signature === "invalid" || signature === "missing") return done(403, { ok: false, error: `signature_${signature}` }, "SIGNATURE");
    if (!p.token || !p.status) return done(400, { ok: false, error: "token and status are required" }, "VALIDATION");
    const mapped = STATUS_MAP[p.status];
    if (!mapped) return done(400, { ok: false, error: `unknown status ${p.status}` }, "VALIDATION");

    /* the same token can arrive again (end-page refresh, partner retry): keep the first, count the repeats */
    const r = await exec(
      `INSERT INTO partner_postbacks (integration_id, token, pid, partner_status, status, revenue, external_survey_id, track_id, signature, ip, query, received_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE repeats = repeats + 1, last_received_at = VALUES(received_at)`,
      [intId, p.token.slice(0, 80), p.pid?.slice(0, 80) ?? null, p.status, mapped.status, p.revenue && !Number.isNaN(Number(p.revenue)) ? Number(p.revenue) : null,
        p.surveyId?.slice(0, 40) ?? null, p.trackId?.slice(0, 80) ?? null, signature, req.ip, JSON.stringify(p), now()],
    );
    /* a postback for a respondent we routed settles (or corrects) that session */
    const session = p.trackId ? await findSession(p.trackId) : null;
    const settled = session ? await recordOutcome(session, mapped.status as Outcome, p.status, p.revenue && !Number.isNaN(Number(p.revenue)) ? Number(p.revenue) : null, "postback") : null;
    return done(200, { ok: true, status: mapped.status, duplicate: r.affectedRows === 2, session: session ? (settled?.changed ? "updated" : "unchanged") : "not found" });
  });
}
