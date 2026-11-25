/* Custom date ranges (?range=custom&from=YYYY-MM-DD&to=YYYY-MM-DD), shared by the Date Range filters. */

export const CUSTOM = "custom";
export const MAX_CUSTOM_DAYS = 366;
const DAY = 86400000;
const ISO = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

/** local YYYY-MM-DD (what <input type="date"> uses) */
export function isoDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function parse(s: string | null | undefined) {
  if (!s || !ISO.test(s)) return null;
  const [y, m, d] = s.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.getMonth() === m - 1 ? date : null;
}

/** [start, end) for a valid from/to pair (to is inclusive, so end is the next midnight), else null */
export function customRange(from: string | null | undefined, to: string | null | undefined) {
  const start = parse(from), last = parse(to);
  if (!start || !last || last < start) return null;
  const end = new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1);
  const days = Math.round((end.getTime() - start.getTime()) / DAY);
  if (days > MAX_CUSTOM_DAYS) return null;
  return { start, end, days, from: from!, to: to! };
}

/** why a from/to pair is not usable, for the filter's inline error */
export function rangeError(from: string, to: string) {
  if (!parse(from) || !parse(to)) return "Select both dates.";
  if (parse(to)! < parse(from)!) return "End date must be on or after the start date.";
  if (!customRange(from, to)) return `Choose a range of up to ${MAX_CUSTOM_DAYS} days.`;
  return null;
}

/** "01 Nov – 24 Nov" (this year), "01 Nov – 24 Nov 2025", "15 Dec 2025 – 10 Jan 2026" */
export function rangeLabel(from: string, to: string) {
  const a = parse(from), b = parse(to);
  if (!a || !b) return "";
  const short = (d: Date) => `${String(d.getDate()).padStart(2, "0")} ${d.toLocaleDateString("en-US", { month: "short" })}`;
  if (a.getFullYear() !== b.getFullYear()) return `${short(a)} ${a.getFullYear()} – ${short(b)} ${b.getFullYear()}`;
  return b.getFullYear() === new Date().getFullYear() ? `${short(a)} – ${short(b)}` : `${short(a)} – ${short(b)} ${b.getFullYear()}`;
}
