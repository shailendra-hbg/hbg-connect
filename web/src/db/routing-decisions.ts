/* routing-history.php: 7 days of routing decisions (relative to now) built from the live surveys, their supplier allocations
   and the routing rules. Each decision keeps its rule-by-rule trace and survey attempts.
   Run on its own with: npx tsx src/db/routing-decisions.ts  (called by seed.ts too) */
import { sql, type SQL } from "drizzle-orm";

type Exec = { execute: (q: SQL) => Promise<unknown> };
type Rows<T> = [T[], unknown];
const HOUR_CURVE = [0.3, 0.2, 0.15, 0.15, 0.2, 0.35, 0.6, 0.85, 1, 1.1, 1.15, 1.2, 1.25, 1.2, 1.15, 1.1, 1.1, 1.2, 1.35, 1.45, 1.4, 1.2, 0.9, 0.55];
const SECURITY_FAILS = ["Duplicate respondent (digital fingerprint)", "VPN or proxy detected", "Fraud score above threshold", "Geo-IP does not match country"];
const QUOTA_CELLS = ["Age 18-34", "Age 35-54", "Female", "Male", "Region: South", "Region: West", "Household income $100k+"];
const DEV: Record<string, string> = { D: "Desktop", M: "Mobile", T: "Tablet" };
const LANG: Record<string, string> = { FR: "French", DE: "German", JP: "Japanese", MX: "Spanish", BR: "Portuguese" };

export async function seedRoutingDecisions(db: Exec) {
  await db.execute(sql.raw(`CREATE TABLE IF NOT EXISTS routing_decisions (
    id INT AUTO_INCREMENT PRIMARY KEY, session_ref VARCHAR(30) NOT NULL, txn_ref VARCHAR(30) NOT NULL, respondent_ref VARCHAR(40) NOT NULL,
    supplier_id INT NOT NULL, country VARCHAR(8) NOT NULL, language VARCHAR(60) NOT NULL, device VARCHAR(20) NOT NULL,
    outcome VARCHAR(20) NOT NULL, final_status VARCHAR(30) NOT NULL, survey_id INT NULL, loi_min INT NULL, ms INT NOT NULL,
    steps TEXT NOT NULL, attempts TEXT NOT NULL, reasons TEXT NOT NULL, created_at DATETIME NOT NULL,
    INDEX rd_created_idx (created_at), INDEX rd_session_idx (session_ref))`));
  await db.execute(sql.raw("DELETE FROM routing_decisions"));
  const q = async <T>(s: string) => ((await db.execute(sql.raw(s))) as Rows<T>)[0];
  const [live, allocs, sups, rules, blocks] = await Promise.all([
    q<{ id: number; code: string; name: string; country: string; language: string; device: string; loi: number; ir: number; client_id: number; client: string; ext: string | null }>(
      "SELECT s.id, s.code, s.name, s.country, s.language, s.device, s.loi, s.ir, s.client_id, c.name AS client, s.external_ref AS ext FROM surveys s LEFT JOIN clients c ON c.id = s.client_id WHERE s.status = 'live' ORDER BY s.id"),
    q<{ survey_id: number; supplier_id: number }>("SELECT ss.survey_id, ss.supplier_id FROM survey_suppliers ss JOIN surveys s ON s.id = ss.survey_id WHERE s.status = 'live' AND ss.status = 'active'"),
    q<{ id: number; name: string; markets: string; status: string; quality_score: string | number; fraud_rate: string | number }>("SELECT id, name, markets, status, quality_score, fraud_rate FROM suppliers ORDER BY id"),
    q<{ code: string; name: string; rule_type: string; conds: string | null; settings: string | null }>("SELECT code, name, rule_type, conds, settings FROM routing_rules WHERE kind = 'routing' AND status = 'active'"),
    q<{ client: string; supplier_id: number; name: string; client_id: number }>("SELECT r.conditions AS client, r.target_supplier_id AS supplier_id, r.name, 0 AS client_id FROM routing_rules r WHERE r.kind = 'exclusion' AND r.status = 'active'"),
  ]);
  if (!live.length || !sups.length) return 0;
  const rule = (code: string) => { const r = rules.find((x) => x.code === code); return r ? `${r.code} ${r.name}` : code; };
  /* exclusions: routing Exclusion rules (supplier + client) and client agreements (kind = exclusion) */
  const excl: { supplier: number; client: number; rule: string }[] = [];
  for (const r of rules.filter((x) => x.rule_type === "Exclusion")) {
    const c = JSON.parse(r.conds ?? "[]") as [string, string, string][];
    const s = c.find((x) => x[0] === "supplier" && x[1] === "is"), cl = c.find((x) => x[0] === "client" && x[1] === "is");
    if (s && cl) excl.push({ supplier: Number(s[2]), client: Number(cl[2]), rule: `${r.code} ${r.name}` });
  }
  for (const b of blocks) { const cl = live.find((s) => b.client.includes(s.client)); if (cl) excl.push({ supplier: b.supplier_id, client: cl.client_id, rule: b.name }); }
  const qualityFloor = Number(JSON.parse(rules.find((x) => x.code === "RR-0007")?.settings ?? "{}").quality ?? 75);
  const capRule = rules.find((x) => x.code === "RR-0008"), capSup = capRule ? Number((JSON.parse(capRule.conds ?? "[]") as string[][])[0]?.[2]) : 0;

  let h = 20261119;
  const rnd = () => ((h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296);
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const pad = (n: number, w = 2) => String(n).padStart(w, "0");
  const weights = sups.map((s) => ({ s, w: s.status === "active" ? 2 + allocs.filter((a) => a.supplier_id === s.id).length * 6 : 1 }));
  const pickSup = () => { let r = rnd() * weights.reduce((t, x) => t + x.w, 0); for (const x of weights) { r -= x.w; if (r < 0) return x.s; } return weights[0].s; };
  const devOf = (d: string) => (d === "Desktop only" ? ["D"] : d === "Mobile only" ? ["M"] : ["D", "M", "T"]);

  const now = new Date(), rows: string[] = [];
  const esc = (v: unknown) => (v == null ? "NULL" : `'${String(v).replace(/\\/g, "\\\\").replace(/'/g, "''")}'`);
  for (let day = 6; day >= 0; day--) {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - day));
    let seq = 0;
    for (let hr = 0; hr < 24; hr++) {
      if (day === 0 && hr > now.getUTCHours()) break;
      const n = Math.round(HOUR_CURVE[hr] * (4 + rnd() * 3));
      for (let k = 0; k < n; k++) {
        const at = new Date(date.getTime() + hr * 3_600_000 + Math.floor(rnd() * 3_600_000));
        if (at > now) continue;
        const S = pickSup(), quality = Number(S.quality_score), fraud = Number(S.fraud_rate);
        const mine = live.filter((v) => allocs.some((a) => a.survey_id === v.id && a.supplier_id === S.id));
        let country: string, language: string, dev: string;
        if (mine.length && rnd() < 0.9) { const tv = pick(mine); country = tv.country; language = tv.language; dev = pick(devOf(tv.device)); }
        else { const m = S.markets.split(",").map((x) => x.trim()).filter((x) => x && x !== "Global"); country = pick(m.length ? m : ["US"]); language = LANG[country] ?? "English"; dev = pick(["D", "M", "M", "T"]); }
        seq++;
        const d = {
          session: `RS-${date.toISOString().slice(2, 10).replace(/-/g, "")}-${pad(seq, 4)}`, txn: `TXN-${pad(Math.floor(rnd() * 1e9), 9)}`, ref: `pid_${Math.floor(rnd() * 0xffffff).toString(16)}`,
          steps: [] as { stage: string; text: string; rule: string; res: string }[], attempts: [] as { surveyId: number; code: string; name: string; client: string; score: number; ok: boolean; text: string }[],
          reasons: [] as string[], outcome: "", final: "", surveyId: null as number | null, loi: null as number | null, ms: 80 + Math.floor(rnd() * 260),
        };
        const step = (stage: string, text: string, r: string, res: string) => d.steps.push({ stage, text, rule: r, res });
        const stop = (outcome: string, fin: string, reason: string) => {
          d.outcome = outcome; d.final = fin; d.reasons.push(reason);
          step("Outcome", outcome === "Blocked" ? "Respondent ended with a security term and returned to the supplier." : "No survey available. Respondent returned to the supplier with a no-match status.", outcome === "Blocked" ? "" : rule("RR-0015"), "out");
        };
        const done = () => rows.push(`(${[d.session, d.txn, d.ref, S.id, country, language, DEV[dev], d.outcome, d.final, d.surveyId, d.loi, d.ms, JSON.stringify(d.steps), JSON.stringify(d.attempts), JSON.stringify(d.reasons)].map(esc).join(", ")}, '${at.toISOString().slice(0, 19).replace("T", " ")}')`);
        step("Entry", `Entry link from ${S.name} • ${country} • ${language} • ${DEV[dev]}`, "", "ok");
        if (S.status !== "active") { step("Security", `Supplier is ${S.status}, so its traffic is not accepted.`, "", "out"); stop("Blocked", "Security term", "Supplier not active"); done(); continue; }
        if (rnd() < 0.02 + fraud * 0.008) { const why = pick(SECURITY_FAILS); step("Security", `${why}.`, "", "out"); stop("Blocked", "Security term", why); done(); continue; }
        step("Security", "Fingerprint, duplicate and geo-IP checks passed.", "", "ok");
        let c = live.filter((v) => v.country === country && v.language === language);
        step("Eligibility", `${c.length} of ${live.length} live surveys with open quota match ${country} • ${language}.`, `${rule("RR-0001")}; ${rule("RR-0003")}`, c.length ? "ok" : "out");
        if (!c.length) { stop("No Match", "Returned", "No live survey in market and language"); done(); continue; }
        let before = c.length;
        c = c.filter((v) => devOf(v.device).includes(dev));
        step("Device", c.length === before ? `All ${before} support ${DEV[dev]}.` : `${before - c.length} removed: ${DEV[dev]} not supported.`, rule("RR-0002"), c.length ? "ok" : "out");
        if (!c.length) { stop("No Match", "Returned", "Device not supported"); done(); continue; }
        before = c.length;
        const hit = excl.filter((e) => e.supplier === S.id && c.some((v) => v.client_id === e.client));
        c = c.filter((v) => !excl.some((e) => e.supplier === S.id && e.client === v.client_id));
        if (hit.length) step("Exclusion", `${before - c.length} removed: ${S.name} is excluded by the client.`, hit[0].rule, c.length ? "ok" : "out");
        if (!c.length) { stop("No Match", "Returned", "Supplier excluded by client"); done(); continue; }
        before = c.length;
        c = c.filter((v) => allocs.some((a) => a.survey_id === v.id && a.supplier_id === S.id));
        step("Allocation", c.length ? `${S.name} is allocated on ${c.map((v) => v.code).join(", ")}.` : `${S.name} has no allocation on the ${before} matching survey${before > 1 ? "s" : ""}.`, rule("RR-0011"), c.length ? "ok" : "out");
        if (!c.length) { stop("No Match", "Returned", "Supplier not allocated"); done(); continue; }
        if (quality < qualityFloor) { step("Quality", `Supplier quality ${quality} is under the floor of ${qualityFloor}.`, rule("RR-0007"), "out"); stop("No Match", "Returned", "Supplier quality under floor"); done(); continue; }
        step("Quality", `Supplier quality ${quality} meets the floor of ${qualityFloor}. Margin is at least 30% on every candidate.`, `${rule("RR-0006")}; ${rule("RR-0007")}`, "ok");
        if (S.id === capSup && rnd() < 0.15) { step("Traffic Cap", "Hourly cap reached.", rule("RR-0008"), "out"); stop("No Match", "Returned", "Hourly traffic cap reached"); done(); continue; }
        const scored = c.map((v) => ({ v, score: 50 + Math.round(rnd() * 20) + (v.ir * 0.82 >= 20 ? 20 : 0) + (v.client_id === 7 ? 15 : 0) })).sort((x, y) => y.score - x.score);
        step("Priority", `Ordered ${scored.map((x) => `${x.v.code} (${x.score})`).join(", ")}.`, rule("RR-0009"), "ok");
        const tries = Math.min(3, scored.length);
        let at2 = -1;
        for (let i = 0; i < tries; i++) {
          const x = scored[i], r = rnd();
          const res = r < 0.78 ? { ok: true, text: "Qualified, redirected to client" } : r < 0.91 ? { ok: false, text: `Quota full: ${pick(QUOTA_CELLS)}` } : { ok: false, text: "Did not qualify at prescreener" };
          d.attempts.push({ surveyId: x.v.id, code: x.v.code, name: x.v.name, client: x.v.client, score: x.score, ok: res.ok, text: res.text });
          if (!res.ok) d.reasons.push(res.text.startsWith("Quota full") ? "Quota full at HBG" : res.text);
          step(`Attempt ${i + 1}`, `${x.v.code} ${x.v.name} • ${res.text}.`, i ? rule("RR-0015") : "", res.ok ? "ok" : "out");
          if (res.ok) { at2 = i; break; }
        }
        if (at2 < 0) {
          if (tries < scored.length) step("Fallback", `Stopped after ${tries} attempts.`, rule("RR-0015"), "out");
          stop("No Match", "Returned", "All survey attempts failed"); done(); continue;
        }
        const v = scored[at2].v;
        d.surveyId = v.id; d.outcome = at2 ? "Fallback" : "Routed";
        step("Redirect", `Sent to ${v.client} survey ${v.ext ?? v.code}.`, "", "ok");
        const p = rnd(), recent = now.getTime() - at.getTime() < v.loi * 60_000 * 1.5;
        if (recent) d.final = "In Survey";
        else if (p < (v.ir / 100) * 0.82 + 0.12) { d.final = "Complete"; d.loi = Math.max(3, v.loi + Math.round((rnd() - 0.4) * 8)); }
        else if (p < 0.78) d.final = "Terminate"; else if (p < 0.88) d.final = "Quota Full"; else d.final = "Dropout";
        step("Outcome", d.final === "In Survey" ? "Respondent is still in the client survey." : `Client returned ${d.final.toLowerCase()}${d.loi ? ` after ${d.loi} min` : ""}.`, "", d.final === "Complete" || d.final === "In Survey" ? "ok" : "skip");
        done();
      }
    }
  }
  for (let i = 0; i < rows.length; i += 300)
    await db.execute(sql.raw(`INSERT INTO routing_decisions (session_ref, txn_ref, respondent_ref, supplier_id, country, language, device, outcome, final_status, survey_id, loi_min, ms, steps, attempts, reasons, created_at) VALUES ${rows.slice(i, i + 300).join(",")}`));
  return rows.length;
}

/* standalone: npx tsx src/db/routing-decisions.ts */
if (process.argv[1]?.replace(/\\/g, "/").endsWith("db/routing-decisions.ts")) {
  (async () => {
    (await import("./guard")).refuseInProduction("db/routing-decisions.ts");
    const { config } = await import("dotenv");
    config({ path: ".env.local" }); config();
    const mysql = (await import("mysql2/promise")).default;
    const { drizzle } = await import("drizzle-orm/mysql2");
    const { utcSessions } = await import("./utc");
    const pool = utcSessions(mysql.createPool({ uri: process.env.DATABASE_URL! }));
    console.log(`routing_decisions: ${await seedRoutingDecisions(drizzle(pool))} rows`);
    await pool.end();
  })();
}
