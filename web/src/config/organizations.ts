/* organizations.php: reference lists and the contact / agreement / onboarding rules (client-safe). */

export const ORG_COUNTRIES: Record<string, string> = {
  "United States": "North America", Canada: "North America", "United Kingdom": "Europe", Germany: "Europe", Netherlands: "Europe", France: "Europe", Sweden: "Europe",
  India: "APAC", Singapore: "APAC", Australia: "APAC", Mexico: "Latin America", Brazil: "Latin America",
};
export const CLIENT_TYPES = ["Sample marketplace", "Research technology platform", "Direct research client", "Research agency"] as const;
export const SUPPLIER_TYPES = ["API Supplier", "Panel Provider", "Affiliate", "Publisher", "Sample Provider", "Network Partner", "Other Approved Source"] as const;
export const CONTACT_TYPES = ["Business", "Technical", "Finance", "Legal", "Quality", "Operations"] as const;
export const DOC_TYPES = ["MSA", "VSA", "NDA", "DPA", "RFI", "Rate card", "API documentation", "Compliance certificate"] as const;
export const CLIENT_STEPS = ["New client request", "Due diligence", "Documentation", "Commercial approval", "API readiness", "Go-live"];
export const SUPPLIER_STEPS = ["Registration", "Due diligence", "RFI", "Legal", "Compliance", "Commercial approval", "API onboarding", "Production activation"];
export const ORG_CURRENCIES = ["USD", "EUR", "GBP", "INR"] as const;
export const ORG_TERMS = ["Net 30", "Net 45", "Net 60", "Net 90"] as const;
export const RENEW_DAYS = 60;

export type Contact = { id?: number; name: string; title: string; type: string; email: string; phone: string; primary: boolean; active: boolean };
export type Doc = { id?: number; type: string; reference: string; signed: string; expires: string };
export type OrgCore = { relationship: "client" | "supplier"; api: boolean; contacts: Contact[]; docs: Doc[] };

export const stepsFor = (o: Pick<OrgCore, "relationship">) => (o.relationship === "supplier" ? SUPPLIER_STEPS : CLIENT_STEPS);
/** API steps are skipped for organizations with no API */
export const skippedStep = (o: Pick<OrgCore, "relationship" | "api">, i: number) => !o.api && /API/.test(stepsFor(o)[i]);
/** Required contacts: Business and Finance always, Technical with an API, Quality for suppliers */
export const requiredContacts = (o: Pick<OrgCore, "relationship" | "api">) => ["Business", "Finance", ...(o.api ? ["Technical"] : []), ...(o.relationship === "supplier" ? ["Quality"] : [])];
export const missingContacts = (o: OrgCore) => requiredContacts(o).filter((t) => !o.contacts.some((c) => c.active && c.type === t));
export const agreementType = (o: Pick<OrgCore, "relationship">) => (o.relationship === "supplier" ? "VSA" : "MSA");

/** the latest signed agreement of the required type and its state */
export function agreementState(o: OrgCore, today: string): { doc?: Doc; state: "ok" | "expiring" | "expired" | "missing" } {
  const doc = o.docs.filter((d) => d.type === agreementType(o) && d.signed).sort((a, b) => (b.expires || "9999").localeCompare(a.expires || "9999"))[0];
  if (!doc) return { state: "missing" };
  if (doc.expires && doc.expires < today) return { doc, state: "expired" };
  const days = doc.expires ? (new Date(`${doc.expires}T00:00:00`).getTime() - new Date(`${today}T00:00:00`).getTime()) / 86_400_000 : Infinity;
  return { doc, state: days <= RENEW_DAYS ? "expiring" : "ok" };
}

/** Draft / Expired / Replaced / Expiring / Signed */
export function docState(o: OrgCore, d: Doc, today: string): string {
  if (!d.signed) return "Draft";
  if (d.expires && d.expires < today) return "Expired";
  if (o.docs.some((y) => y !== d && y.type === d.type && y.signed && (y.expires || "9999") > (d.expires || "9999"))) return "Replaced";
  if (d.expires && (new Date(`${d.expires}T00:00:00`).getTime() - new Date(`${today}T00:00:00`).getTime()) / 86_400_000 <= RENEW_DAYS) return "Expiring";
  return "Signed";
}
