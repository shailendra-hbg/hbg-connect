/* Which of a survey's quotas a respondent counts toward. Quotas are entered by hand in the admin
   (name, type, free-text criteria such as "Gender is Female", "Age 18–34" or just "All respondents"),
   so they are read from all three. A quota we cannot judge for this respondent (region, income, or a
   profile field the supplier did not send) is neither counted nor allowed to block. */

import { exec, q } from "../db/pool.js";

export type Profile = { age: number | null; gender: string | null };
type Quota = { id: number; name: string; quota_type: string; criteria: string; target: number; achieved: number; status: string; enforcement: string };

const FEMALE = /\b(female|females|women|woman|f)\b/i, MALE = /\b(male|males|men|man|m)\b/i;
const RANGE = /(\d{1,3})\s*(?:-|–|—|to)\s*(\d{1,3})|(\d{1,3})\s*\+/gi;

/** true / false when the quota is about something we know of the respondent; null when we cannot tell */
export function quotaMatches(qt: Pick<Quota, "name" | "quota_type" | "criteria">, p: Profile): boolean | null {
  const text = `${qt.name} ${qt.criteria}`, type = qt.quota_type.toLowerCase();
  const female = FEMALE.test(text), male = !female && MALE.test(text);
  const ranges = [...text.matchAll(RANGE)].map((m) => (m[3] ? [Number(m[3]), 200] : [Number(m[1]), Number(m[2])]));
  const aboutGender = female || male, aboutAge = ranges.length > 0 && (type === "age" || /age/i.test(text) || !aboutGender);

  if (aboutGender || aboutAge) {
    if (aboutGender) { if (!p.gender) return null; if ((female ? "female" : "male") !== p.gender.toLowerCase()) return false; }
    if (aboutAge) { if (p.age == null) return null; if (!ranges.some(([a, b]) => p.age! >= a && p.age! <= b)) return false; }
    return true;
  }
  /* a quota on the whole survey */
  if (type === "total" || /all respondents|total|overall/i.test(text)) return true;
  return null;
}

/** the first hard quota this respondent would fall into that is already full or closed */
export async function fullQuotaFor(surveyId: number, p: Profile) {
  const qs = await q<Quota>("SELECT id, name, quota_type, criteria, target, achieved, status, enforcement FROM survey_quotas WHERE survey_id = ?", [surveyId]);
  return qs.find((x) => x.enforcement !== "soft" && (x.status === "closed" || x.achieved >= x.target) && quotaMatches(x, p) === true) ?? null;
}

/** add (+1) or take back (−1) a complete on every quota the respondent counts toward; returns their names */
export async function countQuotas(surveyId: number, p: Profile, d: 1 | -1) {
  const qs = await q<Quota>("SELECT id, name, quota_type, criteria, target, achieved, status, enforcement FROM survey_quotas WHERE survey_id = ?", [surveyId]);
  const hit = qs.filter((x) => quotaMatches(x, p) === true);
  if (hit.length) await exec("UPDATE survey_quotas SET achieved = GREATEST(0, achieved + ?) WHERE id IN (?)", [d, hit.map((x) => x.id)]);
  return hit.map((x) => x.name);
}
