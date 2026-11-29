/* PRD 11.5: each client's redirect rules and quality requirements (client-safe) */

export const REDIRECT_KEYS: [string, string][] = [["complete", "Complete"], ["terminate", "Terminate"], ["quotaFull", "Quota Full"], ["security", "Security"], ["error", "Error"]];
export type RedirectRules = Record<string, string>;
export type QualityRequirements = { maxRejectionPct: number; minSupplierQuality: number; blockVpn: boolean; dedupeDays: number; speederPct: number; rejectionPolicy: string; securityNotes: string; restrictions: string };

export const defaultRedirects = (code: string): RedirectRules => ({
  complete: `https://redirect.hbgconnect.com/c/${code}/complete?rid={rid}`, terminate: `https://redirect.hbgconnect.com/c/${code}/terminate?rid={rid}`,
  quotaFull: `https://redirect.hbgconnect.com/c/${code}/quotafull?rid={rid}`, security: `https://redirect.hbgconnect.com/c/${code}/security?rid={rid}`, error: `https://redirect.hbgconnect.com/c/${code}/error?rid={rid}`,
});
export const DEFAULT_QUALITY: QualityRequirements = { maxRejectionPct: 5, minSupplierQuality: 80, blockVpn: true, dedupeDays: 30, speederPct: 33, rejectionPolicy: "Rejections must be sent within 14 days of the month end with a reason per respondent.", securityNotes: "", restrictions: "" };
export const REJECTION_POLICIES = ["Rejections must be sent within 14 days of the month end with a reason per respondent.", "Rejections must be sent within 30 days of fieldwork closing.", "No rejections after the reconciliation file is signed off."];
