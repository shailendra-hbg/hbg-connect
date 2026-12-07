/* Research For Good signs two different things:
   - API calls: HMAC-SHA1 of (unix time + JSON body), keyed with the 16 bytes of the 32-character hex secret.
   - Respondent returns: HMAC-MD5 of the query string, appended last as `&security=` (name and key are agreed with RFG). */

import { createHmac, timingSafeEqual } from "node:crypto";
import type { SignatureResult } from "../../lib/signature.js";

export const apiHash = (time: number, body: string, hexSecret: string) => createHmac("sha1", Buffer.from(hexSecret, "hex")).update(`${time}${body}`).digest("hex");

const digest = (url: string, secret: string) => createHmac("md5", secret).update(url.slice(url.indexOf("?") + 1)).digest("hex");

export const signRfg = (url: string, secret: string) => `${url}&security=${digest(url, secret)}`;

export function checkRfg(fullUrl: string, secret: string): SignatureResult {
  if (!secret) return "unchecked";
  const m = fullUrl.match(/&security=([0-9a-fA-F]+)$/);
  if (!m) return "missing";
  const want = Buffer.from(digest(fullUrl.slice(0, -m[0].length), secret));
  const got = Buffer.from(m[1].toLowerCase());
  return got.length === want.length && timingSafeEqual(got, want) ? "valid" : "invalid";
}
