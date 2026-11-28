"use client";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

/* CSV and Excel downloads of a report table built on the server */
export function ExportRows({ head, rows, name }: { head: string[]; rows: (string | number)[][]; name: string }) {
  const save = (excel: boolean) => {
    const all = [head, ...rows], esc = (v: string | number) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const body = excel ? `﻿<html><head><meta charset="utf-8"></head><body><table>${all.map((r, i) => `<tr>${r.map((v) => (i ? `<td>${esc(v)}</td>` : `<th>${esc(v)}</th>`)).join("")}</tr>`).join("")}</table></body></html>`
      : all.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([body], { type: excel ? "application/vnd.ms-excel" : "text/csv;charset=utf-8" }));
    a.download = `${name}.${excel ? "xls" : "csv"}`; a.click();
  };
  return <div className="flex gap-2">
    <Button type="button" variant="light" size="sm" onClick={() => save(false)}><Icon name="fas fa-file-csv" className="mr-1" />CSV</Button>
    <Button type="button" variant="light" size="sm" onClick={() => save(true)}><Icon name="fas fa-file-excel" className="mr-1" />Excel</Button>
  </div>;
}
