import assert from "node:assert/strict";
import { binPercentile } from "./histogram";

const raw = Array.from({ length: 997 }, (_, i) => (i * 37) % 211);
const bins = [...new Set(raw)].map((ms) => ({ ms, n: raw.filter((v) => v === ms).length }));
const sorted = [...raw].sort((a, b) => a - b);
for (const p of [1, 50, 95, 100]) assert.equal(binPercentile(bins, p), sorted[Math.ceil((p / 100) * sorted.length) - 1], String(p));
assert.equal(binPercentile([], 95), 0);
console.log("histogram ok");
