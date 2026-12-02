/* Shapes from the InnovateMR Supplier API (v2) docs: https://developer.innovatemr.com */

export const BASE_URLS = {
  sandbox: "https://stagediysamplingapi.innovatesample.com/api/v2",
  production: "https://supplier.innovatemr.net/api/v2",
} as const;

export type ImrEnvelope<T> = { apiStatus: string; msg?: string; result: T };

export type ImrSurvey = {
  surveyId: number; surveyName: string; N: number; remainingN: number; supCmps?: number; isRevShr?: boolean;
  LOI: number; IR: number; CPI: string; Country: string; CountryCode: string; Language: string; LanguageCode: string;
  groupType?: string; deviceType: string; createdDate?: string; modifiedDate?: string; reContact?: boolean;
  entryLink: string; testEntryLink?: string; isQuota: boolean; jobCategory?: string; isPIIRequired?: boolean;
  JobId?: number; BuyerId?: number; expected_end_date?: string; numberOfCompletes?: number; numberOfStarts?: number;
};

export type ImrOption = { OptionId: number; OptionText?: string; ageStart?: number; ageEnd?: number };
export type ImrQuestion = { QuestionId: number; QuestionKey: string; QuestionText: string; QuestionType: string; QuestionCategory?: string; Options: ImrOption[] };
export type ImrQuota = {
  id: number; title?: string; quotaName?: string; quotaN: number; RemainingN: number; cmp: number; clk: number;
  hardStop?: number; hardStopType?: number; quotaStatus: string; targeting?: Record<string, ImrOption[]>;
};

/** Statuses, Term Reasons & Categories → HBG outcome */
export const STATUS_MAP: Record<string, { status: string; label: string }> = {
  "1": { status: "complete", label: "Complete" },
  "2": { status: "terminate", label: "Failed (client terminate)" },
  "3": { status: "quota_full", label: "Over Quota" },
  "4": { status: "security", label: "Quality Termination" },
  "5": { status: "terminate", label: "Pre-Survey Termination" },
  "7": { status: "quota_full", label: "Pre-Survey Over Quota" },
  "8": { status: "security", label: "Pre-Survey Quality Termination" },
  "0": { status: "drop", label: "Pre-Survey DNC" },
  "6": { status: "drop", label: "Start Survey DNC" },
};
