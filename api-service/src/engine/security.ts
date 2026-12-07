/* Pre-survey security checks on a respondent entry. Each check says what it looked at, so the admin's session
   timeline can show why someone was let in or blocked. */

import { createHash } from "node:crypto";
import { q } from "../db/pool.js";

export type Entry = { test?: boolean; supplierId: number; supplierCode: string; rid: string; pid: string; ip: string; country: string; device: string; age: number | null; gender: string | null; zip?: string | null; dob?: string | null };
export type Check = { name: string; ok: boolean; text: string; reason?: string };

/** our own persistent respondent id: the same supplier + rid always gives the same PID (partners expect this) */
export const pidOf = (supplierId: number, rid: string) => "H" + createHash("sha256").update(`${supplierId}:${rid}`).digest("hex").slice(0, 15);

const MAX_ENTRIES_PER_HOUR = 5;

function ipInCidr(ip: string, cidr: string) {
  const [range, bits] = cidr.split("/");
  if (!bits) return ip === range;
  const n = (a: string) => a.split(".").reduce((x, o) => (x << 8) + Number(o), 0) >>> 0;
  if (!/^\d+\.\d+\.\d+\.\d+$/.test(ip) || !/^\d+\.\d+\.\d+\.\d+$/.test(range)) return false;
  const mask = Number(bits) === 0 ? 0 : (~0 << (32 - Number(bits))) >>> 0;
  return (n(ip) & mask) === (n(range) & mask);
}

export async function runSecurity(e: Entry, direct = false): Promise<Check[]> {
  const checks: Check[] = [];

  /* blocklist: ip, ip range, respondent id and pid; global or for this supplier; allow-list entries win */
  const entries = await q<{ list: string; type: string; value: string; label: string | null; reason: string }>(
    `SELECT list, type, value, label, reason FROM blocklist WHERE status = 'active' AND (expires_at IS NULL OR expires_at > UTC_TIMESTAMP())
       AND type IN ('ip', 'range', 'respondent', 'pid') AND (scope = 'global' OR (scope = 'supplier' AND supplier_id = ?))`, [e.supplierId]);
  const hit = (x: { type: string; value: string }) =>
    (x.type === "ip" || x.type === "range") ? ipInCidr(e.ip, x.value) : x.type === "respondent" ? x.value === e.rid : x.value === e.pid;
  const allowed = entries.some((x) => x.list === "allow" && hit(x));
  const blocked = !allowed && entries.find((x) => x.list === "block" && hit(x));
  checks.push(blocked
    ? { name: "Blocklist", ok: false, text: `Blocked: ${blocked.type} ${blocked.value} (${blocked.label ?? blocked.reason})`, reason: "Blocklisted" }
    : { name: "Blocklist", ok: true, text: allowed ? "On the allow list." : "IP, respondent and PID are not blocklisted." });

  /* velocity: too many entries for one respondent in an hour is a bot or a looping supplier */
  const [{ c }] = await q<{ c: number }>("SELECT COUNT(*) AS c FROM partner_sessions WHERE pid = ? AND created_at > UTC_TIMESTAMP() - INTERVAL 1 HOUR", [e.pid]);
  checks.push(Number(c) >= MAX_ENTRIES_PER_HOUR
    ? { name: "Velocity", ok: false, text: `${c} entries in the last hour (limit ${MAX_ENTRIES_PER_HOUR}).`, reason: "Velocity" }
    : { name: "Velocity", ok: true, text: `${c} entries in the last hour.` });

  /* basic data: routing picks partner surveys by market, so it needs a country; a direct survey link already names its market */
  checks.push(/^[A-Z]{2}$/.test(e.country) || (direct && !e.country)
    ? { name: "Profile", ok: true, text: `Country ${e.country || "not sent"}${e.age != null ? `, age ${e.age}` : ""}${e.gender ? `, ${e.gender}` : ""}, ${e.device}.` }
    : { name: "Profile", ok: false, text: "No valid 2-letter country was sent.", reason: "Missing country" });

  return checks;
}
