/* respondent-quality.php: quality signals and the points each one costs (client-safe) */
export const SIGNALS: Record<string, { name: string; pts: number }> = {
  speeding: { name: "Speeding", pts: 8 },
  straight: { name: "Straightlining", pts: 6 },
  attention: { name: "Failed attention check", pts: 10 },
  openend: { name: "Poor open-ends", pts: 5 },
  rejection: { name: "Client rejection", pts: 12 },
  security: { name: "Security event", pts: 15 },
};
export const WINDOW_DAYS = 60;
export const band = (s: number) => (s >= 80 ? "High" : s >= 50 ? "Medium" : "Low");
export const BAND_TONE: Record<string, "success" | "warning" | "danger"> = { High: "success", Medium: "warning", Low: "danger" };
export const RSTATUS_TONE: Record<string, "neutral" | "warning" | "danger"> = { Active: "neutral", Watch: "warning", Excluded: "danger" };
