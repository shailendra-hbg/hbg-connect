/* targeting-qualifications.php: the HBG qualification library, rule operators, supplier profiling and
   client question mapping (client-safe: no db import). */

export type QualType = "range" | "single" | "multi";
export type LibraryQual = {
  code: string; name: string; cat: string; q: string; type: QualType; answers: string[];
  min?: number; max?: number; countries: string; passive?: boolean; custom?: boolean;
};

export const QUAL_LIBRARY: LibraryQual[] = [
  { code: "QUAL_AGE", name: "Age", cat: "Standard Demographics", q: "What is your age?", type: "range", answers: [], min: 13, max: 99, countries: "All" },
  { code: "QUAL_GENDER", name: "Gender", cat: "Standard Demographics", q: "How do you describe your gender?", type: "single", answers: ["Male", "Female", "Non-binary", "Prefer not to say"], countries: "All" },
  { code: "QUAL_REGION_US", name: "Region (US)", cat: "Standard Demographics", q: "Which region do you live in?", type: "single", answers: ["Northeast", "Midwest", "South", "West"], countries: "US" },
  { code: "QUAL_EDUCATION", name: "Education", cat: "Standard Demographics", q: "What is the highest level of education you have completed?", type: "single", answers: ["High school or less", "Some college", "Bachelor's degree", "Postgraduate degree"], countries: "All" },
  { code: "QUAL_EMPLOYMENT", name: "Employment", cat: "Standard Demographics", q: "Which best describes your employment status?", type: "single", answers: ["Full-time", "Part-time", "Self-employed", "Student", "Retired", "Not employed"], countries: "All" },
  { code: "QUAL_HH_INCOME", name: "Household Income", cat: "Standard Demographics", q: "What is your total annual household income before tax?", type: "single", answers: ["Under $25K", "$25K–$49K", "$50K–$74K", "$75K–$99K", "$100K–$149K", "$150K+"], countries: "US" },
  { code: "QUAL_INDUSTRY", name: "Industry", cat: "B2B Qualifications", q: "Which industry do you work in?", type: "single", answers: ["IT / Technology", "Healthcare", "Finance", "Retail", "Manufacturing", "Education", "Other"], countries: "All" },
  { code: "QUAL_JOB_ROLE", name: "Seniority", cat: "B2B Qualifications", q: "Which best describes your job level?", type: "single", answers: ["C-level", "VP / Director", "Manager", "Individual contributor"], countries: "All" },
  { code: "QUAL_COMPANY_SIZE", name: "Company Size", cat: "B2B Qualifications", q: "How many people work at your company?", type: "single", answers: ["1–49", "50–249", "250–999", "1,000–4,999", "5,000+"], countries: "All" },
  { code: "QUAL_DEPARTMENT", name: "Department", cat: "B2B Qualifications", q: "Which department do you work in?", type: "single", answers: ["IT", "Finance", "HR", "Marketing", "Operations", "Sales"], countries: "All" },
  { code: "QUAL_DECISION", name: "Decision-Making Authority", cat: "B2B Qualifications", q: "What is your role in purchase decisions for your team?", type: "single", answers: ["Final decision maker", "Influencer", "No involvement"], countries: "All" },
  { code: "QUAL_DEVICE_OS", name: "Operating System", cat: "Device & Technology", q: "Detected from the respondent device", type: "multi", answers: ["Windows", "macOS", "iOS", "Android"], countries: "All", passive: true },
  { code: "QUAL_BROWSER", name: "Browser", cat: "Device & Technology", q: "Detected from the respondent browser", type: "multi", answers: ["Chrome", "Safari", "Edge", "Firefox"], countries: "All", passive: true },
  { code: "QUAL_PURCHASE_INTENT", name: "Car Purchase Intent", cat: "Custom Questions", q: "When do you plan to buy your next new car?", type: "single", answers: ["Next 3 months", "Next 6 months", "Next 12 months", "No plans"], countries: "All", custom: true },
];

export type RuleOp = "between" | "gte" | "lte" | "in" | "not_in";
export const RANGE_OPS: [RuleOp, string][] = [["between", "Between"], ["gte", "At least"], ["lte", "At most"]];
export const SELECT_OPS: [RuleOp, string][] = [["in", "Is any of"], ["not_in", "Is none of"]];
/** survey_qualifications.condition_op values */
export const OP_LABEL: Record<RuleOp, string> = { between: "Between", gte: "At least", lte: "At most", in: "In", not_in: "Not In" };

export type Rule = { code: string; op: RuleOp; values: string[]; min: string; max: string; required: boolean; source: string; def?: LibraryQual; temp?: boolean };

/** supplier profiling: codes it can pre-screen, answers it has no code for, answers it folds into one code */
export type QualProfile = { profiled: string[]; unmapped?: Record<string, string[]>; conflict?: Record<string, { values: string[]; code: string }> };
export type ClientQualMap = Record<string, string>;

const STD = ["QUAL_AGE", "QUAL_GENDER", "QUAL_REGION_US", "QUAL_HH_INCOME", "QUAL_EDUCATION", "QUAL_EMPLOYMENT", "QUAL_DEVICE_OS", "QUAL_BROWSER"];
export const DEFAULT_PROFILE: QualProfile = { profiled: STD };

/** demo profiling / client question IDs (seed + migration), keyed by supplier code and client name */
export const DEMO_SUPPLIER_PROFILES: Record<string, QualProfile> = {
  "SUP-000001": { profiled: [...STD, "QUAL_PURCHASE_INTENT"] },
  "SUP-000002": { profiled: ["QUAL_AGE", "QUAL_GENDER", "QUAL_HH_INCOME", "QUAL_EDUCATION", "QUAL_EMPLOYMENT", "QUAL_INDUSTRY", "QUAL_JOB_ROLE", "QUAL_COMPANY_SIZE", "QUAL_PURCHASE_INTENT", "QUAL_DEVICE_OS", "QUAL_BROWSER"],
    unmapped: { QUAL_GENDER: ["Non-binary", "Prefer not to say"] }, conflict: { QUAL_HH_INCOME: { values: ["$100K–$149K", "$150K+"], code: "INC_100PLUS" } } },
  "SUP-000003": { profiled: ["QUAL_AGE", "QUAL_GENDER", "QUAL_HH_INCOME", "QUAL_EDUCATION", "QUAL_DEVICE_OS", "QUAL_BROWSER"], unmapped: { QUAL_GENDER: ["Non-binary", "Prefer not to say"] } },
  "SUP-000005": { profiled: ["QUAL_AGE", "QUAL_GENDER", "QUAL_DEVICE_OS", "QUAL_BROWSER"] },
  "SUP-000006": { profiled: ["QUAL_AGE", "QUAL_GENDER", "QUAL_INDUSTRY", "QUAL_JOB_ROLE", "QUAL_COMPANY_SIZE", "QUAL_DEPARTMENT", "QUAL_DECISION"], unmapped: { QUAL_INDUSTRY: ["Other"] } },
  "SUP-000007": { profiled: STD },
};
export const DEMO_CLIENT_MAPS: Record<string, ClientQualMap> = {
  "Insight Research Group": { QUAL_AGE: "42", QUAL_GENDER: "43", QUAL_HH_INCOME: "61", QUAL_REGION_US: "96", QUAL_EDUCATION: "633", QUAL_EMPLOYMENT: "2189", QUAL_PURCHASE_INTENT: "1249" },
  Dynata: { QUAL_AGE: "AGE", QUAL_GENDER: "GENDER", QUAL_INDUSTRY: "B2B_IND", QUAL_COMPANY_SIZE: "B2B_SIZE", QUAL_DECISION: "B2B_ROLE_DM", QUAL_JOB_ROLE: "B2B_SEN" },
  PureSpectrum: { QUAL_AGE: "212", QUAL_GENDER: "211", QUAL_HH_INCOME: "213", QUAL_EDUCATION: "216" },
  Toluna: { QUAL_AGE: "1001007", QUAL_GENDER: "1001042", QUAL_EDUCATION: "1001538" },
  "Acme Corporation": { QUAL_AGE: "AGE", QUAL_GENDER: "GENDER", QUAL_HH_INCOME: "HHI" },
};

/** a stored survey_qualifications row → an editable rule */
export function ruleOf(q: { code: string | null; question: string; conditionOp: string; answers: string; isRequired: boolean; source: string; questionText: string | null; answerOptions: string | null; answerType: string | null; category: string },
  library: LibraryQual[]): Rule {
  const code = (q.code ?? "").replace(/-/g, "_").replace("HOUSEHOLD_INCOME", "HH_INCOME");
  let def = library.find((m) => m.code === code || m.name.toLowerCase() === q.question.toLowerCase());
  if (!def && q.answerOptions) def = { code, name: q.question, cat: q.category, q: q.questionText ?? q.question, type: (q.answerType as QualType) ?? "single", answers: q.answerOptions.split("\n"), countries: "All", custom: true };
  const base = { code: def?.code ?? code, required: q.isRequired, source: q.source, def: def && !library.includes(def) ? def : undefined, temp: !!def && !library.includes(def) };
  if (def?.type === "range") {
    const nums = (q.answers.match(/\d+/g) ?? []).map(Number);
    const op: RuleOp = q.conditionOp === "At least" ? "gte" : q.conditionOp === "At most" ? "lte" : "between";
    const lo = nums.length ? String(Math.min(...nums)) : "", hi = /\+\s*$/.test(q.answers) ? String(def.max ?? 99) : nums.length ? String(Math.max(...nums)) : "";
    return { ...base, op, values: [], min: op === "lte" ? "" : lo, max: op === "gte" ? "" : op === "lte" ? lo : hi };
  }
  return { ...base, op: q.conditionOp === "Not In" ? "not_in" : "in", min: "", max: "", values: q.answers.split(/\s*,\s*/).filter((a) => def?.answers.includes(a)) };
}

/** "Age is 25–54", "Gender is Male or Female" */
export function describeRule(r: Rule, m: LibraryQual): string {
  if (m.type === "range") return r.op === "between" ? `${m.name} is ${r.min}–${r.max}` : `${m.name} is ${r.op === "gte" ? `at least ${r.min}` : `at most ${r.max}`}`;
  const list = r.values.length > 1 ? `${r.values.slice(0, -1).join(", ")} or ${r.values.at(-1)}` : r.values[0] ?? "…";
  return `${m.name} ${r.op === "in" ? "is" : "is not"} ${list}`;
}

/** validation shared by the page and the save action */
export function ruleError(r: Rule, m: LibraryQual): string | null {
  if (m.type === "range") {
    if ((r.op !== "lte" && r.min === "") || (r.op !== "gte" && r.max === "")) return `Enter the range for ${m.name}.`;
    if (r.op === "between" && +r.min > +r.max) return `${m.name}: minimum is above maximum.`;
    const lo = m.min ?? 0, hi = m.max ?? 999;
    if ((r.min !== "" && (+r.min < lo || +r.min > hi)) || (r.max !== "" && (+r.max < lo || +r.max > hi))) return `${m.name} must be between ${lo} and ${hi}.`;
    return null;
  }
  if (!r.values.length) return `Select at least one answer for ${m.name}.`;
  if (r.op === "in" && r.values.length === m.answers.length && r.required) return `${m.name} allows every answer, so it does not screen anyone out.`;
  if (r.op === "not_in" && r.values.length === m.answers.length) return `${m.name} excludes every answer, so nobody can qualify.`;
  return null;
}

export type Change = { label: string; from: string; to: string };
/** added / edited / removed rules, required flags and question order (the Unsaved Changes list and the audit) */
export function targetingChanges(before: Rule[], after: Rule[], defOf: (r: Rule) => LibraryQual): Change[] {
  const out: Change[] = [];
  const A = new Map(before.map((r) => [r.code, r])), B = new Map(after.map((r) => [r.code, r]));
  for (const r of after) {
    const m = defOf(r), a = A.get(r.code);
    if (!a) { out.push({ label: m.name, from: "not used", to: describeRule(r, m) }); continue; }
    if (describeRule(a, m) !== describeRule(r, m)) out.push({ label: m.name, from: describeRule(a, m), to: describeRule(r, m) });
    if (a.required !== r.required) out.push({ label: `${m.name} required`, from: a.required ? "Yes" : "No", to: r.required ? "Yes" : "No" });
  }
  for (const a of before) if (!B.has(a.code)) out.push({ label: defOf(a).name, from: describeRule(a, defOf(a)), to: "removed" });
  const oa = before.filter((r) => B.has(r.code)).map((r) => defOf(r).name), ob = after.filter((r) => A.has(r.code)).map((r) => defOf(r).name);
  if (oa.join() !== ob.join()) out.push({ label: "Question order", from: oa.join(", "), to: ob.join(", ") });
  return out;
}

export const libraryOf = (rows: { code: string; name: string; questionText: string; answerType: string; answers: string }[]): LibraryQual[] => [
  ...QUAL_LIBRARY,
  ...rows.map((c) => ({ code: c.code, name: c.name, cat: "Custom Questions", q: c.questionText, type: c.answerType as QualType, answers: c.answers.split("\n"), countries: "All", custom: true })),
];
