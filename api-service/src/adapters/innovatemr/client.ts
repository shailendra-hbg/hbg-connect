/* InnovateMR Supplier API client. In mock mode it answers from mock.ts and never touches the network;
   in sandbox/production it calls InnovateMR with the x-access-token, retries 5xx/timeouts, and logs every call to api_logs. */

import { config } from "../../config.js";
import { correlationId, logCall } from "../../lib/api-log.js";
import { mockApi } from "./mock.js";
import { BASE_URLS, type ImrEnvelope, type ImrQuestion, type ImrQuota, type ImrSurvey } from "./types.js";

export class ImrError extends Error {
  constructor(message: string, readonly code: string, readonly httpStatus = 0) { super(message); }
}

export function createImrClient(integrationId: number) {
  const { mode, token } = config.innovatemr;
  const base = config.innovatemr.baseUrl || (mode === "production" ? BASE_URLS.production : BASE_URLS.sandbox);
  let calls = 0;

  async function call<T>(path: string, mock: () => T): Promise<T> {
    calls++;
    const started = Date.now(), cid = correlationId();
    if (mode === "mock") {
      const data = mock();
      await logCall({ integrationId, endpoint: `mock:${path}`, method: "GET", statusCode: 200, latencyMs: Date.now() - started, correlationId: cid });
      return data;
    }
    if (!token) throw new ImrError("INNOVATEMR_TOKEN is not set", "AUTH_MISSING");
    let lastErr: ImrError | null = null;
    for (let attempt = 0; attempt <= 2; attempt++) {
      if (attempt) await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
      const t0 = Date.now();
      try {
        const res = await fetch(base + path, { headers: { "x-access-token": token, "Content-Type": "application/json" }, signal: AbortSignal.timeout(30_000) });
        const latencyMs = Date.now() - t0;
        if (res.status >= 500 || res.status === 429) {
          lastErr = new ImrError(`InnovateMR answered ${res.status}`, `HTTP_${res.status}`, res.status);
          await logCall({ integrationId, endpoint: path, method: "GET", statusCode: res.status, latencyMs, errorType: lastErr.code, retryCount: attempt, correlationId: cid });
          continue;
        }
        if (!res.ok) {
          await logCall({ integrationId, endpoint: path, method: "GET", statusCode: res.status, latencyMs, errorType: res.status === 401 || res.status === 403 ? "AUTH" : `HTTP_${res.status}`, retryCount: attempt, correlationId: cid });
          throw new ImrError(`InnovateMR answered ${res.status}`, res.status === 401 || res.status === 403 ? "AUTH" : `HTTP_${res.status}`, res.status);
        }
        const body = (await res.json()) as ImrEnvelope<T>;
        await logCall({ integrationId, endpoint: path, method: "GET", statusCode: res.status, latencyMs, retryCount: attempt, correlationId: cid });
        if (String(body.apiStatus).toLowerCase() !== "success") throw new ImrError(body.msg || "InnovateMR returned apiStatus " + body.apiStatus, "API_STATUS", res.status);
        return body.result;
      } catch (e) {
        if (e instanceof ImrError) throw e;
        lastErr = new ImrError(e instanceof Error ? e.message : String(e), "TIMEOUT");
        await logCall({ integrationId, endpoint: path, method: "GET", statusCode: 0, latencyMs: Date.now() - t0, errorType: "TIMEOUT", retryCount: attempt, correlationId: cid });
      }
    }
    throw lastErr ?? new ImrError("InnovateMR call failed", "UNKNOWN");
  }

  return {
    mode,
    get calls() { return calls; },
    async allocatedSurveys(): Promise<ImrSurvey[]> {
      const r = await call<ImrSurvey[] | ImrSurvey>("/supply/getAllocatedSurveys", () => mockApi.allocatedSurveys());
      return Array.isArray(r) ? r : r ? [r] : [];
    },
    targeting: (id: number) => call<ImrQuestion[]>(`/supply/getSurveyTargeting/${id}`, () => mockApi.targeting(id)),
    quotas: (id: number) => call<ImrQuota[]>(`/supply/getQuotaForSurvey/${id}`, () => mockApi.quotas(id)),
  };
}
