/* supplier-eligibility.php: allocation rules, the eligibility check, allocation checks and the change diff
   (client-safe: no db import). */

export type AllocationRules = { mode: "percent" | "priority"; margin: number; quality: number };
export const RULE_DEFAULTS: AllocationRules = { mode: "percent", margin: 30, quality: 75 };
export const allocationRulesOf = (raw: Partial<AllocationRules> | null | undefined): AllocationRules => ({ ...RULE_DEFAULTS, ...(raw ?? {}) });
export const FRAUD_MAX = 5;

export type SupplierInfo = { id: number; code: string; name: string; status: string; markets: string[]; devices: string[]; quality: number; fraud: number; cpi: number };
export type Alloc = {
  id: string; supplierId: number; status: string; cpi: number | ""; pct: number | ""; cap: number | ""; daily: number | "";
  priority: number | ""; quality: number | ""; start: string; end: string; starts: number; completes: number;
};
export type Exclusion = { supplierId: number; reason: string; by: string; at: string };
export type EligibilityState = { alloc: Alloc[]; excluded: Exclusion[]; rules: AllocationRules };
export type SurveyFacts = { country: string; devices: string[]; cpi: number; ir: number; required: number; completes: number };

export const marketsOf = (s: string) => s.split(/\s*,\s*/).filter(Boolean);
export const marginOf = (surveyCpi: number, cpi: number | "") => (surveyCpi ? ((surveyCpi - Number(cpi || 0)) / surveyCpi) * 100 : 0);

type Check = [ok: boolean, reason: string];
export function eligibility(s: SupplierInfo, f: SurveyFacts, rules: AllocationRules, excluded: boolean, clientBlock: string | undefined) {
  const checks: Record<"active" | "market" | "device" | "quality" | "fraud" | "client", Check> = {
    active: [s.status === "active", `Supplier is ${s.status[0].toUpperCase()}${s.status.slice(1)}`],
    market: [s.markets.includes("Global") || s.markets.includes(f.country), `No ${f.country} panel`],
    device: [f.devices.some((d) => s.devices.includes(d)), `Supplies ${s.devices.join(", ")} only`],
    quality: [s.quality >= rules.quality, `Quality ${s.quality} is below ${rules.quality}`],
    fraud: [s.fraud <= FRAUD_MAX, `Fraud rate ${s.fraud}% is above ${FRAUD_MAX}%`],
    client: [!clientBlock, clientBlock ?? ""],
  };
  const reasons = Object.values(checks).filter(([ok]) => !ok).map(([, r]) => r);
  if (excluded) reasons.push("Excluded from this survey");
  return { checks, ok: !reasons.length, reasons };
}

const active = (a: Alloc[]) => a.filter((x) => x.status === "active");
export function blendedCpi(alloc: Alloc[]) {
  const act = active(alloc), w = act.reduce((t, a) => t + Number(a.pct || 0), 0);
  if (!act.length) return 0;
  if (!w) return act.reduce((t, a) => t + Number(a.cpi || 0), 0) / act.length;
  return act.reduce((t, a) => t + Number(a.cpi || 0) * Number(a.pct || 0), 0) / w;
}

/** Allocation Checks panel: [level, message] */
export function allocationChecks(d: EligibilityState, f: SurveyFacts, nameOf: (id: number) => string, ineligible: (id: number) => boolean): ["ok" | "warn" | "err", string][] {
  const out: ["ok" | "warn" | "err", string][] = [];
  const act = active(d.alloc), sum = act.reduce((t, a) => t + Number(a.pct || 0), 0);
  if (!act.length) out.push(["err", "No active supplier. The survey gets no traffic."]);
  if (d.rules.mode === "percent" && act.length) out.push(sum === 100 ? ["ok", "Active allocation adds up to 100%."] : ["err", `Active allocation adds up to ${sum}%, not 100%.`]);
  const low = d.alloc.filter((a) => marginOf(f.cpi, a.cpi) < d.rules.margin);
  out.push(low.length ? ["warn", `${low.length} supplier CPI${low.length > 1 ? "s are" : " is"} below the ${d.rules.margin}% minimum margin: ${low.map((a) => nameOf(a.supplierId)).join(", ")}.`]
    : ["ok", `Every supplier CPI meets the ${d.rules.margin}% minimum margin.`]);
  const inel = d.alloc.filter((a) => ineligible(a.supplierId));
  if (inel.length) out.push(["err", `${inel.map((a) => nameOf(a.supplierId)).join(", ")}${inel.length > 1 ? " are" : " is"} no longer eligible.`]);
  const remaining = Math.max(0, f.required - f.completes);
  const capLeft = act.some((a) => a.cap === "") ? null : act.reduce((t, a) => t + Math.max(0, Number(a.cap) - a.starts), 0);
  if (remaining && capLeft !== null) {
    const need = Math.round(remaining / Math.max(0.01, (f.ir / 100) * 0.82));
    out.push(capLeft >= need ? ["ok", `Traffic caps leave room for about ${need.toLocaleString()} more entries needed.`]
      : ["warn", `Traffic caps allow ${capLeft.toLocaleString()} more entries, but about ${need.toLocaleString()} are needed for ${remaining.toLocaleString()} completes.`]);
  }
  const bad = d.alloc.filter((a) => a.start && a.end && a.end < a.start);
  if (bad.length) out.push(["err", `End date is before start date for ${bad.map((a) => nameOf(a.supplierId)).join(", ")}.`]);
  return out;
}

const FIELDS: [keyof Alloc, string][] = [["status", "status"], ["cpi", "CPI"], ["pct", "allocation"], ["cap", "traffic cap"], ["daily", "daily cap"], ["priority", "priority"], ["quality", "quality threshold"], ["start", "start date"], ["end", "end date"]];
const money = (v: number | "") => `$${Number(v || 0).toFixed(2)}`;
const fmt = (k: keyof Alloc, v: unknown) => (v === "" || v == null ? "none" : k === "cpi" ? money(v as number) : k === "pct" ? `${v}%` : String(v));
export type EligibilityChange = { label: string; from: string; to: string; supplierId?: number; field?: string };

export function eligibilityChanges(a: EligibilityState, b: EligibilityState, nameOf: (id: number) => string): EligibilityChange[] {
  const out: EligibilityChange[] = [];
  const old = new Map(a.alloc.map((x) => [x.supplierId, x]));
  for (const x of b.alloc) {
    const o = old.get(x.supplierId), n = nameOf(x.supplierId);
    old.delete(x.supplierId);
    if (!o) { out.push({ label: n, from: "none", to: `added (${money(x.cpi)}, ${x.pct}%)`, supplierId: x.supplierId, field: "added" }); continue; }
    for (const [k, label] of FIELDS) if (String(o[k]) !== String(x[k])) out.push({ label: `${n}: ${label}`, from: fmt(k, o[k]), to: fmt(k, x[k]), supplierId: x.supplierId, field: label });
  }
  for (const o of old.values()) out.push({ label: nameOf(o.supplierId), from: `${money(o.cpi)}, ${o.pct}%`, to: "removed", supplierId: o.supplierId, field: "removed" });
  const bx = a.excluded.map((x) => x.supplierId), cx = b.excluded.map((x) => x.supplierId);
  for (const s of cx) if (!bx.includes(s)) out.push({ label: nameOf(s), from: "allowed", to: "excluded" });
  for (const s of bx) if (!cx.includes(s)) out.push({ label: nameOf(s), from: "excluded", to: "restored" });
  if (a.rules.mode !== b.rules.mode) out.push({ label: "Traffic splitting", from: a.rules.mode === "percent" ? "By %" : "By priority", to: b.rules.mode === "percent" ? "By %" : "By priority" });
  if (a.rules.margin !== b.rules.margin) out.push({ label: "Minimum margin", from: `${a.rules.margin}%`, to: `${b.rules.margin}%` });
  if (a.rules.quality !== b.rules.quality) out.push({ label: "Default quality threshold", from: String(a.rules.quality), to: String(b.rules.quality) });
  return out;
}
