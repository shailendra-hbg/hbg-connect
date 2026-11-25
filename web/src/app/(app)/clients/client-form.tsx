"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Building2, Check, FileText, GitBranch, Globe, Info, Lightbulb, Link2, Mail, MapPin, Phone, Plus, ShieldCheck, StickyNote, Trash2, User,
} from "lucide-react";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { FieldNote, Input, InputGroup, Select, Textarea } from "@/components/ui/form";
import { DraftBanner, Field, FormFooter, Note, OnOff, OptionBox, SuccessDialog, SummaryHead, SummaryLine, readField, useFormDraft } from "@/components/form-kit";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  API_ENVIRONMENTS, CLIENT_TYPES, COUNTRIES, CURRENCIES, ENVIRONMENT_LABELS, INDUSTRIES, INTEGRATION_KINDS, PARTNER_STATUSES, PAYMENT_TERMS, opts,
} from "@/config/options";
import type { ClientState } from "./actions";

type Opt = { value: string; label: string };
type Values = Record<string, string | number | boolean | null | undefined>;

const CHECKBOXES = ["apiEnabled", "webhooksEnabled", "ipRestriction"];
const CURRENCY_SIGN: Record<string, string> = { USD: "$", EUR: "€", GBP: "£", INR: "₹", CAD: "C$", AUD: "A$" };

export const CLIENT_DEFAULTS: Values = {
  status: "active", environment: "production", integrationType: "REST API", apiEnabled: true, webhooksEnabled: true,
  ipRestriction: false, rateLimitPerMin: 1000, monthlyRequestLimit: 1000000, currency: "USD", paymentTerms: "Net 30", creditLimit: 10000,
};

const STATUS_TEXT: Record<string, string> = { active: "text-success", pending: "text-warning", inactive: "text-danger", suspended: "text-danger" };

export function ClientForm({
  mode, action, owners, defaults, code, cancelHref,
}: {
  mode: "create" | "edit";
  action: (state: ClientState, fd: FormData) => Promise<ClientState>;
  owners: Opt[];
  defaults: Values;
  /** existing client code (edit mode) */
  code?: string;
  cancelHref: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const formRef = useRef<HTMLFormElement>(null);
  const v = (k: string) => (defaults[k] == null ? "" : String(defaults[k]));
  const err = (k: string) => state?.fieldErrors?.[k];
  const inv = (k: string) => (err(k) ? true : undefined);

  const summaryOf = (get: (k: string) => string | boolean) => ({
    name: String(get("name")), email: String(get("contactEmail")), status: String(get("status")), environment: String(get("environment")),
    currency: String(get("currency")), api: !!get("apiEnabled"), webhooks: !!get("webhooksEnabled"), ip: !!get("ipRestriction"),
  });
  const [summary, setSummary] = useState(() => summaryOf((k) => (CHECKBOXES.includes(k) ? !!defaults[k] : v(k))));
  const refresh = () => setSummary(summaryOf((k) => readField(formRef.current, k)));

  /* IP whitelist rows (submitted joined, one per line) */
  const nextId = useRef(0);
  const toRows = (list: string[]) => (list.length ? list : [""]).map((value) => ({ id: nextId.current++, value }));
  const [ips, setIps] = useState(() => {
    const list = v("ipWhitelist").split(/\s+/).filter(Boolean);
    return (list.length ? list : [""]).map((value, i) => ({ id: -1 - i, value }));
  });

  /* draft (create mode only) */
  const draft = useFormDraft("hbg.clientDraft", formRef, {
    enabled: mode === "create",
    onRestore: (values) => { setIps(toRows(String(values.ipWhitelist ?? "").split(/\s+/).filter(Boolean))); refresh(); },
  });

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.ok && mode === "create") draft.clear();
  }, [state, mode]); // eslint-disable-line react-hooks/exhaustive-deps -- clear() is stable in effect

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // keep the typed values on validation errors (no automatic form reset)
    const fd = new FormData(e.currentTarget);
    startTransition(() => formAction(fd));
  };

  const countries = COUNTRIES.includes(v("country")) || !v("country") ? COUNTRIES : [v("country"), ...COUNTRIES];
  const sign = CURRENCY_SIGN[summary.currency] ?? summary.currency;

  return (
    <>
      {draft.draft && <DraftBanner savedAt={draft.draft.savedAt} label="client" onRestore={draft.restore} onDiscard={draft.discard} />}

      {/* action = progressive-enhancement fallback before hydration; once hydrated, onSubmit takes over */}
      <form id="clientForm" ref={formRef} action={formAction} onSubmit={submit} onChange={refresh} noValidate>
        <div className="grid grid-cols-1 gap-[15px] xl:grid-cols-12">
          <div className="space-y-[15px] xl:col-span-9">
            {/* Company */}
            <Card>
              <CardHeader icon={<Building2 />} title="Company Information" description="Basic details about the client organization." />
              <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <Field className="md:col-span-6" name="name" label="Client / Company Name" required error={err("name")}>
                  <Input id="name" name="name" defaultValue={v("name")} placeholder="e.g. Acme Corporation" aria-invalid={inv("name")} />
                </Field>
                <Field className="md:col-span-3" name="code" label="Client Code" error={err("code")} hint={mode === "create" ? "Leave blank to generate automatically." : "The client code cannot be changed."}>
                  {mode === "create"
                    ? <Input id="code" name="code" placeholder="Auto generated" maxLength={20} aria-invalid={inv("code")} />
                    : <Input id="code" value={code} disabled readOnly />}
                </Field>
                <Field className="md:col-span-3" name="status" label="Status" required error={err("status")}>
                  <Select id="status" name="status" defaultValue={v("status")} aria-invalid={inv("status")}>
                    {opts(PARTNER_STATUSES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </Select>
                </Field>
                <Field className="md:col-span-3" name="type" label="Client Type" required error={err("type")}>
                  <Select id="type" name="type" defaultValue={v("type")} aria-invalid={inv("type")}>
                    <option value="" disabled>Select type</option>
                    {CLIENT_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </Select>
                </Field>
                <Field className="md:col-span-3" name="industry" label="Industry" error={err("industry")}>
                  <Select id="industry" name="industry" defaultValue={v("industry")}>
                    <option value="">Select industry</option>
                    {INDUSTRIES.map((t) => <option key={t}>{t}</option>)}
                  </Select>
                </Field>
                <Field className="md:col-span-3" name="website" label="Website" error={err("website")}>
                  <InputGroup addon={<Globe />} id="website" name="website" type="url" defaultValue={v("website")} placeholder="https://example.com" aria-invalid={inv("website")} />
                </Field>
                <Field className="md:col-span-3" name="accountOwnerId" label="Account Manager" error={err("accountOwnerId")}>
                  <Select id="accountOwnerId" name="accountOwnerId" defaultValue={v("accountOwnerId")}>
                    <option value="">Select manager</option>
                    {owners.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </Select>
                </Field>
              </CardBody>
            </Card>

            {/* Contact */}
            <Card>
              <CardHeader icon={<User />} iconTone="green" title="Primary Contact" description="Main administrative and technical contact." />
              <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <Field className="md:col-span-6" name="contactName" label="Contact Name" required error={err("contactName")}>
                  <Input id="contactName" name="contactName" defaultValue={v("contactName")} placeholder="Full name" aria-invalid={inv("contactName")} />
                </Field>
                <Field className="md:col-span-6" name="contactTitle" label="Job Title" error={err("contactTitle")}>
                  <Input id="contactTitle" name="contactTitle" defaultValue={v("contactTitle")} placeholder="e.g. Integration Manager" />
                </Field>
                <Field className="md:col-span-6" name="contactEmail" label="Email Address" required error={err("contactEmail")}>
                  <InputGroup addon={<Mail />} id="contactEmail" name="contactEmail" type="email" defaultValue={v("contactEmail")} placeholder="name@company.com" aria-invalid={inv("contactEmail")} />
                </Field>
                <Field className="md:col-span-6" name="contactPhone" label="Phone Number" error={err("contactPhone")}>
                  <InputGroup addon={<Phone />} id="contactPhone" name="contactPhone" type="tel" defaultValue={v("contactPhone")} placeholder="+1 000 000 0000" />
                </Field>
              </CardBody>
            </Card>

            {/* Address */}
            <Card>
              <CardHeader icon={<MapPin />} iconTone="purple" title="Address" description="Client's registered business address." />
              <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <Field className="md:col-span-12" name="addressLine" label="Address Line" error={err("addressLine")}>
                  <Input id="addressLine" name="addressLine" defaultValue={v("addressLine")} placeholder="Street address, building, suite" />
                </Field>
                <Field className="md:col-span-4" name="country" label="Country" required error={err("country")}>
                  <Select id="country" name="country" defaultValue={v("country")} aria-invalid={inv("country")}>
                    <option value="" disabled>Select country</option>
                    {countries.map((c) => <option key={c}>{c}</option>)}
                  </Select>
                </Field>
                <Field className="md:col-span-3" name="state" label="State / Region" error={err("state")}>
                  <Input id="state" name="state" defaultValue={v("state")} placeholder="State" />
                </Field>
                <Field className="md:col-span-3" name="city" label="City" error={err("city")}>
                  <Input id="city" name="city" defaultValue={v("city")} placeholder="City" />
                </Field>
                <Field className="md:col-span-2" name="postalCode" label="Postal Code" error={err("postalCode")}>
                  <Input id="postalCode" name="postalCode" defaultValue={v("postalCode")} placeholder="ZIP" />
                </Field>
              </CardBody>
            </Card>

            {/* API */}
            <Card>
              <CardHeader icon={<GitBranch />} title="API & Integration Settings" description="Configure API access, environment and limits." />
              <CardBody>
                <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                  <OptionBox name="apiEnabled" title="Enable API Access" description="Allow this client to authenticate and use API endpoints." defaultChecked={!!defaults.apiEnabled} />
                  <OptionBox name="webhooksEnabled" title="Enable Webhooks" description="Deliver status and transaction updates to the client." defaultChecked={!!defaults.webhooksEnabled} />
                  <OptionBox name="ipRestriction" title="IP Restriction" description="Accept API requests only from approved IP addresses." defaultChecked={!!defaults.ipRestriction} />
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <Field className="md:col-span-3" name="environment" label="Environment" error={err("environment")}>
                    <Select id="environment" name="environment" defaultValue={v("environment")}>
                      {API_ENVIRONMENTS.map((e) => <option key={e} value={e}>{ENVIRONMENT_LABELS[e]}</option>)}
                    </Select>
                  </Field>
                  <Field className="md:col-span-3" name="integrationType" label="Integration Type" error={err("integrationType")}>
                    <Select id="integrationType" name="integrationType" defaultValue={v("integrationType")}>
                      {INTEGRATION_KINDS.map((t) => <option key={t}>{t}</option>)}
                    </Select>
                  </Field>
                  <Field className="md:col-span-3" name="rateLimitPerMin" label="API Rate Limit / Minute" error={err("rateLimitPerMin")}>
                    <Input id="rateLimitPerMin" name="rateLimitPerMin" type="number" min={1} defaultValue={v("rateLimitPerMin")} aria-invalid={inv("rateLimitPerMin")} />
                  </Field>
                  <Field className="md:col-span-3" name="monthlyRequestLimit" label="Monthly Request Limit" error={err("monthlyRequestLimit")} hint="Enter 0 for unlimited.">
                    <Input id="monthlyRequestLimit" name="monthlyRequestLimit" type="number" min={0} defaultValue={v("monthlyRequestLimit")} aria-invalid={inv("monthlyRequestLimit")} />
                  </Field>
                  <Field className="md:col-span-12" name="callbackUrl" label="Webhook / Callback URL" required={summary.webhooks} error={err("callbackUrl")}>
                    <InputGroup addon={<Link2 />} id="callbackUrl" name="callbackUrl" type="url" defaultValue={v("callbackUrl")} placeholder="https://client.com/api/callback" aria-invalid={inv("callbackUrl")} />
                  </Field>
                </div>
                <Note icon={<Info />} className="mt-4">
                  API credentials are generated after the client is created. You can then manage them from <strong>Clients → API Credentials</strong>.
                </Note>
              </CardBody>
            </Card>

            {/* IP whitelist (shown when IP restriction is on) */}
            <input type="hidden" name="ipWhitelist" value={ips.map((r) => r.value.trim()).filter(Boolean).join("\n")} />
            <Card className={cn(!summary.ip && "hidden")}>
              <CardHeader icon={<ShieldCheck />} iconTone="danger" title="IP Whitelist" description="Only requests originating from these IP addresses will be accepted." />
              <CardBody>
                <div className="space-y-2">
                  {ips.map((row) => (
                    <div key={row.id} className="flex gap-2.5">
                      <Input value={row.value} placeholder="e.g. 203.0.113.10" aria-label="IP address" aria-invalid={inv("ipWhitelist")}
                        onChange={(e) => setIps((list) => list.map((r) => (r.id === row.id ? { ...r, value: e.target.value } : r)))} />
                      <Button type="button" variant="secondary" size="icon" aria-label="Remove IP address"
                        onClick={() => setIps((list) => (list.length > 1 ? list.filter((r) => r.id !== row.id) : [{ ...row, value: "" }]))}>
                        <Trash2 />
                      </Button>
                    </div>
                  ))}
                </div>
                <FieldNote error={err("ipWhitelist")} hint="Single addresses (203.0.113.10) or CIDR ranges (203.0.113.0/24)." />
                <Button type="button" variant="secondary" size="sm" className="mt-2" onClick={() => setIps((list) => [...list, { id: nextId.current++, value: "" }])}>
                  <Plus /> Add IP Address
                </Button>
              </CardBody>
            </Card>

            {/* Billing */}
            <Card>
              <CardHeader icon={<FileText />} iconTone="orange" title="Billing Information" description="Default billing and financial configuration." />
              <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <Field className="md:col-span-3" name="currency" label="Currency" error={err("currency")}>
                  <Select id="currency" name="currency" defaultValue={v("currency")}>
                    {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                  </Select>
                </Field>
                <Field className="md:col-span-3" name="paymentTerms" label="Payment Terms" error={err("paymentTerms")}>
                  <Select id="paymentTerms" name="paymentTerms" defaultValue={v("paymentTerms")}>
                    {PAYMENT_TERMS.map((c) => <option key={c}>{c}</option>)}
                  </Select>
                </Field>
                <Field className="md:col-span-3" name="taxId" label="Tax / VAT ID" error={err("taxId")}>
                  <Input id="taxId" name="taxId" defaultValue={v("taxId")} placeholder="Tax ID" />
                </Field>
                <Field className="md:col-span-3" name="creditLimit" label="Credit Limit" error={err("creditLimit")}>
                  <InputGroup addon={sign} id="creditLimit" name="creditLimit" type="number" min={0} step="0.01" defaultValue={v("creditLimit")} aria-invalid={inv("creditLimit")} />
                </Field>
                <Field className="md:col-span-6" name="billingEmail" label="Billing Email" error={err("billingEmail")}>
                  <Input id="billingEmail" name="billingEmail" type="email" defaultValue={v("billingEmail")} placeholder="billing@company.com" aria-invalid={inv("billingEmail")} />
                </Field>
              </CardBody>
            </Card>

            {/* Notes */}
            <Card>
              <CardHeader icon={<StickyNote />} iconTone="purple" title="Internal Notes" description="Visible only to administrators and internal users." />
              <CardBody>
                <Textarea name="notes" rows={4} defaultValue={v("notes")} placeholder="Add internal notes about this client..." aria-label="Internal notes" aria-invalid={inv("notes")} />
                <FieldNote error={err("notes")} />
              </CardBody>
            </Card>
          </div>

          {/* Summary */}
          <div className="xl:col-span-3">
            <Card className="xl:sticky xl:top-[63px]">
              <CardHeader title="Client Summary" />
              <CardBody>
                <SummaryHead name={summary.name} fallbackName="New Client" fallbackInitials="NC" sub={summary.email.trim() || "No email provided"} />
                <dl className="text-xs">
                  <SummaryLine label="Status"><span className={cn("capitalize", STATUS_TEXT[summary.status])}>{summary.status}</span></SummaryLine>
                  <SummaryLine label="Environment">{ENVIRONMENT_LABELS[summary.environment]}</SummaryLine>
                  <SummaryLine label="API Access"><OnOff on={summary.api} /></SummaryLine>
                  <SummaryLine label="Webhooks"><OnOff on={summary.webhooks} /></SummaryLine>
                  <SummaryLine label="IP Restriction"><OnOff on={summary.ip} /></SummaryLine>
                </dl>
                <Note icon={<Lightbulb />} className="mt-3">
                  {mode === "create"
                    ? "Review the information before creating the client. API credentials can be generated immediately afterward."
                    : "Changes apply as soon as you save. Rate limits and IP rules take effect on the next API request."}
                </Note>
              </CardBody>
            </Card>
          </div>
        </div>
      </form>

      <FormFooter formId="clientForm" cancelHref={cancelHref} pending={pending}
        submitLabel={mode === "create" ? "Create Client" : "Save Changes"} submitIcon={mode === "create" ? <Plus /> : <Check />}
        onSaveDraft={mode === "create" ? draft.save : undefined} draftSaved={draft.saved} />

      {state?.ok && state.id && (
        <SuccessDialog title="Client Created Successfully" actions={<>
          <Link href="/clients" className={buttonVariants({ variant: "secondary" })}>Client List</Link>
          <Link href={`/clients/${state.id}`} className={buttonVariants({ variant: "secondary" })}>View Profile</Link>
          <Link href={`/clients/${state.id}/credentials`} className={buttonVariants()}>Generate API Credentials</Link>
        </>}>
          <strong className="text-heading">{state.name}</strong> has been created. You can now generate API credentials or view the client profile.
        </SuccessDialog>
      )}
    </>
  );
}
