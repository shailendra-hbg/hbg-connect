import assert from "node:assert/strict";
import { apiHash, checkRfg, signRfg } from "./signature.js";

const url = "https://x.test/return/rfg?trackId=T1&status=1&revenue=2.50", signed = signRfg(url, "key");
assert.equal(checkRfg(signed, "key"), "valid");
assert.equal(checkRfg(signed.replace("status=1", "status=2"), "key"), "invalid");
assert.equal(checkRfg(url, "key"), "missing");
assert.equal(checkRfg(url, ""), "unchecked");
assert.match(apiHash(1382031777, "{}", "00112233445566778899aabbccddeeff"), /^[0-9a-f]{40}$/);
console.log("rfg signature: ok");
