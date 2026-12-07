/* Opnion Supplier API (https://developer.opnion.io). Mock mode answers locally; sandbox / production call it.
   The docs list one server (production), so a test server must be given in OPNION_BASE_URL. */

import { config } from "../../config.js";
import { createCaller } from "../../lib/partner-http.js";

export const OPNION_BASE_URL = "https://supplier.opnion.io";

export type OpnionOption = { OptionId: number; OptionText?: string; ageStart?: number; ageEnd?: number };
export type OpnionSurvey = {
  surveyId: number; survayName: string; /* their spelling */ N: number; CPI: number; remainingN: number; LOI: number; IR: number;
  Country: string; Language: string; reContact: boolean; surveyLiveURL: string; surveyTestURL?: string; deviceType: string;
  overAllCompletesAchieved?: number; excluded_surveys?: number[]; excluded_status?: string[];
};
export type OpnionDetail = OpnionSurvey & {
  Qualifications?: { QuestionKey: string; QuestionText: string; Options: OpnionOption[] }[];
  Quotas?: { id: number; quotaName?: string; title?: string; quotaN: number; RemainingN: number; cmp: number; quotaStatus: string; hardStop?: boolean; targeting?: Record<string, OpnionOption[]> }[];
};

const COUNTRIES = [{ name: "United States", code: "US" }, { name: "United Kingdom", code: "GB" }, { name: "India", code: "IN" }, { name: "Germany", code: "DE" }];

const mockSurvey = (n: number): OpnionSurvey => {
  const id = 5100 + n, c = COUNTRIES[n % COUNTRIES.length], N = 100 + (n % 4) * 100;
  return {
    surveyId: id, survayName: `Opnion Study ${c.code} ${id}`, N, CPI: 2 + (n % 5), remainingN: N - (n % 7) * 10, LOI: 10 + (n % 4) * 5, IR: 30 + (n % 6) * 10,
    Country: c.name, Language: "ENGLISH", reContact: false, deviceType: "All",
    surveyLiveURL: `https://www.example.com/screener?survey=MOCK${id}&supplierId=0&pid=`,
    surveyTestURL: `https://www.example.com/screener?isTest=1&survey=MOCK${id}&supplierId=0&pid=`,
    excluded_surveys: n === 4 ? [5100] : [], excluded_status: n === 4 ? ["Client Completes"] : [],
  };
};
const mock = {
  surveys: () => Array.from({ length: 12 }, (_, n) => mockSurvey(n)),
  detail: (id: number): OpnionDetail => ({
    ...mockSurvey(id - 5100),
    Qualifications: [
      { QuestionKey: "AGE", QuestionText: "What is your age?", Options: [{ OptionId: 0, ageStart: 18, ageEnd: 55 }] },
      { QuestionKey: "GENDER", QuestionText: "What is your gender?", Options: [{ OptionId: 1, OptionText: "Male" }, { OptionId: 2, OptionText: "Female" }] },
    ],
    Quotas: id % 2 ? [{ id: id * 10, quotaName: "Female", quotaN: 50, RemainingN: 20, cmp: 30, quotaStatus: "Open", hardStop: true, targeting: { GENDER: [{ OptionId: 2, OptionText: "Female" }] } }] : [],
  }),
};

export function createOpnionClient(integrationId: number) {
  const { mode, token, baseUrl } = config.opnion;
  const http = createCaller({ integrationId, mode, base: baseUrl || OPNION_BASE_URL, token, tokenName: "OPNION_TOKEN" });
  return {
    get calls() { return http.calls; },
    surveys: () => http.get<OpnionSurvey[]>("/api/v1/supply/getAvailableSurveys", mock.surveys),
    detail: (id: number) => http.get<OpnionDetail>(`/api/v1/supply/getSurvey/${id}`, () => mock.detail(id)),
    countries: async () => (await http.get<{ countries: { name: string; code: string }[] }>("/api/v1/getGlobalDefinitions/country", () => ({ countries: COUNTRIES }))).countries,
  };
}
