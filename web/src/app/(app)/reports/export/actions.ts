"use server";

/* export-center.php actions: preview and run an export, save / delete a template, run again, delete an export */

import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, exportHistory, exportTemplates } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { buildExport, parseSpec } from "@/lib/export-center";
import { DIMS, FORMATS, METRICS, RELS, type ExportSpec } from "@/config/export-center";

type Res = { ok?: boolean; error?: string; message?: string };
async function guard() {
  const user = await assertPermission("reports");
  if (!canDo(user.permissions, "Report.Export")) throw new Error("You don't have permission to do that");
  return user;
}
function clean(s: ExportSpec): ExportSpec | string {
  const dims = DIMS.map(([k]) => k).filter((k) => s.dims?.includes(k)), metrics = METRICS.map(([k]) => k).filter((k) => s.metrics?.includes(k));
  if (!metrics.length) return "Choose at least one metric.";
  const out: ExportSpec = { dims, metrics, totals: !!s.totals };
  if (s.rel && RELS.some(([k]) => k === s.rel)) out.rel = s.rel;
  else {
    if (!/^\d{4}-\d{2}$/.test(s.from ?? "") || !/^\d{4}-\d{2}$/.test(s.to ?? "") || s.from! > s.to!) return "Choose a From month on or before the To month.";
    out.from = s.from; out.to = s.to;
  }
  if (s.client) out.client = String(Number(s.client));
  if (s.supplier) out.supplier = String(Number(s.supplier));
  return out;
}
async function nextCode(table: "export_history" | "export_templates", prefix: string, pad: number) {
  const res = (await db.execute(sql`SELECT COALESCE(MAX(CAST(SUBSTRING(code, ${prefix.length + 1}) AS UNSIGNED)), 0) + 1 AS n FROM ${sql.raw(table)}`)) as unknown as [{ n: number }[]];
  return `${prefix}${String(Number(res[0][0].n)).padStart(pad, "0")}`;
}

export async function previewExport(spec: ExportSpec): Promise<{ error?: string; head?: string[]; rows?: (string | number)[][]; total?: number }> {
  try {
    await guard();
    const s = clean(spec);
    if (typeof s === "string") return { error: s };
    const t = await buildExport(s);
    return { head: t.head, rows: t.rows.slice(0, 8), total: t.rows.length };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}

export async function runExport(name: string, format: string, spec: ExportSpec, templateCode: string | null): Promise<Res & { code?: string }> {
  try {
    const user = await guard();
    const s = clean(spec), nm = name.trim().slice(0, 120);
    if (typeof s === "string") return { error: s };
    if (!nm) return { error: "Enter a name." };
    if (!FORMATS.includes(format)) return { error: "Choose a format." };
    const t = await buildExport(s), code = await nextCode("export_history", "EXP-", 6);
    await db.insert(exportHistory).values({ code, name: nm, templateCode, spec: JSON.stringify(s), format, rowsCount: t.rows.length, status: "Ready", requestedBy: user.id, requestedAt: new Date() });
    if (templateCode) await db.update(exportTemplates).set({ lastExportedAt: new Date() }).where(eq(exportTemplates.code, templateCode));
    const [h] = await db.select({ id: exportHistory.id }).from(exportHistory).where(eq(exportHistory.code, code));
    await audit(user.id, "exported", "export", h.id, `${code} ${nm}: ${format}, ${t.rows.length} rows`);
    revalidatePath("/reports/export");
    return { ok: true, message: `${code} is ready to download`, code };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}

export async function saveTemplate(id: number | null, name: string, format: string, spec: ExportSpec): Promise<Res> {
  try {
    const user = await guard();
    const s = clean(spec), nm = name.trim().slice(0, 120);
    if (typeof s === "string") return { error: s };
    if (!nm) return { error: "Enter a name." };
    if (!FORMATS.includes(format)) return { error: "Choose a format." };
    let code: string;
    if (id) {
      const [t] = await db.select().from(exportTemplates).where(eq(exportTemplates.id, id));
      if (!t) return { error: "Template not found." };
      await db.update(exportTemplates).set({ name: nm, format, spec: JSON.stringify(s) }).where(eq(exportTemplates.id, id));
      code = t.code;
    } else {
      code = await nextCode("export_templates", "TPL-", 3);
      await db.insert(exportTemplates).values({ code, name: nm, format, spec: JSON.stringify(s), createdBy: user.id, createdAt: new Date() });
    }
    const [t] = await db.select({ id: exportTemplates.id }).from(exportTemplates).where(eq(exportTemplates.code, code));
    await audit(user.id, id ? "updated" : "created", "export_template", t.id, `${code} ${nm}`);
    revalidatePath("/reports/export");
    return { ok: true, message: id ? "Template saved" : `${code} saved` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}

export async function deleteTemplate(id: number): Promise<Res> {
  try {
    const user = await guard();
    const [t] = await db.select().from(exportTemplates).where(eq(exportTemplates.id, id));
    if (!t) return { error: "Template not found." };
    const used = (await db.execute(sql`SELECT COUNT(*) AS n FROM report_schedules WHERE template_code = ${t.code}`)) as unknown as [{ n: number }[]];
    if (Number(used[0][0].n)) return { error: "Delete or change the schedules that use this template first." };
    await db.delete(exportTemplates).where(eq(exportTemplates.id, id));
    await audit(user.id, "deleted", "export_template", id, `${t.code} ${t.name}`, { previous: t.spec });
    revalidatePath("/reports/export");
    return { ok: true, message: "Template deleted" };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}

export async function historyCommand(id: number, kind: "rerun" | "delete"): Promise<Res> {
  try {
    const user = await guard();
    const [h] = await db.select().from(exportHistory).where(eq(exportHistory.id, id));
    if (!h) return { error: "Export not found." };
    if (kind === "rerun") {
      const spec = parseSpec(h.spec);
      if (!spec) return { error: "This export has no saved spec to run again." };
      return runExport(h.name, h.format, spec, h.templateCode);
    }
    if (h.scheduleCode) return { error: "Scheduled exports stay in the history." };
    await db.delete(exportHistory).where(eq(exportHistory.id, id));
    await audit(user.id, "deleted", "export", id, `${h.code} ${h.name}`);
    revalidatePath("/reports/export");
    return { ok: true, message: `${h.code} deleted` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}
