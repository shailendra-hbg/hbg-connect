/* Toluna inventory: the open quotas of each configured panel. Their invite link is per quota, so each quota is one
   partner survey (external_id = QuotaID). */

import { config } from "../../config.js";
import { TOLUNA_CODE } from "../../db/migrate.js";
import { syncPartner, type PartnerSurvey } from "../sync.js";
import { createTolunaClient, MOCK_CURRENCY, MOCK_PANELS } from "./client.js";
import { toTargeting } from "./targeting.js";

const REGION = new Intl.DisplayNames(["en"], { type: "region" });
const ANY_OUTCOME = ["Client Completes", "Client Fails", "Client OverQuota", "Client Quality Termination"];

export const syncToluna = (queuedRunId?: number) => syncPartner(TOLUNA_CODE, (intId) => {
  const client = createTolunaClient(intId);
  const mode = config.toluna.mode;
  return {
    mode,
    calls: () => client.calls,
    surveys: async () => {
      const panels = (config.toluna.panels || (mode === "mock" ? MOCK_PANELS : "")).split(",").map((p) => p.trim().split(":")).filter((p) => p[0] && p[1]);
      if (!panels.length) throw new Error("TOLUNA_PANELS is not set");
      /* their price carries a currency number with no published list; taking another currency would book it as dollars */
      const usd = mode === "mock" ? MOCK_CURRENCY : config.toluna.usdCurrencyId;
      if (!usd) throw new Error("TOLUNA_USD_CURRENCY_ID is not set");
      const out: PartnerSurvey[] = [];
      /* one panel failing fails the run: otherwise its quotas would be closed as no longer offered */
      for (const [culture, panel] of panels) {
        const countryCode = culture.slice(-2).toUpperCase();
        for (const s of await client.quotas(culture, panel)) {
          /* shortcut: re-contacts and device-restricted surveys are skipped (their device numbers are not documented) */
          if (s.IsSurveyRecontact || s.Price.CurrencyID !== usd || s.DeviceTypeIDs.length < 3) continue;
          for (const qt of s.Quotas) {
            const targeting = toTargeting(qt);
            if (!targeting || qt.EstimatedCompletesRemaining <= 0) continue;
            const raw = {
              surveyId: s.SurveyID, waveId: s.WaveID, panel, needs: ["dob", "gender"],
              /* one quota per survey for a respondent */
              excluded_surveys: s.Quotas.filter((x) => x.QuotaID !== qt.QuotaID).map((x) => x.QuotaID), excluded_status: ANY_OUTCOME,
            };
            out.push({
              externalId: String(qt.QuotaID), name: `${s.SurveyName} • quota ${qt.QuotaID}`, country: REGION.of(countryCode) ?? countryCode, countryCode,
              language: culture.slice(0, 2).toLowerCase(), device: "All", cpi: s.Price.Amount, loi: s.LOI, ir: s.IR,
              targetN: qt.CompletesRequired, remainingN: qt.EstimatedCompletesRemaining, completes: Math.max(0, qt.CompletesRequired - qt.EstimatedCompletesRemaining),
              entryLink: "", isQuota: false, raw,
              detail: async () => ({ targeting, quotas: [] }),
            });
          }
        }
      }
      return out;
    },
  };
}, queuedRunId);
