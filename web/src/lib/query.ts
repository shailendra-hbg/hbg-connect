import "server-only";
import { and, like, or, eq, asc, desc, gte, lt, sql, getTableName, type SQL, type AnyColumn, type Column } from "drizzle-orm";
import { CUSTOM, customRange } from "@/lib/date-range";

export type SP = Record<string, string | string[] | undefined>;

/** DataTables pageLength used by the original list pages */
export const PAGE_SIZE = 10;

/** Flatten Next searchParams into simple strings. */
export function flat(sp: SP): Record<string, string | undefined> {
  const o: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(sp)) o[k] = Array.isArray(v) ? v[0] : v;
  return o;
}

export function pageOf(sp: Record<string, string | undefined>) {
  const p = Math.max(1, Number(sp.page) || 1);
  return { page: p, limit: PAGE_SIZE, offset: (p - 1) * PAGE_SIZE };
}

/** Build WHERE from a search term over columns + equality filters. */
export function whereOf(
  q: string | undefined,
  searchCols: AnyColumn[],
  filters: [AnyColumn, string | undefined | number | boolean][] = [],
  extra: (SQL | undefined)[] = [],
) {
  const parts: (SQL | undefined)[] = [...extra];
  if (q) parts.push(or(...searchCols.map((c) => like(c, `%${q}%`))));
  for (const [col, val] of filters) if (val !== undefined && val !== "") parts.push(eq(col, val));
  return parts.length ? and(...parts) : undefined;
}

/**
 * ORDER BY from ?sort=key&dir=asc|desc, restricted to a whitelist of
 * sortable expressions so user input never reaches SQL directly.
 */
export function orderOf(sp: Record<string, string | undefined>, allowed: Record<string, AnyColumn | SQL>, fallback: SQL) {
  const expr = sp.sort ? allowed[sp.sort] : undefined;
  if (!expr) return fallback;
  return sp.dir === "desc" ? desc(expr) : asc(expr);
}

/** createdAt >= now - N days from ?range=7|30|90|365, or between ?from and ?to for ?range=custom */
export function rangeOf(sp: Record<string, string | undefined>, col: AnyColumn) {
  if (sp.range === CUSTOM) {
    const r = customRange(sp.from, sp.to);
    return r ? and(gte(col, r.start), lt(col, r.end)) : undefined;
  }
  const days = Number(sp.range);
  if (!days) return undefined;
  return gte(col, new Date(Date.now() - days * 86400000));
}

export const RANGE_OPTIONS = [
  { value: "7", label: "Last 7 Days" },
  { value: "30", label: "Last 30 Days" },
  { value: "90", label: "Last 90 Days" },
  { value: "365", label: "This Year" },
];

/**
 * A column written as `table`.`column`. Drizzle prints plain `column` inside raw sql``, which in a
 * correlated subquery silently binds to the inner table (e.g. `id` = the survey's id, not the project's).
 */
export function qc(c: Column) {
  return sql.raw(`\`${getTableName(c.table)}\`.\`${c.name}\``);
}
