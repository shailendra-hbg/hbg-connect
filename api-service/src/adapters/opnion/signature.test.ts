/* npm test: Opnion URL hashing, every algorithm they list */
import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import { checkOpnion, signOpnion } from "./signature.js";

const url = "https://hbg.example/return/opnion?status=1&trackId=T1";
for (const algo of ["sha256", "md5", "sha1", "sha3-256"] as const) {
  const signed = signOpnion(url, "secret_key", algo);
  assert.equal(checkOpnion(signed, "secret_key", algo), "valid", algo);
  assert.equal(checkOpnion(signed.replace("status=1", "status=2"), "secret_key", algo), "invalid", `${algo} tampered`);
  assert.equal(checkOpnion(signed, "other", algo), "invalid", `${algo} wrong secret`);
}
assert.equal(signOpnion(url, "k"), `${url}&hash=${createHmac("sha256", "k").update("/return/opnion?status=1&trackId=T1").digest("hex")}`);
assert.equal(signOpnion(url, "k", "md5"), `${url}&hash=${createHash("md5").update(url + "k").digest("hex")}`);
assert.equal(checkOpnion(url, "k"), "missing");
assert.equal(checkOpnion(url, ""), "unchecked");
console.log("opnion signature ok");
