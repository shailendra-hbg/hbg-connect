/* duplicate-detection.php: 150 duplicate clusters over the last 30 days (relative to now). A cluster is entries linked by
   the same respondent, PID, device, IP or session; the first entry is allowed and later ones are caught.
   Run on its own: npx tsx src/db/duplicates.ts */
import { sql, type SQL } from "drizzle-orm";

type Exec = { execute: (q: SQL) => Promise<unknown> };
const TYPES: Record<string, { w: number; cross: number; max: number }> = {
  respondent: { w: 16, cross: 0.3, max: 3 }, pid: { w: 18, cross: 0, max: 3 }, device: { w: 34, cross: 0.35, max: 8 }, ip: { w: 22, cross: 0.25, max: 6 }, session: { w: 10, cross: 0.1, max: 3 },
};
const DEVICES = ["Chrome • Android", "Safari • iPhone", "Chrome • Windows", "Edge • Windows", "Safari • Mac", "Firefox • Windows", "Samsung Internet • Android"];

export async function seedDuplicates(db: Exec) {
  await db.execute(sql.raw(`CREATE TABLE IF NOT EXISTS duplicate_clusters (
    id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(12) NOT NULL UNIQUE, match_type VARCHAR(20) NOT NULL, match_key VARCHAR(80) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Open', status_by INT NULL, status_at DATETIME NULL, status_reason VARCHAR(300) NULL, blocklist_id INT NULL)`));
  await db.execute(sql.raw(`CREATE TABLE IF NOT EXISTS duplicate_attempts (
    id INT AUTO_INCREMENT PRIMARY KEY, cluster_id INT NOT NULL, at DATETIME NOT NULL, supplier_id INT NOT NULL, survey_id INT NOT NULL, pid VARCHAR(40) NOT NULL,
    ip VARCHAR(45) NOT NULL, device VARCHAR(60) NOT NULL, result VARCHAR(20) NOT NULL, INDEX da_cluster_idx (cluster_id), INDEX da_at_idx (at))`));
  await db.execute(sql.raw("DELETE FROM duplicate_attempts"));
  await db.execute(sql.raw("DELETE FROM blocklist WHERE source = 'duplicate-detection'"));
  await db.execute(sql.raw("DELETE FROM duplicate_clusters"));
  await db.execute(sql.raw(`INSERT INTO settings (\`key\`, value, \`group\`, label) VALUES
    ('dup_ip_window_hours', '24', 'quality', 'Duplicate IP window (hours)'), ('dup_cross_supplier', 'on', 'quality', 'Match duplicates across suppliers'), ('dup_ip_action', 'Flag', 'quality', 'Duplicate IP match action')
    ON DUPLICATE KEY UPDATE value = VALUES(value)`));
  const q = async <T>(s: string) => ((await db.execute(sql.raw(s))) as [T[], unknown])[0];
  const [sups, svs, allocs] = await Promise.all([
    q<{ id: number; fraud_rate: string; status: string }>("SELECT id, fraud_rate, status FROM suppliers ORDER BY id"),
    q<{ id: number; country: string }>("SELECT id, country FROM surveys WHERE status NOT IN ('draft') ORDER BY id"),
    q<{ survey_id: number; supplier_id: number }>("SELECT survey_id, supplier_id FROM survey_suppliers"),
  ]);
  let h = 20261021;
  const rnd = () => ((h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296);
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const hex = (n: number) => Array.from({ length: n }, () => Math.floor(rnd() * 16).toString(16)).join("");
  const ip = () => [20 + Math.floor(rnd() * 200), Math.floor(rnd() * 250), Math.floor(rnd() * 250), Math.floor(rnd() * 250)];
  const pickW = <T,>(items: T[], w: (x: T) => number) => { let x = rnd() * items.reduce((t, i) => t + w(i), 0); for (const i of items) { x -= w(i); if (x < 0) return i; } return items[0]; };
  const now = new Date(), ts = (d: Date) => d.toISOString().slice(0, 19).replace("T", " ");
  const svsOf = (sup: number) => svs.filter((v) => allocs.some((a) => a.survey_id === v.id && a.supplier_id === sup));
  let made = 0;
  for (let n = 0; n < 150; n++) {
    const type = pickW(Object.keys(TYPES), (k) => TYPES[k].w), T = TYPES[type];
    const S = pickW(sups, (s) => (s.status === "active" ? 1 : 0.3) * Number(s.fraud_rate) * (1 + svsOf(s.id).length));
    const pool = svsOf(S.id).length ? svsOf(S.id) : svs, sv = pick(pool);
    let other: number | null = null;
    if (rnd() < T.cross) { const alts = sups.filter((s) => s.id !== S.id && s.status === "active" && svsOf(s.id).some((v) => v.country === sv.country)); if (alts.length) other = pick(alts).id; }
    const count = 2 + Math.floor(rnd() ** 2 * (T.max - 1));
    let t = new Date(now.getTime() - Math.floor(rnd() * 30 * 24 * 60) * 60_000);
    const base = ip(), dev = pick(DEVICES), fp = `fp_${hex(4)}…${hex(4)}`, rid = `RSP-0${204118 + Math.floor(rnd() * 12000)}`, pid = `${hex(6)}…${hex(3)}`, sess = `sess_${hex(5)}…${hex(3)}`;
    const key = { respondent: rid, pid, device: fp, ip: `${base[0]}.${base[1]}.${base[2]}.x`, session: sess }[type]!;
    const rows: string[] = [];
    let last = t;
    for (let j = 0; j < count; j++) {
      if (j) t = new Date(t.getTime() + (5 + Math.floor(rnd() * (type === "ip" ? 600 : 2400))) * 60_000);
      if (t > now) break;
      last = t;
      const aSup = other && j % 2 ? other : S.id;
      const hop = svsOf(aSup).filter((v) => v.country === sv.country);
      const aSurvey = (type === "device" || type === "ip") && rnd() < 0.3 && hop.length ? pick(hop).id : sv.id;
      const aIp = type === "ip" ? `${base[0]}.${base[1]}.${base[2]}.${10 + Math.floor(rnd() * 200)}` : type === "device" && rnd() < 0.5 ? ip().join(".") : base.join(".");
      rows.push(`(@C, '${ts(t)}', ${aSup}, ${aSurvey}, '${type === "pid" ? pid : `${hex(6)}…${hex(3)}`}', '${aIp}', '${type === "device" || type === "session" || type === "respondent" ? dev : pick(DEVICES)}', '${j === 0 ? "Allowed" : type === "ip" ? "Flagged" : "Blocked"}')`);
    }
    if (rows.length < 2) continue;
    const ageH = (now.getTime() - last.getTime()) / 3_600_000;
    const status = ageH < 72 ? "Open" : rnd() < 0.35 ? "Open" : ageH >= 96 && rnd() < 0.5 ? "Blocklisted" : "Reviewed";
    const code = `DUP-${String(8120 + n).padStart(5, "0")}`, by = status === "Reviewed" ? 3 : 5, at = ts(new Date(last.getTime() + 6 * 3_600_000));
    await db.execute(sql.raw(`INSERT INTO duplicate_clusters (code, match_type, match_key, status, status_by, status_at, status_reason) VALUES ('${code}', '${type}', '${key}', '${status}', ${status === "Open" ? "NULL" : by}, ${status === "Open" ? "NULL" : `'${at}'`}, ${status === "Open" ? "NULL" : status === "Reviewed" ? "'Shared household device; not fraud'" : "'Repeat entries across suppliers'"})`));
    const [{ id }] = await q<{ id: number }>(`SELECT id FROM duplicate_clusters WHERE code = '${code}'`);
    await db.execute(sql.raw(`INSERT INTO duplicate_attempts (cluster_id, at, supplier_id, survey_id, pid, ip, device, result) VALUES ${rows.map((r) => r.replace("@C", String(id))).join(",")}`));
    if (status === "Blocklisted") {
      await db.execute(sql.raw(`INSERT INTO blocklist (type, value, reason, source, status, created_by_id, created_at) VALUES ('${type === "ip" ? "ip" : type === "device" ? "device" : "respondent"}', '${key}', 'Repeat entries across suppliers (${code})', 'duplicate-detection', 'active', ${by}, '${at}')`));
      await db.execute(sql.raw(`UPDATE duplicate_clusters SET blocklist_id = (SELECT MAX(id) FROM blocklist) WHERE id = ${id}`));
    }
    made++;
  }
  return made;
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("db/duplicates.ts")) {
  (async () => {
    (await import("./guard")).refuseInProduction("db/duplicates.ts");
    const { config } = await import("dotenv");
    config({ path: ".env.local" }); config();
    const mysql = (await import("mysql2/promise")).default;
    const { drizzle } = await import("drizzle-orm/mysql2");
    const { utcSessions } = await import("./utc");
    const pool = utcSessions(mysql.createPool({ uri: process.env.DATABASE_URL! }));
    console.log(`duplicate clusters: ${await seedDuplicates(drizzle(pool))}`);
    await pool.end();
  })();
}
