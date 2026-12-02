/* Run one sync by hand: npm run sync:innovatemr */

import { pool } from "../db/pool.js";
import { migrate } from "../db/migrate.js";
import { JOBS } from "./scheduler.js";

const name = process.argv[2] ?? "";
const job = JOBS[name];
if (!job) {
  console.error(`Unknown job "${name}". Known: ${Object.keys(JOBS).join(", ")}`);
  process.exitCode = 1;
} else {
  migrate()
    .then(() => job.run())
    .then((r) => console.log(JSON.stringify(r, null, 2)))
    .catch((e) => { console.error(e); process.exitCode = 1; })
    .finally(() => pool.end());
}
