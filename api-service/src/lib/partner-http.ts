/* One GET to a demand partner: x-access-token, retry on 5xx/429/timeouts, every call logged to api_logs.
   In mock mode the answer comes from `mock` and nothing leaves the machine. */

import { correlationId, logCall } from "./api-log.js";
import type { PartnerMode } from "../config.js";

export class PartnerError extends Error {
  constructor(message: string, readonly code: string, readonly httpStatus = 0) { super(message); }
}

type Opts = { integrationId: number; mode: PartnerMode; base: string; token: string; tokenName: string };

export function createCaller({ integrationId, mode, base, token, tokenName }: Opts) {
  let calls = 0;
  async function get<T>(path: string, mock: () => T): Promise<T> {
    calls++;
    const started = Date.now(), cid = correlationId();
    const log = (statusCode: number, t0: number, errorType?: string, retryCount = 0, endpoint = path) =>
      logCall({ integrationId, endpoint, method: "GET", statusCode, latencyMs: Date.now() - t0, errorType, retryCount, correlationId: cid });
    if (mode === "mock") {
      const data = mock();
      await log(200, started, undefined, 0, `mock:${path}`);
      return data;
    }
    if (!token) throw new PartnerError(`${tokenName} is not set`, "AUTH_MISSING");
    let lastErr: PartnerError | null = null;
    for (let attempt = 0; attempt <= 2; attempt++) {
      if (attempt) await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
      const t0 = Date.now();
      try {
        const res = await fetch(base + path, { headers: { "x-access-token": token, "Content-Type": "application/json" }, signal: AbortSignal.timeout(30_000) });
        if (res.status >= 500 || res.status === 429) {
          lastErr = new PartnerError(`Partner answered ${res.status}`, `HTTP_${res.status}`, res.status);
          await log(res.status, t0, lastErr.code, attempt);
          continue;
        }
        if (!res.ok) {
          const code = res.status === 401 || res.status === 403 ? "AUTH" : `HTTP_${res.status}`;
          await log(res.status, t0, code, attempt);
          throw new PartnerError(`Partner answered ${res.status}`, code, res.status);
        }
        const body = (await res.json()) as { apiStatus: string; msg?: string; result: T };
        await log(res.status, t0, undefined, attempt);
        if (String(body.apiStatus).toLowerCase() !== "success") throw new PartnerError(body.msg || "Partner returned apiStatus " + body.apiStatus, "API_STATUS", res.status);
        return body.result;
      } catch (e) {
        if (e instanceof PartnerError) throw e;
        lastErr = new PartnerError(e instanceof Error ? e.message : String(e), "TIMEOUT");
        await log(0, t0, "TIMEOUT", attempt);
      }
    }
    throw lastErr ?? new PartnerError("Partner call failed", "UNKNOWN");
  }
  return { get, get calls() { return calls; } };
}
