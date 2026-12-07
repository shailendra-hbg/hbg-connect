/* InnovateMR "Inventory Ingestion Flow": allocated surveys → targeting → quotas (only when isQuota). */

import { config } from "../../config.js";
import { INNOVATEMR_CODE } from "../../db/migrate.js";
import { syncPartner } from "../sync.js";
import { createImrClient } from "./client.js";

export const syncInnovateMR = (queuedRunId?: number) => syncPartner(INNOVATEMR_CODE, (intId) => {
  const client = createImrClient(intId);
  return {
    mode: config.innovatemr.mode,
    calls: () => client.calls,
    surveys: async () => (await client.allocatedSurveys()).map((s) => ({
      externalId: String(s.surveyId), name: s.surveyName, country: s.Country, countryCode: s.CountryCode?.slice(0, 2).toUpperCase() ?? null, language: s.Language,
      device: s.deviceType, cpi: Number(s.CPI) || null, loi: s.LOI, ir: s.IR, targetN: s.N, remainingN: s.remainingN, completes: s.numberOfCompletes ?? null,
      entryLink: s.entryLink, isQuota: s.isQuota, raw: s,
      detail: async () => ({ targeting: await client.targeting(s.surveyId), quotas: s.isQuota ? await client.quotas(s.surveyId) : null }),
    })),
  };
}, queuedRunId);
