/* A stand-in for InnovateMR while there are no sandbox keys: same response shapes, no network.
   The inventory drifts with the clock so repeated syncs see completes move, surveys close and new ones open. */

import type { ImrQuestion, ImrQuota, ImrSurvey } from "./types.js";

const MARKETS: [string, string, string, string][] = [
  ["United States", "US", "ENGLISH", "EN"], ["United Kingdom", "GB", "ENGLISH", "EN"], ["India", "IN", "ENGLISH", "EN"],
  ["Germany", "DE", "GERMAN", "DE"], ["Canada", "CA", "FRENCH", "FR"], ["Australia", "AU", "ENGLISH", "EN"],
];
const TOPICS = ["Grocery Shoppers", "Auto Intenders", "Streaming Habits", "Mobile Banking", "Travel Planners", "Pet Owners", "Gamers", "Skin Care Users", "IT Decision Makers", "Fast Food Diners"];
const DEVICES = ["All", "Desktop", "Mobile"];

/* one "tick" every 15 minutes; each survey lives for a window of ticks */
const tick = () => Math.floor(Date.now() / (15 * 60_000));

function survey(n: number, t: number): ImrSurvey | null {
  const born = n * 3, life = 40 + (n % 7) * 8;
  if (t < born || t > born + life) return null;
  const [Country, CountryCode, Language, LanguageCode] = MARKETS[n % MARKETS.length];
  const N = 100 + (n % 5) * 150, done = Math.min(N, Math.floor(((t - born) / life) * N * 1.05));
  const id = 4000000 + n;
  return {
    surveyId: id, surveyName: `${TOPICS[n % TOPICS.length]} ${CountryCode} W${1 + (n % 4)}`, N, remainingN: N - done, supCmps: Math.floor(done / 3),
    LOI: 8 + (n % 6) * 3, IR: 25 + (n % 7) * 10, CPI: (1.1 + (n % 9) * 0.35).toFixed(2), Country, CountryCode, Language, LanguageCode,
    groupType: n % 4 === 0 ? "B2B" : "Consumer", deviceType: DEVICES[n % 3], reContact: false, isQuota: n % 3 !== 0, isPIIRequired: false,
    entryLink: `https://edgeapi.innovatemr.net/startSurvey?survNum=MOCK${id}&supCode=00000&PID=[%%pid%%]`,
    testEntryLink: `https://edgeapi.innovatemr.net/startSurvey?survNum=MOCK${id}&supCode=00000&test=1&PID=[%%pid%%]`,
    JobId: 9000 + Math.floor(n / 2), numberOfCompletes: done, numberOfStarts: Math.floor(done * (100 / (25 + (n % 7) * 10))),
  };
}

/* surveys born at tick n*3 and alive for up to 88 ticks: about 30 are live at any time */
const ids = () => { const t = tick(), out: number[] = []; for (let n = Math.max(0, Math.floor((t - 88) / 3)); n <= Math.floor(t / 3); n++) out.push(n); return out; };

export const mockApi = {
  allocatedSurveys(): ImrSurvey[] {
    const t = tick();
    return ids().map((n) => survey(n, t)).filter((s): s is ImrSurvey => !!s).slice(-25);
  },
  targeting(surveyId: number): ImrQuestion[] {
    const n = surveyId - 4000000;
    const qs: ImrQuestion[] = [
      { QuestionId: 1, QuestionKey: "AGE", QuestionText: "What is your age?", QuestionType: "Numeric", QuestionCategory: "Demographics", Options: [{ OptionId: 0, ageStart: 18 + (n % 3) * 7, ageEnd: 54 + (n % 3) * 5 }] },
      { QuestionId: 2, QuestionKey: "GENDER", QuestionText: "What is your gender?", QuestionType: "Single Punch", QuestionCategory: "Demographics", Options: [{ OptionId: 1, OptionText: "Male" }, { OptionId: 2, OptionText: "Female" }] },
    ];
    if (n % 2) qs.push({ QuestionId: 31, QuestionKey: "EDUCATION", QuestionText: "Highest level of education?", QuestionType: "Single Punch", QuestionCategory: "Demographics", Options: [{ OptionId: 3, OptionText: "College Degree" }, { OptionId: 4, OptionText: "Masters Degree" }] });
    return qs;
  },
  quotas(surveyId: number): ImrQuota[] {
    const s = survey(surveyId - 4000000, tick());
    if (!s) return [];
    const half = Math.ceil(s.N / 2), done = s.N - s.remainingN, m = Math.ceil(done * 0.55), f = done - m;
    return [
      { id: surveyId * 10 + 1, quotaName: "Male", quotaN: half, cmp: Math.min(m, half), clk: m * 3, RemainingN: Math.max(0, half - m), quotaStatus: m >= half ? "Closed" : "Open", targeting: { GENDER: [{ OptionId: 1, OptionText: "Male" }] } },
      { id: surveyId * 10 + 2, quotaName: "Female", quotaN: half, cmp: Math.min(f, half), clk: f * 3, RemainingN: Math.max(0, half - f), quotaStatus: f >= half ? "Closed" : "Open", targeting: { GENDER: [{ OptionId: 2, OptionText: "Female" }] } },
    ];
  },
};
