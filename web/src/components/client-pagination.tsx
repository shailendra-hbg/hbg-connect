"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Table } from "@/components/ui/table";
import { pageNumbers } from "@/components/pagination";

/** Paging state for rows filtered in the browser; the page snaps back into range when the rows shrink. */
export function usePaged<T>(rows: T[], pageSize = 10) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const cur = Math.min(page, pages);
  return { page: cur, pages, setPage, total: rows.length, pageSize, shown: rows.slice((cur - 1) * pageSize, cur * pageSize) };
}

/** .datatable-footer for tables paged in the browser: "Showing 1 to 10 of 42 entries" and the page buttons. */
export function ClientPagination({ page, pages, total, pageSize, setPage, entity = "entries", labels = "icons" }: {
  page: number; pages: number; total: number; pageSize: number; setPage: (p: number) => void; entity?: string;
  /** a few original tables use the words Previous / Next instead of chevrons */
  labels?: "icons" | "text";
}) {
  const btn = (key: React.Key, content: React.ReactNode, target: number, state?: "active" | "disabled", label?: string) => (
    <li key={key} className={state}>
      <button type="button" className="page-link" aria-label={label} aria-current={state === "active" ? "page" : undefined}
        disabled={state === "disabled"} onClick={() => setPage(target)}>{content}</button>
    </li>
  );
  return (
    <div className="flex flex-wrap items-center border-t border-[#e6e6e6] px-[13px] pb-2 pt-[5px] text-xs">
      <div className="w-full pt-[4.8px] text-center text-[#212529] md:w-1/2 md:text-left" role="status">
        Showing {total ? (page - 1) * pageSize + 1 : 0} to {Math.min(page * pageSize, total)} of {total} {entity}
      </div>
      <nav className="w-full md:w-1/2" aria-label="Pagination">
        <ul className="dt-pagination justify-center md:justify-end">
          {btn("prev", labels === "icons" ? <Icon name="fas fa-chevron-left" /> : "Previous", page - 1, page <= 1 ? "disabled" : undefined, "Previous")}
          {pageNumbers(page, pages).map((n, i) => n === "…"
            ? <li key={`e${i}`} className="disabled"><span className="page-link">…</span></li>
            : btn(n, n, n, n === page ? "active" : undefined))}
          {btn("next", labels === "icons" ? <Icon name="fas fa-chevron-right" /> : "Next", page + 1, page >= pages ? "disabled" : undefined, "Next")}
        </ul>
      </nav>
    </div>
  );
}

/**
 * A server-rendered table paged in the browser: the page passes its <thead> and every <tr>,
 * this shows `pageSize` rows at a time with the footer underneath.
 */
export function PagedTable({ head, rows, empty = "No data available in table", colSpan, pageSize = 10, entity }: {
  head: React.ReactNode; rows: React.ReactNode[]; empty?: React.ReactNode; colSpan: number; pageSize?: number; entity?: string;
}) {
  const p = usePaged(rows, pageSize);
  return (
    <>
      <Table>
        {head}
        <tbody>
          {rows.length === 0 ? <tr><td colSpan={colSpan} className="text-center">{empty}</td></tr> : p.shown}
        </tbody>
      </Table>
      <ClientPagination {...p} entity={entity} />
    </>
  );
}
