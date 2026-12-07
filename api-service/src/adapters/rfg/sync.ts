/* Research For Good inventory: the project list, then targeting and the entry link for each.
   shortcut: targeting is re-read on every sync; call it only when lastModified changes if RFG complains about volume. */

import { config } from "../../config.js";
import { RFG_CODE } from "../../db/migrate.js";
import { syncPartner, type PartnerSurvey } from "../sync.js";
import { createRfgClient, type RfgDatapoint, type RfgProject } from "./client.js";

/* shortcut: only age and gender can be checked here, so projects asking for anything else are skipped;
   add the datapoint answers to the entry link (property=#) before taking them */
const KNOWN = ["Age", "Gender"];
const GENDER: Record<number, string> = { 1: "Male", 2: "Female" }; // their datapoint's answer numbers
const REGION = new Intl.DisplayNames(["en"], { type: "region" });

/** their datapoints in the targeting shape engine/routing reads */
function options(list: RfgDatapoint[] = []) {
  return Object.fromEntries(list.map((d) => d.name === "Gender"
    ? ["GENDER", d.values.map((v) => ({ OptionId: v.choice ?? 0, OptionText: GENDER[v.choice ?? 0] }))]
    : ["AGE", d.values.map((v) => ({ OptionId: 0, ageStart: v.min, ageEnd: v.max }))]));
}

const usable = (p: RfgProject) => p.state === 2 && !p.isRecontact && p.type !== 2 && p.datapoints.every((d) => KNOWN.includes(d));

export const syncRfg = (queuedRunId?: number) => syncPartner(RFG_CODE, (intId) => {
  const client = createRfgClient(intId);
  return {
    mode: config.rfg.mode,
    calls: () => client.calls,
    surveys: async () => (await client.inventory()).filter(usable).map((p): PartnerSurvey => ({
      externalId: p.rfg_id, name: p.title, country: REGION.of(p.country) ?? p.country, countryCode: p.country, language: "", cpi: Number(p.cpi.replace(/[^0-9.]/g, "")) || null,
      device: p.phoneSupported === 2 && p.tabletSupported === 2 ? "Desktop" : "All",
      loi: p.estimatedLOI, ir: p.estimatedIR, targetN: p.desiredCompletes, remainingN: Math.max(0, p.desiredCompletes - p.currentCompletes), completes: p.currentCompletes,
      entryLink: "", isQuota: true, raw: p,
      detail: async () => {
        const t = await client.targeting(p.rfg_id), link = await client.link(p.rfg_id);
        /* shortcut: a project that is throttled or admits only quota matches is taken as closed to everyone */
        const shut = t.quotaThrottle === 1 || t.excludeNonMatching === true;
        const targeting = options(t.datapoints);
        return {
          entryLink: `${link}${link.includes("?") ? "&" : "?"}rid=[%%pid%%]&country=[%%country%%]&postalCode=[%%zip%%]&birthday=[%%dob%%]&gender=[%%gender%%]`,
          targeting: Object.entries(targeting).map(([key, Options]) => ({ QuestionKey: key, QuestionText: key === "AGE" ? "Age" : "Gender", Options })),
          quotas: (t.quotas ?? []).map((qt, i) => {
            const left = qt.completesLeft ?? qt.startsLeft ?? 0;
            return { id: i + 1, quotaName: `Quota ${i + 1}`, quotaN: left, cmp: 0, RemainingN: left, quotaStatus: left > 0 ? "Open" : "Closed", targeting: options(qt.Datapoints) };
          }),
          raw: {
            /* their link needs these about the respondent, so routing skips people without them */
            needs: ["zip", "dob", "gender"], shut,
            noDevices: [p.phoneSupported === 2 && "Mobile", p.tabletSupported === 2 && "Tablet"].filter(Boolean),
          },
        };
      },
    })),
  };
}, queuedRunId);
