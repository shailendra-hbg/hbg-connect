/* Toluna "Standard Encryption", HMAC-SHA256 hex, with the secret agreed with them:
   - Respondent returns: over the whole redirect URL including a trailing "&", then appended as encValue=.
   - Notifications: the EncryptedValue field, over SurveyId + WaveId + member code. It covers nothing else. */

import { createHmac, timingSafeEqual } from "node:crypto";
import type { SignatureResult } from "../../lib/signature.js";

const hmac = (text: string, secret: string) => createHmac("sha256", secret).update(text).digest("hex");

function same(got: string, want: string) {
  const a = Buffer.from(got.toLowerCase()), b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const signToluna = (url: string, secret: string) => `${url}&encValue=${hmac(`${url}&`, secret)}`;

export function checkToluna(fullUrl: string, secret: string): SignatureResult {
  if (!secret) return "unchecked";
  const m = fullUrl.match(/encValue=([0-9a-fA-F]+)$/);
  if (!m) return "missing";
  return same(m[1], hmac(fullUrl.slice(0, -m[0].length), secret)) ? "valid" : "invalid";
}

export const notificationValue = (surveyId: number | string, waveId: number | string, member: string, secret: string) => hmac(`${surveyId}${waveId}${member}`, secret);
export const checkNotification = (value: unknown, surveyId: number | string, waveId: number | string, member: string, secret: string) =>
  typeof value === "string" && same(value, notificationValue(surveyId, waveId, member, secret));
