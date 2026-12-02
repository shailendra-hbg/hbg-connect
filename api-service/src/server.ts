import Fastify from "fastify";
import rateLimit from "@fastify/rate-limit";
import { checkProductionConfig, config } from "./config.js";
import { migrate } from "./db/migrate.js";
import { pool } from "./db/pool.js";
import { readKey } from "./lib/auth.js";
import { v1Routes } from "./routes/v1.js";
import { postbackRoutes } from "./routes/postbacks.js";
import { respondentRoutes } from "./routes/respondent.js";
import { supplyRoutes } from "./routes/supply.js";
import { docsRoutes } from "./routes/docs.js";
import { startScheduler } from "./workers/scheduler.js";

const app = Fastify({
  logger: { level: config.logLevel, redact: ["req.headers.authorization", 'req.headers["x-api-key"]', "req.headers.token"] },
  trustProxy: true,
});

await app.register(rateLimit, {
  max: config.rateLimitPerMin,
  timeWindow: "1 minute",
  /* limit per API key prefix when one is sent, otherwise per IP */
  keyGenerator: (req) => { const k = readKey(req); return k ? `key:${k.split(".")[0]}` : `ip:${req.ip}`; },
});

app.setErrorHandler((err, req, reply) => {
  const e = err as { statusCode?: number; code?: string; message?: string };
  const status = e.statusCode ?? 500;
  if (status >= 500) req.log.error(err);
  reply.code(status).send({ error: status >= 500 ? "internal_error" : e.code ?? "bad_request", message: status >= 500 ? "Something went wrong." : e.message });
});

await app.register(v1Routes, { prefix: "/api/v1" });
await app.register(postbackRoutes);
await app.register(respondentRoutes);
await app.register(supplyRoutes);
await app.register(docsRoutes);

checkProductionConfig(app.log);
await migrate();
const stopScheduler = await startScheduler(app.log);

const shutdown = async () => { stopScheduler(); await app.close(); await pool.end(); process.exit(0); };
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

await app.listen({ port: config.port, host: config.host });
