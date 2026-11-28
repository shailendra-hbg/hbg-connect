/* routing-rules.php: rule types, condition fields and display text (client-safe) */
import type { RuleCond, RuleScope, RuleSettings } from "@/db/schema";

export type { RuleCond, RuleScope, RuleSettings };
export type Names = { clients: Record<string, string>; suppliers: Record<string, string>; surveys: Record<string, string> };

export const RULE_TYPES: Record<string, { tone: "info" | "danger" | "success" | "primary" | "warning" | "neutral"; help: string }> = {
  Eligibility: { tone: "info", help: "a survey stays eligible only when all conditions match" },
  Exclusion: { tone: "danger", help: "a survey is excluded when all conditions match" },
  Priority: { tone: "success", help: "matching surveys get a score boost" },
  Allocation: { tone: "primary", help: "how matching traffic is split between suppliers" },
  "Traffic Cap": { tone: "warning", help: "limits entries when conditions match" },
  Commercial: { tone: "warning", help: "applies the margin floor when conditions match (empty = always)" },
  Quality: { tone: "neutral", help: "applies the quality floor when conditions match (empty = always)" },
  Fallback: { tone: "info", help: "runs when no survey is left after all other rules" },
};
export const SURVEY_STATUSES = ["draft", "testing", "ready", "live", "paused", "closed", "reconciliation", "archived"];
export const DEVICES = ["Desktop", "Mobile", "Tablet"];
/** values come from the DB for country, language, client and supplier */
export const FIELDS: Record<string, { label: string; ops: string[]; number?: boolean }> = {
  country: { label: "Respondent country", ops: ["matches survey", "is", "is not"] },
  language: { label: "Respondent language", ops: ["matches survey", "is", "is not"] },
  device: { label: "Respondent device", ops: ["supported by survey", "is", "is not"] },
  status: { label: "Survey status", ops: ["is", "is not"] },
  quota: { label: "Quota remaining", ops: [">", "≥", "≤"], number: true },
  client: { label: "Client", ops: ["is", "is not"] },
  supplier: { label: "Supplier", ops: ["is", "is not"] },
  quality: { label: "Supplier quality score", ops: ["≥", "≤"], number: true },
  margin: { label: "Margin %", ops: ["≥", "≤"], number: true },
  conversion: { label: "Expected conversion %", ops: ["≥", "≤"], number: true },
};
export const NO_VALUE = ["matches survey", "supported by survey"];
export const RULE_STATUSES = ["Active", "Inactive", "Scheduled", "Expired"];

export const today = () => new Date().toISOString().slice(0, 10);
export function ruleStatus(r: { status: string; startDate: string | null; endDate: string | null }, day = today()) {
  if (r.status !== "active") return "Inactive";
  if (r.startDate && r.startDate > day) return "Scheduled";
  if (r.endDate && r.endDate < day) return "Expired";
  return "Active";
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
export function valueText(field: string, v: string, n: Names) {
  if (field === "supplier") return n.suppliers[v] ?? `Supplier #${v}`;
  if (field === "client") return n.clients[v] ?? `Client #${v}`;
  if (field === "status") return cap(v);
  return v + (field === "margin" || field === "conversion" ? "%" : "");
}
export const condText = (c: RuleCond, n: Names) => `${FIELDS[c[0]]?.label ?? c[0]} ${c[1]}${NO_VALUE.includes(c[1]) ? "" : ` ${valueText(c[0], c[2], n)}`}`;
export const condsText = (type: string, conds: RuleCond[], n: Names) => (conds.length ? conds.map((c) => condText(c, n)).join(" AND ") : type === "Fallback" ? "No survey left" : "Always");
export function actionText(type: string, a: RuleSettings, n: Names) {
  switch (type) {
    case "Eligibility": return "Keep surveys that match; exclude the rest";
    case "Exclusion": return "Exclude matching surveys";
    case "Priority": return `Boost score by +${a.boost ?? 0}`;
    case "Allocation": return ({ percent: "Split by each supplier's allocation %", even: "Split evenly across suppliers", priority: "Fill by supplier priority" } as Record<string, string>)[a.mode ?? "percent"];
    case "Traffic Cap": return `Stop at ${Number(a.cap ?? 0).toLocaleString("en-US")} entries per ${a.per ?? "hour"}`;
    case "Commercial": return `Exclude surveys under ${a.margin ?? 0}% margin`;
    case "Quality": return `Require supplier quality ${a.quality ?? 0}+`;
    case "Fallback": return a.then === "nomatch" ? "Send to the supplier's no-match redirect" : a.then === "alt" ? `Route to alternative survey ${a.survey ? n.surveys[a.survey] ?? "" : ""}` : `Try the next best survey, up to ${a.tries ?? 1} times, then no-match redirect`;
  }
  return "";
}
export function scopeText(s: RuleScope, n: Names) {
  const parts = [
    s.clients.length ? `Clients: ${s.clients.map((v) => n.clients[v] ?? v).join(", ")}` : "",
    s.surveys.length ? `Surveys: ${s.surveys.map((v) => n.surveys[v] ?? v).join(", ")}` : "",
    s.suppliers.length ? `Suppliers: ${s.suppliers.map((v) => n.suppliers[v] ?? v).join(", ")}` : "",
  ].filter(Boolean);
  return parts.length ? parts : ["Global"];
}
export const isGlobal = (s: RuleScope) => !s.clients.length && !s.surveys.length && !s.suppliers.length;
export const EMPTY_SCOPE: RuleScope = { clients: [], surveys: [], suppliers: [] };
