import assert from "node:assert/strict";
import { retentionDays } from "./retention.js";

assert.equal(retentionDays("90"), 90);
assert.equal(retentionDays("730"), 730);
for (const bad of [undefined, null, "", "0", "-5", "1", "abc", "45.5", "9999"]) assert.equal(retentionDays(bad), 30, String(bad));
console.log("retention ok");
