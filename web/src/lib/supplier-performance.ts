/* Supplier performance maths over supplier_performance_daily rows (supplier-performance.php). */
import { qualityBand } from "@/app/(app)/suppliers/fields";

export type PerfRow = {
  traffic: number; starts: number; qualified: number; completes: number; terminates: number; quotaFull: number; securityTerms: number;
  fraud: number; duplicates: number; rejected: number; loiMinutes: number; cost: number; revenue: number;
  /** the survey's planned IR / LOI, weighted by traffic for "Expected" */
  expectedIr: number; expectedLoi: number;
};

const KEYS = ["traffic", "starts", "qualified", "completes", "terminates", "quotaFull", "securityTerms", "fraud", "duplicates", "rejected", "loiMinutes", "cost", "revenue"] as const;
const pct = (n: number, d: number) => (d ? (n / d) * 100 : 0);

export function summarize(rows: PerfRow[]) {
  const t = Object.fromEntries(KEYS.map((k) => [k, 0])) as Record<(typeof KEYS)[number], number>;
  let irW = 0, loiW = 0;
  for (const r of rows) {
    for (const k of KEYS) t[k] += Number(r[k]);
    irW += r.expectedIr * r.traffic;
    loiW += r.expectedLoi * r.traffic;
  }
  const dropouts = Math.max(0, t.starts - t.completes - t.terminates - t.quotaFull - t.securityTerms);
  const fraudRate = pct(t.fraud, t.starts);
  const duplicateRate = pct(t.duplicates, t.starts);
  const securityRate = pct(t.securityTerms, t.starts);
  const rejectionRate = pct(t.rejected, t.completes);
  /* quality score: 100 minus the fraud, duplicate, security-termination and client-rejection rates */
  const quality = t.starts ? Math.max(0, 100 - fraudRate - duplicateRate - securityRate - rejectionRate) : 0;
  return {
    ...t, dropouts, fraudRate, duplicateRate, securityRate, rejectionRate, quality,
    startRate: pct(t.starts, t.traffic),
    conversion: pct(t.completes, t.traffic),
    ir: pct(t.completes, t.completes + t.terminates),
    expectedIr: t.traffic ? irW / t.traffic : 0,
    loi: t.completes ? t.loiMinutes / t.completes : 0,
    expectedLoi: t.traffic ? loiW / t.traffic : 0,
    avgCpi: t.completes ? t.cost / t.completes : 0,
    contribution: t.revenue - t.cost,
    margin: pct(t.revenue - t.cost, t.revenue),
  };
}
export type PerfSummary = ReturnType<typeof summarize>;

export const BAND_LABEL = { good: "Good", watch: "Watch", risk: "Risk" } as const;
export const RISK_LABEL = { good: "Low risk", watch: "Medium risk", risk: "High risk" } as const;
export const bandOf = (s: PerfSummary) => qualityBand(s.quality);
