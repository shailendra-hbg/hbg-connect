/* Supplier activity history (supplier_activities), generated from each supplier's allocations and integrations.
   Used by seed.ts; deterministic so re-seeding gives the same timeline. */
import type { supplierActivities } from "./schema";

type Row = typeof supplierActivities.$inferInsert;
export type ActSupplier = { id: number };
export type ActAllocation = { supplierId: number; code: string; name: string; country: string; cpi: number };
export type ActIntegration = { supplierId: number; code: string };

const COUNTRY: Record<string, string> = { US: "United States", UK: "United Kingdom", CA: "Canada", AU: "Australia", DE: "Germany", FR: "France", IN: "India", JP: "Japan" };
const DAYS = 120;

export function buildActivityRows(sups: ActSupplier[], allocs: ActAllocation[], ints: ActIntegration[], now = new Date()): Row[] {
  let seed = 11;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const ri = (a: number, b: number) => Math.floor(rand() * (b - a + 1)) + a;
  const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];
  const hex = () => ri(0x100000, 0xffffff).toString(16).toUpperCase();
  const at = (day: number) => new Date(now.getTime() - day * 86400000 - ri(0, 9) * 3600000 - ri(0, 59) * 60000);
  const rows: Row[] = [];

  for (const s of sups) {
    const mine = allocs.filter((a) => a.supplierId === s.id);
    const integration = ints.find((i) => i.supplierId === s.id)?.code ?? `INT-${String(s.id).padStart(6, "0")}`;
    if (!mine.length) continue;
    const country = (a: ActAllocation) => COUNTRY[a.country] ?? a.country;
    const base = (day: number) => ({ supplierId: s.id, correlationId: `COR-${hex()}`, createdAt: at(day) });

    /* scheduled integration health checks, every 3 days */
    for (let d = 1; d < DAYS; d += 3) {
      const ms = ri(140, 320);
      rows.push({ ...base(d), category: "api", actorType: "api", actorName: "Integration Monitor", title: "Integration health check completed",
        description: "Production Supply API passed its scheduled health check. Authentication, survey availability and respondent-entry endpoints responded normally.",
        reference: integration, referenceLabel: "Production Supply API", previousValue: "Healthy", newValue: `Healthy • ${ms} ms`, source: "API" });
    }
    /* allocation and CPI changes */
    for (let k = 0; k < 8; k++) {
      const a = pick(mine);
      const from = pick([15, 20, 25, 30]);
      rows.push({ ...base(ri(0, DAYS)), category: "allocation", actorName: "Supply Manager", title: from < 25 ? "Survey allocation increased" : "Survey allocation adjusted",
        description: `Allocation for ${a.name} (${a.code}) was ${from < 25 ? "increased" : "adjusted"} for ${country(a)} traffic.`,
        reference: a.code, referenceLabel: a.name, previousValue: `Allocation: ${from}%`, newValue: `Allocation: ${from + pick([5, 10, -5])}%`, source: "Web UI" });
    }
    for (let k = 0; k < 4; k++) {
      const a = pick(mine);
      const before = Math.max(0.5, a.cpi - pick([0.1, 0.15, 0.25]));
      rows.push({ ...base(ri(0, DAYS)), category: "commercial", actorName: "Supply Manager", title: "Supplier CPI updated",
        description: `Supplier CPI for ${a.name} (${a.code}) was updated after commercial review.`,
        reference: a.code, referenceLabel: a.name, previousValue: `$${before.toFixed(2)}`, newValue: `$${a.cpi.toFixed(2)}`, source: "Web UI" });
    }
    /* quality events: the newest one may still be monitoring */
    for (let k = 0; k < 5; k++) {
      const a = pick(mine);
      const day = k === 0 ? ri(0, 3) : ri(4, DAYS);
      const from = ri(2, 4) / 10;
      rows.push({ ...base(day), category: "quality", actorType: "system", actorName: "Quality Engine", severity: k === 0 && s.id % 2 ? "critical" : "warning",
        title: "Traffic anomaly detected",
        description: `Elevated duplicate-attempt activity was detected for ${country(a)} traffic. The supplier remains inside the configured monitoring threshold.`,
        reference: `QE-${String(ri(1000, 9999)).padStart(6, "0")}`, referenceLabel: country(a), previousValue: `Duplicate Rate: ${from.toFixed(1)}%`,
        newValue: `Duplicate Rate: ${(from + ri(3, 6) / 10).toFixed(1)}%`, source: "System", itemStatus: k === 0 && s.id % 3 === 0 ? "monitoring" : "resolved" });
      rows.push({ ...base(Math.max(0, day - 2)), category: "status", actorName: "Quality Analyst", title: `${country(a)} traffic reactivated`,
        description: `Supplier traffic for ${country(a)} was reactivated following completion of the quality review.`,
        reference: country(a), referenceLabel: "Supplier market", previousValue: "Restricted", newValue: "Active", source: "Web UI" });
    }
    /* credential rotation */
    rows.push({ ...base(ri(5, DAYS)), category: "api", actorName: "API Integration Manager", title: "Production credential rotated",
      description: "The credential reference associated with the production Supply API was rotated. Secret values are not exposed in activity records.",
      reference: `CRED-${String(ri(10, 999)).padStart(5, "0")}`, referenceLabel: "Production", previousValue: "Version 6", newValue: "Version 7", source: "Secure Credential Service" });
    /* escalations: about half the suppliers have one still open */
    for (let k = 0; k < 2; k++) {
      const a = pick(mine);
      const open = k === 0 && s.id % 2 === 0;
      rows.push({ ...base(open ? ri(1, 6) : ri(10, DAYS)), category: "note", actorName: "Project Manager", severity: "warning", title: "Operational escalation opened",
        description: `Lower-than-expected conversion was observed on ${a.name} in ${country(a)}. Traffic remains active with enhanced monitoring.`,
        reference: `ESC-${String(ri(100, 999)).padStart(5, "0")}`, referenceLabel: a.name, source: "Web UI", itemStatus: open ? "open" : "resolved", priority: pick(["Medium", "Medium", "High", "Low"]) });
    }
    /* monthly reconciliation */
    for (let m = 1; m <= 3; m++) {
      const month = new Date(now.getFullYear(), now.getMonth() - m, 1);
      const name = month.toLocaleDateString("en-US", { month: "long" });
      const hbg = ri(4000, 60000);
      const day = Math.round((now.getTime() - new Date(now.getFullYear(), now.getMonth() - m + 1, ri(3, 9)).getTime()) / 86400000);
      rows.push({ ...base(Math.max(0, day)), category: "reconciliation", actorName: "Finance User", title: `${name} supplier reconciliation approved`,
        description: `Supplier payable completes for the ${name} reconciliation period were reviewed and approved.`,
        reference: `REC-${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-${ri(100, 199)}`, referenceLabel: `${name} reconciliation`,
        previousValue: `HBG: ${hbg.toLocaleString("en-US")}`, newValue: `Payable: ${(hbg - ri(0, 30)).toLocaleString("en-US")}`, source: "Web UI" });
    }
  }
  return rows.sort((a, b) => a.createdAt!.getTime() - b.createdAt!.getTime());
}
