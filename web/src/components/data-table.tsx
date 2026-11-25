import Link from "next/link";
import { Table, THead, TBody, TR, TH, TD, type TableVariant } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type Column<T> = {
  header: React.ReactNode;
  cell: (row: T, index: number) => React.ReactNode;
  className?: string;
  align?: "left" | "right" | "center";
  /** makes the header sortable (DataTables ▲▼); the page maps this key to a DB column */
  sortKey?: string;
};

type SortState = { sp: Record<string, string | undefined>; /** column the server sorts by when ?sort is absent (shown ▲) */ defaultKey?: string };

function sortHref(sp: Record<string, string | undefined>, key: string, defaultKey?: string) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) if (v && k !== "page" && k !== "sort" && k !== "dir") q.set(k, v);
  const nextDir = (sp.sort ?? defaultKey) === key && sp.dir !== "desc" ? "desc" : "asc";
  q.set("sort", key);
  q.set("dir", nextDir);
  return `?${q.toString()}`;
}

/** DataTables-look table; sorting and paging run on the server through the URL. */
export function DataTable<T>({
  columns, rows, empty = "No data available in table", rowKey, sort, variant,
}: {
  columns: Column<T>[]; rows: T[]; empty?: React.ReactNode; rowKey?: (row: T, i: number) => React.Key; sort?: SortState; variant?: TableVariant;
}) {
  const align = (a?: string) => (a === "right" ? "text-right" : a === "center" ? "text-center" : "");
  return (
    <Table variant={variant}>
      <THead>
        <tr>
          {columns.map((c, i) => {
            const sortable = !!(sort && c.sortKey);
            const active = sortable && (sort!.sp.sort ?? sort!.defaultKey) === c.sortKey;
            return (
              <TH key={i} className={cn(align(c.align), c.className)} data-sortable={sortable || undefined}
                aria-sort={active ? (sort!.sp.dir === "desc" ? "descending" : "ascending") : undefined}>
                {sortable ? (
                  <Link href={sortHref(sort!.sp, c.sortKey!, sort!.defaultKey)} scroll={false} className="before:absolute before:inset-0">{c.header}</Link>
                ) : c.header}
              </TH>
            );
          })}
        </tr>
      </THead>
      <TBody>
        {rows.length === 0 ? (
          <tr><td colSpan={columns.length} className="dt-empty">{empty}</td></tr>
        ) : (
          rows.map((row, ri) => (
            <TR key={rowKey ? rowKey(row, ri) : ri}>
              {columns.map((c, ci) => (
                <TD key={ci} className={cn(align(c.align), c.className)}>{c.cell(row, ri)}</TD>
              ))}
            </TR>
          ))
        )}
      </TBody>
    </Table>
  );
}

/** Two-line cell: .client-name (navy, semibold) + .client-id (10px grey) */
export function Cell2({ title, sub, href }: { title: React.ReactNode; sub?: React.ReactNode; href?: string }) {
  return (
    <div className="min-w-0">
      {href ? (
        <Link href={href} className="font-medium text-heading hover:text-gold">{title}</Link>
      ) : (
        <div className="font-medium text-heading">{title}</div>
      )}
      {sub && <div className="mt-0.5 text-[10px] text-[#8a8d94]">{sub}</div>}
    </div>
  );
}

export function Progress({ value, tone = "primary" }: { value: number; tone?: "primary" | "success" | "warning" | "danger" }) {
  const v = Math.max(0, Math.min(100, value));
  const bg = { primary: "bg-primary", success: "bg-[#49ae9c]", warning: "bg-gold", danger: "bg-danger" }[tone];
  return (
    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#eef0f3]">
      <div className={cn("h-full rounded-full", bg)} style={{ width: `${v}%` }} />
    </div>
  );
}
