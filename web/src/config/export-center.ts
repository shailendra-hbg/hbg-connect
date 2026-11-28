/* export-center.php: report builder fields (client-safe) */

export const DIMS: [string, string][] = [["month", "Month"], ["client", "Client"], ["supplier", "Supplier"]];
/* [key, column, decimals (null = text)] */
export const METRICS: [string, string, number | null][] = [
  ["rec", "Reported Completes", 0], ["appr", "Client Approved", 0], ["rej", "Rejected", 0], ["rejPct", "Rejection %", 1], ["pay", "Supplier Payable", 0],
  ["rev", "Revenue (USD)", 2], ["cpi", "Average CPI (USD)", 2], ["cost", "Supplier Cost (USD)", 2], ["scpi", "Average Supplier Cost (USD)", 2],
  ["absorbed", "Absorbed Cost (USD)", 2], ["margin", "Gross Margin (USD)", 2], ["mPct", "Margin %", 1], ["recon", "Reconciliation", null],
];
export const RELS: [string, string][] = [["mtd", "This month"], ["last", "Last month"], ["q", "Last 3 months"], ["last12", "Last 12 months"], ["ytd", "Year to date"]];
export const FORMATS = ["CSV", "Excel", "JSON"];
export const KEEP_DAYS = 7;
export type ExportSpec = { dims: string[]; metrics: string[]; rel?: string; from?: string; to?: string; client?: string; supplier?: string; totals?: boolean };

const monthAdd = (m: string, n: number) => { const d = new Date(`${m}-01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
/** [from, to] months of a spec, given the current month */
export function specRange(s: ExportSpec, cur: string): [string, string] {
  if (s.rel === "mtd") return [cur, cur];
  if (s.rel === "last") return [monthAdd(cur, -1), monthAdd(cur, -1)];
  if (s.rel === "q") return [monthAdd(cur, -2), cur];
  if (s.rel === "last12") return [monthAdd(cur, -11), cur];
  if (s.rel === "ytd") return [`${cur.slice(0, 4)}-01`, cur];
  return [s.from ?? cur, s.to ?? cur];
}
const mName = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
export function rangeText(s: ExportSpec, cur: string) {
  const rel = RELS.find(([k]) => k === s.rel);
  if (rel) return rel[1];
  const [f, t] = specRange(s, cur);
  return f === t ? `${mName(f)}${t === cur ? " (to date)" : ""}` : `${mName(f)} to ${mName(t)}${t === cur ? " (to date)" : ""}`;
}
export const containsText = (s: ExportSpec) => `${s.dims.map((d) => DIMS.find(([k]) => k === d)?.[1]).join(", ") || "Total"}: ${s.metrics.map((m) => METRICS.find(([k]) => k === m)?.[1].replace(" (USD)", "")).join(", ")}`;
