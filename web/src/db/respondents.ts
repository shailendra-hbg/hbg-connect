/* respondent-quality.php: 320 respondents with 60 days of survey sessions (relative to now), built from the surveys,
   suppliers and allocations. Risk rises as supplier quality falls. Run on its own: npx tsx src/db/respondents.ts */
import { sql, type SQL } from "drizzle-orm";

type Exec = { execute: (q: SQL) => Promise<unknown> };
const DEV: Record<string, string> = { D: "Desktop", M: "Mobile", T: "Tablet" };

export async function seedRespondents(db: Exec) {
  await db.execute(sql.raw(`CREATE TABLE IF NOT EXISTS respondents (
    id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(20) NOT NULL UNIQUE, pid VARCHAR(40) NOT NULL, supplier_id INT NOT NULL, country VARCHAR(8) NOT NULL, device VARCHAR(20) NOT NULL,
    first_seen DATE NOT NULL, status VARCHAR(20) NOT NULL DEFAULT 'Active', status_scope VARCHAR(160) NULL, excluded_until DATE NULL, status_by INT NULL, status_at DATETIME NULL,
    blocklist_id INT NULL, INDEX resp_supplier_idx (supplier_id))`));
  await db.execute(sql.raw(`CREATE TABLE IF NOT EXISTS respondent_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY, respondent_id INT NOT NULL, survey_id INT NOT NULL, day DATE NOT NULL, outcome VARCHAR(20) NOT NULL, loi_min INT NULL, median_loi INT NOT NULL,
    flags VARCHAR(120) NOT NULL DEFAULT '', INDEX rs_resp_idx (respondent_id), INDEX rs_day_idx (day))`));
  await db.execute(sql.raw("DELETE FROM respondent_sessions"));
  await db.execute(sql.raw("DELETE FROM blocklist WHERE source = 'respondent-quality'"));
  await db.execute(sql.raw("DELETE FROM respondents"));
  const q = async <T>(s: string) => ((await db.execute(sql.raw(s))) as [T[], unknown])[0];
  const [sups, svs, allocs] = await Promise.all([
    q<{ id: number; quality_score: string; markets: string }>("SELECT id, quality_score, markets FROM suppliers ORDER BY id"),
    q<{ id: number; country: string; loi: number; device: string }>("SELECT id, country, loi, device FROM surveys WHERE status NOT IN ('draft') ORDER BY id"),
    q<{ survey_id: number; supplier_id: number }>("SELECT survey_id, supplier_id FROM survey_suppliers"),
  ]);
  let h = 20261020;
  const rnd = () => ((h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296);
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const today = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z");
  const day = (n: number) => new Date(today.getTime() - n * 86_400_000).toISOString().slice(0, 10);
  const weights = sups.map((s) => ({ s, w: 3 + allocs.filter((a) => a.supplier_id === s.id).length }));
  const pickSup = () => { let x = rnd() * weights.reduce((t, w) => t + w.w, 0); for (const w of weights) { x -= w.w; if (x < 0) return w.s; } return weights[0].s; };
  const resp: string[] = [], sess: string[] = [];
  const statusOf: { code: string; status: string; scope: string | null; until: string | null; by: number; at: string; pid: string; reason: string }[] = [];
  for (let n = 0; n < 320; n++) {
    const S = pickSup(), quality = Number(S.quality_score);
    const mine = svs.filter((v) => allocs.some((a) => a.survey_id === v.id && a.supplier_id === S.id));
    const country = mine.length ? pick(mine).country : pick(S.markets.split(",").map((x) => x.trim()).filter((x) => x && x !== "Global").concat("US"));
    const pool = svs.filter((v) => v.country === country), use = pool.length ? pool : svs;
    const dev = pick(["D", "M", "M", "T"]);
    /* most respondents are clean; risk rises as supplier quality falls */
    const risk = rnd() < 0.72 ? rnd() * 0.04 : ((100 - quality) / 100) * (2 + rnd() * 6);
    const count = 2 + Math.floor(rnd() * 12), code = `RSP-${String(204118 + n * 37).padStart(7, "0")}`;
    const pid = `${Math.floor(rnd() * 0xffffff).toString(16)}${Math.floor(rnd() * 0xfff).toString(16)}`;
    let lost = 0, lastDay = 999;
    for (let j = 0; j < count; j++) {
      const sv = pick(use), ago = Math.floor(rnd() * 60), flags: string[] = [];
      let outcome: string, loi: number | null = null;
      lastDay = Math.min(lastDay, ago);
      if (rnd() < risk * 0.25) { outcome = "Security term"; flags.push("security"); }
      else {
        const p = rnd();
        outcome = p < 0.42 ? "Complete" : p < 0.78 ? "Terminate" : p < 0.88 ? "Quota Full" : "Dropout";
        if (outcome === "Complete") {
          loi = Math.max(2, Math.round(sv.loi * (0.75 + rnd() * 0.6)));
          if (rnd() < risk * 0.8) { loi = Math.max(1, Math.round(sv.loi * (0.2 + rnd() * 0.2))); flags.push("speeding"); }
          if (rnd() < risk * 0.6) flags.push("straight");
          if (rnd() < risk * 0.5) flags.push("attention");
          if (rnd() < risk * 0.5) flags.push("openend");
          if (flags.length && rnd() < 0.5) { outcome = "Rejected"; flags.push("rejection"); }
        }
      }
      lost += flags.reduce((t, f) => t + ({ speeding: 8, straight: 6, attention: 10, openend: 5, rejection: 12, security: 15 } as Record<string, number>)[f], 0);
      sess.push(`(@R${n}, ${sv.id}, '${day(ago)}', '${outcome}', ${loi ?? "NULL"}, ${sv.loi}, '${flags.join(",")}')`);
    }
    resp.push(`('${code}', '${pid}', ${S.id}, '${country}', '${DEV[dev]}', '${day(lastDay + 60 + Math.floor(rnd() * 200))}')`);
    const score = Math.max(0, 100 - lost);
    if (score < 35 && rnd() < 0.7) statusOf.push({ code, status: "Excluded", scope: "All clients", until: day(lastDay - 90), by: 3, at: day(Math.max(0, lastDay - 1)), pid, reason: "Repeated speeding and failed attention checks" });
    else if (score < 65 && rnd() < 0.45) statusOf.push({ code, status: "Watch", scope: null, until: null, by: 8, at: day(Math.max(0, lastDay - 1)), pid, reason: "" });
  }
  await db.execute(sql.raw(`INSERT INTO respondents (code, pid, supplier_id, country, device, first_seen) VALUES ${resp.join(",")}`));
  const ids = await q<{ id: number; code: string }>("SELECT id, code FROM respondents ORDER BY id");
  const byN = (s: string) => ids[Number(s.slice(2))].id;
  for (let i = 0; i < sess.length; i += 400) await db.execute(sql.raw(`INSERT INTO respondent_sessions (respondent_id, survey_id, day, outcome, loi_min, median_loi, flags) VALUES ${sess.slice(i, i + 400).map((s) => s.replace(/@R\d+/, (m) => String(byN(m)))).join(",")}`));
  for (const s of statusOf) {
    let bl = "NULL";
    if (s.status === "Excluded") {
      await db.execute(sql.raw(`INSERT INTO blocklist (type, value, reason, source, status, expires_at, created_by_id, created_at) VALUES ('respondent', '${s.pid}', '${s.reason} (${s.code})', 'respondent-quality', 'active', '${s.until} 23:59:59', ${s.by}, '${s.at} 00:30:00')`));
      bl = String((await q<{ id: number }>("SELECT MAX(id) AS id FROM blocklist"))[0].id);
    }
    await db.execute(sql.raw(`UPDATE respondents SET status = '${s.status}', status_scope = ${s.scope ? `'${s.scope}'` : "NULL"}, excluded_until = ${s.until ? `'${s.until}'` : "NULL"}, status_by = ${s.by}, status_at = '${s.at} 00:30:00', blocklist_id = ${bl} WHERE code = '${s.code}'`));
  }
  return { respondents: ids.length, sessions: sess.length, flagged: statusOf.length };
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("db/respondents.ts")) {
  (async () => {
    (await import("./guard")).refuseInProduction("db/respondents.ts");
    const { config } = await import("dotenv");
    config({ path: ".env.local" }); config();
    const mysql = (await import("mysql2/promise")).default;
    const { drizzle } = await import("drizzle-orm/mysql2");
    const { utcSessions } = await import("./utc");
    const pool = utcSessions(mysql.createPool({ uri: process.env.DATABASE_URL! }));
    console.log(await seedRespondents(drizzle(pool)));
    await pool.end();
  })();
}
