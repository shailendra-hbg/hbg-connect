/* Opnion "Secure Redirect URL Hashing": `&hash=` is appended to the finished URL.
   sha256 = HMAC of the path and query only; md5 / sha1 / sha3-256 = plain hash of (full URL + secret). */

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { SignatureResult } from "../../lib/signature.js";

export type OpnionAlgo = "sha256" | "md5" | "sha1" | "sha3-256";

const digest = (url: string, secret: string, algo: OpnionAlgo) => algo === "sha256"
  ? createHmac("sha256", secret).update(url.replace(/^https?:\/\/[^/]+/i, "")).digest("hex")
  : createHash(algo).update(url + secret).digest("hex");

export const signOpnion = (url: string, secret: string, algo: OpnionAlgo = "sha256") => `${url}&hash=${digest(url, secret, algo)}`;

export function checkOpnion(fullUrl: string, secret: string, algo: OpnionAlgo = "sha256"): SignatureResult {
  if (!secret) return "unchecked";
  const m = fullUrl.match(/&hash=([0-9a-fA-F]+)$/);
  if (!m) return "missing";
  const want = Buffer.from(digest(fullUrl.slice(0, -m[0].length), secret, algo));
  const got = Buffer.from(m[1].toLowerCase());
  return got.length === want.length && timingSafeEqual(got, want) ? "valid" : "invalid";
}
