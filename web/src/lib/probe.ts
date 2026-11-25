import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/* Reachability check used by the integration "Test" buttons. Only public https hosts are contacted,
   so an admin cannot use it to reach the server's own network. */

const PRIVATE = [/^127\./, /^10\./, /^192\.168\./, /^172\.(1[6-9]|2\d|3[01])\./, /^169\.254\./, /^0\./, /^::1$/, /^f[cd]/i, /^fe80/i];
const isPrivate = (ip: string) => PRIVATE.some((r) => r.test(ip));

export type Probe = { ok: true; status: number; ms: number } | { ok: false; message: string; ms?: number };

export async function probeUrl(target: string, timeoutMs = 5000): Promise<Probe> {
  let u: URL;
  try { u = new URL(target); } catch { return { ok: false, message: "the URL is not valid" }; }
  if (u.protocol !== "https:") return { ok: false, message: "only https:// endpoints can be tested" };
  try {
    const addrs = isIP(u.hostname) ? [{ address: u.hostname }] : await lookup(u.hostname, { all: true });
    if (addrs.some((a) => isPrivate(a.address))) return { ok: false, message: "private network addresses cannot be tested" };
  } catch {
    return { ok: false, message: `could not resolve ${u.hostname}` };
  }
  const started = Date.now();
  try {
    const res = await fetch(u, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(timeoutMs), cache: "no-store" });
    const ms = Date.now() - started;
    // any HTTP answer below 500 means the endpoint is reachable (401/405 are expected without credentials)
    return res.status < 500 ? { ok: true, status: res.status, ms } : { ok: false, message: `returned HTTP ${res.status}`, ms };
  } catch (e) {
    const ms = Date.now() - started;
    return { ok: false, message: e instanceof Error && e.name === "TimeoutError" ? `timed out after ${timeoutMs / 1000} seconds` : "could not connect", ms };
  }
}
