/* survey-configuration.php settings kept in surveys.config_settings (client-safe: no db import). */

export type SurveyControls = {
  autoClose: boolean; overQuota: number; closeAtEnd: boolean;
  autoPause: boolean; pauseConv: number; pauseAfter: number; dailyCap: number | null;
  dupRid: boolean; dupIp: boolean; dupDevice: boolean; blockVpn: boolean; geoMatch: boolean;
  speeder: boolean; speederPct: number; maxPerIp: number;
  autoSync: boolean; syncInterval: "5" | "15" | "30" | "60";
  lockCpi: boolean; lockLoiIr: boolean; lockQuotas: boolean; lockStatus: boolean;
};

export const CONTROL_DEFAULTS: SurveyControls = {
  autoClose: true, overQuota: 5, closeAtEnd: true, autoPause: true, pauseConv: 10, pauseAfter: 100, dailyCap: null,
  dupRid: true, dupIp: true, dupDevice: true, blockVpn: true, geoMatch: true, speeder: true, speederPct: 33, maxPerIp: 3,
  autoSync: true, syncInterval: "15", lockCpi: false, lockLoiIr: false, lockQuotas: false, lockStatus: false,
};

export const controlsOf = (raw: Partial<SurveyControls> | null | undefined): SurveyControls => ({ ...CONTROL_DEFAULTS, ...(raw ?? {}) });

export const SYNC_INTERVALS = ["5", "15", "30", "60"] as const;
export const CONFIG_CURRENCIES = ["USD", "EUR", "GBP", "INR"] as const;
/** country and language are locked once a survey has been Live */
export const MARKET_LOCKED = ["live", "paused", "closed", "reconciliation", "archived"];
/** no configuration changes in these states */
export const CONFIG_READ_ONLY = ["closed", "reconciliation", "archived"];

/** every value on the configuration form; the client tracks changes against the saved copy */
export type ConfigValues = SurveyControls & {
  externalRef: string; name: string; projectId: string; country: string; language: string; startDate: string; endDate: string;
  surveyUrl: string; testUrl: string; params: [string, string][];
  cpi: string; currency: string; loi: string; ir: string; requiredCompletes: string; devices: string[]; targetAudience: string;
};

export type ConfigSection = "details" | "urls" | "specs" | "controls" | "quality" | "sync";
export const CONFIG_SECTIONS: [ConfigSection, string][] = [
  ["details", "Survey Details"], ["urls", "Survey URLs"], ["specs", "Specifications"], ["controls", "Field Controls"], ["quality", "Quality & Security"], ["sync", "API Sync"],
];

export const CONFIG_FIELDS: Record<keyof ConfigValues, [label: string, section: ConfigSection]> = {
  externalRef: ["External Client Survey ID", "details"], name: ["Survey Name", "details"], projectId: ["Project", "details"],
  country: ["Country", "details"], language: ["Language", "details"], startDate: ["Start Date", "details"], endDate: ["End Date", "details"],
  surveyUrl: ["Client Survey URL (Live)", "urls"], testUrl: ["Test URL", "urls"], params: ["Entry parameters", "urls"],
  cpi: ["Client CPI", "specs"], currency: ["Currency", "specs"], loi: ["Expected LOI", "specs"], ir: ["Expected IR", "specs"],
  requiredCompletes: ["Required Completes", "specs"], devices: ["Devices", "specs"], targetAudience: ["Target Audience / Sample Requirement", "specs"],
  autoClose: ["Close when target is reached", "controls"], overQuota: ["Over-quota allowance", "controls"], closeAtEnd: ["Close on end date", "controls"],
  autoPause: ["Pause on conversion drop", "controls"], pauseConv: ["Pause below % conversion", "controls"], pauseAfter: ["Pause after starts", "controls"],
  dailyCap: ["Daily start cap", "controls"],
  dupRid: ["Duplicate check: Respondent ID", "quality"], dupIp: ["Duplicate check: IP address", "quality"], dupDevice: ["Duplicate check: Device fingerprint", "quality"],
  blockVpn: ["Block VPN, proxy and hosting IPs", "quality"], geoMatch: ["Geo-IP must match survey country", "quality"], speeder: ["Flag speeders", "quality"],
  speederPct: ["Speeder threshold", "quality"], maxPerIp: ["Maximum entries per IP", "quality"],
  autoSync: ["Automatic sync", "sync"], syncInterval: ["Sync interval", "sync"],
  lockCpi: ["Keep HBG values: CPI", "sync"], lockLoiIr: ["Keep HBG values: LOI / IR", "sync"], lockQuotas: ["Keep HBG values: Quotas", "sync"], lockStatus: ["Keep HBG values: Status", "sync"],
};

export const paramsText = (p: [string, string][]) => p.filter(([k]) => k.trim()).map(([k, v]) => `${k.trim()}=${v.trim()}`).join("&");

/** readable value for the change list ("On" / "Off", "(empty)") */
export function configText(key: keyof ConfigValues, v: ConfigValues[keyof ConfigValues]): string {
  if (typeof v === "boolean") return v ? "On" : "Off";
  if (key === "params") return paramsText(v as [string, string][]).replaceAll("&", " & ") || "(none)";
  if (key === "devices") return (v as string[]).join(", ") || "(none)";
  if (key === "syncInterval") return `${v} minutes`;
  return v == null || v === "" ? "(empty)" : String(v);
}

/** the fields whose values differ */
export function configChanges(from: ConfigValues, to: ConfigValues): (keyof ConfigValues)[] {
  const norm = (k: keyof ConfigValues, v: unknown) => k === "params" ? paramsText(v as [string, string][]) : Array.isArray(v) ? [...v].sort().join(",") : String(v ?? "").trim();
  return (Object.keys(CONFIG_FIELDS) as (keyof ConfigValues)[]).filter((k) => norm(k, from[k]) !== norm(k, to[k]));
}
