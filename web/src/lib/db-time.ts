/* Raw SQL results (db.execute) come back from mysql2 as Dates built from the stored wall time in the process's
   local zone, while the sessions store UTC. These read the wall time back as UTC (DATETIME) or as a plain day (DATE),
   whatever zone the server runs in. */
const p2 = (n: number) => String(n).padStart(2, "0");
export function utcOf(v: unknown): Date | null {
  if (v == null) return null;
  if (!(v instanceof Date)) { const s = String(v); return new Date(s.length === 10 ? `${s}T00:00:00Z` : s.replace(" ", "T") + (s.length <= 19 ? "Z" : "")); }
  return new Date(Date.UTC(v.getFullYear(), v.getMonth(), v.getDate(), v.getHours(), v.getMinutes(), v.getSeconds()));
}
export function ymd(v: unknown): string | null {
  if (v == null) return null;
  if (!(v instanceof Date)) return String(v).slice(0, 10);
  return `${v.getFullYear()}-${p2(v.getMonth() + 1)}-${p2(v.getDate())}`;
}
