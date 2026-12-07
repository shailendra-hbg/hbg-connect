/* The demand partners the respondent flow can send to: where their mode and secret live, and how their URLs are signed. */

import { config } from "../config.js";
import { INNOVATEMR_CODE, OPNION_CODE } from "../db/migrate.js";
import { checkUrl, signUrl } from "../lib/signature.js";
import { checkOpnion, signOpnion } from "./opnion/signature.js";

export const PARTNERS = {
  innovatemr: {
    code: INNOVATEMR_CODE, label: "InnovateMR", mode: () => config.innovatemr.mode,
    check: (url: string) => checkUrl(url, config.innovatemr.hashSecret),
    sign: (url: string) => (config.innovatemr.hashSecret ? signUrl(`${url}&hash=`, config.innovatemr.hashSecret) : url),
  },
  opnion: {
    code: OPNION_CODE, label: "Opnion", mode: () => config.opnion.mode,
    check: (url: string) => checkOpnion(url, config.opnion.hashSecret, config.opnion.hashAlgo),
    sign: (url: string) => (config.opnion.hashSecret ? signOpnion(url, config.opnion.hashSecret, config.opnion.hashAlgo) : url),
  },
} as const;

export type PartnerKey = keyof typeof PARTNERS;
export const isPartner = (k: string): k is PartnerKey => Object.hasOwn(PARTNERS, k);
