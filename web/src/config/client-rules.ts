/* PRD 11.5: each client's redirect rules and quality requirements (client-safe) */

export const REDIRECT_KEYS: [string, string][] = [["complete", "Complete"], ["terminate", "Terminate"], ["quotaFull", "Quota Full"], ["security", "Security"], ["error", "Error"]];
export type RedirectRules = Record<string, string>;
export type QualityRequirements = { maxRejectionPct: number; minSupplierQuality: number; blockVpn: boolean; dedupeDays: number; speederPct: number; rejectionPolicy: string; securityNotes: string; restrictions: string };

/** the links a client uses to send respondents back to HBG (api-service /c/<client code>/<status>); base = the API service address */
export const defaultRedirects = (code: string, base = "https://redirect.hbgconnect.com"): RedirectRules => ({
  complete: `${base}/c/${code}/complete?rid={rid}`, terminate: `${base}/c/${code}/terminate?rid={rid}`,
  quotaFull: `${base}/c/${code}/quotafull?rid={rid}`, security: `${base}/c/${code}/security?rid={rid}`, error: `${base}/c/${code}/error?rid={rid}`,
});
/** Elicit Research's studies come over the Opnion API, so it returns respondents to /return/elicit, one URL per outcome */
export const elicitRedirects = (base: string): RedirectRules => ({
  complete: `${base}/return/elicit?status=1`, terminate: `${base}/return/elicit?status=2`,
  quotaFull: `${base}/return/elicit?status=3`, security: `${base}/return/elicit?status=4`,
});
export const DEFAULT_QUALITY: QualityRequirements = { maxRejectionPct: 5, minSupplierQuality: 80, blockVpn: true, dedupeDays: 30, speederPct: 33, rejectionPolicy: "Rejections must be sent within 14 days of the month end with a reason per respondent.", securityNotes: "", restrictions: "" };
export const REJECTION_POLICIES = ["Rejections must be sent within 14 days of the month end with a reason per respondent.", "Rejections must be sent within 30 days of fieldwork closing.", "No rejections after the reconciliation file is signed off."];
