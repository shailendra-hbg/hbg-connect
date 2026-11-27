"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { FieldNote, Input, Label, Select, Textarea } from "@/components/ui/form";
import { useFormSubmit } from "@/lib/use-form-submit";
import { WH_AUTH, WH_DIRECTIONS, WH_EVENTS, WH_STATUSES, WH_STRATEGIES } from "@/config/webhooks";
import { runSandboxTest, saveWebhookConfig } from "./actions";

export type WebhookRow = {
  id: number; ref: string; name: string; integrationId: number; direction: string; eventType: string; url: string; security: string; retries: number; retryStrategy: string;
  timeoutSec: number; status: string; credentialRef: string; effectiveDate: string; changeReason: string;
};
const iconBtn = "inline-grid size-[29px] place-items-center rounded-[5px] border border-[#e1e3e7] text-primary hover:bg-[#f8f9fa]";

/* Add Webhook / Edit: Configure event delivery and authentication references */
export function WebhookFormButton({ row, integrations }: { row?: WebhookRow; integrations: { id: number; name: string }[] }) {
  const [open, setOpen] = useState(false);
  const [dir, setDir] = useState(row?.direction ?? "");
  const router = useRouter();
  const { errors, onSubmit, pending } = useFormSubmit(saveWebhookConfig.bind(null, row?.id ?? null), () => { toast.success(row ? "Webhook updated" : "Webhook added"); setOpen(false); router.refresh(); });
  const f = (name: string, label: string, el: React.ReactNode, req = false, cls = "") => <div className={cls}><Label htmlFor={`wh-${name}`}>{label}{req && <span className="text-[#dc3545]"> *</span>}</Label>{el}<FieldNote error={errors?.[name]} /></div>;
  return (
    <>
      {row ? <button type="button" title="Edit" onClick={() => setOpen(true)} className={iconBtn}><Icon name="fas fa-pen" /></button>
        : <Button size="sm" onClick={() => setOpen(true)}><Icon name="fas fa-plus" className="mr-1" />Add Webhook</Button>}
      <Modal open={open} onClose={() => setOpen(false)} size="lg" icon={<Icon name="fas fa-link" />} title={<>{row ? `Edit Webhook • ${row.ref}` : "Add Webhook"}<div className="text-[11px] font-normal text-[#8d95a7]">Configure event delivery and authentication references</div></>}
        footer={<><Button type="button" variant="light" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" form={`whf-${row?.id ?? "new"}`} disabled={pending}>{pending ? "Saving…" : "Save Configuration"}</Button></>}>
        <form id={`whf-${row?.id ?? "new"}`} onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
          {f("name", "Webhook Name", <Input id="wh-name" name="name" defaultValue={row?.name} maxLength={120} />, true)}
          {f("integrationId", "Integration", <Select id="wh-integrationId" name="integrationId" defaultValue={row?.integrationId ?? ""}><option value="">Select Integration</option>{integrations.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}</Select>, true)}
          {f("direction", "Direction", <Select id="wh-direction" name="direction" value={dir} onChange={(e) => setDir(e.target.value)}><option value="">Select Direction</option>{WH_DIRECTIONS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}</Select>, true)}
          {f("eventType", "Event Type", <Select id="wh-eventType" name="eventType" defaultValue={row?.eventType ?? ""}><option value="">Select Event</option>{WH_EVENTS.map((e) => <option key={e}>{e}</option>)}</Select>, true)}
          {f("status", "Status", <Select id="wh-status" name="status" defaultValue={row?.status ?? "testing"}>{WH_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</Select>)}
          {f("security", "Authentication Type", <Select id="wh-security" name="security" defaultValue={row?.security ?? WH_AUTH[0][1]}>{WH_AUTH.map(([l, v]) => <option key={v} value={v}>{l}</option>)}</Select>)}
          {f("url", "Webhook URL", <><Input id="wh-url" name="url" type="url" defaultValue={row?.url} placeholder="https://" /><p className="mt-1 text-[11px] text-[#8d95a7]">For incoming webhooks, this is the HBG receiver URL. For outgoing webhooks, this is the partner destination.</p></>, true, "sm:col-span-2")}
          {f("credentialRef", "Credential Reference", <Input id="wh-credentialRef" name="credentialRef" defaultValue={row?.credentialRef} placeholder="vault://webhooks/partner/signing-key" />, false, "sm:col-span-2")}
          {f("retries", "Max Retry Attempts", <Input id="wh-retries" name="retries" type="number" min={0} max={10} defaultValue={row?.retries ?? 3} disabled={dir === "incoming"} />)}
          {f("retryStrategy", "Retry Strategy", <Select id="wh-retryStrategy" name="retryStrategy" defaultValue={row?.retryStrategy ?? "exponential"} disabled={dir === "incoming"}>{WH_STRATEGIES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</Select>)}
          {f("timeoutSec", "Timeout (Seconds)", <Input id="wh-timeoutSec" name="timeoutSec" type="number" min={1} max={60} defaultValue={row?.timeoutSec ?? 10} />)}
          {f("effectiveDate", "Effective Date", <Input id="wh-effectiveDate" name="effectiveDate" type="date" defaultValue={row?.effectiveDate} />)}
          {f("changeReason", "Change Reason", <Textarea id="wh-changeReason" name="changeReason" rows={2} maxLength={300} defaultValue="" />, !!row, "sm:col-span-2")}
        </form>
        <p className="mt-3 rounded-md bg-[#fff8e6] p-2 text-[11px] text-[#8a6d1f]"><Icon name="fas fa-shield-alt" className="mr-1" />Store only credential references. Authentication tokens, keys, salts and signing secrets must remain in an approved secret-management service. Destination URLs must be validated server-side against approved hosts to prevent unsafe outbound requests.</p>
      </Modal>
    </>
  );
}

/* Test Webhook: Sandbox validation (no HTTP request is sent) */
export function TestWebhookButton({ row }: { row: WebhookRow }) {
  const [open, setOpen] = useState(false);
  const [event, setEvent] = useState(row.eventType);
  const [res, setRes] = useState<Awaited<ReturnType<typeof runSandboxTest>> | null>(null);
  const [pending, start] = useTransition();
  const payload = { webhook_id: row.ref, event_type: event, direction: row.direction, correlation_id: "COR-TEST01", respondent_id: "RSP-•••••", status: event === "Survey Outcome" ? "complete" : "updated", signature: row.security === "HMAC-SHA256 signature" ? "sha256=••••••••" : undefined, test: true };
  return (
    <>
      <button type="button" title="Test" onClick={() => { setRes(null); setOpen(true); }} className={iconBtn}><Icon name="fas fa-vial" /></button>
      <Modal open={open} onClose={() => setOpen(false)} icon={<Icon name="fas fa-vial" />} title={<>Test Webhook<div className="text-[11px] font-normal text-[#8d95a7]">Sandbox validation</div></>}
        footer={<><Button type="button" variant="light" onClick={() => setOpen(false)}>Close</Button><Button type="button" disabled={pending} onClick={() => start(async () => setRes(await runSandboxTest(row.id, event)))}><Icon name="fas fa-play" className="mr-1" />{pending ? "Running…" : "Run Sandbox Test"}</Button></>}>
        <p className="mb-3 rounded-md bg-[#f3f5fb] p-2 text-[11px] text-[#657087]"><Icon name="fas fa-info-circle" className="mr-1" />Tests should run through an authorized backend sandbox service. This check validates the configuration and does not send any HTTP request.</p>
        <Label htmlFor="wh-test-event">Test Event</Label>
        <Select id="wh-test-event" value={event} onChange={(e) => { setEvent(e.target.value); setRes(null); }}>{WH_EVENTS.map((e) => <option key={e}>{e}</option>)}</Select>
        <div className="mt-3 text-[11px] text-[#8d95a7]">Test Payload Preview</div>
        <pre className="mt-1 overflow-x-auto rounded-md bg-[#1f2537] p-3 text-[11px] text-[#d5dbea]">{JSON.stringify(payload, null, 2)}</pre>
        {res && ("error" in res ? <p className="mt-3 text-xs text-[#d9534f]">{res.error}</p> : (
          <ul className="mt-3 grid gap-1 text-xs">
            <li className={`font-semibold ${res.ok ? "text-[#17815b]" : "text-[#d9534f]"}`}>{res.ok ? "Sandbox test passed" : "Sandbox test found problems"}</li>
            {res.checks.map((c) => <li key={c.label} className={c.pass ? "text-[#17815b]" : "text-[#d9534f]"}><Icon name={c.pass ? "fas fa-check-circle" : "fas fa-times-circle"} className="mr-1" />{c.label}</li>)}
          </ul>
        ))}
      </Modal>
    </>
  );
}

export type DeliveryDetail = { ref: string; webhook: string; whRef: string; direction: string; event: string; rawEvent: string; url: string; at: string; code: number | null; latency: number | null; retry: number; maxRetry: number; result: string; correlation: string; attempt: number };

/* Webhook Delivery Details */
export function DeliveryDetailButton({ d }: { d: DeliveryDetail }) {
  const [open, setOpen] = useState(false);
  const item = (k: string, v: React.ReactNode) => <div><div className="text-[11px] text-[#8d95a7]">{k}</div><div className="font-semibold text-primary">{v}</div></div>;
  return (
    <>
      <button type="button" title="View Details" onClick={() => setOpen(true)} className={iconBtn}><Icon name="far fa-eye" /></button>
      <Modal open={open} onClose={() => setOpen(false)} size="lg" icon={<Icon name="fas fa-paper-plane" />} title={<>Webhook Delivery Details<div className="text-[11px] font-normal text-[#8d95a7]">Delivery reference {d.ref}</div></>}
        footer={<Button type="button" variant="light" onClick={() => setOpen(false)}>Close</Button>}>
        <div className="grid gap-3 text-xs sm:grid-cols-3">
          {item("Webhook", <>{d.webhook} <span className="text-[11px] text-[#8d95a7]">{d.whRef}</span></>)}{item("Direction", <span className="capitalize">{d.direction}</span>)}{item("Event", d.event)}
          {item("HTTP Code", d.code ?? "—")}{item("Latency", d.latency == null ? "—" : `${d.latency.toLocaleString("en-US")} ms`)}{item("Retry", `${d.retry} / ${d.maxRetry}`)}
          {item("Result", d.result)}{item("Correlation ID", <span className="font-mono">{d.correlation}</span>)}{item("Attempt", `ATT-${String(d.attempt).padStart(3, "0")}`)}
        </div>
        <div className="mt-3 text-[11px] text-[#8d95a7]">Sanitized Delivery Metadata</div>
        <pre className="mt-1 overflow-x-auto rounded-md bg-[#1f2537] p-3 text-[11px] text-[#d5dbea]">{JSON.stringify({ delivery_id: d.ref, webhook_id: d.whRef, event: d.rawEvent, attempted_at: d.at, destination: d.url, http_status: d.code, latency_ms: d.latency, attempt: d.attempt, correlation_id: d.correlation, headers: { "x-hbg-signature": "••••••••", "idempotency-key": `${d.correlation}-${d.whRef}` }, payload: "[masked]" }, null, 2)}</pre>
        <p className="mt-3 rounded-md bg-[#fff8e6] p-2 text-[11px] text-[#8a6d1f]"><Icon name="fas fa-shield-alt" className="mr-1" />Request/response payloads and authentication material must be masked. Store delivery attempts independently from business transactions.</p>
      </Modal>
    </>
  );
}
