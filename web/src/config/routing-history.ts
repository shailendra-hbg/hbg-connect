/* routing-history.php: outcome and final status colours (client-safe) */
export const OUTCOME_TONE: Record<string, "success" | "warning" | "neutral" | "danger"> = { Routed: "success", Fallback: "warning", "No Match": "neutral", Blocked: "danger" };
export const OUTCOME_COLOR: Record<string, string> = { Routed: "#2a9d88", Fallback: "#d9a800", "No Match": "#b5b6b6", Blocked: "#a33b3b" };
export const FINAL_TONE: Record<string, "success" | "warning" | "neutral" | "danger" | "info"> = { Complete: "success", Terminate: "warning", "Quota Full": "warning", Dropout: "neutral", Returned: "neutral", "In Survey": "info", "Security term": "danger" };
