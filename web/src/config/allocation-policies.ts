/* allocation-rules.php: methods, split calculation and validation (client-safe) */
import type { PolicyCommercial, PolicyPacing, PolicyPerf, PolicyScope, PolicySplit } from "@/db/schema";

export type { PolicyCommercial, PolicyPacing, PolicyPerf, PolicyScope, PolicySplit };
export type SupPerf = Record<string, { name: string; quality: number; cpi: number; conv: number }>;
export type PolicyShape = { method: string; splits: PolicySplit[]; perf: PolicyPerf };

export const METHODS: Record<string, { label: string; tone: "success" | "warning" | "info" | "primary"; help: string }> = {
  fixed: { label: "Fixed %", tone: "success", help: "Each supplier gets a fixed share of entries. Shares must add up to 100%." },
  priority: { label: "Priority Waterfall", tone: "warning", help: "Priority 1 gets entries until its daily cap, then priority 2, and so on. Every supplier except the last needs a daily cap." },
  even: { label: "Even Split", tone: "info", help: "Entries are split evenly between the suppliers listed." },
  performance: { label: "Performance-Weighted", tone: "primary", help: "Shares follow each supplier's recent conversion and quality, within the floor and ceiling." },
};
export const PACE: Record<string, string> = { even: "Even pacing", front: "Front-loaded", asap: "As fast as possible" };
export const PACE_OPTIONS: [string, string][] = [["even", "Even across field days"], ["front", "Front-loaded (60% in first half)"], ["asap", "As fast as possible"]];
export const POLICY_STATUSES = ["Active", "Inactive", "Scheduled", "Expired"];
/** fixed colour per supplier so split bars match everywhere */
const PALETTE = ["#3f4bb0", "#2a9d88", "#d9a800", "#b0478a", "#e07b39", "#5b8fd6", "#6c6d6d", "#a33b3b", "#7a5cc4", "#4c9f38"];
export const supColor = (id: number) => PALETTE[(id - 1) % PALETTE.length];

export function policyStatus(p: { status: string; startDate: string | null; endDate: string | null }, day = new Date().toISOString().slice(0, 10)) {
  if (p.status !== "active") return "Inactive";
  if (p.startDate && p.startDate > day) return "Scheduled";
  if (p.endDate && p.endDate < day) return "Expired";
  return "Active";
}

/** share of entries per supplier (%) for a day of `entries` */
export function shares(p: PolicyShape, sup: SupPerf, entries = 1000): { sup: number; share: number }[] {
  const list = p.splits;
  if (!list.length) return [];
  if (p.method === "fixed") return list.map((s) => ({ sup: s.sup, share: Number(s.pct) || 0 }));
  if (p.method === "even") return list.map((s) => ({ sup: s.sup, share: 100 / list.length }));
  if (p.method === "priority") {
    let left = entries || 1000;
    const total = left;
    return [...list].sort((a, b) => a.priority - b.priority).map((s, i, arr) => {
      const take = i === arr.length - 1 || s.cap == null ? left : Math.min(left, s.cap);
      left -= take;
      return { sup: s.sup, share: (take / total) * 100 };
    });
  }
  /* performance: weight × conversion (scaled to best) + (1 − weight) × quality (scaled to best), then clamp to floor / ceiling */
  const wc = (p.perf.conv || 0) / 100, wq = 1 - wc;
  const g = (id: number) => sup[id] ?? { conv: 0, quality: 0 };
  const maxC = Math.max(...list.map((s) => g(s.sup).conv)) || 1, maxQ = Math.max(...list.map((s) => g(s.sup).quality)) || 1;
  const sc = list.map((s) => (wc * g(s.sup).conv) / maxC + (wq * g(s.sup).quality) / maxQ);
  const sum = sc.reduce((a, b) => a + b, 0) || 1;
  let out = sc.map((v) => (v / sum) * 100);
  for (let k = 0; k < 10; k++) {
    out = out.map((v) => Math.max(p.perf.floor, Math.min(p.perf.ceil, v)));
    let fixedSum = 0, freeSum = 0;
    const free: number[] = [];
    out.forEach((v, i) => { if (v === p.perf.floor || v === p.perf.ceil) fixedSum += v; else { freeSum += v; free.push(i); } });
    const diff = 100 - fixedSum - freeSum;
    if (Math.abs(diff) < 0.01 || !free.length) break;
    for (const i of free) out[i] += (diff * out[i]) / freeSum;
  }
  return list.map((s, i) => ({ sup: s.sup, share: out[i] }));
}

export function splitError(p: PolicyShape) {
  const n = p.splits.length;
  if (!n) return "Add at least one supplier.";
  if (p.method === "fixed") { const sum = p.splits.reduce((a, s) => a + (Number(s.pct) || 0), 0); if (sum !== 100) return `Shares add up to ${sum}%, not 100%.`; }
  if (p.method === "priority" && [...p.splits].sort((a, b) => a.priority - b.priority).slice(0, -1).some((s) => s.cap == null)) return "Every supplier except the last needs a daily cap.";
  if (p.method === "performance") {
    if (p.perf.floor * n > 100) return `Floor × ${n} suppliers is over 100%.`;
    if (p.perf.ceil * n < 100) return `Ceiling × ${n} suppliers is under 100%.`;
    if (p.perf.floor > p.perf.ceil) return "Floor is above the ceiling.";
  }
  return "";
}
export const money = (v: number, dp = 2) => `$${Number(v || 0).toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;
export const guardText = (c: PolicyCommercial, pc: PolicyPacing) => [`Margin ${c.margin}%+`, `Supplier CPI ≤ ${c.maxCpi}%`, ...(c.cost ? [`Cost alert ${money(c.cost, 0)}/day`] : []), `${PACE[pc.mode] ?? pc.mode}${pc.hourly ? `, ${pc.hourly}/hr` : ""}`];
export const scopeLines = (s: PolicyScope, clients: Record<string, string>) => {
  const l = [s.clients.length ? `Clients: ${s.clients.map((c) => clients[c] ?? c).join(", ")}` : "", s.countries.length ? `Markets: ${s.countries.join(", ")}` : ""].filter(Boolean);
  return l.length ? l : ["All clients and markets"];
};
