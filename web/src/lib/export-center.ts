import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { KEEP_DAYS, METRICS, containsText, rangeText, specRange, type ExportSpec } from "@/config/export-center";
import { loadSchedules } from "@/lib/report-schedules";

/* export-center.php: the report builder over the reconciliation records (the same figures as Finance Reports),
   report templates, scheduled reports and the export history. Files are built from the spec when downloaded. */

type Row = Record<string, string | number | null>;
const RANK = ["Discrepancy", "Open", "In Progress", "In Field", "Reconciled"];
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];
export const parseSpec = (s: unknown): ExportSpec | null => { try { const x = JSON.parse(String(s)); return x && Array.isArray(x.dims) && Array.isArray(x.metrics) ? x : null; } catch { return null; } };

/** the table an export spec produces: header and rows (text and numbers), with an optional totals row */
export async function buildExport(spec: ExportSpec) {
  const cur = ymd(new Date()).slice(0, 7), [from, to] = specRange(spec, cur);
  const dims = spec.dims.filter((d) => ["month", "client", "supplier"].includes(d)), metrics = spec.metrics.filter((m) => METRICS.some(([k]) => k === m));
  const lines = await run(sql`SELECT r.month, r.client_id, c.name AS client, l.supplier_id, s.name AS supplier, r.status, SUM(l.hbg_completes) AS rec,
    SUM(COALESCE(l.client_approved, l.hbg_completes)) AS appr, SUM(l.hbg_completes - IF(l.client_approved IS NULL, 0, l.rejected_supplier)) AS pay,
    SUM(COALESCE(l.client_approved, l.hbg_completes) * l.client_cpi) AS rev, SUM((l.hbg_completes - IF(l.client_approved IS NULL, 0, l.rejected_supplier)) * l.supplier_cpi) AS cost,
    SUM(IF(l.client_approved IS NULL, 0, l.hbg_completes - l.rejected_supplier - l.client_approved) * l.supplier_cpi) AS absorbed
    FROM recon_records r JOIN recon_lines l ON l.record_id = r.id LEFT JOIN clients c ON c.id = r.client_id LEFT JOIN suppliers s ON s.id = l.supplier_id
    WHERE r.month BETWEEN ${from} AND ${to} ${spec.client ? sql`AND r.client_id = ${Number(spec.client)}` : sql``} ${spec.supplier ? sql`AND l.supplier_id = ${Number(spec.supplier)}` : sql``}
    GROUP BY r.month, r.client_id, c.name, l.supplier_id, s.name, r.status`);
  type G = { key: string; month: string; client: string; supplier: string; rec: number; appr: number; pay: number; rev: number; cost: number; absorbed: number; recon: string };
  const groups = new Map<string, G>();
  for (const l of lines) {
    const month = String(l.month), key = dims.map((d) => (d === "month" ? month : d === "client" ? String(l.client_id) : String(l.supplier_id))).join("|") || "all";
    const g = groups.get(key) ?? { key, month, client: String(l.client ?? ""), supplier: String(l.supplier ?? ""), rec: 0, appr: 0, pay: 0, rev: 0, cost: 0, absorbed: 0, recon: "Reconciled" };
    g.rec += Number(l.rec); g.appr += Number(l.appr); g.pay += Number(l.pay); g.rev += Number(l.rev); g.cost += Number(l.cost); g.absorbed += Number(l.absorbed);
    const st = month === cur ? "In Field" : String(l.status);
    if (RANK.indexOf(st) < RANK.indexOf(g.recon)) g.recon = st;
    groups.set(key, g);
  }
  const rows = [...groups.values()].sort((a, b) => (dims.includes("month") ? b.month.localeCompare(a.month) || b.rev - a.rev : b.rev - a.rev));
  const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0);
  const val = (g: Omit<G, "key" | "month" | "client" | "supplier">, k: string): number | string => ({
    rec: g.rec, appr: g.appr, rej: g.rec - g.appr, rejPct: pc(g.rec - g.appr, g.rec), pay: g.pay, rev: g.rev, cpi: g.appr ? g.rev / g.appr : 0, cost: g.cost, scpi: g.pay ? g.cost / g.pay : 0,
    absorbed: g.absorbed, margin: g.rev - g.cost, mPct: pc(g.rev - g.cost, g.rev), recon: g.recon,
  } as Record<string, number | string>)[k];
  const fmt = (k: string, v: number | string) => { const dp = METRICS.find(([m]) => m === k)![2]; return dp == null ? v : +(+v).toFixed(dp); };
  const head = [...dims.map((d) => ({ month: "Month", client: "Client", supplier: "Supplier" })[d]!), ...metrics.map((m) => METRICS.find(([k]) => k === m)![1])];
  const body: (string | number)[][] = rows.map((g) => [...dims.map((d) => (d === "month" ? g.month : d === "client" ? g.client : g.supplier)), ...metrics.map((m) => fmt(m, val(g, m)))]);
  if (spec.totals && rows.length > 1) {
    const t = rows.reduce((s, g) => ({ rec: s.rec + g.rec, appr: s.appr + g.appr, pay: s.pay + g.pay, rev: s.rev + g.rev, cost: s.cost + g.cost, absorbed: s.absorbed + g.absorbed, recon: "" }), { rec: 0, appr: 0, pay: 0, rev: 0, cost: 0, absorbed: 0, recon: "" });
    body.push([...dims.map((_, i) => (i ? "" : "Total")), ...metrics.map((m) => (m === "recon" ? "" : fmt(m, val(t, m))))]);
  }
  return { head, rows: body };
}

export async function loadExportCenter(sp: Record<string, string | undefined> = {}) {
  const today = ymd(new Date()), cur = today.slice(0, 7);
  const [tpls, hist, schedules, cls, sups] = await Promise.all([
    run(sql`SELECT t.*, u.name AS by_name FROM export_templates t LEFT JOIN users u ON u.id = t.created_by ORDER BY t.code`),
    run(sql`SELECT h.*, u.name AS by_name FROM export_history h LEFT JOIN users u ON u.id = h.requested_by ORDER BY h.requested_at DESC, h.id DESC`),
    loadSchedules(), run(sql`SELECT id, name FROM clients ORDER BY name`), run(sql`SELECT id, name FROM suppliers ORDER BY id`),
  ]);
  /* row counts the seed left empty: built once from the spec and stored */
  for (const h of hist.filter((x) => x.rows_count == null && x.spec && x.status !== "Failed")) {
    const spec = parseSpec(h.spec);
    if (!spec) continue;
    h.rows_count = (await buildExport(spec)).rows.length;
    await db.execute(sql`UPDATE export_history SET rows_count = ${h.rows_count} WHERE id = ${Number(h.id)}`);
  }
  const templates = tpls.map((t) => {
    const spec = parseSpec(t.spec) ?? { dims: [], metrics: [] };
    return { id: Number(t.id), code: String(t.code), name: String(t.name), format: String(t.format), spec, by: String(t.by_name ?? "—"), contains: containsText(spec), range: rangeText(spec, cur),
      last: t.last_exported_at ? String(t.last_exported_at).slice(0, 16) : "", schedules: schedules.filter((s) => s.template === t.code).length };
  });
  const keepFrom = ymd(new Date(Date.now() - KEEP_DAYS * 864e5));
  const history = hist.map((h) => {
    const at = String(h.requested_at).replace("T", " ").slice(0, 16), spec = h.spec ? parseSpec(h.spec) : null, status = String(h.status);
    const state = (status === "Ready" || status === "Emailed") && at.slice(0, 10) < keepFrom ? "Expired" : status;
    const expires = ymd(new Date(Date.parse(`${at.slice(0, 10)}T00:00:00Z`) + KEEP_DAYS * 864e5));
    return { id: Number(h.id), code: String(h.code), name: String(h.name), template: h.template_code ? String(h.template_code) : null, schedule: h.schedule_code ? String(h.schedule_code) : null, page: h.page ? String(h.page) : null,
      spec, contains: spec ? `${containsText(spec)} • ${rangeText(spec, cur)}` : "As on the report page", format: String(h.format), rows: h.rows_count == null ? null : Number(h.rows_count), state, error: h.error ? String(h.error) : "",
      recipients: h.recipients ? String(h.recipients) : "", by: String(h.by_name ?? "—"), at, expires };
  });
  const st = sp.status ?? "", q = sp.q?.trim().toLowerCase();
  const rows = history.filter((h) => (!st || h.state === st) && (!sp.format || h.format === sp.format) && (!sp.kind || (sp.kind === "manual" ? !h.schedule : !!h.schedule))
    && (!q || [h.code, h.name, h.by, h.schedule ?? "", h.template ?? ""].some((v) => v.toLowerCase().includes(q))));
  const month = history.filter((h) => h.at.slice(0, 7) === cur), manual = month.filter((h) => !h.schedule).length, ready = history.filter((h) => h.state === "Ready");
  const d7 = ymd(new Date(Date.now() - 7 * 864e5)), failed = history.filter((h) => h.state === "Failed" && h.at.slice(0, 10) >= d7);
  return {
    today, cur, templates, schedules, rows,
    kpi: { month: month.length, manual, ready: ready.length, oldestKept: ready.map((h) => h.expires).sort()[0] ?? "", active: schedules.filter((s) => s.active).length, total: schedules.length, failed: failed.length, lastFailed: failed[0]?.name ?? "" },
    opts: { clients: cls.map((c) => ({ value: String(c.id), label: String(c.name) })), suppliers: sups.map((s) => ({ value: String(s.id), label: String(s.name) })) },
  };
}
export type ExportCenter = Awaited<ReturnType<typeof loadExportCenter>>;
