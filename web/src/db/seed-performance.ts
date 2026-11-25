/* Daily supplier performance roll-up (supplier_performance_daily), generated from the allocations.
   Used by seed.ts; deterministic so re-seeding gives the same numbers. */
import type { supplierPerformanceDaily } from "./schema";

type Row = typeof supplierPerformanceDaily.$inferInsert;
export type PerfAllocation = { supplierId: number; surveyId: number; cpi: number };
export type PerfSurvey = { id: number; ir: number; loi: number; cpi: number };
export type PerfSupplier = { id: number; qualityScore: number; dailyCapacity: number };

export const PERFORMANCE_DAYS = 180;

export function buildPerformanceRows(allocs: PerfAllocation[], surveys: PerfSurvey[], sups: PerfSupplier[], today = new Date()): Row[] {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const u = (a: number, b: number) => a + rand() * (b - a);
  const r = Math.round;
  const base = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
  const rows: Row[] = [];

  for (const a of allocs) {
    const sv = surveys.find((x) => x.id === a.surveyId);
    const sp = sups.find((x) => x.id === a.supplierId);
    if (!sv || !sp) continue;
    const share = allocs.filter((x) => x.supplierId === a.supplierId).length;
    const volume = (sp.dailyCapacity / share) * u(0.6, 1.2);
    const bad = Math.max(1.5, 100 - sp.qualityScore); // percentage points lost to quality issues
    for (let d = PERFORMANCE_DAYS - 1; d >= 0; d--) {
      const day = new Date(base.getTime() - d * 86400000);
      const weekend = day.getUTCDay() === 0 || day.getUTCDay() === 6 ? 0.8 : 1;
      const traffic = r(volume * weekend * (1 - 0.15 * (d / PERFORMANCE_DAYS)) * u(0.85, 1.15));
      const starts = r(traffic * u(0.82, 0.88));
      const noise = u(0.8, 1.2);
      const securityTerms = r(starts * ((bad * 0.3 * noise) / 100));
      const quotaFull = r(starts * u(0.15, 0.19));
      const decided = r(starts * u(0.68, 0.72));
      const completes = r(decided * Math.min(0.9, Math.max(0.1, (sv.ir / 100) * u(0.92, 1.04))));
      const terminates = decided - completes;
      const dropouts = Math.max(0, starts - completes - terminates - quotaFull - securityTerms);
      const fraud = r(starts * ((bad * 0.18 * noise) / 100)), duplicates = r(starts * ((bad * 0.08 * noise) / 100));
      const rest = Math.max(0, securityTerms - fraud - duplicates), speeders = Math.ceil(rest * 0.5), straightliners = Math.floor(rest * 0.25);
      rows.push({
        day, supplierId: a.supplierId, surveyId: a.surveyId, traffic, starts, completes, terminates, quotaFull, securityTerms,
        qualified: completes + r(terminates * 0.35) + r(dropouts * 0.6),
        fraud, duplicates, speeders, straightliners, geoMismatch: rest - speeders - straightliners,
        rejected: r(completes * ((bad * 0.44 * noise) / 100)),
        loiMinutes: Math.round(completes * sv.loi * u(0.9, 1.05) * 10) / 10,
        cost: Math.round(completes * a.cpi * 100) / 100,
        revenue: Math.round(completes * sv.cpi * 100) / 100,
      });
    }
  }
  return rows;
}
