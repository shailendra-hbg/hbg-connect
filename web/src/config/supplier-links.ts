/* Supplier respondent links (client-safe): where the API service sends a supplier's respondents back,
   and the server-to-server postback it fires for each outcome. */

export const SUPPLIER_REDIRECT_KEYS: [string, string][] = [["complete", "Complete"], ["terminate", "Terminate"], ["quotaFull", "Quota Full"], ["security", "Security"]];
/* placeholders the API service fills in */
export const REDIRECT_TOKENS = "{rid}";
export const POSTBACK_TOKENS = "{rid} {status} {txn} {cpi}";

export type SupplierLinks = { redirects: Record<string, string>; postbackUrl: string; requireSigned: boolean; hasSecret: boolean };
