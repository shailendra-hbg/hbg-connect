/* create-survey.php reference data (client-safe). */

/** country → languages offered for it */
export const SURVEY_COUNTRIES = [
  { code: "US", name: "United States", languages: ["English", "Spanish"] },
  { code: "CA", name: "Canada", languages: ["English", "French"] },
  { code: "UK", name: "United Kingdom", languages: ["English"] },
  { code: "DE", name: "Germany", languages: ["German"] },
  { code: "FR", name: "France", languages: ["French"] },
  { code: "IN", name: "India", languages: ["English", "Hindi"] },
  { code: "AU", name: "Australia", languages: ["English"] },
  { code: "SG", name: "Singapore", languages: ["English"] },
  { code: "JP", name: "Japan", languages: ["Japanese"] },
  { code: "MX", name: "Mexico", languages: ["Spanish"] },
] as const;

/** HBG qualification master: range questions take Min/Max, select questions a list of answers */
export const QUALIFICATION_MASTER: Record<string, { name: string; category: string; answers?: string[] }> = {
  QUAL_AGE: { name: "Age", category: "Demographic" },
  QUAL_GENDER: { name: "Gender", category: "Demographic", answers: ["Male", "Female", "Non-binary", "Other"] },
  QUAL_REGION: { name: "Region", category: "Demographic", answers: ["Northeast", "Midwest", "South", "West"] },
  QUAL_HH_INCOME: { name: "Household Income", category: "Demographic", answers: ["Under $25K", "$25K–$49K", "$50K–$74K", "$75K–$99K", "$100K–$149K", "$150K+"] },
  QUAL_EDUCATION: { name: "Education", category: "Demographic", answers: ["High school", "Some college", "Bachelor's", "Postgraduate"] },
  QUAL_EMPLOYMENT: { name: "Employment", category: "Demographic", answers: ["Full-time", "Part-time", "Self-employed", "Student", "Retired", "Not employed"] },
  QUAL_INDUSTRY: { name: "Industry (B2B)", category: "B2B", answers: ["IT / Technology", "Healthcare", "Finance", "Retail", "Manufacturing", "Education"] },
  QUAL_JOB_ROLE: { name: "Job Role (B2B)", category: "B2B", answers: ["C-level", "VP / Director", "Manager", "Individual contributor"] },
  QUAL_COMPANY_SIZE: { name: "Company Size (B2B)", category: "B2B", answers: ["1–49", "50–249", "250–999", "1,000–4,999", "5,000+"] },
  QUAL_DECISION: { name: "Decision-Making Authority", category: "B2B", answers: ["Final decision maker", "Influencer", "No involvement"] },
  QUAL_PURCHASE_INTENT: { name: "Purchase Intent (Custom)", category: "Behavioral", answers: ["Next 3 months", "Next 6 months", "Next 12 months", "No plans"] },
};
export const QUAL_OPERATORS = { between: "Between", in: "Is any of", not_in: "Is none of" } as const;
export const CREATE_QUOTA_TYPES = ["Total", "Age", "Gender", "Region", "Household Income", "Device", "Custom"] as const;

export type QualRow = { code: string; op: keyof typeof QUAL_OPERATORS; min: string; max: string; values: string[]; required: boolean };
export type QuotaRow = { name: string; type: string; target: string; enforcement: "hard" | "soft" };
export type SupplierRow = { supplierId: string; cpi: string; pct: string; cap: string; daily: string; priority: string };

const range = (min: number, max: number): QualRow => ({ code: "QUAL_AGE", op: "between", min: String(min), max: String(max), values: [], required: true });
const pick = (code: string, values: string[]): QualRow => ({ code, op: "in", min: "", max: "", values, required: true });
const quota = (name: string, type: string): QuotaRow => ({ name, type, target: "", enforcement: "hard" });

export const SURVEY_TEMPLATES = {
  genpop: { label: "Gen Pop · Nat Rep Adults 18+", loi: 10, ir: 80, devices: ["Desktop", "Mobile", "Tablet"], audience: "Nationally representative adults 18+",
    quals: [range(18, 99), pick("QUAL_GENDER", ["Male", "Female"])], quotas: [quota("Male", "Gender"), quota("Female", "Gender")] },
  b2bit: { label: "B2B · IT Decision Makers", loi: 20, ir: 10, devices: ["Desktop"], audience: "IT decision makers, manager level and above",
    quals: [pick("QUAL_INDUSTRY", ["IT / Technology"]), pick("QUAL_JOB_ROLE", ["C-level", "VP / Director", "Manager"]), pick("QUAL_DECISION", ["Final decision maker", "Influencer"])], quotas: [quota("Total", "Total")] },
  hcp: { label: "Healthcare · Physicians (HCP)", loi: 25, ir: 5, devices: ["Desktop"], audience: "Practising physicians in the specified specialty",
    quals: [pick("QUAL_INDUSTRY", ["Healthcare"])], quotas: [quota("Total", "Total")] },
} as const;

export const DEFAULT_PARAMS: [string, string][] = [["rid", "[RID]"], ["psid", "[SUPPLIER_ID]"]];
export const REDIRECT_OUTCOMES = [["Complete", "complete"], ["Terminate", "terminate"], ["Quota Full", "quotafull"], ["Quality Term", "quality"]] as const;

/** survey_qualifications row → the create form's row (for clone / API ingestion) */
export function qualRowOf(q: { code: string | null; question: string; conditionOp: string; answers: string; isRequired: boolean }): QualRow {
  const code = Object.entries(QUALIFICATION_MASTER).find(([k, m]) => k === q.code?.replace(/-/g, "_") || m.name.toLowerCase() === q.question.toLowerCase())?.[0] ?? "";
  if (q.conditionOp === "Between" || code === "QUAL_AGE") {
    /* "18 – 64", or age bands such as "18-24, 25-34, 55+" → the overall min and max */
    const nums = (q.answers.match(/\d+/g) ?? []).map(Number);
    const min = nums.length ? String(Math.min(...nums)) : "";
    const max = /\+\s*$/.test(q.answers) ? "99" : nums.length ? String(Math.max(...nums)) : "";
    return { code: code || "QUAL_AGE", op: "between", min, max, values: [], required: q.isRequired };
  }
  return { code, op: q.conditionOp === "Not In" ? "not_in" : "in", min: "", max: "", values: q.answers.split(/\s*,\s*/).filter(Boolean), required: q.isRequired };
}
