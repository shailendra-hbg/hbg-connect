/* Writes partner calls to api_logs, the table behind the admin's API Activity / Errors / Latency screens. */

import { randomBytes } from "node:crypto";
import { exec, now } from "../db/pool.js";

export const correlationId = () => randomBytes(6).toString("hex").toUpperCase();

export async function logCall(e: { integrationId: number; endpoint: string; method: string; statusCode: number; latencyMs: number; errorType?: string | null; retryCount?: number; correlationId?: string }) {
  await exec(
    `INSERT INTO api_logs (integration_id, endpoint, method, status_code, latency_ms, error_type, retry_count, retry_outcome, correlation_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [e.integrationId, e.endpoint.slice(0, 160), e.method, e.statusCode, e.latencyMs, e.errorType ?? null, e.retryCount ?? 0,
      e.errorType ? (e.retryCount ? "failed" : "not_retried") : null, e.correlationId ?? correlationId(), now()],
  ).catch(() => {}); // logging must never break the call it describes
}
