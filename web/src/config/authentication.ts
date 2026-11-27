/* authentication.php: options, statuses and validation shared by the page and its server actions */

export const AUTH_METHODS = ["API Key", "Bearer Token", "OAuth 2.0", "Basic Auth", "HMAC Signature", "Certificate"];
export const CRED_STATUSES = ["Active", "Expiring Soon", "Expired", "Revoked"];
export const AUTH_RANGES = [{ value: "7", label: "Last 7 Days" }, { value: "30", label: "Last 30 Days" }, { value: "90", label: "Last 90 Days" }, { value: "all", label: "All Time" }];
export const EXPIRY_WARN_DAYS = 30;
/** secret-manager reference schemes accepted as a "Secure Secret Reference" */
export const SECRET_REF = /^(vault|aws-sm|gcp-sm|azure-kv|secret):\/\/[a-z0-9][a-z0-9._/-]{2,180}$/i;

export function credStatus(c: { revoked: boolean; expiresOn: string | null }, today: string) {
  if (c.revoked) return "Revoked";
  if (c.expiresOn && c.expiresOn < today) return "Expired";
  if (c.expiresOn && (new Date(`${c.expiresOn}T00:00:00`).getTime() - new Date(`${today}T00:00:00`).getTime()) / 86_400_000 <= EXPIRY_WARN_DAYS) return "Expiring Soon";
  return "Active";
}
export const ipStatusLabel = (s: string) => (s === "active" ? "Active" : s === "disabled" ? "Inactive" : s === "pending" ? "Pending Approval" : "Rejected");

/** IPv4 address / CIDR → [first, last] as numbers */
export function cidrRange(v: string): [number, number] | null {
  const m = v.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\/(\d{1,2}))?$/);
  if (!m) return null;
  const ip = m.slice(1, 5).reduce((a, o) => a * 256 + Number(o), 0), bits = Number(m[5] ?? 32), size = 2 ** (32 - bits);
  const start = Math.floor(ip / size) * size;
  return [start, start + size - 1];
}
export const overlaps = (a: string, b: string) => { const x = cidrRange(a), y = cidrRange(b); return !!x && !!y && x[0] <= y[1] && y[0] <= x[1]; };
