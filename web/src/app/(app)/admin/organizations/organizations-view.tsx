"use client";

/* organizations.php: summary cards, Organization Directory (filters, CSV), HBG Contracting Entities, the
   Organization modal (Profile · Contacts · Onboarding · Agreements & Documents · History) and the status modal. */

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { RowMenu } from "@/components/row-menu";
import { StatCard } from "@/components/stat-card";
import { ClientPagination, usePaged } from "@/components/client-pagination";
import {
  CLIENT_TYPES, CONTACT_TYPES, DOC_TYPES, ORG_COUNTRIES, ORG_CURRENCIES, ORG_TERMS, RENEW_DAYS, SUPPLIER_TYPES,
  agreementState, docState, missingContacts, requiredContacts, skippedStep, stepsFor, type Contact, type Doc,
} from "@/config/organizations";
import { useFormSubmit } from "@/lib/use-form-submit";
import { cn } from "@/lib/utils";
import { completeStep, saveOrganization, setOrgStatus } from "./actions";

type Org = {
  id: number; code: string; name: string; legalName: string; taxId: string; relationship: "client" | "supplier"; orgType: string; clientId: number | null; supplierId: number | null;
  country: string; currency: string; terms: string; entityId: number | null; website: string; ownerId: number | null; api: boolean; address: string; status: string; note: string; created: string;
  contacts: Contact[]; docs: Doc[]; steps: { index: number; by: string; at: string; note: string }[];
};
type Entity = { id: number; code: string; name: string; country: string; taxId: string; currency: string };
type Opt = { id: number; name: string };
type Log = { orgId: number; at: string; by: string; text: string };
type Can = Record<"client" | "supplier", { create: boolean; edit: boolean }>;
type SaveResult = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; id?: number };

/** the next step to do, passing over API steps an organization without API skips */
const nextIndex = (o: Parameters<typeof skippedStep>[0], done: number) => { let i = done; while (i < stepsFor(o).length - 1 && skippedStep(o, i)) i++; return Math.min(i, stepsFor(o).length - 1); };
const STATUS_TONE: Record<string, string> = { Active: "live", Onboarding: "testing", Suspended: "paused", Inactive: "archived" };
const DOC_TONE: Record<string, string> = { Draft: "testing", Expired: "closed", Replaced: "archived", Expiring: "paused", Signed: "live" };
const day = (s: string) => (s ? new Date(`${s}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const relLabel = (o: Pick<Org, "relationship">) => (o.relationship === "supplier" ? "Supplier" : "Client");
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const label = "mb-1.5 block text-[12px] font-semibold text-heading";
const err = (m?: string) => m && <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{m}</p>;

export function OrganizationsView({ orgs, entities, people, logs, today, can }: { orgs: Org[]; entities: Entity[]; people: Opt[]; logs: Log[]; today: string; can: Can }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [rel, setRel] = useState("");
  const [region, setRegion] = useState("");
  const [status, setStatus] = useState("current");
  const [issue, setIssue] = useState("");
  const [open, setOpen] = useState<Org | "new" | null>(null);

  const current = (o: Org) => o.status !== "Inactive";
  const agr = (o: Org) => agreementState(o, today);
  const agreementIssue = (o: Org) => current(o) && o.status !== "Onboarding" && agr(o).state !== "ok";
  const contactIssue = (o: Org) => current(o) && missingContacts(o).length > 0;
  const nextStep = (o: Org) => stepsFor(o)[nextIndex(o, o.steps.length)];
  const person = (id: number | null) => people.find((p) => p.id === id)?.name.replace(/ \(.*\)$/, "") ?? "—";
  const term = q.trim().toLowerCase();
  const filtered = orgs.filter((o) =>
    (!rel || o.relationship === rel) && (!region || ORG_COUNTRIES[o.country] === region) &&
    (status === "current" ? current(o) : status === "all" ? true : o.status === status) &&
    (!issue || (issue === "agreement" ? agreementIssue(o) : contactIssue(o))) &&
    (!term || `${o.name} ${o.legalName} ${o.code} ${o.taxId} ${o.contacts.map((c) => `${c.name} ${c.email}`).join(" ")}`.toLowerCase().includes(term)));
  const paged = usePaged(filtered, 10);
  const on = <T,>(set: (v: T) => void) => (v: T) => { set(v); paged.setPage(1); };
  const act = orgs.filter((o) => o.status === "Active"), onb = orgs.filter((o) => o.status === "Onboarding");
  const ag = orgs.filter(agreementIssue), agBad = ag.filter((o) => ["expired", "missing"].includes(agr(o).state)).length, mc = orgs.filter(contactIssue);

  const csv = () => {
    const cell = (x: unknown) => { const s = String(x ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const rows = [["Organization ID", "Display Name", "Legal Name", "Tax ID", "Relationship", "Type", "Country", "Currency", "Payment Terms", "HBG Entity", "Account Owner", "API", "Status", "Agreement", "Agreement Expires", "Missing Contacts"],
      ...filtered.map((o) => [o.code, o.name, o.legalName, o.taxId, relLabel(o), o.orgType, o.country, o.currency, o.terms, entities.find((e) => e.id === o.entityId)?.name, person(o.ownerId), o.api ? "Yes" : "No", o.status,
        agr(o).state, agr(o).doc?.expires ?? "", missingContacts(o).join("; ")])];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "organizations.csv" }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap justify-end gap-2">
        <Button type="button" variant="light" size="sm" onClick={csv}><Icon name="fas fa-file-csv" className="mr-1" />CSV</Button>
        {(can.client.create || can.supplier.create) && <Button type="button" size="sm" onClick={() => setOpen("new")}><Icon name="fas fa-plus" className="mr-1" />Add Organization</Button>}
      </div>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active Organizations" value={act.length} hint={`${act.filter((o) => o.relationship === "client").length} clients · ${act.filter((o) => o.relationship === "supplier").length} suppliers · ${orgs.filter((o) => o.status === "Suspended").length} suspended`} hintTone="plain" tone="success" icon={<Icon name="fas fa-building" />} />
        <StatCard label="In Onboarding" value={onb.length} hint={onb.length ? onb.map((o) => `${o.name}: ${nextStep(o)}`).slice(0, 2).join(" · ") : "none in progress"} hintTone="plain" tone="info" icon={<Icon name="fas fa-tasks" />} />
        <StatCard label="Agreements to Renew" value={ag.length} tone="warning" icon={<Icon name="fas fa-file-signature" />} hintTone={ag.length ? "yellow" : "success"}
          hint={ag.length ? `${agBad} expired or missing · ${ag.length - agBad} expiring in ${RENEW_DAYS} days` : "all agreements current"} />
        <StatCard label="Missing Contacts" value={mc.length} tone="danger" icon={<Icon name="fas fa-address-book" />} hintTone={mc.length ? "danger" : "success"}
          hint={mc.length ? `${mc.slice(0, 2).map((o) => `${o.name} (${missingContacts(o).join(", ")})`).join(" · ")}${mc.length > 2 ? ` · +${mc.length - 2}` : ""}` : "every organization has its required contacts"} />
      </div>

      <Card className="mb-4">
        <CardHeader title="Organization Directory" description="Every client and supplier organization: legal details, contacts, agreements and onboarding" icon={<Icon name="fas fa-building" />} />
        <div className="flex flex-wrap gap-2 border-b border-black/[.08] p-4">
          <Input placeholder="Search name, legal name, tax ID or contact" aria-label="Search organizations" className="h-8 max-w-72 text-xs" value={q} onChange={(e) => on(setQ)(e.target.value)} />
          <Select aria-label="Relationship" className="h-8 w-44 text-xs" value={rel} onChange={(e) => on(setRel)(e.target.value)}><option value="">Clients and Suppliers</option><option value="client">Clients</option><option value="supplier">Suppliers</option></Select>
          <Select aria-label="Region" className="h-8 w-36 text-xs" value={region} onChange={(e) => on(setRegion)(e.target.value)}><option value="">All Regions</option>{[...new Set(Object.values(ORG_COUNTRIES))].map((r) => <option key={r}>{r}</option>)}</Select>
          <Select aria-label="Status" className="h-8 w-52 text-xs" value={status} onChange={(e) => on(setStatus)(e.target.value)}>
            {[["current", "Active, Onboarding and Suspended"], ["Active", "Active"], ["Onboarding", "Onboarding"], ["Suspended", "Suspended"], ["Inactive", "Inactive"], ["all", "All organizations"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
          <Select aria-label="Agreement and contacts" className="h-8 w-52 text-xs" value={issue} onChange={(e) => on(setIssue)(e.target.value)}>
            <option value="">Any Agreement and Contacts</option><option value="agreement">Agreement expired or expiring</option><option value="contacts">Required contact missing</option>
          </Select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#f7f9fc]"><tr>{["Organization", "Relationship", "Country", "Account Owner", "Contacts", "Agreement", "Status", "Actions"].map((h) => <th key={h} className={cn(th, h === "Actions" && "text-right")}>{h}</th>)}</tr></thead>
            <tbody>
              {!paged.shown.length && <tr><td colSpan={8} className="px-3 py-6 text-center text-muted">No organizations match the selected filters.</td></tr>}
              {paged.shown.map((o) => {
                const a = agr(o), miss = missingContacts(o), recordHref = o.clientId ? `/clients/${o.clientId}` : o.supplierId ? `/suppliers/${o.supplierId}` : null;
                return (
                  <tr key={o.id} className={cn("border-t border-[#eef1f5] align-top", o.status === "Inactive" && "opacity-60")}>
                    <td className="px-3 py-2"><button type="button" className="text-left font-semibold text-primary hover:text-gold" onClick={() => setOpen(o)}>{o.name}</button><div className="text-[11px] text-[#8d95a7]">{o.code} · {o.legalName}</div></td>
                    <td className="px-3 py-2">{relLabel(o)}<div className="text-[11px] text-[#8d95a7]">{o.orgType}</div></td>
                    <td className="px-3 py-2">{o.country}<div className="text-[11px] text-[#8d95a7]">{ORG_COUNTRIES[o.country]}</div></td>
                    <td className="px-3 py-2">{person(o.ownerId)}</td>
                    <td className="px-3 py-2">{o.contacts.filter((c) => c.active).length}{miss.length > 0 && current(o) && <div className="text-[11px] text-[#c44242]">missing {miss.join(", ")}</div>}</td>
                    <td className="px-3 py-2">{a.doc ? <>{a.doc.type} · {a.doc.expires ? `expires ${day(a.doc.expires)}` : "no end date"}</> : o.status === "Onboarding" ? <span className="text-muted">not signed yet</span> : <span className="text-[#c44242]">No {o.relationship === "supplier" ? "VSA" : "MSA"}</span>}
                      {a.state === "expired" && <div className="text-[11px] text-[#c44242]">Expired</div>}{a.state === "expiring" && <div className="text-[11px] text-[#b7791f]">Renew soon</div>}</td>
                    <td className="px-3 py-2"><StatusBadge value={STATUS_TONE[o.status]} label={o.status} />{o.status === "Onboarding" && <div className="text-[11px] text-[#8d95a7]">Next: {nextStep(o)}</div>}{o.note && o.status !== "Active" && <div className="max-w-44 text-[11px] text-[#8d95a7]">{o.note}</div>}</td>
                    <td className="px-3 py-2 text-right"><RowMenu items={[]} actions={[
                      { label: "View", icon: "fas fa-eye", onClick: () => setOpen(o) },
                      ...(recordHref ? [{ label: o.clientId ? "Client Details" : "Supplier Details", icon: "fas fa-external-link-alt", onClick: () => router.push(recordHref) }] : []),
                    ]} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <ClientPagination {...paged} entity="organizations" />
      </Card>

      <Card>
        <CardHeader title="HBG Contracting Entities" description="The HBG company that signs the agreement, invoices the client or pays the supplier" icon={<Icon name="fas fa-landmark" />} />
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#f7f9fc]"><tr>{["Entity", "Country", "Tax ID", "Currency", "Clients", "Suppliers"].map((h) => <th key={h} className={cn(th, ["Clients", "Suppliers"].includes(h) && "text-right")}>{h}</th>)}</tr></thead>
            <tbody>
              {entities.map((e) => {
                const list = orgs.filter((o) => o.entityId === e.id && current(o));
                return (
                  <tr key={e.id} className="border-t border-[#eef1f5]">
                    <td className="px-3 py-2"><b className="text-primary">{e.name}</b><div className="text-[11px] text-[#8d95a7]">{e.code}</div></td>
                    <td className="px-3 py-2">{e.country}</td><td className="px-3 py-2">{e.taxId}</td><td className="px-3 py-2">{e.currency}</td>
                    <td className="px-3 py-2 text-right">{list.filter((o) => o.relationship === "client").length}</td><td className="px-3 py-2 text-right">{list.filter((o) => o.relationship === "supplier").length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {open && <OrgModal org={open === "new" ? null : open} entities={entities} people={people} logs={logs.filter((l) => open !== "new" && l.orgId === open.id)} today={today} can={can}
        onClose={() => setOpen(null)} onDone={() => { setOpen(null); router.refresh(); }} />}
    </>
  );
}

function OrgModal({ org, entities, people, logs, today, can, onClose, onDone }: {
  org: Org | null; entities: Entity[]; people: Opt[]; logs: Log[]; today: string; can: Can; onClose: () => void; onDone: () => void;
}) {
  const isNew = !org;
  const [tab, setTab] = useState("profile");
  const [f, setF] = useState(() => org
    ? { name: org.name, legalName: org.legalName, taxId: org.taxId, relationship: org.relationship, orgType: org.orgType, country: org.country, currency: org.currency, terms: org.terms, entityId: org.entityId, website: org.website, ownerId: org.ownerId, api: org.api, address: org.address, contacts: org.contacts, docs: org.docs }
    : { name: "", legalName: "", taxId: "", relationship: (can.client.create ? "client" : "supplier") as Org["relationship"], orgType: CLIENT_TYPES[0] as string, country: "United States", currency: "USD", terms: "Net 30", entityId: entities[0]?.id ?? null, website: "", ownerId: null as number | null, api: true, address: "", contacts: [] as Contact[], docs: [] as Doc[] });
  const [contact, setContact] = useState<Contact>({ name: "", title: "", type: "Business", email: "", phone: "", primary: false, active: true });
  const [doc, setDoc] = useState<Doc>({ type: f.relationship === "supplier" ? "VSA" : "MSA", reference: "", signed: "", expires: "" });
  const [stepNote, setStepNote] = useState("");
  const [statusTo, setStatusTo] = useState<"Suspended" | "Active" | "Inactive" | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));
  const editable = isNew ? can[f.relationship].create : can[f.relationship].edit && org!.status !== "Inactive";
  const onOk = useCallback((s: SaveResult) => { toast.success(isNew ? "Organization created." : "Organization saved."); void s; onDone(); }, [isNew, onDone]);
  const { errors, onSubmit, pending } = useFormSubmit<SaveResult>(saveOrganization.bind(null, org?.id ?? null), onOk);
  const core = { ...f, relationship: f.relationship };
  const steps = stepsFor(core), miss = missingContacts(core), agr = agreementState(core, today);
  const addContact = () => {
    if (!contact.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())) { toast.error("Enter a name and a valid email."); return; }
    set({ contacts: [...f.contacts.map((c) => (contact.primary ? { ...c, primary: false } : c)), contact] });
    setContact({ name: "", title: "", type: "Business", email: "", phone: "", primary: false, active: true });
  };
  const addDoc = () => {
    if (!doc.reference.trim()) { toast.error("Enter a reference or file name."); return; }
    if (doc.signed && doc.expires && doc.expires < doc.signed) { toast.error("Expires must be after Signed."); return; }
    set({ docs: [...f.docs, doc] });
    setDoc({ type: doc.type, reference: "", signed: "", expires: "" });
  };
  const complete = async () => {
    setBusy(true);
    const r = await completeStep(org!.id, stepNote);
    setBusy(false);
    if (r.error) toast.error(r.error); else { toast.success(r.message ?? "Step completed."); onDone(); }
  };
  const TABS = [["profile", "Profile"], ["contacts", `Contacts (${f.contacts.filter((c) => c.active).length})`], ...(isNew ? [] : [["onboarding", "Onboarding"]]), ["docs", "Agreements & Documents"], ...(isNew ? [] : [["history", "History"]])];

  return (
    <Modal open size="xl" onClose={onClose}
      title={<span>{isNew ? "Add Organization" : org!.name}<span className="block text-[11px] font-normal text-[#969daf]">{isNew ? "Starts in Onboarding. It becomes Active when the last onboarding step is done." : `${org!.code} · ${relLabel(org!)} · ${org!.status}${org!.note && org!.status !== "Active" ? ` · ${org!.note}` : ""}`}</span></span>}
      footer={<>
        {!isNew && can[f.relationship].edit && <>
          {org!.status === "Active" && <Button type="button" variant="light" className="mr-auto" onClick={() => setStatusTo("Suspended")}>Suspend</Button>}
          {["Suspended", "Inactive"].includes(org!.status) && (org!.clientId || org!.supplierId) && <Button type="button" variant="light" className="mr-auto" onClick={() => setStatusTo("Active")}>Reactivate</Button>}
          {org!.status !== "Inactive" && <Button type="button" variant="danger-outline" className={org!.status === "Onboarding" ? "mr-auto" : ""} onClick={() => setStatusTo("Inactive")}>Deactivate</Button>}
        </>}
        <Button type="button" variant="light" onClick={onClose}>Cancel</Button>
        {editable && <Button type="submit" form="org-form" disabled={pending}><Icon name="fas fa-save" className="mr-1" />{pending ? "Saving..." : "Save"}</Button>}
      </>}>
      <div role="tablist" className="mb-3 flex flex-wrap gap-1 border-b border-black/[.125]">
        {TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
          className={cn("-mb-px border-b-2 px-3 py-2 text-xs font-semibold", tab === k ? "border-gold text-primary" : "border-transparent text-[#7b8497] hover:text-primary")}>{l}</button>)}
      </div>

      <form id="org-form" onSubmit={onSubmit} noValidate>
        <input type="hidden" name="payload" value={JSON.stringify(f)} />
        <div hidden={tab !== "profile"} className="grid gap-3 sm:grid-cols-2">
          <div><label htmlFor="o-name" className={label}>Display name</label><Input id="o-name" value={f.name} maxLength={160} disabled={!editable} aria-invalid={!!errors?.name} onChange={(e) => set({ name: e.target.value })} />{err(errors?.name)}</div>
          <div><label htmlFor="o-legal" className={label}>Legal name</label><Input id="o-legal" value={f.legalName} maxLength={190} disabled={!editable} aria-invalid={!!errors?.legalName} onChange={(e) => set({ legalName: e.target.value })} />{err(errors?.legalName)}</div>
          <div><label htmlFor="o-tax" className={label}>Tax / VAT ID</label><Input id="o-tax" value={f.taxId} maxLength={40} disabled={!editable} onChange={(e) => set({ taxId: e.target.value })} /></div>
          <div><label htmlFor="o-rel" className={label}>Relationship</label>
            <Select id="o-rel" value={f.relationship} disabled={!isNew} onChange={(e) => { const r = e.target.value as Org["relationship"]; set({ relationship: r, orgType: r === "supplier" ? SUPPLIER_TYPES[0] : CLIENT_TYPES[0] }); }}>
              {can.client.create || !isNew ? <option value="client">Client (sends survey demand)</option> : null}{can.supplier.create || !isNew ? <option value="supplier">Supplier (sends respondents)</option> : null}
            </Select></div>
          <div><label htmlFor="o-type" className={label}>{f.relationship === "supplier" ? "Supplier type" : "Client type"}</label>
            <Select id="o-type" value={f.orgType} disabled={!editable} aria-invalid={!!errors?.orgType} onChange={(e) => set({ orgType: e.target.value })}>
              {(f.relationship === "supplier" ? SUPPLIER_TYPES : CLIENT_TYPES).map((t) => <option key={t}>{t}</option>)}
            </Select>{err(errors?.orgType)}</div>
          <div><label htmlFor="o-country" className={label}>Country</label><Select id="o-country" value={f.country} disabled={!editable} onChange={(e) => set({ country: e.target.value })}>{Object.keys(ORG_COUNTRIES).map((c) => <option key={c}>{c}</option>)}</Select></div>
          <div><label htmlFor="o-cur" className={label}>Currency</label><Select id="o-cur" value={f.currency} disabled={!editable} onChange={(e) => set({ currency: e.target.value })}>{ORG_CURRENCIES.map((c) => <option key={c}>{c}</option>)}</Select></div>
          <div><label htmlFor="o-terms" className={label}>Payment terms</label><Select id="o-terms" value={f.terms} disabled={!editable} onChange={(e) => set({ terms: e.target.value })}>{ORG_TERMS.map((t) => <option key={t}>{t}</option>)}</Select></div>
          <div><label htmlFor="o-ent" className={label}>HBG contracting entity</label><Select id="o-ent" value={f.entityId ?? ""} disabled={!editable} onChange={(e) => set({ entityId: e.target.value ? Number(e.target.value) : null })}>{entities.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.currency})</option>)}</Select></div>
          <div><label htmlFor="o-web" className={label}>Website</label><Input id="o-web" value={f.website} placeholder="https://" disabled={!editable} aria-invalid={!!errors?.website} onChange={(e) => set({ website: e.target.value })} />{err(errors?.website) || <p className="mt-1 text-[11px] text-muted">Start with https://</p>}</div>
          <div><label htmlFor="o-owner" className={label}>Account owner</label><Select id="o-owner" value={f.ownerId ?? ""} disabled={!editable} onChange={(e) => set({ ownerId: e.target.value ? Number(e.target.value) : null })}><option value="">None</option>{people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select></div>
          <div><label htmlFor="o-api" className={label}>API</label><Select id="o-api" value={f.api ? "1" : "0"} disabled={!editable} onChange={(e) => set({ api: e.target.value === "1" })}><option value="1">Connected by API</option><option value="0">No API (manual or links only)</option></Select></div>
          <div className="sm:col-span-2"><label htmlFor="o-addr" className={label}>Registered address</label><Textarea id="o-addr" rows={2} maxLength={255} value={f.address} disabled={!editable} onChange={(e) => set({ address: e.target.value })} /></div>
        </div>

        <div hidden={tab !== "contacts"}>
          <p className="mb-2 text-[11px] text-muted">Required: {requiredContacts(core).join(", ")}.{miss.length > 0 && <span className="text-[#c44242]"> Missing {miss.join(", ")}.</span>}</p>
          <table className="w-full text-xs">
            <thead className="bg-[#f7f9fc]"><tr>{["Name", "Type", "Email", "Phone", "Primary", "Status", ""].map((h, i) => <th key={i} className={th}>{h}</th>)}</tr></thead>
            <tbody>
              {!f.contacts.length && <tr><td colSpan={7} className="px-3 py-3 text-muted">No contacts yet.</td></tr>}
              {f.contacts.map((c, i) => (
                <tr key={i} className={cn("border-t border-[#eef1f5]", !c.active && "opacity-50")}>
                  <td className="px-3 py-2"><b>{c.name}</b><div className="text-[11px] text-[#8d95a7]">{c.title}</div></td><td className="px-3 py-2">{c.type}</td><td className="px-3 py-2">{c.email}</td><td className="px-3 py-2">{c.phone || "—"}</td>
                  <td className="px-3 py-2">{c.primary ? <Icon name="fas fa-star" className="text-gold" /> : ""}</td><td className="px-3 py-2">{c.active ? "Active" : "Inactive"}</td>
                  <td className="px-3 py-2 text-right">{editable && <button type="button" className="text-[11px] text-primary hover:text-gold" onClick={() => set({ contacts: f.contacts.map((x, j) => (j === i ? { ...x, active: !x.active } : x)) })}>{c.active ? "Deactivate" : "Activate"}</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {err(errors?.contacts)}
          {editable && (
            <div className="mt-3 grid items-end gap-2 rounded-md border border-[#e3e7ee] p-3 sm:grid-cols-3">
              <div><label className={label}>Name</label><Input value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} /></div>
              <div><label className={label}>Job title</label><Input value={contact.title} onChange={(e) => setContact({ ...contact, title: e.target.value })} /></div>
              <div><label className={label}>Type</label><Select value={contact.type} onChange={(e) => setContact({ ...contact, type: e.target.value })}>{CONTACT_TYPES.map((t) => <option key={t}>{t}</option>)}</Select></div>
              <div><label className={label}>Email</label><Input type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} /></div>
              <div><label className={label}>Phone</label><Input value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></div>
              <div className="flex items-center gap-3"><label className="inline-flex items-center gap-1.5 text-xs"><input type="checkbox" className="accent-[var(--primary)]" checked={contact.primary} onChange={(e) => setContact({ ...contact, primary: e.target.checked })} />Primary</label>
                <Button type="button" variant="light" size="sm" onClick={addContact}><Icon name="fas fa-plus" className="mr-1" />Add</Button></div>
            </div>
          )}
        </div>

        <div hidden={tab !== "docs"}>
          <p className="mb-2 text-[11px] text-muted">{agr.doc ? `${agr.doc.type} ${agr.doc.reference}${agr.doc.expires ? `, expires ${day(agr.doc.expires)}` : ""}.` : `No signed ${f.relationship === "supplier" ? "VSA" : "MSA"} yet.`}</p>
          <table className="w-full text-xs">
            <thead className="bg-[#f7f9fc]"><tr>{["Document", "Reference", "Signed", "Expires", "Status", ""].map((h, i) => <th key={i} className={th}>{h}</th>)}</tr></thead>
            <tbody>
              {!f.docs.length && <tr><td colSpan={6} className="px-3 py-3 text-muted">No documents yet.</td></tr>}
              {f.docs.map((d, i) => { const st = docState(core, d, today); return (
                <tr key={i} className="border-t border-[#eef1f5]">
                  <td className="px-3 py-2 font-semibold">{d.type}</td><td className="px-3 py-2">{d.reference}</td><td className="px-3 py-2">{day(d.signed)}</td><td className="px-3 py-2">{day(d.expires)}</td>
                  <td className="px-3 py-2"><StatusBadge value={DOC_TONE[st]} label={st} /></td>
                  <td className="px-3 py-2 text-right">{editable && !d.signed && <button type="button" className="text-[11px] text-[#c44242]" onClick={() => set({ docs: f.docs.filter((_, j) => j !== i) })}>Remove</button>}</td>
                </tr>
              ); })}
            </tbody>
          </table>
          {err(errors?.docs)}
          {editable && (
            <div className="mt-3 grid items-end gap-2 rounded-md border border-[#e3e7ee] p-3 sm:grid-cols-5">
              <div><label className={label}>Type</label><Select value={doc.type} onChange={(e) => setDoc({ ...doc, type: e.target.value })}>{DOC_TYPES.map((t) => <option key={t}>{t}</option>)}</Select></div>
              <div className="sm:col-span-2"><label className={label}>Reference or file name</label><Input value={doc.reference} onChange={(e) => setDoc({ ...doc, reference: e.target.value })} /></div>
              <div><label className={label}>Signed</label><Input type="date" value={doc.signed} onChange={(e) => setDoc({ ...doc, signed: e.target.value })} /></div>
              <div><label className={label}>Expires</label><Input type="date" value={doc.expires} min={doc.signed} onChange={(e) => setDoc({ ...doc, expires: e.target.value })} /></div>
              <div className="sm:col-span-5 text-right"><Button type="button" variant="light" size="sm" onClick={addDoc}><Icon name="fas fa-plus" className="mr-1" />Add</Button></div>
            </div>
          )}
        </div>
      </form>

      {tab === "onboarding" && org && (
        <>
          <p className="mb-2 text-[11px] text-muted">Steps are completed in order. The last step makes the organization Active, and needs a signed agreement and the required contacts.</p>
          <table className="w-full text-xs">
            <thead className="bg-[#f7f9fc]"><tr>{["Step", "Status", "Done", "By", "Note"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody>
              {steps.map((s, i) => {
                const d = org.steps.find((x) => x.index === i), isNext = !d && i === org.steps.length;
                return (
                  <tr key={s} className="border-t border-[#eef1f5]">
                    <td className="px-3 py-2 font-semibold">{i + 1}. {s}</td>
                    <td className="px-3 py-2">{d ? <StatusBadge value={d.note.startsWith("Not needed") ? "archived" : "live"} label={d.note.startsWith("Not needed") ? "Skipped" : "Done"} /> : isNext && org.status === "Onboarding" ? <StatusBadge value="testing" label="Next" /> : skippedStep(core, i) ? <span className="text-muted">Not needed</span> : <span className="text-muted">Pending</span>}</td>
                    <td className="px-3 py-2">{d ? when(d.at) : "—"}</td><td className="px-3 py-2">{d?.by ?? "—"}</td><td className="px-3 py-2">{d?.note ?? ""}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {org.status === "Onboarding" && can[f.relationship].edit && (
            <div className="mt-3 flex flex-wrap items-end gap-2">
              <div className="min-w-64 flex-1"><label htmlFor="o-step" className={label}>Note for the next step</label><Input id="o-step" value={stepNote} maxLength={200} onChange={(e) => setStepNote(e.target.value)} /></div>
              <Button type="button" disabled={busy} onClick={complete}><Icon name="fas fa-check" className="mr-1" />Complete {steps[nextIndex(core, org.steps.length)]}</Button>
            </div>
          )}
        </>
      )}

      {tab === "history" && (
        <ul className="space-y-3">
          {!logs.length && <li className="text-xs text-muted">No changes recorded yet.</li>}
          {logs.map((l, i) => <li key={i} className="text-xs"><div>{l.text}</div><div className="text-[11px] text-[#8d95a7]">{when(l.at)} · {l.by}</div></li>)}
        </ul>
      )}
      {!isNew && (org!.clientId || org!.supplierId) && <p className="mt-3 text-[11px] text-muted">Linked record: <Link href={org!.clientId ? `/clients/${org!.clientId}` : `/suppliers/${org!.supplierId}`} className="font-semibold text-primary hover:text-gold">{org!.clientId ? "Client Details" : "Supplier Details"}</Link></p>}

      {statusTo && <StatusModal org={org!} to={statusTo} onClose={() => setStatusTo(null)} onDone={onDone} />}
    </Modal>
  );
}

function StatusModal({ org, to, onClose, onDone }: { org: Org; to: "Suspended" | "Active" | "Inactive"; onClose: () => void; onDone: () => void }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const verb = { Suspended: "Suspend", Active: "Reactivate", Inactive: "Deactivate" }[to];
  const submit = async () => {
    if (!reason.trim()) { setError("Give a reason. It goes in the history and the Audit Log."); return; }
    setBusy(true);
    const r = await setOrgStatus(org.id, to, reason);
    setBusy(false);
    if (r.error) toast.error(r.error); else { toast.success(`${org.name} ${{ Suspended: "suspended", Active: "reactivated", Inactive: "deactivated" }[to]}.`); onDone(); }
  };
  return (
    <Modal open centered onClose={onClose} title={`${verb} ${org.name}`}
      footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" variant={to === "Active" ? "primary" : "danger"} disabled={busy} onClick={submit}>Confirm</Button></>}>
      {to !== "Active" && <p className="mb-3 text-xs">{to === "Suspended" ? "Traffic stops on all surveys until the organization is reactivated." : "The organization and its client or supplier record are closed. History stays as it is."}</p>}
      <label htmlFor="os-reason" className={label}>Reason</label>
      <Textarea id="os-reason" rows={3} maxLength={300} value={reason} aria-invalid={!!error} onChange={(e) => setReason(e.target.value)} />
      {error ? err(error) : <p className="mt-1 text-[11px] text-muted">Give a reason. It goes in the history and the Audit Log.</p>}
    </Modal>
  );
}
