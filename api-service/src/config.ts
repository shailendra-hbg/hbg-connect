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
};
