/* API-key auth against the keys the admin app issues (Clients / Suppliers → API Credentials).
   A key looks like "hbg_live_ab12cd.<secret>": the part before the dot is stored as key_prefix, the secret only as a bcrypt hash. */

import bcrypt from "bcryptjs";
import type { FastifyReply, FastifyRequest } from "fastify";
import { exec, now, q } from "../db/pool.js";

export type Caller = { credentialId: number; ownerType: "client" | "supplier"; ownerId: number; environment: string; prefix: string };

declare module "fastify" {
  interface FastifyRequest { caller?: Caller }
}

/* bcrypt is slow on purpose, so a verified key is remembered for a minute */
const cache = new Map<string, { caller: Caller; until: number }>();
const TTL = 60_000;

export function readKey(req: FastifyRequest): string | null {
  const h = req.headers["x-api-key"];
  if (typeof h === "string" && h) return h.trim();
  /* the legacy HBG Supply API sends the key in a "token" header */
  const t = req.headers.token;
  if (typeof t === "string" && t) return t.trim();
  const a = req.headers.authorization;
  if (a?.startsWith("Bearer ")) return a.slice(7).trim();
  return null;
}

export async function verifyKey(key: string): Promise<Caller | null> {
  const hit = cache.get(key);
  if (hit && hit.until > Date.now()) return hit.caller;
  const dot = key.indexOf(".");
  if (dot < 1) return null;
  const prefix = key.slice(0, dot), secret = key.slice(dot + 1);
  const rows = await q<{ id: number; owner_type: string; owner_id: number; environment: string; key_hash: string; status: string; expires_at: Date | null }>(
    "SELECT id, owner_type, owner_id, environment, key_hash, status, expires_at FROM api_credentials WHERE key_prefix = ? LIMIT 5",
    [prefix],
  );
  for (const r of rows) {
    if (r.status !== "active" || (r.expires_at && r.expires_at.getTime() < Date.now())) continue;
    if (!(await bcrypt.compare(secret, r.key_hash))) continue;
    const caller: Caller = { credentialId: r.id, ownerType: r.owner_type as Caller["ownerType"], ownerId: r.owner_id, environment: r.environment, prefix };
    cache.set(key, { caller, until: Date.now() + TTL });
    /* fire-and-forget: last used shows on the admin credentials screen */
    exec("UPDATE api_credentials SET last_used_at = ? WHERE id = ?", [now(), r.id]).catch(() => {});
    return caller;
  }
  return null;
}

/** preHandler for routes that need a valid key */
export async function requireKey(req: FastifyRequest, reply: FastifyReply) {
  const key = readKey(req);
  if (!key) return reply.code(401).send({ error: "missing_api_key", message: "Send your key in the X-API-Key header." });
  const caller = await verifyKey(key);
  if (!caller) return reply.code(401).send({ error: "invalid_api_key", message: "The API key is unknown, revoked or expired." });
  req.caller = caller;
}
