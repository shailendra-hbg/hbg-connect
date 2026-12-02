/* blocklist.php: list, scope and removal columns on the blocklist, entry history, and 60 days of blocked attempts per
   entry. Adds IP, IP range, network, device and supplier PID blocks plus allowlist exceptions next to the entries the
   other Quality pages create. Runs last in the seed. Run on its own: npx tsx src/db/blocklist-extra.ts */
import { sql, type SQL } from "drizzle-orm";

type Exec = { execute: (q: SQL) => Promise<unknown> };
const RATE: Record<string, number> = { ip: 0.09, range: 0.5, asn: 1.1, device: 0.12, respondent: 0.05, pid: 0.06, email_domain: 0.03 };

export async function seedBlocklistExtra(db: Exec) {
  const cols = await ((await db.execute(sql.raw("SHOW COLUMNS FROM blocklist"))) as [{ Field: string }[], unknown])[0].map((c) => c.Field);
  const add = [["list", "VARCHAR(10) NOT NULL DEFAULT 'block'"], ["label", "VARCHAR(120) NULL"], ["scope", "VARCHAR(10) NOT NULL DEFAULT 'global'"], ["supplier_id", "INT NULL"], ["client_id", "INT NULL"],
    ["skips", "VARCHAR(20) NULL"], ["removed_at", "DATETIME NULL"], ["removed_by", "INT NULL"], ["removal_reason", "VARCHAR(300) NULL"]].filter(([c]) => !cols.includes(c));
  if (add.length) await db.execute(sql.raw(`ALTER TABLE blocklist ${add.map(([c, d]) => `ADD COLUMN ${c} ${d}`).join(", ")}`));
  await db.execute(sql.raw("CREATE TABLE IF NOT EXISTS blocklist_history (id INT AUTO_INCREMENT PRIMARY KEY, entry_id INT NOT NULL, at DATETIME NOT NULL, user_id INT NULL, text VARCHAR(300) NOT NULL, INDEX bh_entry_idx (entry_id))"));
  await db.execute(sql.raw("CREATE TABLE IF NOT EXISTS blocklist_hits (id INT AUTO_INCREMENT PRIMARY KEY, entry_id INT NOT NULL, day DATE NOT NULL, hits INT NOT NULL, supplier_id INT NULL, INDEX bhit_day_idx (day), INDEX bhit_entry_idx (entry_id))"));
  await db.execute(sql.raw("DELETE FROM blocklist WHERE source IN ('rule', 'import', 'client', 'fraud-source') OR list = 'allow' OR (source = 'manual' AND type IN ('range', 'asn', 'pid'))"));
  await db.execute(sql.raw("DELETE FROM blocklist_hits"));
  await db.execute(sql.raw("DELETE FROM blocklist_history"));
  await db.execute(sql.raw("UPDATE blocklist SET status = 'removed', removed_at = created_at + INTERVAL 20 DAY, removed_by = 3, removal_reason = 'Client confirmed the respondent was a legitimate repeat' WHERE status = 'expired' AND source = 'manual'"));
  const q = async <T>(s: string) => ((await db.execute(sql.raw(s))) as [T[], unknown])[0];
  const [sups, cls] = await Promise.all([q<{ id: number; fraud_rate: string }>("SELECT id, fraud_rate FROM suppliers ORDER BY id"), q<{ id: number }>("SELECT id FROM clients ORDER BY id")]);
  let h = 20261023;
  const rnd = () => ((h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296);
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const hex = (n: number) => Array.from({ length: n }, () => Math.floor(rnd() * 16).toString(16)).join("");
  const octet = () => [23, 45, 62, 77, 91, 103, 141, 154, 185, 193, 212][Math.floor(rnd() * 11)];
  const ip = () => `${octet()}.${Math.floor(rnd() * 250)}.${Math.floor(rnd() * 250)}.${1 + Math.floor(rnd() * 250)}`;
  const now = new Date(), day = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString().slice(0, 10);
  const ASNS = [["AS14061", "DigitalOcean (hosting)"], ["AS16509", "Amazon AWS (hosting)"], ["AS9009", "M247 (VPN provider)"], ["AS60068", "Datacamp (VPN provider)"], ["AS212238", "Datacamp CDN77 (hosting)"], ["AS24940", "Hetzner (hosting)"]];
  const REASONS: Record<string, string[]> = {
    rule: ["Auto-blocked by FR-0003 VPN or proxy", "Auto-blocked by FR-0004 Datacenter IP", "Auto-blocked by FR-0011 Bot behaviour", "Auto-blocked by FR-0007 High-risk device"],
    import: ["Shared threat list from IP Intelligence Partner", "Client-supplied list of bad sources"], client: ["Client asked us to stop this respondent", "Client reconciliation reject, repeat offender"],
    manual: ["Hosting network; no real respondents", "Repeated fraud signals across suppliers", "Supplier confirmed the panelist was removed"],
  };
  const plan: [string, string, number, number][] = [["ip", "rule", 0.6, 14], ["ip", "import", 0.4, 365], ["range", "manual", 0.5, 0], ["range", "import", 0.5, 365], ["asn", "manual", 1, 0], ["device", "rule", 1, 30], ["pid", "manual", 1, 0], ["respondent", "client", 1, 0]];
  const counts: Record<string, number> = { ip: 40, range: 14, asn: 6, device: 22, pid: 12, respondent: 8 };
  const rows: string[] = [];
  for (const [type, n] of Object.entries(counts)) {
    const opts = plan.filter((p) => p[0] === type);
    for (let i = 0; i < n; i++) {
      let x = rnd(), o = opts[0];
      for (const p of opts) { x -= p[2]; if (x < 0) { o = p; break; } }
      const source = o[1], ago = Math.floor(rnd() ** 1.3 * 200);
      const value = type === "ip" ? ip() : type === "range" ? `${octet()}.${Math.floor(rnd() * 250)}.${Math.floor(rnd() * 250)}.0/24` : type === "asn" ? ASNS[i][0] : type === "device" ? `fp_${hex(4)}…${hex(4)}` : type === "pid" ? `${hex(8)}` : `RSP-0${204118 + 37 * Math.floor(rnd() * 320)}`;
      const sup = type === "pid" ? pick(sups).id : null, client = type === "respondent" ? pick(cls).id : null;
      const scope = sup ? "supplier" : client ? "client" : "global";
      const expires = o[3] ? `'${day(ago - o[3])} 23:59:59'` : "NULL";
      const removed = rnd() < 0.08;
      rows.push(`('${type}', '${value}', '${pick(REASONS[source])}', '${source}', '${removed ? "removed" : "active"}', ${expires}, ${pick([3, 4, 8])}, '${day(ago)} ${String(ago === 0 ? 0 : 8 + Math.floor(rnd() * 10)).padStart(2, "0")}:00:00', 'block', ${type === "asn" ? `'${ASNS[i][1]}'` : "NULL"}, '${scope}', ${sup ?? "NULL"}, ${client ?? "NULL"}, NULL, ${removed ? `'${day(Math.max(0, ago - 10))} 11:00:00', 3, 'Shared office network; legitimate traffic'` : "NULL, NULL, NULL"})`);
    }
  }
  /* allowlist: trusted exceptions */
  const allow = [["ip", "203.0.113.24", "global", null, "ip", "Client head office; respondents take surveys from the office", 120, 0], ["range", "198.51.100.0/24", "client", cls[0]?.id, "all", "Client QA team test network", 60, 0],
    ["asn", "AS786", "global", null, "ip", "University network (Jisc); shared IPs look like velocity", 300, 0], ["device", `fp_${hex(4)}…${hex(4)}`, "global", null, "device", "HBG QA test device", 30, 90], ["ip", "192.0.2.77", "global", null, "velocity", "Panel partner call centre for CATI recruits", 15, 30]] as const;
  for (const a of allow) rows.push(`('${a[0]}', '${a[1]}', '${a[5]}', 'manual', 'active', ${a[7] ? `'${day(a[6] - a[7])} 23:59:59'` : "NULL"}, 3, '${day(a[6])} 10:00:00', 'allow', ${a[0] === "asn" ? "'Jisc (education)'" : "NULL"}, '${a[2]}', NULL, ${a[3] ?? "NULL"}, '${a[4]}', NULL, NULL, NULL)`);
  await db.execute(sql.raw(`INSERT INTO blocklist (type, value, reason, source, status, expires_at, created_by_id, created_at, list, label, scope, supplier_id, client_id, skips, removed_at, removed_by, removal_reason) VALUES ${rows.join(",")}`));
  /* history and daily hits for every entry */
  const all = await q<{ id: number; type: string; list: string; status: string; created_at: Date | string; created_by_id: number | null; removed_at: Date | string | null; removed_by: number | null; source: string; expires_at: Date | string | null }>("SELECT id, type, list, status, created_at, created_by_id, removed_at, removed_by, source, expires_at FROM blocklist");
  const hist: string[] = [], hits: string[] = [];
  const supW = sups.map((s) => ({ id: s.id, w: Number(s.fraud_rate) }));
  const ts = (d: Date | string) => (typeof d === "string" ? d : d.toISOString().slice(0, 19).replace("T", " "));
  for (const e of all) {
    const added = new Date(ts(e.created_at).replace(" ", "T") + "Z");
    hist.push(`(${e.id}, '${ts(e.created_at)}', ${e.created_by_id ?? "NULL"}, '${e.list === "allow" ? "Added to the allowlist" : `Added${e.source === "manual" ? "" : ` from ${e.source.replace("-", " ")}`}`}')`);
    if (e.removed_at) hist.push(`(${e.id}, '${ts(e.removed_at)}', ${e.removed_by ?? "NULL"}, 'Removed')`);
    const heat = 0.3 + rnd() ** 2 * 3.5, base = (RATE[e.type] ?? 0.05) * (e.list === "allow" ? 6 : 1) * heat;
    const end = e.removed_at ? new Date(ts(e.removed_at).replace(" ", "T") + "Z") : e.expires_at ? new Date(ts(e.expires_at).replace(" ", "T") + "Z") : now;
    for (let d = 0; d < 60; d++) {
      const dt = new Date(now.getTime() - d * 86_400_000);
      if (dt < added || dt > end) continue;
      const n = Math.floor(base * (0.4 + rnd() * 1.4) * (d === 0 ? now.getUTCHours() / 24 : 1) + rnd() * 0.6);
      if (n > 0) { let x = rnd() * supW.reduce((t, s) => t + s.w, 0), sup = supW[0].id; for (const s of supW) { x -= s.w; if (x < 0) { sup = s.id; break; } } hits.push(`(${e.id}, '${day(d)}', ${n}, ${sup})`); }
    }
  }
  if (hist.length) await db.execute(sql.raw(`INSERT INTO blocklist_history (entry_id, at, user_id, text) VALUES ${hist.join(",")}`));
  for (let i = 0; i < hits.length; i += 500) await db.execute(sql.raw(`INSERT INTO blocklist_hits (entry_id, day, hits, supplier_id) VALUES ${hits.slice(i, i + 500).join(",")}`));
  return { entries: all.length, hits: hits.length };
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("db/blocklist-extra.ts")) {
  (async () => {
    (await import("./guard")).refuseInProduction("db/blocklist-extra.ts");
    const { config } = await import("dotenv");
    config({ path: ".env.local" }); config();
    const mysql = (await import("mysql2/promise")).default;
    const { drizzle } = await import("drizzle-orm/mysql2");
    const { utcSessions } = await import("./utc");
    const pool = utcSessions(mysql.createPool({ uri: process.env.DATABASE_URL! }));
    console.log(await seedBlocklistExtra(drizzle(pool)));
    await pool.end();
  })();
}
