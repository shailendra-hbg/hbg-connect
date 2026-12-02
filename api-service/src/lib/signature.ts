/* InnovateMR "Hashing Mechanism": HMAC-SHA256 (hex) of the complete URL with an empty hash value at the end,
   e.g. https://x/y?a=1&b=2&hash=  →  …&hash=<hex>. */

import { createHmac, timingSafeEqual } from "node:crypto";

export function signUrl(urlWithoutHash: string, secret: string, param = "hash") {
  const base = urlWithoutHash.includes(`${param}=`) ? urlWithoutHash : `${urlWithoutHash}${urlWithoutHash.includes("?") ? "&" : "?"}${param}=`;
  return base + createHmac("sha256", secret).update(base).digest("hex");
}

export type SignatureResult = "valid" | "invalid" | "missing" | "unchecked";

/** fullUrl is the URL exactly as received; the hash must be the last parameter, as the partner builds it */
export function checkUrl(fullUrl: string, secret: string, param = "hash"): SignatureResult {
  if (!secret) return "unchecked";
  const m = fullUrl.match(new RegExp(`([?&]${param}=)([0-9a-fA-F]*)$`));
  if (!m || !m[2]) return "missing";
  const base = fullUrl.slice(0, fullUrl.length - m[2].length);
  const want = createHmac("sha256", secret).update(base).digest();
  const got = Buffer.from(m[2], "hex");
  return got.length === want.length && timingSafeEqual(got, want) ? "valid" : "invalid";
}
