/* suspicious-activity.php: 300 quality and fraud events over the last 30 days (relative to now). Blocked events are
   decided automatically; flagged ones wait in the review queue (recent) or were reviewed (older).
   Run on its own: npx tsx src/db/quality-events.ts */
import { sql, type SQL } from "drizzle-orm";
import { EVENT_TYPES } from "../config/quality-events";

type Exec = { execute: (q: SQL) => Promise<unknown> };

export async function seedQualityEvents(db: Exec) {
  await db.execute(sql.raw(`CREATE TABLE IF NOT EXISTS quality_events (
    id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(12) NOT NULL UNIQUE, type VARCHAR(20) NOT NULL, action VARCHAR(10) NOT NULL, at DATETIME NOT NULL,
    session_ref VARCHAR(30) NOT NULL, survey_id INT NOT NULL, supplier_id INT NOT NULL, respondent_ref VARCHAR(20) NOT NULL, device VARCHAR(40) NOT NULL, ip VARCHAR(45) NOT NULL,
    score INT NOT NULL, status VARCHAR(20) NOT NULL, assignee_id INT NULL, auto_decided TINYINT NOT NULL DEFAULT 0, reviewed_by INT NULL, reviewed_at DATETIME NULL, decision_note VARCHAR(300) NULL,
    INDEX qe_at_idx (at), INDEX qe_status_idx (status))`));
  await db.execute(sql.raw("DELETE FROM quality_events"));
  const q = async <T>(s: string) => ((await db.execute(sql.raw(s))) as [T[], unknown])[0];
  const [sups, svs, allocs] = await Promise.all([
    q<{ id: number; fraud_rate: string; status: string }>("SELECT id, fraud_rate, status FROM suppliers ORDER BY id"),
    q<{ id: number }>("SELECT id FROM surveys WHERE status NOT IN ('draft') ORDER BY id"),
    q<{ survey_id: number; supplier_id: number }>("SELECT survey_id, supplier_id FROM survey_suppliers"),
  ]);
  let h = 20261022;
  const rnd = () => ((h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296);
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const pickW = <T,>(items: T[], w: (x: T) => number) => { let x = rnd() * items.reduce((t, i) => t + w(i), 0); for (const i of items) { x -= w(i); if (x < 0) return i; } return items[0]; };
  const hex = (n: number) => Array.from({ length: n }, () => Math.floor(rnd() * 16).toString(16)).join("");
  const DEV: string[] = [], IPS: string[] = [], RESP: string[] = [];
  for (let i = 0; i < 70; i++) { DEV.push(`fp_${hex(4)}…${hex(4)}`); IPS.push(`${20 + Math.floor(rnd() * 200)}.${Math.floor(rnd() * 250)}.${Math.floor(rnd() * 250)}.${Math.floor(rnd() * 250)}`); RESP.push(`RSP-0${204118 + 37 * Math.floor(rnd() * 320)}`); }
  const REVIEWERS = [3, 4, 8], now = new Date(), ts = (d: Date) => d.toISOString().slice(0, 19).replace("T", " ");
  const rows: string[] = [];
  const types = Object.keys(EVENT_TYPES);
  for (let n = 0; n < 300; n++) {
    const S = pickW(sups, (s) => Number(s.fraud_rate) * (s.status === "active" ? 1 : 0.4)), type = pickW(types, (k) => EVENT_TYPES[k].w), T = EVENT_TYPES[type];
    const pool = svs.filter((v) => allocs.some((a) => a.survey_id === v.id && a.supplier_id === S.id)), sv = pick(pool.length ? pool : svs);
    const at = new Date(now.getTime() - Math.floor(rnd() ** 1.4 * 30 * 24 * 60) * 60_000);
    const score = T.action === "Blocked" ? 78 + Math.floor(rnd() * 22) : 52 + Math.floor(rnd() * 40);
    const slot = Math.floor(rnd() ** 2.2 * 70), ageH = (now.getTime() - at.getTime()) / 3_600_000;
    let status: string, assignee: number | null = null, reviewer: number | null = null, auto = 0, note: string | null = null;
    if (T.action === "Blocked") { status = rnd() < 0.85 ? "Confirmed" : "Cleared"; auto = 1; note = status === "Confirmed" ? "Auto-blocked by rule" : "Auto-cleared by partner recheck"; }
    else if (ageH < 72) { status = rnd() < 0.7 ? "Pending" : "In Review"; if (status === "In Review" || rnd() < 0.35) assignee = rnd() < 0.4 ? 1 : pick(REVIEWERS); }
    else { status = rnd() < 0.62 ? "Confirmed" : "Cleared"; reviewer = pick(REVIEWERS); assignee = reviewer; note = status === "Confirmed" ? "Pattern matches other flagged sessions" : "Office network; legitimate respondent"; }
    const d = at.toISOString().slice(2, 10).replace(/-/g, "");
    rows.push(`('QE-${String(48210 + n).padStart(6, "0")}', '${type}', '${T.action}', '${ts(at)}', 'RS-${d}-${String(10 + Math.floor(rnd() * 900)).padStart(4, "0")}', ${sv.id}, ${S.id}, '${RESP[slot]}', '${DEV[slot]}', '${IPS[Math.floor(rnd() ** 2 * 70)]}', ${score}, '${status}', ${assignee ?? "NULL"}, ${auto}, ${reviewer ?? "NULL"}, ${reviewer || auto ? `'${ts(new Date(at.getTime() + (auto ? 1000 : (4 + Math.floor(rnd() * 30)) * 3_600_000)))}'` : "NULL"}, ${note ? `'${note}'` : "NULL"})`);
  }
  await db.execute(sql.raw(`INSERT INTO quality_events (code, type, action, at, session_ref, survey_id, supplier_id, respondent_ref, device, ip, score, status, assignee_id, auto_decided, reviewed_by, reviewed_at, decision_note) VALUES ${rows.join(",")}`));
  return rows.length;
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("db/quality-events.ts")) {
  (async () => {
    (await import("./guard")).refuseInProduction("db/quality-events.ts");
    const { config } = await import("dotenv");
    config({ path: ".env.local" }); config();
    const mysql = (await import("mysql2/promise")).default;
    const { drizzle } = await import("drizzle-orm/mysql2");
    const { utcSessions } = await import("./utc");
    const pool = utcSessions(mysql.createPool({ uri: process.env.DATABASE_URL! }));
    console.log(`quality events: ${await seedQualityEvents(drizzle(pool))}`);
    await pool.end();
  })();
}
