import type { Metadata } from "next";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db, auditLogs, hbgEntities, organizations, orgContacts, orgDocuments, orgOnboarding, users } from "@/db";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { toDateInput } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { OrganizationsView } from "./organizations-view";

export const metadata: Metadata = { title: "Organizations" };

export default async function OrganizationsPage() {
  const me = await requirePermission("admin");
  const [orgs, contacts, docs, steps, entities, people, logs] = await Promise.all([
    db.select().from(organizations).orderBy(asc(organizations.name)),
    db.select().from(orgContacts).orderBy(asc(orgContacts.id)),
    db.select().from(orgDocuments).orderBy(asc(orgDocuments.id)),
    db.select({ s: orgOnboarding, by: users.name }).from(orgOnboarding).leftJoin(users, eq(orgOnboarding.doneBy, users.id)).orderBy(asc(orgOnboarding.stepIndex)),
    db.select().from(hbgEntities).orderBy(asc(hbgEntities.id)),
    db.select({ id: users.id, name: users.name, team: users.team }).from(users).where(inArray(users.status, ["active", "invited"])).orderBy(asc(users.name)),
    db.select({ a: auditLogs, by: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id)).where(eq(auditLogs.entityType, "organization")).orderBy(desc(auditLogs.createdAt), desc(auditLogs.id)),
  ]);
  return (
    <>
      <PageHeader title="Organizations" description="Client and supplier organizations, their contacts and agreements." crumbs={[{ label: "Administration" }, { label: "Organizations" }]} />
      <OrganizationsView
        today={toDateInput(new Date())}
        can={{ client: { create: canDo(me.permissions, "Client.Create"), edit: canDo(me.permissions, "Client.Edit") }, supplier: { create: canDo(me.permissions, "Supplier.Create"), edit: canDo(me.permissions, "Supplier.Edit") } }}
        orgs={orgs.map((o) => ({
          id: o.id, code: o.code ?? "", name: o.name, legalName: o.legalName ?? "", taxId: o.taxId ?? "", relationship: o.supplierId || o.type === "Supplier" ? "supplier" as const : "client" as const,
          orgType: (o.supplierId || o.type === "Supplier" ? o.supplierType : o.clientType) ?? "", clientId: o.clientId, supplierId: o.supplierId,
          country: o.country ?? "", currency: o.currency, terms: o.paymentTerms, entityId: o.entityId, website: o.website ?? "", ownerId: o.ownerId, api: o.apiConnected,
          address: o.address ?? "", status: o.status, note: o.statusNote ?? "", created: o.createdAt.toISOString(),
          contacts: contacts.filter((c) => c.orgId === o.id).map((c) => ({ id: c.id, name: c.name, title: c.title ?? "", type: c.type, email: c.email, phone: c.phone ?? "", primary: c.isPrimary, active: c.active })),
          docs: docs.filter((d) => d.orgId === o.id).map((d) => ({ id: d.id, type: d.type, reference: d.reference, signed: toDateInput(d.signedOn), expires: toDateInput(d.expiresOn) })),
          steps: steps.filter(({ s }) => s.orgId === o.id).map(({ s, by }) => ({ index: s.stepIndex, by: by ?? "System", at: s.doneAt.toISOString(), note: s.note ?? "" })),
        }))}
        entities={entities} people={people.map((p) => ({ id: p.id, name: p.team ? `${p.name} (${p.team})` : p.name }))}
        logs={logs.map(({ a, by }) => ({ orgId: a.entityId!, at: a.createdAt.toISOString(), by: by ?? "System", text: a.summary }))}
      />
    </>
  );
}
