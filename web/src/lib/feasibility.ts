/*
 * HBG capacity model behind the supplier Feasibility page. Suppliers have no feasibility API, so the
 * response is estimated from the supplier's own profile: daily capacity over a 7-day field window,
 * reduced for incidence (IR), length (LOI), targeting depth, device and market coverage; CPI from the
 * supplier's country/default rate with IR and LOI premiums.
 */

export const FIELD_DAYS = 7;
export const FEASIBILITY_STATUSES = ["feasible", "partial", "not feasible", "pending", "expired"] as const;

export type FeasibilityInput = {
  requiredN: number; ir: number; loi: number; country: string; device: string; criteriaCount: number;
};
export type SupplierProfile = {
  dailyCapacity: number; markets: string; desktop: boolean; mobile: boolean; tablet: boolean;
  qualityScore: number; apiHealth: string; conversionPct: number; baseCpi: number;
};
export type FeasibilityResult = {
  status: "feasible" | "partial" | "not feasible"; availableN: number; supplierCpi: number; estConversion: number; confidence: "High" | "Medium" | "Low";
};

export function estimateFeasibility(s: SupplierProfile, r: FeasibilityInput): FeasibilityResult {
  const markets = s.markets.split(/\s*,\s*/);
  const inMarket = markets.includes(r.country) || markets.includes("Global");
  const deviceOk = r.device === "Any" || (r.device === "Desktop" ? s.desktop : r.device === "Mobile" ? s.mobile : s.tablet);
  const irFactor = Math.min(1, r.ir / 50);
  const loiFactor = r.loi > 25 ? 0.55 : r.loi > 15 ? 0.75 : 1;
  const targeting = Math.pow(0.88, r.criteriaCount);
  const availableN = deviceOk ? Math.floor(s.dailyCapacity * FIELD_DAYS * irFactor * loiFactor * targeting * (inMarket ? 1 : 0.1)) : 0;
  const supplierCpi = Math.round(s.baseCpi * (1 + Math.max(0, 30 - r.ir) / 60) * (1 + Math.max(0, r.loi - 10) / 40) * 100) / 100;
  const estConversion = Math.round(Math.min(65, s.conversionPct * Math.sqrt(r.ir / 50)) * 10) / 10;
  const confidence = !inMarket || s.qualityScore < 85 ? "Low" : s.apiHealth === "healthy" && s.qualityScore >= 90 ? "High" : "Medium";
  const status = availableN >= r.requiredN ? "feasible" : availableN >= r.requiredN / 2 ? "partial" : "not feasible";
  return { status, availableN, supplierCpi, estConversion, confidence };
}
