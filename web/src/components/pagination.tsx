import Link from "next/link";
import { Icon } from "@/components/ui/icon";

/** DataTables "simple_numbers" with 7 buttons: 1 2 3 4 5 … 10 / 1 … 4 5 6 … 10 / 1 … 6 7 8 9 10 */
export function pageNumbers(page: number, pages: number): (number | "…")[] {
  const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  if (pages <= 7) return range(1, pages);
  if (page <= 4) return [...range(1, 5), "…", pages];
  if (page >= pages - 3) return [1, "…", ...range(pages - 4, pages)];
  return [1, "…", page - 1, page, page + 1, "…", pages];
}

/**
 * .datatable-footer from the original pages (dom: 'rt' + footer with "i" and "p"):
 * "Showing 1 to 10 of 42 clients" on the left, Bootstrap pagination with chevrons on the right.
 */
export function Pagination({
  page, pageSize, total, searchParams, entity = "entries", labels = "icons", param = "page",
}: {
  page: number; pageSize: number; total: number; searchParams: Record<string, string | undefined>;
  /** word after the total, e.g. "clients" (language.info in the PHP) */
  entity?: string;
  /** a few original tables use the words Previous / Next instead of chevrons */
  labels?: "icons" | "text";
  /** URL parameter that holds the page, when one screen pages several tables */
  param?: string;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) if (v && k !== param) sp.set(k, v);
    if (p > 1) sp.set(param, String(p));
    const q = sp.toString();
    return q ? `?${q}` : "?";
  };
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  const item = (key: React.Key, content: React.ReactNode, target: number | null, state?: "active" | "disabled", label?: string) => (
    <li key={key} className={state}>
      {target === null || state ? (
        <span className="page-link" aria-current={state === "active" ? "page" : undefined} aria-disabled={state === "disabled" || undefined}>{content}</span>
      ) : (
        <Link href={href(target)} scroll={false} className="page-link" aria-label={label}>{content}</Link>
      )}
    </li>
  );

  return (
    <div className="flex flex-wrap items-center border-t border-[#e6e6e6] px-[13px] pb-2 pt-[5px] text-xs">
      <div className="w-full pt-[4.8px] text-center text-[#212529] md:w-1/2 md:text-left" role="status">
        Showing {from} to {to} of {total} {entity}
      </div>
      <nav className="w-full md:w-1/2" aria-label="Pagination">
        <ul className="dt-pagination justify-center md:justify-end">
          {item("prev", labels === "icons" ? <Icon name="fas fa-chevron-left" /> : "Previous", page - 1, page <= 1 ? "disabled" : undefined, "Previous")}
          {pageNumbers(page, pages).map((n, i) =>
            n === "…" ? item(`e${i}`, "…", null, "disabled") : item(n, n, n, n === page ? "active" : undefined))}
          {item("next", labels === "icons" ? <Icon name="fas fa-chevron-right" /> : "Next", page + 1, page >= pages ? "disabled" : undefined, "Next")}
        </ul>
      </nav>
    </div>
  );
}
