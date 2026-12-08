import { config as load } from "dotenv";

load({ path: ".env.local" });
load();

const num = (v: string | undefined, d: number) => (v == null || v === "" || Number.isNaN(Number(v)) ? d : Number(v));

export type PartnerMode = "mock" | "sandbox" | "production";
const mode = (v: string | undefined): PartnerMode => (v === "sandbox" || v === "production" ? v : "mock");

export const config = {
  databaseUrl: process.env.DATABASE_URL ?? "mysql://root@127.0.0.1:3306/hbg_connect",
  port: num(process.env.PORT, 4000),
  host: process.env.HOST ?? "127.0.0.1",
  /** public address partners and respondents reach this service at (redirect and postback URLs); empty = the request host */
  publicUrl: (process.env.PUBLIC_URL ?? "").replace(/\/$/, ""),
  logLevel: process.env.LOG_LEVEL ?? "info",
  rateLimitPerMin: num(process.env.RATE_LIMIT_PER_MIN, 120),
  syncIntervalMin: num(process.env.SYNC_INTERVAL_MIN, 15),
  /** mock = record supplier postbacks without calling the supplier; live = really call their postback URL */
  supplierPostbackMode: process.env.SUPPLIER_POSTBACK_MODE === "live" ? "live" as const : "mock" as const,
  /** send respondents to a local stand-in instead of the client survey URL (development) */
  mockClientSurveys: process.env.MOCK_CLIENT_SURVEYS !== "false",
  innovatemr: {
    mode: mode(process.env.INNOVATEMR_MODE),
    baseUrl: process.env.INNOVATEMR_BASE_URL ?? "",
    token: process.env.INNOVATEMR_TOKEN ?? "",
    hashSecret: process.env.INNOVATEMR_HASH_SECRET ?? "",
  },
  opnion: {
    mode: mode(process.env.OPNION_MODE),
    baseUrl: process.env.OPNION_BASE_URL ?? "",
    token: process.env.OPNION_TOKEN ?? "",
    hashSecret: process.env.OPNION_HASH_SECRET ?? "",
    hashAlgo: (["md5", "sha1", "sha3-256"].includes(process.env.OPNION_HASH_ALGO ?? "") ? process.env.OPNION_HASH_ALGO : "sha256") as "sha256" | "md5" | "sha1" | "sha3-256",
  },
  rfg: {
    mode: mode(process.env.RFG_MODE),
    baseUrl: process.env.RFG_BASE_URL ?? "",
    apid: process.env.RFG_APID ?? "",
    secret: process.env.RFG_SECRET ?? "",
    hashSecret: process.env.RFG_HASH_SECRET ?? "",
  },
  toluna: {
    mode: mode(process.env.TOLUNA_MODE),
    coreUrl: (process.env.TOLUNA_CORE_URL ?? "").replace(/\/$/, ""),
    esUrl: (process.env.TOLUNA_ES_URL ?? "").replace(/\/$/, ""),
    apiKey: process.env.TOLUNA_API_KEY ?? "",
    partnerGuid: process.env.TOLUNA_PARTNER_GUID ?? "",
    panels: process.env.TOLUNA_PANELS ?? "",
    usdCurrencyId: num(process.env.TOLUNA_USD_CURRENCY_ID, 0),
    hashSecret: process.env.TOLUNA_HASH_SECRET ?? "",
  },
};

/* In production (NODE_ENV=production) a missing setting stops the service at start with a clear message,
   instead of building localhost links or calling a partner without keys. Mock modes are allowed (staging)
   but reported, so nobody runs production on stand-ins by mistake. */
export function checkProductionConfig(log: { warn: (msg: string) => void }) {
  if (process.env.NODE_ENV !== "production") return;
  const problems: string[] = [];
  if (!/^mysql:\/\//.test(process.env.DATABASE_URL ?? "")) problems.push("DATABASE_URL is not set");
  if (!/^https:\/\//.test(config.publicUrl)) problems.push("PUBLIC_URL must be the public https:// address of this service");
  if (config.innovatemr.mode !== "mock" && !config.innovatemr.token) problems.push(`INNOVATEMR_TOKEN is required when INNOVATEMR_MODE=${config.innovatemr.mode}`);
  if (config.innovatemr.mode !== "mock" && !config.innovatemr.hashSecret) problems.push("INNOVATEMR_HASH_SECRET is required so partner redirects and postbacks can be verified");
  if (config.opnion.mode !== "mock" && !config.opnion.token) problems.push(`OPNION_TOKEN is required when OPNION_MODE=${config.opnion.mode}`);
  if (config.opnion.mode !== "mock" && !config.opnion.hashSecret) problems.push("OPNION_HASH_SECRET is required so partner redirects can be verified");
  if (config.rfg.mode !== "mock" && !(config.rfg.apid && config.rfg.secret)) problems.push(`RFG_APID and RFG_SECRET are required when RFG_MODE=${config.rfg.mode}`);
  if (config.rfg.mode !== "mock" && !config.rfg.hashSecret) problems.push("RFG_HASH_SECRET is required so partner redirects can be verified");
  const t = config.toluna;
  if (t.mode !== "mock" && !(t.coreUrl && t.esUrl && t.apiKey && t.partnerGuid && t.panels && t.usdCurrencyId)) problems.push(`TOLUNA_CORE_URL, TOLUNA_ES_URL, TOLUNA_API_KEY, TOLUNA_PARTNER_GUID, TOLUNA_PANELS and TOLUNA_USD_CURRENCY_ID are required when TOLUNA_MODE=${t.mode}`);
  if (t.mode !== "mock" && !t.hashSecret) problems.push("TOLUNA_HASH_SECRET is required so partner redirects and notifications can be verified");
  if (problems.length) throw new Error(`HBG Connect API cannot start in production:\n  - ${problems.join("\n  - ")}\nSet these in api-service/.env (see .env.example).`);
  const mocks = [
    config.innovatemr.mode === "mock" && "INNOVATEMR_MODE=mock (fake partner inventory)",
    config.opnion.mode === "mock" && "OPNION_MODE=mock (fake partner inventory)",
    config.rfg.mode === "mock" && "RFG_MODE=mock (fake partner inventory)",
    config.toluna.mode === "mock" && "TOLUNA_MODE=mock (fake partner inventory)",
    config.mockClientSurveys && "MOCK_CLIENT_SURVEYS is on (respondents see a stand-in, not the client survey)",
    config.supplierPostbackMode === "mock" && "SUPPLIER_POSTBACK_MODE=mock (supplier postbacks are recorded, not sent)",
  ].filter(Boolean);
  if (mocks.length) log.warn(`Running with stand-ins; fine for staging, not for production: ${mocks.join("; ")}`);
}
