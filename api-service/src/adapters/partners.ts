/* The demand partners the respondent flow can send to: where their mode and secret live, and how their URLs are signed. */

import { config } from "../config.js";
import { INNOVATEMR_CODE, OPNION_CODE, RFG_CODE, TOLUNA_CODE } from "../db/migrate.js";
import { STATUS_MAP } from "./innovatemr/types.js";
import { checkRfg, signRfg } from "./rfg/signature.js";
import { checkUrl, signUrl } from "../lib/signature.js";
import { checkOpnion, signOpnion } from "./opnion/signature.js";
import { checkToluna, signToluna } from "./toluna/signature.js";
import { tolunaEntry } from "./toluna/entry.js";

/* what each partner's status number means to us; Opnion uses the same numbers as InnovateMR */
const COMMON = Object.fromEntries(Object.entries(STATUS_MAP).map(([k, v]) => [k, v.status]));
/* Research For Good's {start.result} codes */
const codes = (status: string, list: number[]) => Object.fromEntries(list.map((n) => [String(n), status]));
const RFG_STATUS: Record<string, string> = {
  ...codes("complete", [1]), ...codes("quota_full", [3, 9]),
  ...codes("terminate", [2, 4, 5, 7, 11, 12, 13, 19, 37, 38, 39, 40, 41, 42]),
  ...codes("security", [8, 10, 30, 31, 32, 33, 34, 35, 36, 43, 44, 50, 51, 52, 53]),
};

export const PARTNERS = {
  innovatemr: {
    code: INNOVATEMR_CODE, label: "InnovateMR", mode: () => config.innovatemr.mode, statuses: COMMON, quality: "4",
    check: (url: string) => checkUrl(url, config.innovatemr.hashSecret),
    sign: (url: string) => (config.innovatemr.hashSecret ? signUrl(`${url}&hash=`, config.innovatemr.hashSecret) : url),
  },
  opnion: {
    code: OPNION_CODE, label: "Opnion", mode: () => config.opnion.mode, statuses: COMMON, quality: "4",
    check: (url: string) => checkOpnion(url, config.opnion.hashSecret, config.opnion.hashAlgo),
    sign: (url: string) => (config.opnion.hashSecret ? signOpnion(url, config.opnion.hashSecret, config.opnion.hashAlgo) : url),
  },
  rfg: {
    code: RFG_CODE, label: "Research For Good", mode: () => config.rfg.mode, statuses: RFG_STATUS, quality: "50",
    check: (url: string) => checkRfg(url, config.rfg.hashSecret),
    sign: (url: string) => (config.rfg.hashSecret ? signRfg(url, config.rfg.hashSecret) : url),
  },
  /* we fix the status number in each end page URL we give them */
  toluna: {
    code: TOLUNA_CODE, label: "Toluna", mode: () => config.toluna.mode, statuses: COMMON, quality: "4",
    check: (url: string) => checkToluna(url, config.toluna.hashSecret),
    sign: (url: string) => (config.toluna.hashSecret ? signToluna(url, config.toluna.hashSecret) : url),
    entry: tolunaEntry,
  },
} as const;

export type PartnerKey = keyof typeof PARTNERS;
export const isPartner = (k: string): k is PartnerKey => Object.hasOwn(PARTNERS, k);
