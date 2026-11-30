/* Partner-facing API v1. Health is open; everything else needs an API key issued in the admin app. */

import type { FastifyInstance } from "fastify";
import { pool, q } from "../db/pool.js";
import { requireKey } from "../lib/auth.js";
import { config } from "../config.js";

const started = Date.now();

export async function v1Routes(app: FastifyInstance) {
  app.get("/health", async (_req, reply) => {
    let db = "ok";
    try { await pool.query("SELECT 1"); } catch { db = "down"; }
    return reply.code(db === "ok" ? 200 : 503).send({
      status: db === "ok" ? "ok" : "degraded", service: "hbg-connect-api", version: "0.1.0",
      uptimeSec: Math.round((Date.now() - started) / 1000), db, partners: { innovatemr: config.innovatemr.mode },
    });
  });

  app.register(async (secured) => {
    secured.addHook("preHandler", requireKey);

    /** who the key belongs to: handy for partners checking their setup */
    secured.get("/me", async (req) => {
      const c = req.caller!;
      const table = c.ownerType === "client" ? "clients" : "suppliers";
      const [owner] = await q<{ code: string; name: string }>(`SELECT code, name FROM ${table} WHERE id = ?`, [c.ownerId]);
      return { type: c.ownerType, code: owner?.code ?? null, name: owner?.name ?? null, environment: c.environment, keyPrefix: c.prefix };
    });
  });
}
