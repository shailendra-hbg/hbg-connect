/* suspicious-activity.php: event types, the rule behind each and the key that links related events (client-safe) */
export const EVENT_TYPES: Record<string, { name: string; rule: string; action: string; w: number; key: string }> = {
  duplicate: { name: "Duplicate detected", rule: "FR-0001 Duplicate fingerprint", action: "Blocked", w: 18, key: "device" },
  vpn: { name: "VPN detected", rule: "FR-0003 VPN or proxy", action: "Blocked", w: 14, key: "ip" },
  geo: { name: "Geo-IP mismatch", rule: "FR-0005 Geo-IP mismatch", action: "Flagged", w: 14, key: "ip" },
  reputation: { name: "Poor IP reputation", rule: "FR-0006 Poor IP reputation", action: "Flagged", w: 9, key: "ip" },
  device: { name: "Suspicious device", rule: "FR-0007 High-risk device", action: "Blocked", w: 9, key: "device" },
  velocity: { name: "High velocity", rule: "FR-0009 IP velocity", action: "Flagged", w: 12, key: "ip" },
  bot: { name: "Bot behaviour", rule: "FR-0011 Bot behaviour", action: "Blocked", w: 7, key: "device" },
  rejection: { name: "Client rejection pattern", rule: "Client rejections over 3 in 30 days", action: "Flagged", w: 8, key: "respondent" },
  partner: { name: "Fraud-tool failure", rule: "Bot Detection Partner timeout", action: "Flagged", w: 6, key: "device" },
  manual: { name: "Manual quality flag", rule: "Raised by a project manager", action: "Flagged", w: 3, key: "respondent" },
};
export const levelOf = (score: number) => (score >= 90 ? "Critical" : score >= 75 ? "High" : score >= 60 ? "Medium" : "Low");
export const LEVEL_TONE: Record<string, "danger" | "warning" | "info" | "neutral"> = { Critical: "danger", High: "warning", Medium: "info", Low: "neutral" };
export const EVENT_STATUS_TONE: Record<string, "warning" | "info" | "danger" | "success"> = { Pending: "warning", "In Review": "info", Confirmed: "danger", Cleared: "success" };
export const isOpen = (status: string) => status === "Pending" || status === "In Review";
