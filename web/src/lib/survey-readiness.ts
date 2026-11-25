/* survey-setup.php → Validation tab: the pre-launch checks behind the Readiness column and the % ring. */

import { fmt } from "@/lib/utils";

export type SetupCheck = { key: string; label: string; state: "ok" | "warn" | "fail"; text: string };
type SurveyLike = {
  name: string; cpi: number; loi: number; ir: number; requiredCompletes: number;
  startDate: Date | null; endDate: Date | null; surveyUrl: string | null; lastTestedAt: Date | null;
};

const STALE_TEST_DAYS = 14;
const WEIGHT = { ok: 20, warn: 10, fail: 0 } as const;

export function surveyReadiness(s: SurveyLike, n: { qualifications: number; quotas: number; suppliers: number }) {
  const missing = [
    !s.name && "Survey Name", !(s.cpi > 0) && "Client CPI", !(s.loi > 0) && "Expected LOI", !(s.ir > 0) && "Expected IR",
    !(s.requiredCompletes > 0) && "Required Completes", !s.startDate && "Start Date", !s.endDate && "End Date", !s.surveyUrl && "Client Survey URL",
  ].filter(Boolean);
  const testAge = s.lastTestedAt ? (Date.now() - new Date(s.lastTestedAt).getTime()) / 86400000 : null;
  const checks: SetupCheck[] = [
    { key: "general", label: "General configuration", state: missing.length ? "fail" : "ok", text: missing.length ? `Missing: ${missing.join(", ")}.` : "Required survey fields are configured." },
    { key: "qualifications", label: "Qualifications", state: n.qualifications ? "ok" : "fail", text: n.qualifications ? `${n.qualifications} qualification rules validated.` : "No qualification rules configured." },
    { key: "quotas", label: "Quotas", state: n.quotas ? "ok" : "fail", text: n.quotas ? `${n.quotas} active quotas configured.` : "No active quotas configured." },
    { key: "suppliers", label: "Supplier eligibility", state: n.suppliers ? "ok" : "fail", text: n.suppliers ? `${n.suppliers} suppliers currently allocated.` : "No suppliers allocated yet." },
    {
      key: "test", label: "Test transaction",
      state: testAge == null ? "fail" : testAge > STALE_TEST_DAYS ? "warn" : "ok",
      text: testAge == null ? "No pre-launch validation has been recorded." : `Last pre-launch validation was ${fmt.ago(s.lastTestedAt)}.`,
    },
  ];
  const score = checks.reduce((t, c) => t + WEIGHT[c.state], 0);
  return { checks, score, ready: checks.every((c) => c.state !== "fail") };
}

/** survey_quotas.status + fill → the label shown in the Quotas tab */
export function quotaState(q: { status: string; target: number; achieved: number }) {
  if (q.status === "closed") return { label: "Closed", tone: "neutral" as const };
  if (q.achieved >= q.target) return { label: "Full", tone: "danger" as const };
  if (q.target && q.achieved / q.target >= 0.9) return { label: "Near Full", tone: "warning" as const };
  return { label: "Open", tone: "success" as const };
}
