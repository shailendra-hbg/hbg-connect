/* quota-management.php: quota types, status rules, pacing / alert / interlock settings and the change diff
   (client-safe: no db import). */

export const QUOTA_GROUP_TYPES = ["Gender", "Age", "Region", "Household Income", "Education", "Device", "Custom"] as const;
export type PacingMode = "even" | "asap" | "fixed";
export const PACING_MODES: [PacingMode, string][] = [["even", "Even across field days"], ["asap", "As fast as possible"], ["fixed", "Fixed daily target"]];

export type Interlock = { rowType: string; colType: string; cells: Record<string, [target: number, achieved: number]> };
export type QuotaSettings = {
  pacing: { mode: PacingMode; daily: number | null; hourly: number | null };
  alerts: { near: number; close: boolean; sync: boolean };
  interlock: Interlock | null;
};
export const quotaSettingsOf = (raw: Partial<QuotaSettings> | null | undefined, api: boolean, required: number): QuotaSettings => ({
  pacing: { mode: "even", daily: Math.ceil(required / 20) || null, hourly: null, ...raw?.pacing },
  alerts: { near: 90, close: true, sync: api, ...raw?.alerts },
  interlock: raw?.interlock ?? null,
});

export type QuotaRow = {
  id: string; name: string; type: string; cond: string; target: number | ""; achieved: number;
  flag: "Hard" | "Soft"; warn: number | ""; closed: boolean; source: string; extId: string | null;
};
export type SupplierCap = { id: number; code: string; name: string; pct: number; cap: number | ""; achieved: number };

export type QuotaStatusKey = "open" | "near" | "full" | "over" | "closed";
export function quotaStatus(q: Pick<QuotaRow, "target" | "achieved" | "flag" | "warn" | "closed">): { key: QuotaStatusKey; label: string; open: boolean } {
  const target = Number(q.target) || 0;
  if (q.closed) return { key: "closed", label: "Closed", open: false };
  if (target && q.achieved >= target) return q.flag === "Hard" ? { key: "full", label: "Full", open: false } : { key: "over", label: q.achieved > target ? "Over target" : "At target", open: true };
  if (target && (q.achieved / target) * 100 >= Number(q.warn || 90)) return { key: "near", label: "Nearing full", open: true };
  return { key: "open", label: "Open", open: true };
}

export type QuotaChange = { label: string; from: string; to: string };
const quotaText = (q: QuotaRow) => `target ${q.target}, ${q.flag}${q.closed ? ", closed" : ""}`;
const none = (v: number | null | "") => (v === "" || v == null ? "none" : String(v));
const flatten = (s: QuotaSettings, caps: SupplierCap[]): Record<string, string> => ({
  ...Object.fromEntries(caps.map((c) => [`Supplier cap · ${c.name}`, String(c.cap)])),
  Pacing: PACING_MODES.find(([m]) => m === s.pacing.mode)![1], "Daily target": none(s.pacing.daily), "Hourly limit": none(s.pacing.hourly),
  "Alert: nearing full threshold": `${s.alerts.near}%`, "Alert: unexpected close": s.alerts.close ? "On" : "Off", "Alert: sync failure": s.alerts.sync ? "On" : "Off",
  Interlock: s.interlock ? `${s.interlock.rowType} × ${s.interlock.colType}` : "none",
});

/** quotas are compared by id, so an added or deleted quota is one line and a rename keeps its history */
export function quotaChanges(a: { quotas: QuotaRow[]; settings: QuotaSettings; caps: SupplierCap[] }, b: typeof a): QuotaChange[] {
  const out: QuotaChange[] = [];
  const byId = new Map(a.quotas.map((q) => [q.id, q]));
  for (const q of b.quotas) {
    const o = byId.get(q.id), k = `${q.type} · ${q.name}`;
    byId.delete(q.id);
    if (!o) { out.push({ label: k, from: "none", to: `added (${quotaText(q)})` }); continue; }
    if (o.name !== q.name) out.push({ label: `${q.type} quota name`, from: o.name, to: q.name });
    if (o.cond !== q.cond) out.push({ label: `${k}: condition`, from: o.cond, to: q.cond });
    if (String(o.target) !== String(q.target)) out.push({ label: `${k}: target`, from: String(o.target), to: String(q.target) });
    if (o.flag !== q.flag) out.push({ label: `${k}: hard/soft`, from: o.flag, to: q.flag });
    if (String(o.warn) !== String(q.warn)) out.push({ label: `${k}: warn at`, from: `${o.warn}%`, to: `${q.warn}%` });
    if (o.closed !== q.closed) out.push({ label: `${k}: status`, from: o.closed ? "Closed" : "Open", to: q.closed ? "Closed" : "Reopened" });
  }
  for (const o of byId.values()) out.push({ label: `${o.type} · ${o.name}`, from: quotaText(o), to: "deleted" });
  const fa = flatten(a.settings, a.caps), fb = flatten(b.settings, b.caps);
  for (const k of Object.keys(fb)) if (fa[k] !== fb[k]) out.push({ label: k, from: fa[k] ?? "none", to: fb[k] });
  const ca = a.settings.interlock?.cells ?? {}, cb = b.settings.interlock?.cells ?? {};
  if (a.settings.interlock && b.settings.interlock && fa.Interlock === fb.Interlock) {
    for (const k of Object.keys(cb)) if (ca[k] && ca[k][0] !== cb[k][0]) out.push({ label: `Interlock · ${k.replace("|", " × ")}`, from: String(ca[k][0]), to: String(cb[k][0]) });
  }
  return out;
}
