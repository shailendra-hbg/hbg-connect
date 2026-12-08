/* Toluna Integrated Panel, External Sample (https://docs.integratedpanel.toluna.com/). Three calls: the open quotas of a
   panel (one panel per country-language), register a respondent, and that respondent's invite link for one quota.
   Their docs give no server names, so every address comes from .env. Mock mode answers locally. */

import { config } from "../../config.js";
import { createCaller, PartnerError } from "../../lib/partner-http.js";

export type TolunaQa = { QuestionID: number; AnswerIDs: number[]; AnswerValues: string[] };
export type TolunaSubQuota = { SubQuotaID: number; CurrentCompletes: number; MaxTargetCompletes: number; QuestionsAndAnswers: TolunaQa[] };
export type TolunaQuota = { QuotaID: number; CompletesRequired: number; EstimatedCompletesRemaining: number; Layers: { LayerID: number; SubQuotas: TolunaSubQuota[] }[] };
export type TolunaSurvey = {
  SurveyID: number; SurveyName: string; WaveID: number; LOI: number; IR: number; Price: { Amount: number; CurrencyID: number };
  DeviceTypeIDs: number[]; IsSurveyRecontact: boolean; Quotas: TolunaQuota[];
};

/* their published ids */
export const GENDER_Q = 1001007, AGE_Q = 1001538;
export const GENDERS: Record<number, string> = { 2000247: "Male", 2000246: "Female" };

export const MOCK_PANELS = "EN-US:mock,EN-GB:mock,EN-IN:mock";
export const MOCK_CURRENCY = 1;

const layer = (id: number, QuestionID: number, AnswerIDs: number[], AnswerValues: string[] = [], current = 0) =>
  ({ LayerID: id, SubQuotas: [{ SubQuotaID: id, CurrentCompletes: current, MaxTargetCompletes: 50, QuestionsAndAnswers: [{ QuestionID, AnswerIDs, AnswerValues }] }] });

/* per panel: an open survey with two quotas (one by age value, one by age answer ids) and one asking a question we cannot answer */
function mockSurveys(culture: string): TolunaSurvey[] {
  const country = culture.slice(-2), base = 4_000_000 + (country.charCodeAt(0) * 100 + country.charCodeAt(1)) * 10;
  const quota = (QuotaID: number, ...Layers: TolunaQuota["Layers"]): TolunaQuota => ({ QuotaID, CompletesRequired: 50, EstimatedCompletesRemaining: 40, Layers });
  const survey = (n: number, Amount: number, Quotas: TolunaQuota[]): TolunaSurvey => ({
    SurveyID: base + n, SurveyName: `${base + n}-${country}`, WaveID: base + n + 500_000, LOI: 6 + n * 4, IR: 35 + n * 10,
    Price: { Amount, CurrencyID: MOCK_CURRENCY }, DeviceTypeIDs: [1, 2, 3], IsSurveyRecontact: false, Quotas,
  });
  return [
    survey(1, 3.1, [
      quota(base * 10 + 1, layer(1, AGE_Q, [], ["18-34"]), layer(2, GENDER_Q, [2000246, 2000247])),
      quota(base * 10 + 2, layer(3, AGE_Q, [2006355, 2006356, 2006357]), layer(4, GENDER_Q, [2000246])),
    ]),
    survey(2, 4.4, [quota(base * 10 + 3, layer(5, 1005151, [5201104]))]),
  ];
}

export function createTolunaClient(integrationId: number) {
  const { mode, coreUrl, esUrl, apiKey, partnerGuid } = config.toluna;
  const caller = (base: string, token: string, tokenName: string, headers: Record<string, string>, accept?: number[]) => createCaller({
    integrationId, mode, base, token, tokenName, accept,
    request: (b, body, path) => {
      if (!b) throw new PartnerError(`The Toluna server address (${tokenName === "TOLUNA_PARTNER_GUID" ? "TOLUNA_CORE_URL" : "TOLUNA_ES_URL"}) is not set`, "CONFIG");
      return [b + path, body ? { method: "POST", headers, body } : { headers }];
    },
    unwrap: (b) => b,
  });
  const es = caller(esUrl, apiKey, "TOLUNA_API_KEY", { API_AUTH_KEY: apiKey });
  /* 409 = this member is already registered */
  const core = caller(coreUrl, partnerGuid, "TOLUNA_PARTNER_GUID", { Accept: "application/json;version=2.0", "Content-Type": "application/json" }, [409]);

  return {
    get calls() { return es.calls + core.calls; },
    quotas: async (culture: string, panel: string) =>
      (await es.get<{ Surveys: TolunaSurvey[] }>(`/IPExternalSamplingService/ExternalSample/${panel}/Quotas`, () => ({ Surveys: mockSurveys(culture) }))).Surveys ?? [],
    addMember: (m: { code: string; birthDate: string; postalCode: string | null; genderId: number; isTest: boolean }) =>
      core.get("/IntegratedPanelService/api/Respondent", () => null, JSON.stringify({
        PartnerGUID: partnerGuid, MemberCode: m.code, BirthDate: m.birthDate, ...(m.postalCode ? { PostalCode: m.postalCode } : {}), IsTest: m.isTest,
        RegistrationAnswers: [{ QuestionID: GENDER_Q, Answers: [{ AnswerID: m.genderId }] }],
      })),
    invite: async (panel: string, member: string, quotaId: string) =>
      (await es.get<{ URL: string }>(`/IPExternalSamplingService/ExternalSample/${panel}/${encodeURIComponent(member)}/Invite/${quotaId}`,
        () => ({ URL: `https://survey.example.com/TrafficUI/MSCUI/Page.aspx?pgtid=20&quota=${quotaId}` }))).URL,
  };
}
