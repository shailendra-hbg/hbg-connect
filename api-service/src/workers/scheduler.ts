/* In-process scheduler for partner syncs:
   - a timer per job every SYNC_INTERVAL_MIN minutes,
   - a 30-second poll for runs the admin app queued with Sync Now (partner_sync_runs.outcome = 'queued').
   A job never runs twice at once. Move to a real job queue once there are several partners and API instances. */

import type { FastifyBaseLogger } from "fastify";
import { config } from "../config.js";
import { exec, now, q } from "../db/pool.js";
import { INNOVATEMR_CODE, OPNION_CODE, RFG_CODE, TOLUNA_CODE } from "../db/migrate.js";
import { syncRfg } from "../adapters/rfg/sync.js";
import { syncToluna } from "../adapters/toluna/sync.js";
import { syncOpnion } from "../adapters/opnion/sync.js";
import { syncInnovateMR } from "../adapters/innovatemr/sync.js";
import { sendSupplierPostbacks } from "./supplier-postbacks.js";
import { cleanApiLogs } from "./log-cleanup.js";

type Job = { integrationCode: string; run: (queuedRunId?: number) => Promise<unknown> };
export const JOBS: Record<string, Job> = { innovatemr: { integrationCode: INNOVATEMR_CODE, run: syncInnovateMR }, opnion: { integrationCode: OPNION_CODE, run: syncOpnion }, rfg: { integrationCode: RFG_CODE, run: syncRfg }, toluna: { integrationCode: TOLUNA_CODE, run: syncToluna } };

const busy = new Set<string>();

async function runJob(log: FastifyBaseLogger, name: string, queuedRunId?: number) {
  if (busy.has(name)) return;
  busy.add(name);
  try { log.info({ job: name, queuedRunId, result: await JOBS[name].run(queuedRunId) }, "sync finished"); }
  catch (e) { log.error({ job: name, err: e }, "sync failed"); }
  finally { busy.delete(name); }
}

async function pollQueue(log: FastifyBaseLogger) {
  const queued = await q<{ id: number; code: string }>(
    "SELECT r.id, i.code FROM partner_sync_runs r JOIN integrations i ON i.id = r.integration_id WHERE r.outcome = 'queued' ORDER BY r.id");
  for (const r of queued) {
    const name = Object.keys(JOBS).find((k) => JOBS[k].integrationCode === r.code);
    if (!name) {
      await exec("UPDATE partner_sync_runs SET outcome='failed', finished_at=?, error='No adapter for this integration yet' WHERE id=?", [now(), r.id]);
      continue;
    }
    await runJob(log, name, r.id);
  }
}

export async function startScheduler(log: FastifyBaseLogger) {
  /* runs left 'running' by a crash or restart will never finish */
  await exec("UPDATE partner_sync_runs SET outcome='failed', finished_at=?, error='Interrupted: the API service stopped during the run' WHERE outcome='running'", [now()]);

  let sending = false;
  const postbacks = async () => {
    if (sending) return;
    sending = true;
    try { const r = await sendSupplierPostbacks(); if (r.checked) log.info(r, `supplier postbacks (${config.supplierPostbackMode})`); }
    catch (e) { log.error(e, "supplier postbacks failed"); }
    finally { sending = false; }
  };
  const cleanLogs = () => cleanApiLogs().then((r) => { if (r.mock || r.real) log.info(r, "old API logs deleted"); }).catch((e) => log.error(e, "API log cleanup failed"));
  cleanLogs();
  const timers: NodeJS.Timeout[] = [
    setInterval(cleanLogs, 3_600_000),
    setInterval(() => pollQueue(log).catch((e) => log.error(e, "queue poll failed")), 30_000),
    setInterval(postbacks, 15_000),
  ];
  setTimeout(() => pollQueue(log).catch(() => {}), 2_000);

  if (config.syncIntervalMin > 0) {
    for (const name of Object.keys(JOBS)) {
      setTimeout(() => runJob(log, name), 5_000);
      timers.push(setInterval(() => runJob(log, name), config.syncIntervalMin * 60_000));
    }
    log.info(`sync worker on: every ${config.syncIntervalMin} min (${Object.keys(JOBS).join(", ")}), queue polled every 30 s`);
  } else log.info("scheduled syncs off (SYNC_INTERVAL_MIN=0); queued Sync Now runs are still picked up");
  return () => timers.forEach(clearInterval);
}
