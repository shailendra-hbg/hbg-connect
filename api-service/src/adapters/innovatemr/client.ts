/* InnovateMR Supplier API client. In mock mode it answers from mock.ts and never touches the network;
   in sandbox/production it calls InnovateMR with the x-access-token, retries 5xx/timeouts, and logs every call to api_logs. */

import { config } from "../../config.js";
import { createCaller } from "../../lib/partner-http.js";
import { mockApi } from "./mock.js";
import { BASE_URLS, type ImrQuestion, type ImrQuota, type ImrSurvey } from "./types.js";

export function createImrClient(integrationId: number) {
  const { mode, token } = config.innovatemr;
  const base = config.innovatemr.baseUrl || (mode === "production" ? BASE_URLS.production : BASE_URLS.sandbox);
  const http = createCaller({ integrationId, mode, base, token, tokenName: "INNOVATEMR_TOKEN" });
  const call = http.get;

  return {
    mode,
    get calls() { return http.calls; },
    async allocatedSurveys(): Promise<ImrSurvey[]> {
      const r = await call<ImrSurvey[] | ImrSurvey>("/supply/getAllocatedSurveys", () => mockApi.allocatedSurveys());
      return Array.isArray(r) ? r : r ? [r] : [];
    },
    targeting: (id: number) => call<ImrQuestion[]>(`/supply/getSurveyTargeting/${id}`, () => mockApi.targeting(id)),
    quotas: (id: number) => call<ImrQuota[]>(`/supply/getQuotaForSurvey/${id}`, () => mockApi.quotas(id)),
  };
}
