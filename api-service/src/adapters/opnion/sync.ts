/* Opnion inventory: available surveys, then getSurvey/{id} for qualifications and quotas (one call gives both). */

import { config } from "../../config.js";
import { OPNION_CODE } from "../../db/migrate.js";
import { syncPartner } from "../sync.js";
import { createOpnionClient } from "./client.js";

export const syncOpnion = (queuedRunId?: number) => syncPartner(OPNION_CODE, (intId) => {
  const client = createOpnionClient(intId);
  return {
    mode: config.opnion.mode,
    calls: () => client.calls,
    surveys: async () => {
      /* surveys name their country; routing needs the 2-letter code */
      const codes = new Map((await client.countries()).map((c) => [c.name.toLowerCase(), c.code.toUpperCase()]));
      /* shortcut: re-contact surveys are skipped, add getRecontacts (allowed PIDs) before routing to them */
      return (await client.surveys()).filter((s) => !s.reContact).map((s) => ({
        externalId: String(s.surveyId), name: s.survayName, country: s.Country, countryCode: codes.get(s.Country.toLowerCase()) ?? null, language: s.Language,
        device: s.deviceType, cpi: Number(s.CPI) || null, loi: s.LOI, ir: s.IR, targetN: s.N, remainingN: s.remainingN, completes: s.overAllCompletesAchieved ?? null,
        /* their link ends in "pid=": mark where our respondent id goes, as engine/routing expects */
        entryLink: /[?&]pid=(&|$)/i.test(s.surveyLiveURL) ? s.surveyLiveURL.replace(/([?&]pid=)(?=&|$)/i, "$1[%%pid%%]") : `${s.surveyLiveURL}&pid=[%%pid%%]`,
        isQuota: true, raw: s,
        detail: async () => {
          const d = await client.detail(s.surveyId);
          return {
            targeting: d.Qualifications ?? [],
            quotas: (d.Quotas ?? []).filter((qt) => qt.hardStop !== false), // a soft quota must not turn people away
            raw: { testEntryLink: s.surveyTestURL ? `${s.surveyTestURL}[%%pid%%]` : null, excluded_surveys: d.excluded_surveys ?? [], excluded_status: d.excluded_status ?? [] },
          };
        },
      }));
    },
  };
}, queuedRunId);
