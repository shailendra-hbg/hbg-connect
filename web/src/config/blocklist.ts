/* blocklist.php: entry types with their format, where entries come from, and what an allowlist entry lets through (client-safe) */

const isIp = (v: string) => /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.test(v) && v.split(".").every((p) => Number(p) <= 255);
export const BL_TYPES: Record<string, { name: string; noun: string; color: string; help: string; test: (v: string) => boolean }> = {
  ip: { name: "IP address", noun: "IP address", color: "#3f4bb0", help: "A single IPv4 address, for example 185.220.101.47.", test: isIp },
  range: { name: "IP range", noun: "IP range", color: "#5b8fd6", help: "CIDR form from /16 to /31, for example 45.133.1.0/24.", test: (v) => { const m = /^(.+)\/(\d{1,2})$/.exec(v); return !!m && isIp(m[1]) && Number(m[2]) >= 16 && Number(m[2]) <= 31; } },
  asn: { name: "Network (ASN)", noun: "network", color: "#2a9d88", help: "An autonomous system number, for example AS24940. Blocks every IP the network announces.", test: (v) => /^AS\d{1,10}$/.test(v) },
  device: { name: "Device", noun: "device", color: "#e07b39", help: "A device fingerprint from the security layer, starting fp_.", test: (v) => /^fp_[0-9a-f]{4}(…|\.\.\.)?[0-9a-f]{4,60}$/.test(v) },
  respondent: { name: "Respondent", noun: "respondent", color: "#b0478a", help: "An HBG respondent ID (RSP-0209931) or a supplier respondent ID.", test: (v) => /^RSP-\d{7}$/.test(v) || /^[0-9a-f]{6,12}$/.test(v) },
  pid: { name: "Supplier PID", noun: "supplier PID", color: "#d9a800", help: "The panelist ID the supplier sends. Always tied to one supplier.", test: (v) => /^[A-Za-z0-9_-]{3,40}$/.test(v) },
  email_domain: { name: "Email domain", noun: "email domain", color: "#6c6d6d", help: "A disposable or banned email domain, for example mailinator.com.", test: (v) => /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(v) },
};
export const BL_SOURCES: Record<string, { name: string; icon: string }> = {
  automatic: { name: "Fraud rule", icon: "fas fa-robot" }, rule: { name: "Fraud rule", icon: "fas fa-robot" },
  "suspicious-activity": { name: "Event review", icon: "fas fa-user-secret" }, "respondent-quality": { name: "Respondent Quality", icon: "fas fa-user-check" },
  "duplicate-detection": { name: "Duplicate Detection", icon: "fas fa-clone" }, fraud: { name: "Fraud Dashboard", icon: "fas fa-shield-alt" },
  client: { name: "Client request", icon: "fas fa-building" }, import: { name: "Bulk import", icon: "fas fa-file-import" }, manual: { name: "Added manually", icon: "fas fa-user-edit" },
};
export const BL_SKIPS: Record<string, string> = { all: "All fraud checks", ip: "IP checks (VPN, reputation, geo, velocity)", velocity: "Velocity checks only", device: "Device and duplicate checks" };
export const EXPIRY_OPTIONS: [string, string][] = [["0", "Never"], ["7", "In 7 days"], ["30", "In 30 days"], ["90", "In 90 days"], ["365", "In 1 year"], ["date", "On a date"]];
/** detect the type of one imported line (supplier PIDs only when a supplier is chosen) */
export function detectType(v: string, withSupplier: boolean) {
  for (const k of ["range", "ip", "asn", "device", "email_domain"]) if (BL_TYPES[k].test(v)) return k;
  if (/^RSP-\d{7}$/.test(v)) return "respondent";
  if (withSupplier && BL_TYPES.pid.test(v)) return "pid";
  return null;
}
export const blStatus = (e: { status: string; expiresAt: Date | string | null }, now = new Date()) =>
  e.status === "removed" ? "Removed" : e.status === "expired" || (e.expiresAt && new Date(e.expiresAt) < now) ? "Expired" : "Active";
