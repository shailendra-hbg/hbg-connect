/* export-center.php: report templates and the export history (scheduled runs of the last 12 days and manual exports).
   Run standalone with: npx tsx src/db/export-center.ts */

import { sql } from "drizzle-orm";
import type { MySql2Database } from "drizzle-orm/mysql2";

type Exec = Pick<MySql2Database, "execute">;
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
const ymd = (d: Date) => d.toISOString().slice(0, 10);

export async function seedExportCenter(db: Exec) {
  const run = (s: string) => db.execute(sql.raw(s));
  const q = async <T>(s: string) => ((await db.execute(sql.raw(s))) as unknown as [T[], unknown])[0];
  await run(`CREATE TABLE IF NOT EXISTS export_templates (id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(12) NOT NULL UNIQUE, name VARCHAR(120) NOT NULL, format VARCHAR(10) NOT NULL,
    spec VARCHAR(1000) NOT NULL, created_by INT NULL, last_exported_at DATETIME NULL, created_at DATETIME NOT NULL)`);
  await run(`CREATE TABLE IF NOT EXISTS export_history (id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(12) NOT NULL UNIQUE, name VARCHAR(120) NOT NULL, template_code VARCHAR(12) NULL,
    schedule_code VARCHAR(12) NULL, page VARCHAR(20) NULL, spec VARCHAR(1000) NULL, format VARCHAR(10) NOT NULL, rows_count INT NULL, status VARCHAR(12) NOT NULL, error VARCHAR(300) NULL,
    recipients VARCHAR(500) NULL, requested_by INT NULL, requested_at DATETIME NOT NULL, INDEX eh_at_idx (requested_at))`);
  await run("DELETE FROM export_history");
  await run("DELETE FROM export_templates");

  const T: [string, string, number, string, object, string][] = [
    ["TPL-001", "Monthly P&L", 8, "Excel", { dims: ["month"], metrics: ["rec", "rev", "cost", "margin", "mPct"], rel: "last12", totals: true }, "2026-06-03"],
    ["TPL-002", "Client invoicing file", 8, "CSV", { dims: ["month", "client"], metrics: ["appr", "cpi", "rev"], rel: "last", totals: true }, "2026-06-05"],
    ["TPL-003", "Supplier payable file", 3, "CSV", { dims: ["month", "supplier"], metrics: ["pay", "scpi", "cost", "absorbed"], rel: "last", totals: true }, "2026-06-09"],
    ["TPL-004", "Reconciliation file", 3, "Excel", { dims: ["month", "client"], metrics: ["rec", "appr", "rej", "rejPct", "pay", "rev", "cost", "recon"], rel: "q", totals: true }, "2026-06-12"],
    ["TPL-005", "Client and supplier detail", 4, "CSV", { dims: ["month", "client", "supplier"], metrics: ["rec", "appr", "rej", "pay", "rev", "cost", "margin"], rel: "mtd", totals: true }, "2026-06-20"],
    ["TPL-006", "Supplier margin", 5, "Excel", { dims: ["supplier"], metrics: ["rec", "rej", "rejPct", "cost", "margin", "mPct"], rel: "ytd", totals: true }, "2026-07-02"],
  ];
  for (const [code, name, by, format, spec, on] of T)
    await run(`INSERT INTO export_templates (code, name, format, spec, created_by, created_at) VALUES ('${code}', '${esc(name)}', '${format}', '${esc(JSON.stringify(spec))}', ${by}, '${on} 10:00:00')`);

  /* scheduled runs of the last 12 days, then the manual exports */
  const scheds = await q<{ code: string; name: string; page: string; template_code: string | null; freq: string; day: number; time: string; groups: string; format: string; rows_sent: number | null; active: number; created_by: number; last_run_at: string | null }>("SELECT * FROM report_schedules");
  const H: string[] = [];
  const today = new Date(), now = today.toISOString().slice(11, 16);
  for (let d = 11; d >= 0; d--) {
    const x = new Date(today.getTime() - d * 864e5), day = ymd(x);
    for (const s of scheds) {
      const runs = s.freq === "daily" || (s.freq === "weekly" && x.getUTCDay() === s.day) || (s.freq === "monthly" && x.getUTCDate() === s.day);
      if (!runs || (d === 0 && s.time > now) || (!s.active && (!s.last_run_at || day > String(s.last_run_at).slice(0, 10)))) continue;
      const tpl = T.find((t) => t[0] === s.template_code);
      H.push(`('${esc(s.name)}', ${s.template_code ? `'${s.template_code}'` : "NULL"}, '${s.code}', ${s.template_code ? "NULL" : `'${s.page}'`}, ${tpl ? `'${esc(JSON.stringify(tpl[4]))}'` : "NULL"}, '${s.format}', ${s.rows_sent ?? "NULL"}, 'Emailed', NULL, '${esc(s.groups.split("|").join(", "))}', ${s.created_by}, '${day} ${s.time}:00')`);
    }
  }
  const ago = (n: number, t: string) => `${ymd(new Date(today.getTime() - n * 864e5))} ${t}:00`;
  const manual: [string, string | null, object | null, string, number, string, string, string | null][] = [
    ["Monthly P&L", "TPL-001", null, "Excel", 8, ago(11, "10:12"), "Ready", null],
    ["Client invoicing file", "TPL-002", null, "CSV", 8, ago(9, "11:40"), "Ready", null],
    ["Supplier payable file", "TPL-003", null, "CSV", 3, ago(9, "11:52"), "Ready", null],
    ["PureSpectrum last month by supplier", null, { dims: ["supplier"], metrics: ["rec", "appr", "rej", "rejPct", "rev", "cost", "margin", "mPct"], rel: "last", client: "15", totals: true }, "Excel", 3, ago(6, "15:05"), "Ready", null],
    ["Supplier margin", "TPL-006", null, "Excel", 5, ago(5, "09:20"), "Ready", null],
    ["Two years by client and supplier", null, { dims: ["month", "client", "supplier"], metrics: ["rec", "appr", "rej", "rejPct", "pay", "rev", "cpi", "cost", "scpi", "absorbed", "margin", "mPct", "recon"], from: ymd(new Date(today.getTime() - 730 * 864e5)).slice(0, 7), to: ymd(today).slice(0, 7), totals: true }, "JSON", 4, ago(3, "16:45"), "Failed", "Timed out after 120 seconds. Try a shorter date range or fewer dimensions."],
    ["Reconciliation file", "TPL-004", null, "Excel", 3, ago(2, "12:30"), "Ready", null],
    ["Client and supplier detail", "TPL-005", null, "CSV", 4, ago(1, "10:05"), "Ready", null],
    ["Mobile Pulse rejections", null, { dims: ["month", "client"], metrics: ["rec", "rej", "rejPct", "pay", "absorbed"], rel: "q", supplier: "5", totals: true }, "CSV", 5, ago(0, "09:48"), "Ready", null],
  ];
  for (const [name, tpl, spec, format, by, at, status, error] of manual) {
    const sp = spec ?? T.find((t) => t[0] === tpl)?.[4];
    H.push(`('${esc(name)}', ${tpl ? `'${tpl}'` : "NULL"}, NULL, NULL, '${esc(JSON.stringify(sp))}', '${format}', NULL, '${status}', ${error ? `'${esc(error)}'` : "NULL"}, NULL, ${by}, '${at}')`);
  }
  /* numbered in time order */
  const rows = H.map((h) => ({ h, at: h.match(/'(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:00)'\)$/)![1] })).sort((a, b) => a.at.localeCompare(b.at));
  await run(`INSERT INTO export_history (code, name, template_code, schedule_code, page, spec, format, rows_count, status, error, recipients, requested_by, requested_at) VALUES ${rows.map((r, i) => `('EXP-${String(1201 + i).padStart(6, "0")}', ${r.h.slice(1)}`).join(", ")}`);
  for (const [code] of T) await run(`UPDATE export_templates SET last_exported_at = (SELECT MAX(requested_at) FROM export_history WHERE template_code = '${code}' AND status <> 'Failed') WHERE code = '${code}'`);
  return { templates: T.length, history: rows.length };
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("db/export-center.ts")) {
  (async () => {
    (await import("./guard")).refuseInProduction("db/export-center.ts");
    const { config } = await import("dotenv");
    config({ path: ".env.local" }); config();
    const mysql = (await import("mysql2/promise")).default;
    const { drizzle } = await import("drizzle-orm/mysql2");
    const { utcSessions } = await import("./utc");
    const pool = utcSessions(mysql.createPool({ uri: process.env.DATABASE_URL! }));
    console.log(await seedExportCenter(drizzle(pool)));
    await pool.end();
  })();
}
