"use client";

/* Interactive parts of supplier-api-configuration.php: integration switcher with the Add / Edit
   Integration modals, credential rotation, endpoint tests, IP whitelist, the lifecycle test and
   the paged change log. */

import { useActionState, useEffect, useState, useTransition } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { Field } from "@/components/form-kit";
import { Input, Select } from "@/components/ui/form";
import { StatusBadge } from "@/components/ui/badge";
import { Table } from "@/components/ui/table";
import { SecretResult, Warning } from "@/components/credential-ui";
import { pageNumbers } from "@/components/pagination";
import { cn } from "@/lib/utils";
import {
  addEndpoint, addIntegration, addSupplierIp, createSupplierCredential, removeSupplierIp, rotateSupplierCredential, runIntegrationTest, testEndpoint, updateIntegration,
  type IpEntry, type SecretState, type TestResult,
} from "./actions";

type Opt = { value: string; label: string };
const STATUS_TONE: Record<string, "success" | "warning" | "danger" | "neutral"> = { active: "success", testing: "warning", setup: "warning", uat: "warning", ready: "success", suspended: "danger", inactive: "neutral" };
const label = (s: string) => (s === "uat" ? "UAT" : s.charAt(0).toUpperCase() + s.slice(1));

/* .test-result (green) or its failed variant */
function TestResultBox({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <div role="status" className={cn("mt-3 rounded-[7px] border px-3.5 py-3 text-[11px]",
      ok ? "border-[#caead9] bg-[#f0faf5] text-[#32714f]" : "border-[#f3c7cc] bg-[#fff4f5] text-[#a3303d]")}>
      <Icon name={ok ? "fas fa-check-circle" : "fas fa-times-circle"} className="mr-1" />{children}
    </div>
  );
}

function useToastState(state: { ok?: boolean; error?: string } | undefined, done: string, after: () => void) {
  useEffect(() => {
    if (state?.ok) { toast.success(done); after(); }
    else if (state?.error) toast.error(state.error);
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
}

/* ---------------- Integration switcher + Add / Edit Integration ---------------- */

export type IntegrationInfo = { id: number; name: string; apiVersion: string; status: string; baseUrl: string; ownerId: string; environment: string };

export function IntegrationSwitcher({ supplierId, options, current, owners, canWrite }: {
  supplierId: number; options: Opt[]; current: IntegrationInfo | null; owners: Opt[]; canWrite: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [modal, setModal] = useState<"add" | "edit" | null>(null);
  const close = () => setModal(null);
  const [addState, addAction, adding] = useActionState(addIntegration.bind(null, supplierId), undefined);
  const [editState, editAction, saving] = useActionState(updateIntegration.bind(null, current?.id ?? 0), undefined);
  useToastState(addState, "Integration created", () => { close(); if (addState?.id) router.replace(`${pathname}?int=${addState.id}`, { scroll: false }); });
  useToastState(editState, "Integration saved", close);
  const err = (s: typeof addState, k: string) => s?.fieldErrors?.[k];

  return (
    <div className="mb-[10px] rounded-[6px] bg-white p-4 shadow-card">
      <div className="grid grid-cols-1 items-end gap-x-[15px] gap-y-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <label htmlFor="integrationSelector" className="mb-1.5 block text-[10px] font-bold uppercase tracking-[.45px] text-[#8c94a6]">Selected Integration</label>
          {options.length ? (
            <Select id="integrationSelector" value={current ? String(current.id) : ""} className="custom-select"
              onChange={(e) => router.replace(`${pathname}?int=${e.target.value}`, { scroll: false })}>
              {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Select>
          ) : <p className="text-xs text-[#8f97a9]">No integrations configured for this supplier yet.</p>}
        </div>
        <div className="lg:col-span-3">
          <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[.45px] text-[#8c94a6]">Environment</div>
          <span className="inline-flex rounded-[20px] bg-[#eef3f9] px-2 py-1 text-[10px] font-semibold text-[#657087]">{current ? label(current.environment) : "—"}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1 lg:col-span-4 lg:justify-end">
          {current && <StatusBadge value={current.status} label={label(current.status)} tone={STATUS_TONE[current.status] ?? "neutral"} />}
          {canWrite && current && <Button variant="light" size="sm" className="ml-1" onClick={() => setModal("edit")}><Icon name="far fa-edit" /> Edit</Button>}
          {canWrite && <Button size="sm" className="ml-1" onClick={() => setModal("add")}><Icon name="fas fa-plus" /> Add Integration</Button>}
        </div>
      </div>

      <Modal open={modal === "add"} onClose={close} size="lg" centered
        title={<span>Add Supplier Integration<small className="block text-xs font-normal text-[#6c757d]">Create another technical integration for this supplier.</small></span>}
        footer={<>
          <Button variant="light" size="sm" onClick={close}>Cancel</Button>
          <Button size="sm" type="submit" form="addIntegrationForm" disabled={adding}>{adding && <Icon name="fas fa-spinner fa-spin" />}Create Integration</Button>
        </>}>
        <form id="addIntegrationForm" action={addAction} className="grid grid-cols-1 gap-[15px] md:grid-cols-12">
          <Field className="md:col-span-6" name="name" label="Integration Name" required error={err(addState, "name")}>
            <Input id="name" name="name" placeholder="e.g. Panel Network Supply API v2" required />
          </Field>
          <Field className="md:col-span-3" name="apiVersion" label="API Version" required error={err(addState, "apiVersion")}>
            <Input id="apiVersion" name="apiVersion" placeholder="v2" required />
          </Field>
          <Field className="md:col-span-3" name="environment" label="Environment" required>
            <Select id="environment" name="environment" className="custom-select"><option value="sandbox">Sandbox</option><option value="production">Production</option></Select>
          </Field>
          <Field className="md:col-span-6" name="baseUrl" label="Base URL" required error={err(addState, "baseUrl")}>
            <Input id="baseUrl" name="baseUrl" type="url" placeholder="https://api.supplier.com/v2" required />
          </Field>
          <Field className="md:col-span-3" name="authType" label="Authentication">
            <Select id="authType" name="authType" className="custom-select">
              {["API Key", "Bearer Token", "OAuth 2.0", "Basic Auth", "Signature", "Certificate"].map((a) => <option key={a}>{a}</option>)}
            </Select>
          </Field>
          <Field className="md:col-span-3" name="status" label="Status">
            <Select id="status" name="status" className="custom-select">
              <option value="setup">Setup</option><option value="testing">Testing</option><option value="uat">UAT</option><option value="ready">Ready</option>
            </Select>
          </Field>
          <Warning icon="fas fa-shield-alt" className="mb-0 mt-4 md:col-span-12">
            Creating an integration does not automatically activate it for production. Testing, UAT/certification and controlled production activation should be separate auditable actions.
          </Warning>
        </form>
      </Modal>

      {current && (
        <Modal open={modal === "edit"} onClose={close} size="lg" centered title="Edit Integration"
          footer={<>
            <Button variant="light" size="sm" onClick={close}>Cancel</Button>
            <Button size="sm" type="submit" form="editIntegrationForm" disabled={saving}><Icon name={saving ? "fas fa-spinner fa-spin" : "fas fa-save"} /> Save Changes</Button>
          </>}>
          <form id="editIntegrationForm" key={current.id} action={editAction} className="grid grid-cols-1 gap-[15px] md:grid-cols-12">
            <Field className="md:col-span-6" name="name" label="Integration Name" error={err(editState, "name")}>
              <Input id="edit-name" name="name" defaultValue={current.name} required />
            </Field>
            <Field className="md:col-span-3" name="apiVersion" label="API Version" error={err(editState, "apiVersion")}>
              <Input id="edit-apiVersion" name="apiVersion" defaultValue={current.apiVersion} required />
            </Field>
            <Field className="md:col-span-3" name="status" label="Status">
              <Select id="edit-status" name="status" defaultValue={["active", "testing", "inactive"].includes(current.status) ? current.status : "testing"} className="custom-select">
                <option value="active">Active</option><option value="testing">Testing</option><option value="inactive">Inactive</option>
              </Select>
            </Field>
            <Field className="md:col-span-8" name="baseUrl" label="Base URL" error={err(editState, "baseUrl")}>
              <Input id="edit-baseUrl" name="baseUrl" type="url" defaultValue={current.baseUrl} required />
            </Field>
            <Field className="md:col-span-4" name="ownerId" label="Technical Owner">
              <Select id="edit-ownerId" name="ownerId" defaultValue={current.ownerId} className="custom-select">
                <option value="">Not assigned</option>
                {owners.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            </Field>
          </form>
        </Modal>
      )}
    </div>
  );
}

/* ---------------- Authentication: Rotate ---------------- */

export function RotateButton({ credId }: { credId: number }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<SecretState>();
  const [confirm, setConfirm] = useState(false);
  const rotate = () => start(async () => {
    const r = await rotateSupplierCredential(credId);
    setConfirm(false);
    if (r?.error) toast.error(r.error); else setResult(r);
  });
  return (
    <>
      <Button variant="light" size="sm" onClick={() => setConfirm(true)}><Icon name="fas fa-sync-alt" /> Rotate</Button>
      <Modal open={confirm} onClose={() => setConfirm(false)} centered title="Rotate Credential"
        footer={<>
          <Button variant="light" size="sm" onClick={() => setConfirm(false)}>Cancel</Button>
          <Button size="sm" onClick={rotate} disabled={pending}>{pending && <Icon name="fas fa-spinner fa-spin" />}Rotate Credential</Button>
        </>}>
        <Warning className="mb-0">A new API key and secret will be issued and the current one stops working immediately. Share the new secret with the supplier before they send traffic.</Warning>
      </Modal>
      {result?.secret && <SecretResult keyValue={result.key} secret={result.secret} title="Credential Rotated" onClose={() => setResult(undefined)} />}
    </>
  );
}

export function GenerateKeyButton({ supplierId }: { supplierId: number }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [result, setResult] = useState<SecretState>();
  const generate = () => start(async () => {
    const r = await createSupplierCredential(supplierId);
    if (r?.error) toast.error(r.error); else setResult(r);
  });
  return (
    <>
      <Button size="sm" onClick={generate} disabled={pending}>{pending ? <Icon name="fas fa-spinner fa-spin" /> : <Icon name="fas fa-key" />} Generate API Key</Button>
      {result?.secret && <SecretResult keyValue={result.key} secret={result.secret} title="API Key Generated" onClose={() => { setResult(undefined); router.refresh(); }} />}
    </>
  );
}

/* .credential-field with the lock button: the stored secret is never shown */
export function SecretField() {
  return (
    <div>
      <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[.45px] text-[#8c94a6]">Secret</div>
      <div className="flex min-h-9 items-center overflow-hidden rounded-[7px] border border-[#e1e7ed] bg-[#f8fafc]">
        <div className="min-w-0 flex-1 truncate px-3 text-xs text-[#39435d]">Stored in secure secret manager</div>
        <button type="button" title="Secret unavailable" aria-label="Secret unavailable" onClick={() => toast.info("Secrets are only shown once, when generated or rotated.")}
          className="h-9 w-[39px] flex-none border-l border-[#e1e7ed] bg-white text-xs text-[#737d91] hover:text-primary"><Icon name="fas fa-lock" /></button>
      </div>
    </div>
  );
}

/* ---------------- API Endpoints ---------------- */

export type EndpointRow = { id: number; name: string; method: string; path: string; timeout: number; limit: number; lastCall: string; p95: string; status: string };
const METHOD = { GET: "text-[#1677ff]", POST: "text-[#19a963]", PUT: "text-[#e09a13]" } as Record<string, string>;

export function AddEndpointButton({ intId }: { intId: number }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(addEndpoint.bind(null, intId), undefined);
  useToastState(state, "Endpoint added", () => setOpen(false));
  const err = (k: string) => state?.fieldErrors?.[k];
  return (
    <>
      <Button variant="light" size="sm" onClick={() => setOpen(true)}><Icon name="fas fa-plus" /> Add Endpoint</Button>
      <Modal open={open} onClose={() => setOpen(false)} centered title="Add API Endpoint"
        footer={<>
          <Button variant="light" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
          <Button size="sm" type="submit" form="endpointForm" disabled={pending}>Add Endpoint</Button>
        </>}>
        <form id="endpointForm" action={action} className="grid grid-cols-12 gap-[15px]">
          <Field className="col-span-12" name="name" label="Endpoint Name" required error={err("name")}><Input id="ep-name" name="name" placeholder="e.g. Feasibility" required /></Field>
          <Field className="col-span-4" name="method" label="Method">
            <Select id="ep-method" name="method" className="custom-select"><option>GET</option><option>POST</option><option>PUT</option></Select>
          </Field>
          <Field className="col-span-8" name="path" label="Path" required error={err("path")}><Input id="ep-path" name="path" placeholder="/feasibility" required /></Field>
          <Field className="col-span-6" name="timeoutSec" label="Timeout (seconds)" error={err("timeoutSec")}><Input id="ep-timeout" name="timeoutSec" type="number" min={1} defaultValue={5} /></Field>
          <Field className="col-span-6" name="rateLimitPerMin" label="Rate Limit / Minute" error={err("rateLimitPerMin")}><Input id="ep-limit" name="rateLimitPerMin" type="number" min={1} defaultValue={500} /></Field>
        </form>
      </Modal>
    </>
  );
}

export function EndpointsTable({ rows }: { rows: EndpointRow[] }) {
  const [busy, setBusy] = useState<number | null>(null);
  const [result, setResult] = useState<{ name: string; r: TestResult } | null>(null);
  const test = async (row: EndpointRow) => {
    setBusy(row.id);
    const r = await testEndpoint(row.id);
    setBusy(null);
    if ("error" in r) toast.error(r.error); else setResult({ name: row.name, r });
  };
  return (
    <>
      <div className="overflow-x-auto">
        <Table>
          <thead><tr><th>Endpoint</th><th>Method</th><th>Path</th><th>Timeout</th><th>Rate Limit</th><th>Last Call</th><th>P95</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={9} className="text-center">No endpoints configured.</td></tr>}
            {rows.map((e) => (
              <tr key={e.id}>
                <td>{e.name}</td>
                <td><span className={cn("text-[10px] font-bold", METHOD[e.method])}>{e.method}</span></td>
                <td><span className="font-mono text-[11px]">{e.path}</span></td>
                <td>{e.timeout} sec</td><td>{e.limit.toLocaleString("en-US")}/min</td><td>{e.lastCall}</td><td>{e.p95}</td>
                <td><StatusBadge value={e.status} tone={STATUS_TONE[e.status] ?? "neutral"} /></td>
                <td>
                  <Button variant="light" size="sm" onClick={() => test(e)} disabled={busy === e.id} aria-label={`Test ${e.name}`}>
                    {busy === e.id ? <Icon name="fas fa-circle-notch fa-spin" className="pr-0" /> : "Test"}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
      {result && "ok" in result.r && (
        <div className="px-4 pb-4">
          <TestResultBox ok={result.r.ok}>
            <strong>{result.name}</strong> {result.r.ok ? "responded successfully" : "test failed"}: {result.r.message}{result.r.ms != null && <> • {result.r.ms} ms</>}
          </TestResultBox>
        </div>
      )}
    </>
  );
}

/* ---------------- IP Whitelist ---------------- */

export function AddIpButton({ supplierId }: { supplierId: number }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(addSupplierIp.bind(null, supplierId), undefined);
  useToastState(state, "IP added to the whitelist", () => setOpen(false));
  return (
    <>
      <Button variant="light" size="sm" onClick={() => setOpen(true)}><Icon name="fas fa-plus" /> Add IP</Button>
      <Modal open={open} onClose={() => setOpen(false)} centered title="Add Whitelisted IP"
        footer={<>
          <Button variant="light" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
          <Button size="sm" type="submit" form="ipForm" disabled={pending}>Add IP</Button>
        </>}>
        <form id="ipForm" key={state?.values ? "retry" : "new"} action={action}>
          <Field className="mb-3" name="ip" label="IP Address" required error={state?.fieldErrors?.ip}>
            <Input id="newIp" name="ip" placeholder="203.0.113.10" defaultValue={state?.values?.ip} required />
          </Field>
          <Field className="mb-3" name="description" label="Description">
            <Input id="newIpDescription" name="description" placeholder="Production Gateway" defaultValue={state?.values?.description} />
          </Field>
        </form>
      </Modal>
    </>
  );
}

export function IpList({ supplierId, ips, canWrite }: { supplierId: number; ips: IpEntry[]; canWrite: boolean }) {
  const [pending, start] = useTransition();
  if (!ips.length) return <p className="text-xs text-[#8f97a9]">No IP addresses are whitelisted. API access is not restricted by IP.</p>;
  return (
    <ul>
      {ips.map((x) => (
        <li key={x.ip} className="flex items-center justify-between border-b border-[#f0f2f5] py-[11px] last:border-b-0">
          <div>
            <div className="text-xs font-semibold text-[#3f4962]">{x.ip}</div>
            <div className="mt-0.5 text-[10px] text-[#9aa2b2]">{x.description} • Active</div>
          </div>
          {canWrite && (
            <button type="button" disabled={pending} aria-label={`Remove ${x.ip}`} title="Remove"
              onClick={() => start(async () => { await removeSupplierIp(supplierId, x.ip); toast.success(`${x.ip} removed`); })}
              className="inline-flex size-[29px] items-center justify-center rounded-[5px] border border-[#e1e3e7] bg-white hover:bg-[#f7f9fc] disabled:opacity-50">
              <Image src="/img/delete.png" alt="" width={12} height={12} className="w-3" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

/* ---------------- Testing & Production Lifecycle ---------------- */

const STEPS = [["sandbox", "Sandbox"], ["integration_test", "Integration Test"], ["uat", "UAT"], ["certification", "Certification"], ["production", "Production"]] as const;

export function LifecycleCard({ intId, stage, last, canWrite }: { intId: number; stage: string; last: { ok: boolean; message: string; at: string } | null; canWrite: boolean }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState(last);
  const run = () => start(async () => {
    const r = await runIntegrationTest(intId);
    if ("error" in r) toast.error(r.error); else setResult({ ok: r.ok, message: r.message, at: "just now" });
  });
  const current = Math.max(0, STEPS.findIndex(([k]) => k === stage));
  return (
    <Card className="mb-[10px]">
      <CardHeader icon={<Icon name="fas fa-vial" />} iconTone="green" title="Testing & Production Lifecycle" description="Sandbox, UAT, certification and production readiness"
        actions={canWrite && <Button size="sm" onClick={run} disabled={pending}><Icon name={pending ? "fas fa-circle-notch fa-spin" : "fas fa-play"} /> {pending ? "Testing..." : "Run Integration Test"}</Button>} />
      <div className="p-5">
        {/* .deployment-flow */}
        <ol className="grid grid-cols-5 gap-2">
          {STEPS.map(([k, name], i) => {
            const done = i < current;
            const now = i === current;
            return (
              <li key={k} aria-current={now ? "step" : undefined}
                className={cn("rounded-[7px] border px-2 py-3 text-center", done ? "border-[#caead9] bg-[#f0faf5]" : now ? "border-[#bdd6fb] bg-[#f0f6ff]" : "border-[#e3e8ef] bg-[#fafbfd]")}>
                <span className={cn("mx-auto mb-1.5 flex size-7 items-center justify-center rounded-full text-[10px]", done ? "bg-[#19a963] text-white" : now ? "bg-[#1677ff] text-white" : "bg-[#e9edf3] text-[#7f8899]")}>
                  <Icon name={done ? "fas fa-check" : now && k === "production" ? "fas fa-rocket" : now ? "fas fa-hourglass-half" : "far fa-circle"} />
                </span>
                <span className="text-[9px] font-bold text-[#657087]">{name}</span>
              </li>
            );
          })}
        </ol>
        {result && (
          <TestResultBox ok={result.ok}>Integration test {result.ok ? "completed" : "failed"} ({result.at}): <strong>{result.message.replace(/^failed: /, "")}</strong></TestResultBox>
        )}
      </div>
    </Card>
  );
}

/* ---------------- Integration Change Log (5 per page) ---------------- */

export type ChangeRow = { id: number; at: string; change: string; entity: string; previous: string; next: string; by: string; correlation: string };

export function ChangeLog({ rows }: { rows: ChangeRow[] }) {
  const [page, setPage] = useState(1);
  const per = 5;
  const pages = Math.max(1, Math.ceil(rows.length / per));
  const shown = rows.slice((page - 1) * per, page * per);
  const btn = "inline-flex h-[30px] min-w-[30px] items-center justify-center rounded-[6px] border border-[#e3e7ee] bg-white px-2 text-[11px] text-[#5d6578] hover:bg-[#f7f9fc] disabled:opacity-50";
  return (
    <>
      <div className="overflow-x-auto">
        <Table>
          <thead><tr><th>Date / Time</th><th>Change</th><th>Entity</th><th>Previous</th><th>New</th><th>Changed By</th><th>Correlation ID</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={7} className="text-center">No configuration changes recorded.</td></tr>}
            {shown.map((r) => (
              <tr key={r.id}><td>{r.at}</td><td>{r.change}</td><td>{r.entity}</td><td>{r.previous}</td><td>{r.next}</td><td>{r.by}</td><td>{r.correlation}</td></tr>
            ))}
          </tbody>
        </Table>
      </div>
      {rows.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[11px] text-[#6c757d]">
          <span>Showing {(page - 1) * per + 1} to {Math.min(page * per, rows.length)} of {rows.length} changes</span>
          <div className="flex gap-1">
            <button type="button" className={btn} disabled={page === 1} onClick={() => setPage(page - 1)} aria-label="Previous"><Icon name="fas fa-chevron-left" /></button>
            {pageNumbers(page, pages).map((n, i) => n === "…" ? <span key={i} className="px-1">…</span> : (
              <button key={i} type="button" onClick={() => setPage(n)} aria-current={n === page ? "page" : undefined}
                className={cn(btn, n === page && "border-primary bg-primary text-white hover:bg-primary")}>{n}</button>
            ))}
            <button type="button" className={btn} disabled={page === pages} onClick={() => setPage(page + 1)} aria-label="Next"><Icon name="fas fa-chevron-right" /></button>
          </div>
        </div>
      )}
    </>
  );
}
