"use client";

/* add-integration.php: Integration Information, Authentication Configuration, API Endpoints, Technical Controls,
   Webhook / Postback Configuration, and the Integration Control / Configuration Readiness / Mapping Readiness /
   Production Activation side panels. Save Draft or Create Integration. */

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardHeader } from "@/components/ui/card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { SuccessDialog } from "@/components/form-kit";
import {
  ACTIVATION_STEPS, INITIAL_STATUSES, MAPPING_AREAS, METHODS, NEW_AUTH_TYPES, RETRY_STRATEGIES, WEBHOOK_DIRECTIONS, WEBHOOK_EVENT_TYPES,
  integrationErrors, readiness, type Endpoint, type IntegrationForm,
} from "@/config/integrations";
import { useFormSubmit } from "@/lib/use-form-submit";
import { cn } from "@/lib/utils";
import { createIntegration } from "./actions";

type Opt = { id: number; name: string; code?: string };
type SaveResult = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; id?: number; code?: string };

const label = "mb-1.5 block text-[12px] font-semibold text-heading";
const th = "px-2 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const err = (m?: string) => m && <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{m}</p>;
const Req = () => <span className="text-[#dc3545]"> *</span>;
const blankEndpoint = (): Endpoint => ({ name: "", method: "GET", path: "", timeoutMs: "5000", active: true });

export function AddIntegrationForm({ clients, suppliers, owners, nextCode }: { clients: Opt[]; suppliers: Opt[]; owners: Opt[]; nextCode: string }) {
  const router = useRouter();
  const [f, setF] = useState<IntegrationForm>({
    name: "", direction: "", partnerId: "", apiVersion: "", environment: "sandbox", baseUrl: "", status: "setup", description: "",
    authType: "", credentialRef: "", credentialEnv: "sandbox", credentialExpires: "", endpoints: [blankEndpoint()],
    rpm: "1000", rph: "40000", timeoutMs: "5000", retries: "3", retryDelayMs: "2000", retryStrategy: "Exponential",
    webhookDirection: "disabled", webhookEvent: "complete", webhookTimeoutMs: "5000", webhookUrl: "", ownerId: "", documentationUrl: "",
  });
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const [created, setCreated] = useState<{ id: number; code: string; draft: boolean } | null>(null);
  const [mode, setMode] = useState<"create" | "draft">("create");
  const set = (p: Partial<IntegrationForm>) => setF((x) => ({ ...x, ...p }));
  const setEp = (i: number, p: Partial<Endpoint>) => set({ endpoints: f.endpoints.map((e, j) => (j === i ? { ...e, ...p } : e)) });

  const onOk = useCallback((s: SaveResult) => setCreated({ id: s.id!, code: s.code!, draft: mode === "draft" }), [mode]);
  const { errors: serverErrors, onSubmit, pending } = useFormSubmit<SaveResult>(createIntegration, onOk);
  const errors = { ...serverErrors, ...clientErrors };
  const checks = readiness(f), done = checks.filter(([, ok]) => ok).length, pct = Math.round((done / checks.length) * 100);
  const partners = f.direction === "demand" ? clients : f.direction === "supply" ? suppliers : [];
  const guard = (e: React.FormEvent<HTMLFormElement>) => {
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const draft = submitter?.value === "draft";
    setMode(draft ? "draft" : "create");
    const errs = integrationErrors(f, draft);
    setClientErrors(errs);
    if (Object.keys(errs).length) {
      e.preventDefault();
      toast.error(draft ? "Integration name, direction and partner are required to save a draft." : "Please complete the required integration fields and correct invalid values.");
      return;
    }
    onSubmit(e);
  };

  return (
    <form onSubmit={guard} noValidate>
      <input type="hidden" name="payload" value={JSON.stringify(f)} />
      <div className="mb-4 flex justify-end"><ButtonLink href="/integrations" variant="light" size="sm"><Icon name="fas fa-list" className="mr-1" />Integration List</ButtonLink></div>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <Card>
            <CardHeader title="Integration Information" description="Partner association and integration identity" icon={<Icon name="fas fa-plug" />} />
            <div className="grid gap-3 p-4 sm:grid-cols-2">
              <div><label htmlFor="ai-name" className={label}>Integration Name<Req /></label><Input id="ai-name" value={f.name} maxLength={160} aria-invalid={!!errors.name} onChange={(e) => set({ name: e.target.value })} />{err(errors.name)}</div>
              <div><label htmlFor="ai-dir" className={label}>Integration Direction<Req /></label>
                <Select id="ai-dir" value={f.direction} aria-invalid={!!errors.direction} onChange={(e) => set({ direction: e.target.value as IntegrationForm["direction"], partnerId: "" })}>
                  <option value="">Select Direction</option><option value="demand">Demand</option><option value="supply">Supply</option>
                </Select>{err(errors.direction)}</div>
              <div><label htmlFor="ai-ptype" className={label}>Partner Type</label><Input id="ai-ptype" readOnly className="bg-[#f4f6f9]" value={f.direction === "demand" ? "Client" : f.direction === "supply" ? "Supplier" : ""} placeholder="Auto-selected" /></div>
              <div><label htmlFor="ai-partner" className={label}>Partner<Req /></label>
                <Select id="ai-partner" value={f.partnerId} disabled={!f.direction} aria-invalid={!!errors.partnerId} onChange={(e) => set({ partnerId: e.target.value })}>
                  <option value="">{f.direction ? "Select Partner" : "Select direction first"}</option>{partners.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.code}</option>)}
                </Select>{err(errors.partnerId)}</div>
              <div><label htmlFor="ai-ver" className={label}>API Version<Req /></label><Input id="ai-ver" value={f.apiVersion} placeholder="v1.0" aria-invalid={!!errors.apiVersion} onChange={(e) => set({ apiVersion: e.target.value })} />{err(errors.apiVersion)}</div>
              <div><label htmlFor="ai-env" className={label}>Environment<Req /></label>
                <Select id="ai-env" value={f.environment} onChange={(e) => set({ environment: e.target.value as IntegrationForm["environment"], credentialEnv: e.target.value })}><option value="sandbox">Sandbox</option><option value="production">Production</option></Select></div>
              <div><label htmlFor="ai-url" className={label}>Base URL<Req /></label><Input id="ai-url" value={f.baseUrl} placeholder="https://" aria-invalid={!!errors.baseUrl} onChange={(e) => set({ baseUrl: e.target.value })} />
                {err(errors.baseUrl) || <p className="mt-1 text-[11px] text-muted">Use HTTPS. Production URLs require separate approval.</p>}</div>
              <div><label htmlFor="ai-status" className={label}>Initial Integration Status</label><Select id="ai-status" value={f.status} onChange={(e) => set({ status: e.target.value })}>{INITIAL_STATUSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>{err(errors.status)}</div>
              <div className="sm:col-span-2"><label htmlFor="ai-desc" className={label}>Integration Description</label><Textarea id="ai-desc" rows={3} maxLength={500} value={f.description} placeholder="Integration scope, partner capabilities and operational notes" onChange={(e) => set({ description: e.target.value })} /></div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Authentication Configuration" description="Authentication method and secure credential references" icon={<Icon name="fas fa-key" />} />
            <div className="grid gap-3 p-4 sm:grid-cols-2">
              <div><label htmlFor="ai-auth" className={label}>Authentication Type<Req /></label>
                <Select id="ai-auth" value={f.authType} aria-invalid={!!errors.authType} onChange={(e) => set({ authType: e.target.value })}><option value="">Select Authentication</option>{NEW_AUTH_TYPES.map((a) => <option key={a}>{a}</option>)}</Select>{err(errors.authType)}</div>
              <div><label htmlFor="ai-cref" className={label}>Credential Reference</label><Input id="ai-cref" value={f.credentialRef} maxLength={200} placeholder="vault://hbg/partners/…" onChange={(e) => set({ credentialRef: e.target.value })} />
                <p className="mt-1 text-[11px] text-muted">Reference to a credential stored in an approved secret manager.</p></div>
              <div><label htmlFor="ai-cenv" className={label}>Credential Environment</label><Select id="ai-cenv" value={f.credentialEnv} onChange={(e) => set({ credentialEnv: e.target.value })}><option value="sandbox">Sandbox</option><option value="production">Production</option></Select></div>
              <div><label htmlFor="ai-cexp" className={label}>Credential Expiry Date</label><Input id="ai-cexp" type="date" value={f.credentialExpires} aria-invalid={!!errors.credentialExpires} onChange={(e) => set({ credentialExpires: e.target.value })} />{err(errors.credentialExpires)}</div>
              <p className="rounded-md bg-[#fff8e8] px-3 py-2 text-[11px] text-[#8a5a00] sm:col-span-2"><Icon name="fas fa-shield-alt" className="mr-1" />API keys, passwords, tokens, private keys and other secrets must not be stored as visible application data. Only approved credential references and metadata should appear here.</p>
            </div>
          </Card>

          <Card>
            <CardHeader title="API Endpoints" description="Partner-specific callable interfaces" icon={<Icon name="fas fa-sitemap" />}
              actions={<Button type="button" variant="light" size="sm" onClick={() => set({ endpoints: [...f.endpoints, blankEndpoint()] })}><Icon name="fas fa-plus" className="mr-1" />Add Endpoint</Button>} />
            <div className="overflow-x-auto p-4">
              <table className="w-full text-xs">
                <thead className="bg-[#f7f9fc]"><tr>{["Endpoint Name", "Method", "Path", "Timeout (ms)", "Active", "Action"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                <tbody>
                  {f.endpoints.map((ep, i) => (
                    <tr key={i} className="border-t border-[#eef1f5]">
                      <td className="p-1.5"><Input className="h-8" aria-label="Endpoint name" value={ep.name} placeholder="Survey Inventory" aria-invalid={!!errors.endpoints && !ep.name.trim()} onChange={(e) => setEp(i, { name: e.target.value })} /></td>
                      <td className="p-1.5"><Select className="h-8 w-24 text-xs" aria-label="Method" value={ep.method} onChange={(e) => setEp(i, { method: e.target.value })}>{METHODS.map((m) => <option key={m}>{m}</option>)}</Select></td>
                      <td className="p-1.5"><Input className="h-8 font-mono text-[11px]" aria-label="Path" value={ep.path} placeholder="/surveys" aria-invalid={!!errors.endpoints && !ep.path.trim().startsWith("/")} onChange={(e) => setEp(i, { path: e.target.value })} /></td>
                      <td className="p-1.5"><Input className="h-8 w-24" type="number" min={100} aria-label="Timeout (ms)" value={ep.timeoutMs} onChange={(e) => setEp(i, { timeoutMs: e.target.value })} /></td>
                      <td className="p-1.5 text-center"><input type="checkbox" aria-label="Active" className="accent-[var(--primary)]" checked={ep.active} onChange={(e) => setEp(i, { active: e.target.checked })} /></td>
                      <td className="p-1.5 text-center"><button type="button" aria-label="Remove endpoint" disabled={f.endpoints.length === 1} className="text-[#c44242] disabled:opacity-30" onClick={() => set({ endpoints: f.endpoints.filter((_, j) => j !== i) })}><Icon name="fas fa-trash-alt" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {err(errors.endpoints)}
              <p className="mt-2 text-[11px] text-muted">Demand integrations may expose survey inventory, qualifications, quotas, feasibility and reconciliation. Supply integrations may expose survey availability, eligibility, respondent entry, outcomes and reporting.</p>
            </div>
          </Card>

          <Card>
            <CardHeader title="Technical Controls" description="Rate limiting, timeout and retry configuration" icon={<Icon name="fas fa-tachometer-alt" />} />
            <div className="grid gap-3 p-4 sm:grid-cols-3">
              {([["rpm", "Requests / Minute"], ["rph", "Requests / Hour"], ["timeoutMs", "Default Timeout (ms)"], ["retries", "Retry Count"], ["retryDelayMs", "Retry Delay (ms)"]] as const).map(([k, l]) => (
                <div key={k}><label htmlFor={`ai-${k}`} className={label}>{l}</label><Input id={`ai-${k}`} type="number" min={0} value={f[k]} aria-invalid={!!errors[k]} onChange={(e) => set({ [k]: e.target.value })} />{err(errors[k])}</div>
              ))}
              <div><label htmlFor="ai-strat" className={label}>Retry Strategy</label><Select id="ai-strat" value={f.retryStrategy} onChange={(e) => set({ retryStrategy: e.target.value })}>{RETRY_STRATEGIES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Webhook / Postback Configuration" description="Asynchronous partner notification settings" icon={<Icon name="fas fa-exchange-alt" />} />
            <div className="grid gap-3 p-4 sm:grid-cols-3">
              <div><label htmlFor="ai-wdir" className={label}>Webhook Direction</label><Select id="ai-wdir" value={f.webhookDirection} onChange={(e) => set({ webhookDirection: e.target.value })}>{WEBHOOK_DIRECTIONS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></div>
              <div><label htmlFor="ai-wevt" className={label}>Event Type</label><Select id="ai-wevt" value={f.webhookEvent} disabled={f.webhookDirection === "disabled"} onChange={(e) => set({ webhookEvent: e.target.value })}>{WEBHOOK_EVENT_TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></div>
              <div><label htmlFor="ai-wto" className={label}>Webhook Timeout (ms)</label><Input id="ai-wto" type="number" min={100} value={f.webhookTimeoutMs} disabled={f.webhookDirection === "disabled"} onChange={(e) => set({ webhookTimeoutMs: e.target.value })} /></div>
              <div className="sm:col-span-3"><label htmlFor="ai-wurl" className={label}>Webhook URL</label><Input id="ai-wurl" value={f.webhookUrl} placeholder="https://" disabled={f.webhookDirection === "disabled"} aria-invalid={!!errors.webhookUrl} onChange={(e) => set({ webhookUrl: e.target.value })} />{err(errors.webhookUrl)}</div>
            </div>
          </Card>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-20">
          <Card>
            <CardHeader title="Integration Control" description="Identity and ownership" icon={<Icon name="fas fa-id-badge" />} />
            <div className="space-y-3 p-4">
              <div><div className={label}>Integration ID</div><Input readOnly className="bg-[#f4f6f9]" value="Generated after save" /><p className="mt-1 text-[11px] text-muted">Example: {nextCode}</p></div>
              <div><label htmlFor="ai-owner" className={label}>Technical Owner<Req /></label>
                <Select id="ai-owner" value={f.ownerId} aria-invalid={!!errors.ownerId} onChange={(e) => set({ ownerId: e.target.value })}><option value="">Select Technical Owner</option>{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</Select>{err(errors.ownerId)}</div>
              <div><label htmlFor="ai-doc" className={label}>Integration Documentation</label><Input id="ai-doc" value={f.documentationUrl} placeholder="https://" aria-invalid={!!errors.documentationUrl} onChange={(e) => set({ documentationUrl: e.target.value })} />{err(errors.documentationUrl)}</div>
            </div>
          </Card>
          <Card>
            <CardHeader title="Configuration Readiness" description="Required setup information" icon={<Icon name="fas fa-tasks" />} />
            <div className="p-4">
              <ul className="space-y-1.5 text-xs">{checks.map(([l, ok]) => <li key={l} className={cn(ok ? "text-[#17815b]" : "text-[#657087]")}><Icon name={ok ? "fas fa-check-circle" : "far fa-circle"} className="mr-1.5" />{l}</li>)}</ul>
              <div className="mt-3 flex items-center justify-between text-[11px] font-semibold"><span>Setup Completion</span><span>{pct}%</span></div>
              <div className="mt-1 h-2 rounded-full bg-[#eef1f5]"><div className="h-full rounded-full bg-[#2a9d88] transition-all" style={{ width: `${pct}%` }} /></div>
            </div>
          </Card>
          <Card>
            <CardHeader title="Mapping Readiness" description="HBG standardized data model" icon={<Icon name="fas fa-exchange-alt" />} />
            <div className="p-4">
              <ul className="space-y-1.5 text-xs">{MAPPING_AREAS.map(([l]) => <li key={l} className="flex justify-between"><span>{l}</span><span className="text-[11px] text-[#b7791f]">Not Configured</span></li>)}</ul>
              <p className="mt-3 text-[11px] text-muted">Partner mappings can be configured after the integration record is created.</p>
            </div>
          </Card>
          <Card>
            <CardHeader title="Production Activation" description="Go-live governance" icon={<Icon name="fas fa-rocket" />} />
            <div className="p-4">
              <ul className="space-y-1.5 text-xs text-[#657087]">{ACTIVATION_STEPS.map((s) => <li key={s}><Icon name="far fa-circle" className="mr-1.5" />{s}</li>)}</ul>
              <p className="mt-3 text-[11px] text-muted">Production activation is a separate controlled workflow. Creating an integration does not automatically activate it.</p>
            </div>
          </Card>
        </aside>
      </div>

      <div className="sticky bottom-0 z-10 -mx-[15px] -mb-[15px] mt-[15px] flex flex-wrap items-center justify-between gap-2 border-t border-[#e5eaf0] bg-white/95 px-6 py-3.5 shadow-[0_-4px_12px_rgba(40,50,80,.04)]">
        <ButtonLink href="/integrations" variant="outline">Cancel</ButtonLink>
        <div className="flex gap-2">
          <Button className="inline-flex items-center justify-center whitespace-nowrap border-transparent text-xs font-normal leading-[18px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-65 [&_i]:pr-[5px] [&_svg]:mr-[5px] [&_svg]:size-3.5 [&_svg]:shrink-0 rounded-[7px] border-0 bg-[linear-gradient(180deg,#ffd84d,#d9a800)] text-[#1f2d3d] shadow-[0_10px_30px_-8px_rgba(245,197,24,.6)] cursor-pointer px-4 py-2" type="submit" name="mode" value="draft" variant="light" disabled={pending}><Icon name="far fa-save" className="mr-1" />Save Draft</Button>
          <Button type="submit" name="mode" value="create" disabled={pending}><Icon name="fas fa-check" className="mr-1" />{pending ? "Saving..." : "Create Integration"}</Button>
        </div>
      </div>

      {created && (
        <SuccessDialog title={created.draft ? "Draft saved" : "Integration created"}
          actions={<>
            <Button type="button" variant="light" onClick={() => { setCreated(null); router.refresh(); }}>Add Another</Button>
            <ButtonLink href="/integrations">Integration List</ButtonLink>
          </>}>
          <p className="text-xs"><b>{f.name}</b> was saved as <b>{created.code}</b>{created.draft ? " (Draft)" : ""}. Set up mappings, credentials and webhooks next; activation stays a separate step in <Link href="/admin/api-settings" className="font-semibold text-primary">API Settings</Link>.</p>
        </SuccessDialog>
      )}
    </form>
  );
}
