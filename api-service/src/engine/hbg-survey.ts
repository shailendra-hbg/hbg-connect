/* Direct entry to one of HBG's own surveys (the Supply API's entry_live_url): is this supplier allowed on it,
   is it still open, and does the respondent fit its device, targeting and quotas? */

import { q } from "../db/pool.js";
import type { Entry } from "./security.js";
import { fullQuotaFor } from "./quotas.js";

export type HbgSurvey = {
  id: number; code: string; name: string; project_id: number; client_id: number; client_code: string; status: string; cpi: number; loi: number;
  required_completes: number; completes: number; device: string; survey_url: string | null; test_url: string | null; entry_param: string;
  sup_cpi: number; max_completes: number; sup_completes: number; ss_status: string; country: string; excluded_suppliers: string | null;
};
export type HbgCheck = { survey: HbgSurvey | null; steps: { stage: string; text: string; res: "ok" | "fail" }[]; reason: string | null; quotaFull: boolean };

const norm = (s: string) => s.trim().toLowerCase();

/** "18-24, 25-34" style answer bands: does the age fall in one of them? */
const ageFits = (bands: string, age: number) => bands.split(",").some((b) => {
  const m = b.trim().match(/^(\d+)\s*[-–]\s*(\d+)$|^(\d+)\s*\+$/);
  return m ? (m[3] ? age >= Number(m[3]) : age >= Number(m[1]) && age <= Number(m[2])) : false;
});

export async function checkHbgSurvey(e: Entry, ref: string): Promise<HbgCheck> {
  const steps: HbgCheck["steps"] = [];
  const [s] = await q<HbgSurvey>(
    `SELECT s.id, s.code, s.name, s.country, s.project_id, s.client_id, c.code AS client_code, s.status, s.cpi, s.loi, s.required_completes, s.completes, s.device, s.survey_url, s.test_url, s.entry_param,
        ss.cpi AS sup_cpi, ss.max_completes, ss.completes AS sup_completes, ss.status AS ss_status, s.excluded_suppliers
       FROM surveys s JOIN clients c ON c.id = s.client_id
       LEFT JOIN survey_suppliers ss ON ss.survey_id = s.id AND ss.supplier_id = ?
      WHERE s.code = ? OR s.id = ? LIMIT 1`, [e.supplierId, ref, /^\d+$/.test(ref) ? Number(ref) : -1]);
  const fail = (text: string, reason: string, quotaFull = false): HbgCheck => { steps.push({ stage: "Eligibility", text, res: "fail" }); return { survey: s ?? null, steps, reason, quotaFull }; };

  if (!s) return fail(`Survey ${ref} does not exist.`, "Unknown survey");
  const excluded = String(s.excluded_suppliers ?? "").split(",").map((x) => x.trim()).includes(String(e.supplierId));
  if (!s.ss_status || excluded) return fail(`${s.code} is not allocated to this supplier.`, "Not allocated");
  if (s.ss_status !== "active") return fail(`This supplier's allocation on ${s.code} is ${s.ss_status}.`, "Allocation paused");
  if (s.status !== "live") return fail(`${s.code} is ${s.status}, not live.`, "Survey not live");
  if (s.required_completes > 0 && s.completes >= s.required_completes) return fail(`${s.code} has all ${s.required_completes} completes.`, "Survey full", true);
  if (s.max_completes > 0 && s.sup_completes >= s.max_completes) return fail(`This supplier has delivered its ${s.max_completes} completes on ${s.code}.`, "Supplier cap reached", true);
  if (country(s) && e.country && country(s) !== e.country) return fail(`${s.code} is for ${country(s)}, the respondent is in ${e.country}.`, "Wrong market");
  /* one attempt per respondent per survey: a supplier's respondent id may not enter again (test links excepted) */
  if (!e.test) {
    const [seen] = await q<{ status: string; created_at: Date }>("SELECT status, created_at FROM partner_sessions WHERE survey_id = ? AND pid = ? AND is_test = 0 ORDER BY id LIMIT 1", [s.id, e.pid]);
    if (seen) return fail(`This respondent already entered ${s.code} (${seen.status.replace("_", " ")}); repeat entries are not allowed.`, "Duplicate entry");
  }
  steps.push({ stage: "Eligibility", text: `${s.code} ${s.name} is live and allocated to this supplier (${s.sup_completes}/${s.max_completes || "∞"} completes).`, res: "ok" });

  /* device: "All devices", "Desktop only", "Desktop & Mobile"… */
  if (!/all/i.test(s.device) && !norm(s.device).includes(norm(e.device))) return fail(`${s.code} accepts ${s.device}; the respondent is on ${e.device}.`, "Device");

  /* targeting the respondent profile can answer: age bands and gender */
  /* one row per question, whatever way the admin saved it (QUAL-AGE with a row per band, or QUAL_AGE with a list) */
  const quals = await q<{ code: string; answers: string }>(`SELECT survey_id, REPLACE(UPPER(code), '-', '_') AS code, MIN(question) AS question,
        GROUP_CONCAT(answers ORDER BY sort_order, id SEPARATOR ', ') AS answers
       FROM survey_qualifications WHERE survey_id = ? GROUP BY survey_id, REPLACE(UPPER(code), '-', '_') ORDER BY survey_id, MIN(sort_order), MIN(id)`, [s.id]);
  for (const ql of quals) {
    if (ql.code === "QUAL_AGE" && e.age != null && !ageFits(ql.answers, e.age)) return fail(`Age ${e.age} is outside ${ql.answers}.`, "Targeting");
    if (ql.code === "QUAL_GENDER" && e.gender && !ql.answers.split(",").map(norm).includes(norm(e.gender))) return fail(`Gender ${e.gender} is not targeted (${ql.answers}).`, "Targeting");
  }
  /* a full or closed hard quota this respondent would count toward means over quota */
  const full = await fullQuotaFor(s.id, { age: e.age, gender: e.gender });
  if (full) return fail(`Quota ${full.name} is ${full.status === "closed" ? "closed" : `full (${full.achieved}/${full.target})`}.`, "Quota full", true);
  steps.push({ stage: "Targeting", text: `Fits ${quals.length ? quals.map((x) => x.code.replace("QUAL_", "").toLowerCase()).join(", ") : "the open targeting"} and open quotas.`, res: "ok" });
  return { survey: s, steps, reason: null, quotaFull: false };
}

/* surveys store markets as codes; "UK" is the admin's spelling of GB */
export const country = (s: { country: string }) => (s.country === "UK" ? "GB" : s.country === "Global" ? "" : s.country);
