"use server";

/* organizations.php: Add / Save organization (profile, contacts, documents), Complete onboarding step (the last
   step activates the organization and creates its client or supplier record), Suspend / Reactivate / Deactivate. */

import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, clients, organizations, orgContacts, orgDocuments, orgOnboarding, suppliers } from "@/db";
import { assertPermission, type CurrentUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { errorState, type ActionState } from "@/lib/actions";
import { nextCode, toDateInput } from "@/lib/utils";
import {
  CLIENT_TYPES, CONTACT_TYPES, DOC_TYPES, ORG_COUNTRIES, ORG_CURRENCIES, ORG_TERMS, SUPPLIER_TYPES, agreementState, missingContacts, skippedStep, stepsFor,
  type Contact, type Doc, type OrgCore,
} from "@/config/organizations";

type Payload = {
  name: string; legalName: string; taxId: string; relationship: "client" | "supplier"; orgType: string; country: string; currency: string; terms: string;
  entityId: number | null; website: string; ownerId: number | null; api: boolean; address: string; contacts: Contact[]; docs: Doc[];
};
const perm = (rel: string, action: "Create" | "Edit") => `${rel === "supplier" ? "Supplier" : "Client"}.${action}`;
async function gate(rel: string, action: "Create" | "Edit"): Promise<CurrentUser> {
  const user = await assertPermission("admin");
  if (!canDo(user.permissions, perm(rel, action))) throw new Error("You don't have permission to do that");
  return user;
}
const done = () => { revalidatePath("/admin/organizations"); revalidatePath("/clients"); revalidatePath("/suppliers"); };
const coreOf = async (orgId: number, rel: "client" | "supplier", api: boolean): Promise<OrgCore> => {
  const [cs, ds] = await Promise.all([db.select().from(orgContacts).where(eq(orgContacts.orgId, orgId)), db.select().from(orgDocuments).where(eq(orgDocuments.orgId, orgId))]);
  return {
    relationship: rel, api,
    contacts: cs.map((c) => ({ name: c.name, title: c.title ?? "", type: c.type, email: c.email, phone: c.phone ?? "", primary: c.isPrimary, active: c.active })),
    docs: ds.map((d) => ({ type: d.type, reference: d.reference, signed: toDateInput(d.signedOn), expires: toDateInput(d.expiresOn) })),
  };
};

export async function saveOrganization(id: number | null, _: ActionState, fd: FormData): Promise<NonNullable<ActionState> & { id?: number }> {
  try {
    const b = JSON.parse(String(fd.get("payload") ?? "{}")) as Payload;
    const [cur] = id ? await db.select().from(organizations).where(eq(organizations.id, id)) : [];
    if (id && !cur) return { error: "Organization not found." };
    const rel = cur ? (cur.supplierId || cur.type === "Supplier" ? "supplier" : "client") : b.relationship;
    const user = await gate(rel, cur ? "Edit" : "Create");
    const e: Record<string, string> = {};
    if (!b.name?.trim()) e.name = "Enter a display name.";
    if (!b.legalName?.trim()) e.legalName = "Enter the registered legal name.";
    if (b.website && !/^https:\/\/\S+$/.test(b.website.trim())) e.website = "Start with https://";
    if (!ORG_COUNTRIES[b.country]) e.country = "Choose a country.";
    if (!(ORG_CURRENCIES as readonly string[]).includes(b.currency) || !(ORG_TERMS as readonly string[]).includes(b.terms)) e.form = "Check currency and payment terms.";
    if (!((rel === "supplier" ? SUPPLIER_TYPES : CLIENT_TYPES) as readonly string[]).includes(b.orgType)) e.orgType = `Choose a ${rel} type.`;
    const contacts = (b.contacts ?? []).filter((c) => c.name.trim() || c.email.trim());
    if (contacts.some((c) => !c.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim()) || !(CONTACT_TYPES as readonly string[]).includes(c.type))) e.contacts = "Each contact needs a name, a valid email and a type.";
    const docs = (b.docs ?? []).filter((d) => d.reference.trim());
    if (docs.some((d) => !(DOC_TYPES as readonly string[]).includes(d.type) || (d.signed && d.expires && d.expires < d.signed))) e.docs = "Check document types and that Expires is after Signed.";
    if (Object.keys(e).length) return { error: "Please fix the highlighted fields.", fieldErrors: e };

    const row = {
      name: b.name.trim(), legalName: b.legalName.trim(), taxId: b.taxId.trim() || null, country: b.country, currency: b.currency, paymentTerms: b.terms, entityId: b.entityId,
      website: b.website.trim() || null, ownerId: b.ownerId, apiConnected: !!b.api, address: b.address.trim() || null,
      ...(rel === "supplier" ? { supplierType: b.orgType } : { clientType: b.orgType }),
    };
    let orgId = id;
    await db.transaction(async (tx) => {
      if (cur) await tx.update(organizations).set(row).where(eq(organizations.id, cur.id));
      else {
        [{ id: orgId }] = await tx.insert(organizations).values({ ...row, type: rel === "supplier" ? "Supplier" : "Client", status: "Onboarding" }).$returningId();
        await tx.update(organizations).set({ code: `ORG-${String(orgId).padStart(4, "0")}` }).where(eq(organizations.id, orgId!));
      }
      await tx.delete(orgContacts).where(eq(orgContacts.orgId, orgId!));
      if (contacts.length) await tx.insert(orgContacts).values(contacts.map((c) => ({ orgId: orgId!, name: c.name.trim(), title: c.title.trim() || null, type: c.type, email: c.email.trim().toLowerCase(), phone: c.phone.trim() || null, isPrimary: !!c.primary, active: c.active !== false })));
      await tx.delete(orgDocuments).where(eq(orgDocuments.orgId, orgId!));
      if (docs.length) await tx.insert(orgDocuments).values(docs.map((d) => ({ orgId: orgId!, type: d.type, reference: d.reference.trim(), signedOn: d.signed ? new Date(d.signed) : null, expiresOn: d.expires ? new Date(d.expires) : null, createdBy: user.id })));
      /* keep the linked client / supplier record in step with the shared profile fields */
      if (cur?.clientId) await tx.update(clients).set({ name: row.name, country: row.country, currency: row.currency, paymentTerms: row.paymentTerms, taxId: row.taxId, website: row.website }).where(eq(clients.id, cur.clientId));
      if (cur?.supplierId) await tx.update(suppliers).set({ name: row.name, legalName: row.legalName, country: row.country, currency: row.currency, paymentTerms: row.paymentTerms, website: row.website }).where(eq(suppliers.id, cur.supplierId));
    });
    await audit(user.id, cur ? "updated" : "created", "organization", orgId, cur ? `Profile, contacts or documents updated` : `Organization created (${rel === "supplier" ? "Supplier" : "Client"})`);
    done();
    return { ok: true, id: orgId! };
  } catch (err) {
    return { ...errorState(err) };
  }
}

/** Complete the next onboarding step; the last one needs a signed agreement and the required contacts, and makes the organization Active */
export async function completeStep(id: number, note: string): Promise<{ error?: string; message?: string }> {
  try {
    const [o] = await db.select().from(organizations).where(eq(organizations.id, id));
    if (!o) return { error: "Organization not found." };
    const rel = o.supplierId || o.type === "Supplier" ? "supplier" : "client";
    const user = await gate(rel, "Edit");
    if (o.status !== "Onboarding") return { error: "Only organizations in onboarding have steps to complete." };
    const doneSteps = await db.select().from(orgOnboarding).where(eq(orgOnboarding.orgId, id));
    const steps = stepsFor({ relationship: rel });
    let i = doneSteps.length;
    /* API steps are recorded as skipped when the organization has no API */
    while (i < steps.length - 1 && skippedStep({ relationship: rel, api: o.apiConnected }, i)) {
      await db.insert(orgOnboarding).values({ orgId: id, stepIndex: i, doneBy: user.id, doneAt: new Date(), note: "Not needed: no API" });
      i++;
    }
    const last = i === steps.length - 1;
    if (last) {
      const core = await coreOf(id, rel, o.apiConnected);
      const today = toDateInput(new Date());
      const agr = agreementState(core, today), miss = missingContacts(core);
      if (agr.state === "missing" || agr.state === "expired") return { error: `${steps[i]} needs a signed ${rel === "supplier" ? "VSA" : "MSA"} that has not expired.` };
      if (miss.length) return { error: `${steps[i]} needs the required contacts: ${miss.join(", ")}.` };
    }
    await db.insert(orgOnboarding).values({ orgId: id, stepIndex: i, doneBy: user.id, doneAt: new Date(), note: note.trim().slice(0, 255) || "Completed" });
    if (last) {
      /* go-live: create the client or supplier record the rest of HBG Connect uses */
      let link: { clientId?: number; supplierId?: number } = {};
      if (rel === "client" && !o.clientId) {
        const [lastC] = await db.select({ id: clients.id }).from(clients).orderBy(desc(clients.id)).limit(1);
        const [{ id: cid }] = await db.insert(clients).values({ code: nextCode("CLI", lastC?.id), name: o.name, type: "Research Client", status: "active", country: o.country ?? "United States", currency: o.currency, paymentTerms: o.paymentTerms, taxId: o.taxId, website: o.website, accountOwnerId: o.ownerId, apiEnabled: o.apiConnected }).$returningId();
        link = { clientId: cid };
      }
      if (rel === "supplier" && !o.supplierId) {
        const [lastS] = await db.select({ id: suppliers.id }).from(suppliers).orderBy(desc(suppliers.id)).limit(1);
        const [{ id: sid }] = await db.insert(suppliers).values({ code: nextCode("SUP", lastS?.id), name: o.name, legalName: o.legalName, type: o.supplierType ?? "Panel Provider", status: "active", country: o.country, currency: o.currency, paymentTerms: o.paymentTerms, website: o.website, supplyManagerId: o.ownerId, integrationType: o.apiConnected ? "REST API" : "Redirect" }).$returningId();
        link = { supplierId: sid };
      }
      if (o.clientId) await db.update(clients).set({ status: "active" }).where(eq(clients.id, o.clientId));
      if (o.supplierId) await db.update(suppliers).set({ status: "active" }).where(eq(suppliers.id, o.supplierId));
      await db.update(organizations).set({ status: "Active", statusNote: null, ...link }).where(eq(organizations.id, id));
    }
    await audit(user.id, "updated", "organization", id, `Onboarding: ${steps[i]} completed.${note.trim() ? ` ${note.trim().slice(0, 200)}` : ""}${last ? " Organization is now Active." : ""}`);
    done();
    return { message: last ? `${o.name} is now Active.` : `${steps[i]} completed.` };
  } catch (err) {
    return { error: errorState(err)?.error };
  }
}

export async function setOrgStatus(id: number, to: "Suspended" | "Active" | "Inactive", reason: string): Promise<{ error?: string }> {
  try {
    const [o] = await db.select().from(organizations).where(eq(organizations.id, id));
    if (!o) return { error: "Organization not found." };
    const rel = o.supplierId || o.type === "Supplier" ? "supplier" : "client";
    const user = await gate(rel, "Edit");
    if (!reason.trim()) return { error: "Give a reason. It goes in the history and the Audit Log." };
    if (to === "Active" && !["Suspended", "Inactive"].includes(o.status)) return { error: "Only suspended or inactive organizations can be reactivated." };
    if (to === "Active" && !o.clientId && !o.supplierId) return { error: "Finish onboarding to activate this organization." };
    const linked = { Suspended: "suspended", Active: "active", Inactive: "inactive" }[to];
    await db.update(organizations).set({ status: to, statusNote: to === "Active" ? null : reason.trim().slice(0, 255) }).where(eq(organizations.id, id));
    if (o.clientId) await db.update(clients).set({ status: linked }).where(eq(clients.id, o.clientId));
    if (o.supplierId) await db.update(suppliers).set({ status: linked }).where(eq(suppliers.id, o.supplierId));
    const verb = { Suspended: "Suspended", Active: "Reactivated", Inactive: "Deactivated" }[to];
    await audit(user.id, "status_changed", "organization", id, `${verb}. Reason: ${reason.trim().slice(0, 300)}`, { previous: o.status, next: to });
    done();
    return {};
  } catch (err) {
    return { error: errorState(err)?.error };
  }
}
