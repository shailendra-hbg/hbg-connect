"use client";

/* api-settings.php: summary cards and the Integration Settings tabs (Integrations · Credentials · IP Allowlist ·
   Webhooks · Defaults), with the Integration, Credential, Add IP Range and Webhook modals. */

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Switch, Textarea } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { StatCard } from "@/components/stat-card";
import { API_DEFAULTS, AUTH_TYPES, CRED_TYPES, INT_STATUS, INT_STATUS_VALUES, ON_LIMIT, WEBHOOK_EVENTS, WEBHOOK_SECURITY, credState, retrySchedule, wideRange } from "@/config/api-settings";
import { cn } from "@/lib/utils";
import { addCredential, decideIp, requestIp, revokeCredential, saveApiDefaults, saveIntegration, saveWebhook, sendTestEvent, testConnection } from "./actions";

type Endpoint = { id: number; name: string; method: string; path: string; timeoutMs: number; rateLimit: number; active: boolean };
type Int = {
  id: number; code: string; name: string; partner: string; type: string; environment: string; apiVersion: string; authType: string; baseUrl: string; sandboxBaseUrl: string; status: string;
  ownerId: number | null; uat: string; useDefaults: boolean; rpm: number; rph: number; timeoutMs: number; onLimit: string; retries: number; firstRetry: number; backoff: number; maxDelay: number;
  lastTest: string; lastTestAt: string | null; endpoints: Endpoint[];
};
type Cred = { id: number; integrationId: number | null; label: string; type: string; environment: string; last4: string; created: string; expires: string; status: string; lastUsed: string | null; revokedReason: string };
type Ip = { id: number; integrationId: number; environment: string; cidr: string; label: string; reason: string; status: string; requestedBy: number | null; by: string; approvedBy: string; approvedAt: string | null; added: string };
type Hook = { id: number; integrationId: number; url: string; security: string; retries: number; firstRetry: number; timeoutMs: number; events: string[]; active: boolean; sent: number; failed: number; last: string | null; recent: { at: string; event: string; code: number | null; tries: number; status: string }[] };
type Log = { integrationId?: number; at: string; by: string; text: string };
type Can = { integration: boolean; credential: boolean; settings: boolean };
type Res = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; message?: string };

const INT_TONE: Record<string, string> = { active: "live", paused: "paused", testing: "testing", disabled: "archived" };
const CRED_TONE: Record<string, string> = { Active: "live", Expiring: "paused", Expired: "closed", "Rotation due": "paused", Revoked: "archived" };
const IP_TONE: Record<string, string> = { active: "live", pending: "testing", rejected: "closed", disabled: "archived" };
const day = (s: string) => (s ? new Date(`${s}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");
const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—");
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const label = "mb-1.5 block text-[12px] font-semibold text-heading";
const err = (m?: string) => m && <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{m}</p>;
const btn = "inline-flex items-center rounded-[7px] border border-[#dce3eb] bg-white px-3 py-1 text-xs text-[#657087] hover:text-primary";
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);

export function ApiSettingsView({ integrations, credentials, ips, webhooks, people, defaults, logs, defaultLogs, today, meId, isAdmin, can }: {
  integrations: Int[]; credentials: Cred[]; ips: Ip[]; webhooks: Hook[]; people: { id: number; name: string }[]; defaults: Record<string, string>; logs: Log[]; defaultLogs: Log[];
  today: string; meId: number; isAdmin: boolean; can: Can;
}) {
  const router = useRouter();
  const [tab, setTab] = useState("integrations");
  const [q, setQ] = useState("");
  const [dir, setDir] = useState("");
  const [env, setEnv] = useState("");
  const [openInt, setOpenInt] = useState<Int | null>(null);
  const [credModal, setCredModal] = useState<{ integrationId?: number } | null>(null);
  const [revoke, setRevoke] = useState<Cred | null>(null);
  const [ipModal, setIpModal] = useState(false);
  const [ipDecide, setIpDecide] = useState<{ ip: Ip; decision: "reject" | "disable" } | null>(null);
  const [hook, setHook] = useState<Hook | null>(null);
  const [defs, setDefs] = useState(defaults);
  const [defReason, setDefReason] = useState("");
  const [defErr, setDefErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const refresh = () => router.refresh();
  const intOf = (id: number | null) => integrations.find((i) => i.id === id);
  const warn = Number(defaults.api_warn_days), rotate = Number(defaults.api_rotate_days);
  const stateOf = (c: Cred) => credState(c, today, warn, rotate);
  const needsAction = (c: Cred) => ["Expiring", "Expired", "Rotation due"].includes(stateOf(c)) && intOf(c.integrationId)?.status !== "disabled";
  const failing = (h: Hook) => h.active && pct(h.failed, h.sent) >= 5;
  const term = q.trim().toLowerCase();
  const match = (i: Int | undefined, e: string, text: string) => !!i && (!dir || i.type === dir) && (!env || e === env) && (!term || `${i.name} ${i.code} ${i.partner} ${text}`.toLowerCase().includes(term));
  const live = integrations.filter((i) => i.status === "active");
  const pending = ips.filter((r) => r.status === "pending");
  const noIp = live.filter((i) => i.type === "supply" && !ips.some((r) => r.integrationId === i.id && r.status === "active" && r.environment === "production"));
  const act = credentials.filter(needsAction), expired = act.filter((c) => stateOf(c) === "Expired").length;
  const run = async (fn: () => Promise<Res>, okMsg: string) => {
    setBusy(true);
    const r = await fn();
    setBusy(false);
    if (!r.ok) { toast.error(r.error ?? "Could not save."); return r; }
    toast.success(r.message ? `${okMsg} ${r.message}` : okMsg);
    refresh();
    return r;
  };
  const csv = () => {
    const cell = (x: unknown) => { const s = String(x ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const rows = [["Integration", "Code", "Partner", "Direction", "Version", "Authentication", "Base URL", "Status", "Requests per minute", "Timeout (ms)", "Active Credentials", "Allowed IPs", "Webhooks"],
      ...integrations.map((i) => [i.name, i.code, i.partner, cap(i.type), i.apiVersion, i.authType, i.baseUrl, INT_STATUS[i.status] ?? i.status, i.useDefaults ? defaults.api_rate_limit : i.rpm, i.useDefaults ? defaults.api_timeout_ms : i.timeoutMs,
        credentials.filter((c) => c.integrationId === i.id && c.status === "active").length, ips.filter((r) => r.integrationId === i.id && r.status === "active").length, webhooks.filter((h) => h.integrationId === i.id).length])];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "api-settings.csv" }).click();
    URL.revokeObjectURL(url);
  };

  const filters = tab !== "defaults" && (
    <div className="flex flex-wrap gap-2 border-b border-black/[.08] p-4">
      <Input placeholder="Search integration, partner or value" aria-label="Search" className="h-8 max-w-72 text-xs" value={q} onChange={(e) => setQ(e.target.value)} />
      <Select aria-label="Direction" className="h-8 w-40 text-xs" value={dir} onChange={(e) => setDir(e.target.value)}><option value="">Demand and Supply</option><option value="demand">Demand</option><option value="supply">Supply</option></Select>
      <Select aria-label="Environment" className="h-8 w-48 text-xs" value={env} onChange={(e) => setEnv(e.target.value)}><option value="">Production and Sandbox</option><option value="production">Production</option><option value="sandbox">Sandbox</option></Select>
      <div className="ml-auto flex gap-2">
        {can.credential && <Button type="button" variant="light" size="sm" onClick={() => setCredModal({})}><Icon name="fas fa-key" className="mr-1" />Add Credential</Button>}
        {can.integration && <Button type="button" variant="light" size="sm" onClick={() => setIpModal(true)}><Icon name="fas fa-network-wired" className="mr-1" />Add IP Range</Button>}
      </div>
    </div>
  );

  return (
    <>
      <div className="mb-4 flex flex-wrap justify-end gap-2">
        <Button type="button" variant="light" size="sm" onClick={csv}><Icon name="fas fa-file-csv" className="mr-1" />CSV</Button>
        <Link href="/reports/api" className={btn}><Icon name="fas fa-chart-bar" className="mr-1" />API Reports</Link>
        <Link href="/integrations/health" className={btn}><Icon name="fas fa-heartbeat" className="mr-1" />Integration Health</Link>
      </div>
      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Live Integrations" value={live.length} hint={`${integrations.filter((i) => i.status === "testing").length} sandbox only · ${integrations.filter((i) => ["paused", "disabled"].includes(i.status)).length} paused or disabled`} hintTone="plain" tone="success" icon={<Icon name="fas fa-plug" />} />
        <StatCard label="Credentials to Act On" value={act.length} tone="warning" icon={<Icon name="fas fa-key" />} hintTone={act.length ? "yellow" : "success"} hint={act.length ? `${expired} expired · ${act.length - expired} expiring or due for rotation` : "all credentials current"} />
        <StatCard label="IP Approvals Waiting" value={pending.length} tone="info" icon={<Icon name="fas fa-network-wired" />} hintTone="plain"
          hint={`${pending.length} waiting for a second admin${defaults.api_ip_required === "1" && noIp.length ? ` · ${noIp.length} live supplier${noIp.length === 1 ? "" : "s"} with no allowed IP` : ""}`} />
        <StatCard label="Webhooks With Problems" value={webhooks.filter(failing).length} tone="danger" icon={<Icon name="fas fa-exchange-alt" />} hintTone={webhooks.some(failing) ? "danger" : "success"}
          hint={webhooks.some(failing) ? webhooks.filter(failing).map((h) => `${intOf(h.integrationId)?.name} ${pct(h.failed, h.sent)}% failing`).slice(0, 2).join(" · ") : "all webhooks delivering"} />
      </div>

      <Card>
        <CardHeader title="Integration Settings" description="Connection, credentials, allowed IPs and webhooks for every client and supplier API" icon={<Icon name="fas fa-cogs" />} />
        <div role="tablist" className="flex flex-wrap gap-1 border-b border-black/[.125] px-4">
          {[["integrations", "Integrations"], ["credentials", "Credentials"], ["ips", "IP Allowlist"], ["webhooks", "Webhooks"], ["defaults", "Defaults"]].map(([k, l]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cn("-mb-px border-b-2 px-3 py-3 text-xs font-semibold", tab === k ? "border-gold text-primary" : "border-transparent text-[#7b8497] hover:text-primary")}>{l}</button>
          ))}
        </div>
        {filters}
        <div className="overflow-x-auto">
          {tab === "integrations" && (
            <table className="w-full text-xs">
              <thead className="bg-[#f7f9fc]"><tr>{["Integration", "Direction", "Version", "Authentication", "Base URL", "Limits", "Status", "Actions"].map((h) => <th key={h} className={cn(th, h === "Actions" && "text-right")}>{h}</th>)}</tr></thead>
              <tbody>
                {integrations.filter((i) => match(i, i.environment, i.baseUrl)).map((i) => (
                  <tr key={i.id} className="border-t border-[#eef1f5] align-top">
                    <td className="px-3 py-2"><button type="button" className="text-left font-semibold text-primary hover:text-gold" onClick={() => setOpenInt(i)}>{i.name}</button><div className="text-[11px] text-[#8d95a7]">{i.code} · {i.partner}</div></td>
                    <td className="px-3 py-2">{cap(i.type)}</td><td className="px-3 py-2">{i.apiVersion}</td><td className="px-3 py-2">{i.authType}</td>
                    <td className="max-w-56 truncate px-3 py-2 font-mono text-[11px]" title={i.baseUrl}>{i.baseUrl}</td>
                    <td className="whitespace-nowrap px-3 py-2">{i.useDefaults ? `${defaults.api_rate_limit}/min · ${defaults.api_timeout_ms} ms` : `${i.rpm}/min · ${i.timeoutMs} ms`}<div className="text-[11px] text-[#8d95a7]">{i.useDefaults ? "platform defaults" : "custom"}</div></td>
                    <td className="px-3 py-2"><StatusBadge value={INT_TONE[i.status] ?? "archived"} label={INT_STATUS[i.status] ?? i.status} /></td>
                    <td className="px-3 py-2 text-right"><Button type="button" variant="light" size="sm" onClick={() => setOpenInt(i)}>{can.integration ? "Edit" : "View"}</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === "credentials" && (
            <table className="w-full text-xs">
              <thead className="bg-[#f7f9fc]"><tr>{["Credential", "Integration", "Environment", "Value", "Created", "Expires", "Status", "Actions"].map((h) => <th key={h} className={cn(th, h === "Actions" && "text-right")}>{h}</th>)}</tr></thead>
              <tbody>
                {credentials.filter((c) => match(intOf(c.integrationId), c.environment, `${c.type} ${c.last4}`)).map((c) => {
                  const st = stateOf(c), i = intOf(c.integrationId)!;
                  return (
                    <tr key={c.id} className={cn("border-t border-[#eef1f5] align-top", c.status === "revoked" && "opacity-60")}>
                      <td className="px-3 py-2 font-semibold text-primary">{c.type}<div className="text-[11px] font-normal text-[#8d95a7]">CRD-{String(c.id).padStart(6, "0")}</div></td>
                      <td className="px-3 py-2">{i.name}<div className="text-[11px] text-[#8d95a7]">{i.code}</div></td>
                      <td className="px-3 py-2">{cap(c.environment)}</td><td className="px-3 py-2 font-mono text-[11px]">••••{c.last4}</td>
                      <td className="px-3 py-2">{day(c.created)}</td><td className="px-3 py-2">{c.expires ? day(c.expires) : "No expiry"}</td>
                      <td className="px-3 py-2"><StatusBadge value={CRED_TONE[st] ?? "archived"} label={st} />{c.revokedReason && <div className="text-[11px] text-[#8d95a7]">{c.revokedReason}</div>}</td>
                      <td className="whitespace-nowrap px-3 py-2 text-right">{can.credential && c.status === "active" && <>
                        <Button type="button" variant="light" size="sm" onClick={() => setCredModal({ integrationId: i.id })}>Rotate</Button>{" "}
                        <Button type="button" variant="danger-outline" size="sm" onClick={() => setRevoke(c)}>Revoke</Button></>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {tab === "ips" && (
            <table className="w-full text-xs">
              <thead className="bg-[#f7f9fc]"><tr>{["IP Range", "Integration", "Environment", "Label", "Added", "Approved", "Status", "Actions"].map((h) => <th key={h} className={cn(th, h === "Actions" && "text-right")}>{h}</th>)}</tr></thead>
              <tbody>
                {ips.filter((r) => match(intOf(r.integrationId), r.environment, `${r.cidr} ${r.label}`)).map((r) => (
                  <tr key={r.id} className={cn("border-t border-[#eef1f5] align-top", ["rejected", "disabled"].includes(r.status) && "opacity-60")}>
                    <td className="px-3 py-2 font-mono text-[11px]">{r.cidr}</td><td className="px-3 py-2">{intOf(r.integrationId)?.name}</td><td className="px-3 py-2">{cap(r.environment)}</td>
                    <td className="px-3 py-2">{r.label}{r.reason && <div className="text-[11px] text-[#8d95a7]">{r.reason}</div>}</td>
                    <td className="px-3 py-2">{when(r.added)}<div className="text-[11px] text-[#8d95a7]">{r.by}</div></td>
                    <td className="px-3 py-2">{r.approvedAt ? <>{when(r.approvedAt)}<div className="text-[11px] text-[#8d95a7]">{r.approvedBy}</div></> : "—"}</td>
                    <td className="px-3 py-2"><StatusBadge value={IP_TONE[r.status]} label={cap(r.status)} /></td>
                    <td className="whitespace-nowrap px-3 py-2 text-right">{can.settings && r.status === "pending" && <>
                      <Button type="button" size="sm" disabled={busy || !isAdmin || r.requestedBy === meId} title={r.requestedBy === meId ? "A second System Administrator must approve" : undefined} onClick={() => run(() => decideIp(r.id, "approve", ""), "IP range approved.")}>Approve</Button>{" "}
                      <Button type="button" variant="light" size="sm" onClick={() => setIpDecide({ ip: r, decision: "reject" })}>Reject</Button></>}
                      {can.settings && r.status === "active" && <Button type="button" variant="danger-outline" size="sm" onClick={() => setIpDecide({ ip: r, decision: "disable" })}>Disable</Button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === "webhooks" && (
            <table className="w-full text-xs">
              <thead className="bg-[#f7f9fc]"><tr>{["Webhook", "Integration", "URL", "Security", "Last Delivery", "Status", "Actions"].map((h) => <th key={h} className={cn(th, h === "Actions" && "text-right")}>{h}</th>)}</tr></thead>
              <tbody>
                {webhooks.filter((h) => match(intOf(h.integrationId), intOf(h.integrationId)?.environment ?? "", h.url)).map((h) => {
                  const rate = pct(h.failed, h.sent), i = intOf(h.integrationId)!;
                  return (
                    <tr key={h.id} className={cn("border-t border-[#eef1f5] align-top", !h.active && "opacity-60")}>
                      <td className="px-3 py-2 font-semibold text-primary">{i.type === "demand" ? "Status webhook (in)" : "Outcome postback (out)"}<div className="text-[11px] font-normal text-[#8d95a7]">{h.events.join(", ")}</div></td>
                      <td className="px-3 py-2">{i.name}</td><td className="max-w-56 truncate px-3 py-2 font-mono text-[11px]" title={h.url}>{h.url}</td><td className="px-3 py-2">{h.security}</td>
                      <td className="px-3 py-2">{when(h.last)}<div className="text-[11px] text-[#8d95a7]">{h.sent} in 7 days</div></td>
                      <td className="px-3 py-2">{!h.active ? <StatusBadge value="archived" label="Off" /> : <StatusBadge value={rate >= 5 ? "closed" : "live"} label={rate >= 5 ? `${rate}% failing` : "Delivering"} />}</td>
                      <td className="px-3 py-2 text-right"><Button type="button" variant="light" size="sm" onClick={() => setHook(h)}>{can.integration ? "Edit" : "View"}</Button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {tab === "defaults" && (
            <div className="p-4">
              <p className="mb-3 text-[11px] text-muted">Used by every integration that has &quot;Use platform defaults&quot; switched on. Changes apply to new calls straight away and are written to the Audit Log.</p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {API_DEFAULTS.map((d) => (
                  <div key={d.key} className={cn(d.type === "bool" && "flex items-end")}>
                    {d.type === "bool" ? <Switch label={d.label} checked={defs[d.key] === "1"} disabled={!can.settings} onChange={(e) => setDefs({ ...defs, [d.key]: e.target.checked ? "1" : "0" })} /> : <>
                      <label htmlFor={`d-${d.key}`} className={label}>{d.label}</label>
                      {d.type === "select" ? <Select id={`d-${d.key}`} value={defs[d.key]} disabled={!can.settings} onChange={(e) => setDefs({ ...defs, [d.key]: e.target.value })}>{d.options!.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
                        : <Input id={`d-${d.key}`} type="number" value={defs[d.key]} disabled={!can.settings} aria-invalid={!!defErr[d.key]} onChange={(e) => setDefs({ ...defs, [d.key]: e.target.value })} />}</>}
                    {err(defErr[d.key])}
                  </div>
                ))}
                <div className="flex items-end"><Switch label="Mask personal data and secrets in logs (always on)" checked disabled /></div>
              </div>
              <p className="mt-3 text-[11px] text-muted">Retry schedule: {retrySchedule(Number(defs.webhook_max_retries), Number(defs.api_first_retry_sec), Number(defs.api_backoff), Number(defs.api_max_delay_sec))}</p>
              {can.settings && (
                <div className="mt-4 border-t border-[#eef1f5] pt-4">
                  <label htmlFor="d-reason" className={label}>Reason for the change</label>
                  <Input id="d-reason" value={defReason} maxLength={200} aria-invalid={!!defErr.reason} onChange={(e) => setDefReason(e.target.value)} />{err(defErr.reason) || <p className="mt-1 text-[11px] text-muted">Give a reason.</p>}
                  <div className="mt-3 flex justify-end gap-2">
                    <Button type="button" variant="light" onClick={() => { setDefs(defaults); setDefErr({}); }}>Undo Changes</Button>
                    <Button type="button" disabled={busy} onClick={async () => { const r = await run(() => saveApiDefaults(defs, defReason), "Defaults saved."); setDefErr(r.ok ? {} : r.fieldErrors ?? {}); if (r.ok) setDefReason(""); }}><Icon name="fas fa-save" className="mr-1" />Save Defaults</Button>
                  </div>
                </div>
              )}
              <div className="mt-4 text-[14px] font-semibold text-primary">Changes</div>
              <ul className="mt-2 space-y-2">{!defaultLogs.length && <li className="text-xs text-muted">No changes to the defaults yet.</li>}{defaultLogs.map((l, i) => <li key={i} className="text-xs">{l.text}<div className="text-[11px] text-[#8d95a7]">{when(l.at)} · {l.by}</div></li>)}</ul>
            </div>
          )}
        </div>
      </Card>

      {openInt && <IntegrationModal i={openInt} people={people} defaults={defaults} can={can.integration} logs={logs.filter((l) => l.integrationId === openInt.id)}
        checklist={(uat) => {
          const ipNeeded = openInt.type === "supply" && defaults.api_ip_required === "1";
          return [[!!uat, "UAT certified"], [credentials.some((c) => c.integrationId === openInt.id && c.environment === "production" && c.status === "active" && stateOf(c) !== "Expired"), "Active production credential"],
            [!ipNeeded || ips.some((r) => r.integrationId === openInt.id && r.environment === "production" && r.status === "active"), `Approved production IP range${ipNeeded ? "" : " (not required)"}`],
            [webhooks.some((h) => h.integrationId === openInt.id && h.active), openInt.type === "demand" ? "Status webhook set up" : "Outcome postback set up"]] as [boolean, string][];
        }}
        onClose={() => setOpenInt(null)} onDone={() => { setOpenInt(null); refresh(); }} />}
      {credModal && <CredentialModal integrations={integrations.filter((i) => i.status !== "disabled")} preset={credModal.integrationId} onClose={() => setCredModal(null)} onDone={() => { setCredModal(null); refresh(); }} />}
      {revoke && <ReasonModal title={`Revoke ${revoke.type} ••••${revoke.last4}`} note="Calls using this credential fail straight away." onClose={() => setRevoke(null)} onConfirm={(reason) => revokeCredential(revoke.id, reason)} onDone={() => { setRevoke(null); refresh(); }} />}
      {ipModal && <IpModal integrations={integrations} onClose={() => setIpModal(false)} onDone={() => { setIpModal(false); refresh(); }} />}
      {ipDecide && <ReasonModal title={`${ipDecide.decision === "reject" ? "Reject" : "Disable"} ${ipDecide.ip.cidr}`} note={ipDecide.decision === "disable" ? "Calls from this range are refused straight away." : undefined}
        onClose={() => setIpDecide(null)} onConfirm={(reason) => decideIp(ipDecide.ip.id, ipDecide.decision, reason)} onDone={() => { setIpDecide(null); refresh(); }} />}
      {hook && <WebhookModal h={hook} can={can.integration} onClose={() => setHook(null)} onDone={() => { setHook(null); refresh(); }} />}
    </>
  );
}

function IntegrationModal({ i, people, defaults, can, logs, checklist, onClose, onDone }: {
  i: Int; people: { id: number; name: string }[]; defaults: Record<string, string>; can: boolean; logs: Log[]; checklist: (uat: string) => [boolean, string][]; onClose: () => void; onDone: () => void;
}) {
  const [tab, setTab] = useState("connection");
  const [f, setF] = useState({ ...i, reason: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));
  const lim = f.useDefaults ? { rpm: defaults.api_rate_limit, rph: defaults.api_rph, timeout: defaults.api_timeout_ms, retries: defaults.webhook_max_retries, first: defaults.api_first_retry_sec, backoff: defaults.api_backoff }
    : { rpm: f.rpm, rph: f.rph, timeout: f.timeoutMs, retries: f.retries, first: f.firstRetry, backoff: f.backoff };
  const save = async () => {
    setBusy(true);
    const r = await saveIntegration(i.id, { baseUrl: f.baseUrl, sandboxBaseUrl: f.sandboxBaseUrl, apiVersion: f.apiVersion, authType: f.authType, status: f.status, ownerId: f.ownerId, uat: f.uat, reason: f.reason, useDefaults: f.useDefaults,
      rpm: Number(f.rpm), rph: Number(f.rph), timeoutMs: Number(f.timeoutMs), onLimit: f.onLimit, retries: Number(f.retries), firstRetry: Number(f.firstRetry), backoff: Number(f.backoff), endpoints: f.endpoints });
    setBusy(false);
    if (!r.ok) { setErrors(r.fieldErrors ?? {}); toast.error(r.fieldErrors?.status ?? r.error ?? "Could not save."); return; }
    toast.success("Integration saved."); onDone();
  };
  const test = async (sandbox: boolean) => {
    setBusy(true);
    const r = await testConnection(i.id, sandbox);
    setBusy(false);
    if (r.ok) toast.message(`Test connection: ${r.message}`); else toast.error(r.error ?? "Test failed.");
  };
  const items = checklist(f.uat);
  return (
    <Modal open size="xl" onClose={onClose} title={<span>{i.name}<span className="block text-[11px] font-normal text-[#969daf]">{i.code} · {cap(i.type)} · {i.partner} · {INT_STATUS[i.status] ?? i.status}</span></span>}
      footer={<>
        {can && <Button type="button" variant="light" className="mr-auto" disabled={busy} onClick={() => test(false)}><Icon name="fas fa-vial" className="mr-1" />Test Connection</Button>}
        <Button type="button" variant="light" onClick={onClose}>Cancel</Button>
        {can && <Button type="button" disabled={busy} onClick={save}><Icon name="fas fa-save" className="mr-1" />Save</Button>}
      </>}>
      <div role="tablist" className="mb-3 flex flex-wrap gap-1 border-b border-black/[.125]">
        {[["connection", "Connection"], ["endpoints", "Endpoints"], ["limits", "Limits & Retries"], ["redirects", "Redirects"], ["history", "History"]].map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cn("-mb-px border-b-2 px-3 py-2 text-xs font-semibold", tab === k ? "border-gold text-primary" : "border-transparent text-[#7b8497] hover:text-primary")}>{l}</button>
        ))}
      </div>
      {tab === "connection" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label htmlFor="i-base" className={label}>Production base URL</label><Input id="i-base" value={f.baseUrl} disabled={!can} aria-invalid={!!errors.baseUrl} onChange={(e) => set({ baseUrl: e.target.value })} />{err(errors.baseUrl) || <p className="mt-1 text-[11px] text-muted">Must start with https://</p>}</div>
          <div><label htmlFor="i-sbase" className={label}>Sandbox base URL</label><Input id="i-sbase" value={f.sandboxBaseUrl} disabled={!can} aria-invalid={!!errors.sandboxBaseUrl} onChange={(e) => set({ sandboxBaseUrl: e.target.value })} />{err(errors.sandboxBaseUrl) || <p className="mt-1 text-[11px] text-muted">Must start with https://</p>}</div>
          <div><label htmlFor="i-ver" className={label}>API version</label><Input id="i-ver" value={f.apiVersion} disabled={!can} onChange={(e) => set({ apiVersion: e.target.value })} />{err(errors.apiVersion)}</div>
          <div><label htmlFor="i-auth" className={label}>Authentication</label><Select id="i-auth" value={f.authType} disabled={!can} onChange={(e) => set({ authType: e.target.value })}>{AUTH_TYPES.map((a) => <option key={a}>{a}</option>)}</Select></div>
          <div><label htmlFor="i-status" className={label}>Status</label><Select id="i-status" value={f.status} disabled={!can} aria-invalid={!!errors.status} onChange={(e) => set({ status: e.target.value })}>{INT_STATUS_VALUES.map((s) => <option key={s} value={s}>{INT_STATUS[s]}</option>)}</Select>{err(errors.status)}</div>
          <div><label htmlFor="i-owner" className={label}>Technical owner</label><Select id="i-owner" value={f.ownerId ?? ""} disabled={!can} onChange={(e) => set({ ownerId: e.target.value ? Number(e.target.value) : null })}><option value="">None</option>{people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select></div>
          <div><label htmlFor="i-uat" className={label}>UAT certified on</label><Input id="i-uat" type="date" value={f.uat} disabled={!can} onChange={(e) => set({ uat: e.target.value })} /><p className="mt-1 text-[11px] text-muted">Needed before Live.</p></div>
          {f.status !== i.status && <div><label htmlFor="i-reason" className={label}>Reason (for status changes)</label><Input id="i-reason" value={f.reason} aria-invalid={!!errors.reason} onChange={(e) => set({ reason: e.target.value })} />{err(errors.reason) || <p className="mt-1 text-[11px] text-muted">Give a reason for the status change.</p>}</div>}
          <div className="sm:col-span-2 rounded-md border border-[#e3e7ee] p-3">
            <div className="mb-1.5 text-[12px] font-semibold text-heading">Go-live checklist</div>
            <ul className="space-y-1 text-xs">{items.map(([ok, t]) => <li key={t}><Icon name={ok ? "fas fa-check-circle" : "fas fa-times-circle"} className={cn("mr-1.5", ok ? "text-[#28a745]" : "text-[#dc3545]")} />{t}</li>)}</ul>
            {i.lastTest && <p className="mt-2 text-[11px] text-muted">Last test: {i.lastTest} · {when(i.lastTestAt)}</p>}
          </div>
        </div>
      )}
      {tab === "endpoints" && (
        <table className="w-full text-xs">
          <thead className="bg-[#f7f9fc]"><tr>{["Endpoint", "Method", "Path", "Timeout (ms)", "Rate limit", "Active"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {!f.endpoints.length && <tr><td colSpan={6} className="px-3 py-3 text-muted">No endpoints set up.</td></tr>}
            {f.endpoints.map((ep, n) => (
              <tr key={ep.id} className="border-t border-[#eef1f5]">
                <td className="px-3 py-2 font-semibold">{ep.name}</td><td className="px-3 py-2">{ep.method}</td><td className="px-3 py-2 font-mono text-[11px]">{ep.path}</td>
                <td className="px-3 py-2"><Input type="number" className="h-8 w-24" value={ep.timeoutMs} disabled={!can} onChange={(e) => set({ endpoints: f.endpoints.map((x, j) => (j === n ? { ...x, timeoutMs: Number(e.target.value) } : x)) })} /></td>
                <td className="px-3 py-2"><div className="flex items-center gap-1"><Input type="number" className="h-8 w-20" value={ep.rateLimit} disabled={!can} onChange={(e) => set({ endpoints: f.endpoints.map((x, j) => (j === n ? { ...x, rateLimit: Number(e.target.value) } : x)) })} />/min</div></td>
                <td className="px-3 py-2"><input type="checkbox" aria-label={`${ep.name} active`} className="accent-[var(--primary)]" checked={ep.active} disabled={!can} onChange={(e) => set({ endpoints: f.endpoints.map((x, j) => (j === n ? { ...x, active: e.target.checked } : x)) })} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {tab === "limits" && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-3"><Switch label="Use platform defaults" checked={f.useDefaults} disabled={!can} onChange={(e) => set({ useDefaults: e.target.checked })} /></div>
          {([["rpm", "Requests per minute"], ["rph", "Requests per hour"], ["timeoutMs", "Timeout (ms)"], ["retries", "Retries"], ["firstRetry", "First retry after (s)"], ["backoff", "Backoff multiplier"]] as const).map(([k, l]) => (
            <div key={k}><label htmlFor={`i-${k}`} className={label}>{l}</label><Input id={`i-${k}`} type="number" value={f.useDefaults ? String(lim[({ rpm: "rpm", rph: "rph", timeoutMs: "timeout", retries: "retries", firstRetry: "first", backoff: "backoff" } as const)[k]]) : String(f[k])} disabled={!can || f.useDefaults} onChange={(e) => set({ [k]: Number(e.target.value) } as Partial<typeof f>)} />{err(errors[k])}</div>
          ))}
          <div><label htmlFor="i-429" className={label}>When the partner returns 429</label><Select id="i-429" value={f.useDefaults ? defaults.api_on_limit : f.onLimit} disabled={!can || f.useDefaults} onChange={(e) => set({ onLimit: e.target.value })}>{ON_LIMIT.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></div>
          <div className="sm:col-span-2"><div className={label}>Retry schedule</div><p className="text-xs">{retrySchedule(Number(lim.retries), Number(lim.first), Number(lim.backoff), f.useDefaults ? Number(defaults.api_max_delay_sec) : f.maxDelay)}</p></div>
        </div>
      )}
      {tab === "redirects" && (
        <div className="text-xs">
          <p className="mb-2 text-[11px] text-muted">{i.type === "supply" ? `Respondents return to these HBG endpoints, signed with ${defaults.api_signature}.` : "Client survey links send respondents back to HBG; the survey sets the client links."}</p>
          <ul className="space-y-1.5 font-mono text-[11px]">{["complete", "terminate", "quotafull", "quality"].map((o) => <li key={o}>{o}: https://connect.hbgknowledge.com/r/{o}?pid={"{PID}"}&amp;sig={"{SIG}"}</li>)}</ul>
        </div>
      )}
      {tab === "history" && (
        <ul className="space-y-2">{!logs.length && <li className="text-xs text-muted">No changes recorded yet.</li>}{logs.map((l, n) => <li key={n} className="text-xs">{l.text}<div className="text-[11px] text-[#8d95a7]">{when(l.at)} · {l.by}</div></li>)}</ul>
      )}
    </Modal>
  );
}

function CredentialModal({ integrations, preset, onClose, onDone }: { integrations: Int[]; preset?: number; onClose: () => void; onDone: () => void }) {
  const [f, setF] = useState({ integrationId: preset ?? integrations[0]?.id ?? 0, type: "API key", environment: "production", expires: "", value: "", reason: preset ? "Rotation" : "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    const r = await addCredential(f);
    setBusy(false);
    if (!r.ok) { setErrors(r.fieldErrors ?? {}); if (!r.fieldErrors) toast.error(r.error ?? "Could not save."); return; }
    toast.success("Credential stored."); onDone();
  };
  return (
    <Modal open centered onClose={onClose} title={preset ? "Rotate Credential" : "Add Credential"}
      footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={busy} onClick={submit}>Confirm</Button></>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2"><label htmlFor="c-int" className={label}>Integration</label><Select id="c-int" value={f.integrationId} onChange={(e) => setF({ ...f, integrationId: Number(e.target.value) })}>{integrations.map((i) => <option key={i.id} value={i.id}>{i.name} · {i.code}</option>)}</Select>{err(errors.integrationId)}</div>
        <div><label htmlFor="c-type" className={label}>Type</label><Select id="c-type" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>{CRED_TYPES.map((t) => <option key={t}>{t}</option>)}</Select></div>
        <div><label htmlFor="c-env" className={label}>Environment</label><Select id="c-env" value={f.environment} onChange={(e) => setF({ ...f, environment: e.target.value })}><option value="production">Production</option><option value="sandbox">Sandbox</option></Select></div>
        <div><label htmlFor="c-exp" className={label}>Expires</label><Input id="c-exp" type="date" value={f.expires} aria-invalid={!!errors.expires} onChange={(e) => setF({ ...f, expires: e.target.value })} />{err(errors.expires)}</div>
        <div className="sm:col-span-2"><label htmlFor="c-val" className={label}>Value from the partner</label><Input id="c-val" type="password" autoComplete="off" value={f.value} aria-invalid={!!errors.value} onChange={(e) => setF({ ...f, value: e.target.value })} />
          {err(errors.value) || <p className="mt-1 text-[11px] text-muted">Sent straight to the secrets vault. It is never shown again here; only the last 4 characters are kept.</p>}</div>
        <div className="sm:col-span-2"><label htmlFor="c-reason" className={label}>Reason</label><Input id="c-reason" value={f.reason} aria-invalid={!!errors.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} />{err(errors.reason) || <p className="mt-1 text-[11px] text-muted">Give a reason.</p>}</div>
      </div>
    </Modal>
  );
}

function IpModal({ integrations, onClose, onDone }: { integrations: Int[]; onClose: () => void; onDone: () => void }) {
  const [f, setF] = useState({ integrationId: integrations.find((i) => i.type === "supply")?.id ?? integrations[0]?.id ?? 0, environment: "production", cidr: "", label: "", reason: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    const r = await requestIp(f);
    setBusy(false);
    if (!r.ok) { setErrors(r.fieldErrors ?? {}); if (!r.fieldErrors) toast.error(r.error ?? "Could not save."); return; }
    toast.success("Approval requested."); onDone();
  };
  return (
    <Modal open centered onClose={onClose} title={<span>Add IP Range<span className="block text-[11px] font-normal text-[#969daf]">A second System Administrator approves it before it takes effect.</span></span>}
      footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={busy} onClick={submit}>Request Approval</Button></>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2"><label htmlFor="ip-int" className={label}>Integration</label><Select id="ip-int" value={f.integrationId} onChange={(e) => setF({ ...f, integrationId: Number(e.target.value) })}>{integrations.map((i) => <option key={i.id} value={i.id}>{i.name} · {i.code}</option>)}</Select></div>
        <div><label htmlFor="ip-env" className={label}>Environment</label><Select id="ip-env" value={f.environment} onChange={(e) => setF({ ...f, environment: e.target.value })}><option value="production">Production</option><option value="sandbox">Sandbox</option></Select></div>
        <div><label htmlFor="ip-cidr" className={label}>IP or range (CIDR)</label><Input id="ip-cidr" value={f.cidr} placeholder="203.0.113.16/28" aria-invalid={!!errors.cidr} onChange={(e) => setF({ ...f, cidr: e.target.value })} />{err(errors.cidr)}</div>
        <div className="sm:col-span-2"><label htmlFor="ip-label" className={label}>Label</label><Input id="ip-label" value={f.label} maxLength={120} aria-invalid={!!errors.label} onChange={(e) => setF({ ...f, label: e.target.value })} />{err(errors.label)}</div>
        <div className="sm:col-span-2"><label htmlFor="ip-reason" className={label}>Why this range is needed</label><Textarea id="ip-reason" rows={2} maxLength={255} value={f.reason} aria-invalid={!!errors.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} />
          {err(errors.reason) || <p className="mt-1 text-[11px] text-muted">Needed for ranges wider than /24.{f.cidr && wideRange(f.cidr) ? " This one is wider." : ""}</p>}</div>
      </div>
    </Modal>
  );
}

function WebhookModal({ h, can, onClose, onDone }: { h: Hook; can: boolean; onClose: () => void; onDone: () => void }) {
  const [f, setF] = useState({ url: h.url, security: h.security, retries: h.retries, firstRetry: h.firstRetry, timeoutMs: h.timeoutMs, events: h.events, active: h.active });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    const r = await saveWebhook(h.id, f);
    setBusy(false);
    if (!r.ok) { setErrors(r.fieldErrors ?? {}); if (!r.fieldErrors) toast.error(r.error ?? "Could not save."); return; }
    toast.success("Webhook saved."); onDone();
  };
  const test = async () => {
    setBusy(true);
    const r = await sendTestEvent(h.id);
    setBusy(false);
    if (r.ok) toast.message(`Test event: ${r.message}`); else toast.error(r.error ?? "Test failed.");
  };
  return (
    <Modal open size="lg" onClose={onClose} title="Webhook"
      footer={<>{can && <Button type="button" variant="light" className="mr-auto" disabled={busy} onClick={test}><Icon name="fas fa-paper-plane" className="mr-1" />Send Test Event</Button>}
        <Button type="button" variant="light" onClick={onClose}>Cancel</Button>{can && <Button type="button" disabled={busy} onClick={submit}>Save</Button>}</>}>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-3"><label htmlFor="w-url" className={label}>URL</label><Input id="w-url" value={f.url} disabled={!can} aria-invalid={!!errors.url} onChange={(e) => setF({ ...f, url: e.target.value })} />{err(errors.url)}</div>
        <div><label htmlFor="w-sec" className={label}>Security</label><Select id="w-sec" value={f.security} disabled={!can} onChange={(e) => setF({ ...f, security: e.target.value })}>{WEBHOOK_SECURITY.map((s) => <option key={s}>{s}</option>)}</Select>{err(errors.security)}</div>
        <div><label htmlFor="w-ret" className={label}>Retries</label><Input id="w-ret" type="number" value={f.retries} disabled={!can} onChange={(e) => setF({ ...f, retries: Number(e.target.value) })} />{err(errors.retries)}</div>
        <div><label htmlFor="w-first" className={label}>First retry after (s)</label><Input id="w-first" type="number" value={f.firstRetry} disabled={!can} onChange={(e) => setF({ ...f, firstRetry: Number(e.target.value) })} /></div>
        <div><label htmlFor="w-to" className={label}>Timeout (ms)</label><Input id="w-to" type="number" value={f.timeoutMs} disabled={!can} onChange={(e) => setF({ ...f, timeoutMs: Number(e.target.value) })} /></div>
        <div className="sm:col-span-2"><div className={label}>Events</div>{WEBHOOK_EVENTS.map((ev) => <label key={ev} className="mr-3 inline-flex items-center gap-1.5 text-xs"><input type="checkbox" className="accent-[var(--primary)]" checked={f.events.includes(ev)} disabled={!can} onChange={(e) => setF({ ...f, events: e.target.checked ? [...f.events, ev] : f.events.filter((x) => x !== ev) })} />{ev}</label>)}{err(errors.events)}</div>
        <div className="sm:col-span-3"><Switch label="Active" checked={f.active} disabled={!can} onChange={(e) => setF({ ...f, active: e.target.checked })} /></div>
      </div>
      <div className="mt-4 mb-1.5 text-[13px] font-semibold text-primary">Recent deliveries</div>
      <table className="w-full text-xs">
        <thead className="bg-[#f7f9fc]"><tr>{["Time", "Event", "Response", "Tries"].map((x) => <th key={x} className={th}>{x}</th>)}</tr></thead>
        <tbody>{!h.recent.length && <tr><td colSpan={4} className="px-3 py-3 text-muted">No deliveries in the last 7 days.</td></tr>}
          {h.recent.map((d, n) => <tr key={n} className="border-t border-[#eef1f5]"><td className="px-3 py-1.5">{when(d.at)}</td><td className="px-3 py-1.5">{d.event}</td><td className={cn("px-3 py-1.5", d.status === "failed" && "text-[#c44242]")}>{d.code ?? "no response"}</td><td className="px-3 py-1.5">{d.tries}</td></tr>)}</tbody>
      </table>
    </Modal>
  );
}

function ReasonModal({ title, note, onClose, onConfirm, onDone }: { title: string; note?: string; onClose: () => void; onConfirm: (reason: string) => Promise<Res>; onDone: () => void }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!reason.trim()) { setError("Give a reason."); return; }
    setBusy(true);
    const r = await onConfirm(reason);
    setBusy(false);
    if (!r.ok) { toast.error(r.error ?? "Could not save."); return; }
    toast.success("Done."); onDone();
  };
  return (
    <Modal open centered onClose={onClose} title={title} footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" variant="danger" disabled={busy} onClick={submit}>Confirm</Button></>}>
      {note && <p className="mb-3 text-xs">{note}</p>}
      <label htmlFor="rm-reason" className={label}>Reason</label>
      <Textarea id="rm-reason" rows={3} maxLength={255} value={reason} aria-invalid={!!error} onChange={(e) => setReason(e.target.value)} />{err(error)}
    </Modal>
  );
}
