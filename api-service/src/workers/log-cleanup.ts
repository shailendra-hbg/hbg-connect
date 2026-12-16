/* Deletes old API call logs, so api_logs and the screens that read it stay small.
   Real partner calls follow API Settings → Keep API logs (days); mock calls (logged as "mock:…") are kept for one day. */

import { exec, now, q } from "../db/pool.js";
import { retentionDays } from "./retention.js";

const BATCH = 5000; // short deletes, so a first run on a big table does not block new log rows

async function remove(where: string, days: number) {
  const before = now(new Date(Date.now() - days * 86_400_000));
  let total = 0, n: number;
  do { n = (await exec(`DELETE FROM api_logs WHERE created_at < ? ${where} LIMIT ${BATCH}`, [before])).affectedRows; total += n; } while (n === BATCH);
  return total;
}

export async function cleanApiLogs() {
  const [s] = await q<{ value: string }>("SELECT value FROM settings WHERE `key` = 'api_log_retention_days'");
  const days = retentionDays(s?.value);
  return { days, mock: await remove("AND endpoint LIKE 'mock:%'", 1), real: await remove("", days) };
}
