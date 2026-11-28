/* export-center.php Download: builds the export's file from its saved spec (CSV, Excel or JSON) */

import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db, exportHistory } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { buildExport, parseSpec } from "@/lib/export-center";
import { KEEP_DAYS } from "@/config/export-center";

const cell = (v: string | number) => (typeof v === "number" ? String(v) : `"${(/^[=+\-@]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`);
const html = (v: string | number) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;");

export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const user = await getCurrentUser();
  if (!user || !canDo(user.permissions, "Report.Export")) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const { code } = await params;
  const [h] = await db.select().from(exportHistory).where(eq(exportHistory.code, code));
  const spec = h ? parseSpec(h.spec) : null;
  if (!h || !spec || !["Ready", "Emailed"].includes(h.status)) return NextResponse.json({ error: "Not available" }, { status: 404 });
  if (Date.now() - h.requestedAt.getTime() > (KEEP_DAYS + 1) * 864e5) return NextResponse.json({ error: "Expired" }, { status: 410 });
  const t = await buildExport(spec), name = `${h.code}-${h.name.replace(/\W+/g, "-").toLowerCase()}`;
  if (h.format === "JSON") return new NextResponse(JSON.stringify(t.rows.map((r) => Object.fromEntries(t.head.map((k, i) => [k, r[i]]))), null, 2), { headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="${name}.json"` } });
  if (h.format === "Excel") return new NextResponse(`﻿<html><head><meta charset="utf-8"></head><body><table><tr>${t.head.map((x) => `<th>${html(x)}</th>`).join("")}</tr>${t.rows.map((r) => `<tr>${r.map((v) => `<td>${html(v)}</td>`).join("")}</tr>`).join("")}</table></body></html>`,
    { headers: { "Content-Type": "application/vnd.ms-excel", "Content-Disposition": `attachment; filename="${name}.xls"` } });
  return new NextResponse(`﻿${[t.head.map(cell).join(","), ...t.rows.map((r) => r.map(cell).join(","))].join("\r\n")}`, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}.csv"` } });
}
