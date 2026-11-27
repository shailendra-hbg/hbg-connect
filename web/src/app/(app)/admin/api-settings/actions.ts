"use server";

/* api-settings.php: integration connection / endpoints / limits (with the go-live checklist), Test Connection,
   credentials (add, rotate, revoke), IP allowlist (request, second-admin approval, reject, disable), webhooks
   (save, send test event) and the platform Defaults. Every change is audited. */

import { createHash } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, apiCredentials, integrationEndpoints, integrations, ipAllowlist, settings, webhookConfigs, webhooks } from "@/db";
import { assertPermission, type CurrentUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { errorState } from "@/lib/actions";
import { getSettings } from "@/lib/settings";
import { toDateInput } from "@/lib/utils";
import { API_DEFAULTS, AUTH_TYPES, CRED_TYPES, INT_STATUS, INT_STATUS_VALUES, ON_LIMIT, WEBHOOK_EVENTS, WEBHOOK_SECURITY, cidrError, credState, wideRange } from "@/config/api-settings";

type Result = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; message?: string };
async function gate(perm: string): Promise<CurrentUser> {
  const user = await assertPermission("integrations", "read");
  if (!canDo(user.permissions, perm)) throw new Error("You don't have permission to do that");
  return user;
}
const fail = (fieldErrors: Record<string, string>): Result => ({ error: "Please fix the highlighted fields.", fieldErrors });
const https = (v: string) => /^https:\/\/\S+$/.test(v.trim());
const done = () => { revalidatePath("/admin/api-settings"); revalidatePath("/integrations"); };
const today = () => toDateInput(new Date());

/** go-live checklist: UAT, an active production credential, an approved production IP (supply), a webhook */
async function checklist(i: typeof integrations.$inferSelect, uat: string | null) {
  const [creds, ips, hooks, d] = await Promise.all([
    db.select().from(apiCredentials).where(and(eq(apiCredentials.integrationId, i.id), eq(apiCredentials.environment, "production"), eq(apiCredentials.status, "active"))),
    db.select().from(ipAllowlist).where(and(eq(ipAllowlist.integrationId, i.id), eq(ipAllowlist.environment, "production"), eq(ipAllowlist.status, "active"))),
    db.select().from(webhookConfigs).where(and(eq(webhookConfigs.integrationId, i.id), eq(webhookConfigs.active, true))),
    getSettings(["api_ip_required", "api_warn_days", "api_rotate_days"]),
  ]);
  const t = today();
  const liveCred = creds.some((c) => credState({ status: c.status, expires: toDateInput(c.expiresAt), created: toDateInput(c.createdAt) }, t, Number(d.api_warn_days), Number(d.api_rotate_days)) !== "Expired");
  const ipNeeded = i.type === "supply" && d.api_ip_required === "1";
  return [
    [!!uat, "UAT certified"], [liveCred, "Active production credential"],
    [!ipNeeded || ips.length > 0, `Approved production IP range${ipNeeded ? "" : " (not required)"}`],
    [hooks.length > 0, i.type === "demand" ? "Status webhook set up" : "Outcome postback set up"],
  ] as [boolean, string][];
}

type IntPayload = {
  baseUrl: string; sandboxBaseUrl: string; apiVersion: string; authType: string; status: string; ownerId: number | null; uat: string; reason: string;
  useDefaults: boolean; rpm: number; rph: number; timeoutMs: number; onLimit: string; retries: number; firstRetry: number; backoff: number;
  endpoints: { id: number; timeoutMs: number; rateLimit: number; active: boolean }[];
};
export async function saveIntegration(id: number, b: IntPayload): Promise<Result> {
  try {
    const user = await gate("API.Integration.Edit");
    const [i] = await db.select().from(integrations).where(eq(integrations.id, id));
    if (!i) return { error: "Integration not found." };
    const e: Record<string, string> = {};
    if (!https(b.baseUrl)) e.baseUrl = "Must start with https://";
    if (b.sandboxBaseUrl && !https(b.sandboxBaseUrl)) e.sandboxBaseUrl = "Must start with https://";
    if (!b.apiVersion.trim()) e.apiVersion = "Enter the API version.";
    if (!AUTH_TYPES.includes(b.authType)) e.authType = "Choose an authentication method.";
    if (!(INT_STATUS_VALUES as readonly string[]).includes(b.status)) e.status = "Choose a status.";
    const statusChanged = b.status !== i.status;
    if (statusChanged && !b.reason.trim()) e.reason = "Give a reason for the status change.";
    if (!b.useDefaults) {
      if (!(b.rpm >= 1 && b.rph >= b.rpm)) e.rpm = "Requests per hour must be at least the per-minute limit.";
      if (!(b.timeoutMs >= 500 && b.timeoutMs <= 30000)) e.timeoutMs = "Timeout must be 500 to 30000 ms.";
      if (!(b.retries >= 0 && b.retries <= 10) || !(b.firstRetry >= 1) || !(b.backoff >= 1 && b.backoff <= 5)) e.retries = "Retries 0 to 10, first retry 1s or more, backoff 1 to 5.";
      if (!ON_LIMIT.some(([k]) => k === b.onLimit)) e.onLimit = "Choose how to handle 429.";
    }
    if (statusChanged && b.status === "active") {
      if (i.status === "disabled") e.status = "A disabled integration must be set up again from Sandbox only, with new credentials.";
      else {
        const missing = (await checklist(i, b.uat || null)).filter(([ok]) => !ok).map(([, t]) => t);
        if (missing.length) e.status = `Cannot go live yet: ${missing.join(", ")}.`;
      }
    }
    if (Object.keys(e).length) return fail(e);

    const row = {
      baseUrl: b.baseUrl.trim(), sandboxBaseUrl: b.sandboxBaseUrl.trim() || null, apiVersion: b.apiVersion.trim(), authType: b.authType, status: b.status, ownerId: b.ownerId,
      uatCertifiedAt: b.uat ? new Date(b.uat) : null, useDefaults: b.useDefaults, environment: b.status === "active" ? "production" : i.environment,
      ...(b.useDefaults ? {} : { requestsPerMinute: b.rpm, requestsPerHour: b.rph, timeoutSec: Math.max(1, Math.round(b.timeoutMs / 1000)), rateLimitHandling: b.onLimit, retryCount: b.retries, retryDelaySec: b.firstRetry, backoff: String(b.backoff) }),
    };
    await db.transaction(async (tx) => {
      await tx.update(integrations).set(row).where(eq(integrations.id, id));
      for (const ep of b.endpoints) await tx.update(integrationEndpoints).set({ timeoutSec: Math.max(1, Math.round(ep.timeoutMs / 1000)), rateLimitPerMin: Math.max(1, ep.rateLimit), status: ep.active ? "active" : "disabled" }).where(and(eq(integrationEndpoints.id, ep.id), eq(integrationEndpoints.integrationId, id)));
      /* disabling revokes every credential */
      if (statusChanged && b.status === "disabled") await tx.update(apiCredentials).set({ status: "revoked", revokedReason: "Integration disabled" }).where(and(eq(apiCredentials.integrationId, id), eq(apiCredentials.status, "active")));
    });
    await audit(user.id, statusChanged ? "status_changed" : "updated", "integration", id,
      statusChanged ? `${INT_STATUS[b.status]}${b.status === "disabled" ? ". All credentials revoked" : ""}. Reason: ${b.reason.trim().slice(0, 200)}` : "Connection, endpoints or limits updated",
      statusChanged ? { previous: INT_STATUS[i.status] ?? i.status, next: INT_STATUS[b.status] } : undefined);
    done();
    return { ok: true };
  } catch (err) {
    return { ...errorState(err) };
  }
}

/** a real request to the base URL (5 s); the result is stored on the integration */
export async function testConnection(id: number, sandbox: boolean): Promise<Result> {
  try {
    const user = await gate("API.Integration.Edit");
    const [i] = await db.select().from(integrations).where(eq(integrations.id, id));
    const url = sandbox ? i?.sandboxBaseUrl : i?.baseUrl;
    if (!i || !url) return { error: "Set a base URL first." };
    const started = Date.now();
    let result: string;
    try {
      const res = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(5000), redirect: "manual" });
      result = `${res.status} in ${Date.now() - started} ms`;
    } catch (err) {
      result = `Failed after ${Date.now() - started} ms: ${err instanceof Error ? (err.cause as { code?: string })?.code ?? err.message : "error"}`;
    }
    await db.update(integrations).set({ lastTestAt: new Date(), lastTestResult: `${sandbox ? "Sandbox" : "Production"} ${result}`.slice(0, 300) }).where(eq(integrations.id, id));
    await audit(user.id, "tested", "integration", id, `Test connection (${sandbox ? "sandbox" : "production"}): ${result}`);
    done();
    return { ok: true, message: result };
  } catch (err) {
    return { ...errorState(err) };
  }
}

export async function addCredential(b: { integrationId: number; type: string; environment: string; expires: string; value: string; reason: string }): Promise<Result> {
  try {
    const user = await gate("API.Credential.Edit");
    const [i] = await db.select().from(integrations).where(eq(integrations.id, b.integrationId));
    const e: Record<string, string> = {};
    if (!i) e.integrationId = "Choose an integration.";
    if (!CRED_TYPES.includes(b.type)) e.type = "Choose a type.";
    if (!["production", "sandbox"].includes(b.environment)) e.environment = "Choose an environment.";
    if (b.value.trim().length < 12) e.value = "Paste the value from the partner (at least 12 characters).";
    if (b.expires && b.expires <= today()) e.expires = "Expiry must be in the future.";
    if (!b.reason.trim()) e.reason = "Give a reason.";
    if (Object.keys(e).length) return fail(e);
    if (i!.status === "disabled") return { error: "A disabled integration cannot get new credentials. Set it to Sandbox only first." };
    const value = b.value.trim();
    /* the secret itself is not kept: a hash for matching and the last 4 characters for display */
    const old = await db.select({ id: apiCredentials.id }).from(apiCredentials)
      .where(and(eq(apiCredentials.integrationId, i!.id), eq(apiCredentials.credType, b.type), eq(apiCredentials.environment, b.environment), eq(apiCredentials.status, "active")));
    await db.transaction(async (tx) => {
      if (old.length) await tx.update(apiCredentials).set({ status: "revoked", revokedReason: "Replaced by rotation" }).where(inArray(apiCredentials.id, old.map((o) => o.id)));
      await tx.insert(apiCredentials).values({
        ownerType: i!.type === "supply" ? "supplier" : "client", ownerId: (i!.supplierId ?? i!.clientId)!, integrationId: i!.id, label: `${b.type} · ${i!.name}`, credType: b.type,
        keyPrefix: value.slice(-4), keyHash: createHash("sha256").update(value).digest("hex"), environment: b.environment, status: "active", expiresAt: b.expires ? new Date(b.expires) : null,
      });
    });
    await audit(user.id, "rotated_credential", "integration", i!.id, `${old.length ? "Rotated" : "Added"} ${b.environment} ${b.type} ending ${value.slice(-4)}. Reason: ${b.reason.trim().slice(0, 200)}`);
    done();
    return { ok: true };
  } catch (err) {
    return { ...errorState(err) };
  }
}

export async function revokeCredential(id: number, reason: string): Promise<Result> {
  try {
    const user = await gate("API.Credential.Edit");
    if (!reason.trim()) return fail({ reason: "Give a reason." });
    const [c] = await db.select().from(apiCredentials).where(eq(apiCredentials.id, id));
    if (!c || c.status !== "active") return { error: "Only active credentials can be revoked." };
    await db.update(apiCredentials).set({ status: "revoked", revokedReason: reason.trim().slice(0, 255) }).where(eq(apiCredentials.id, id));
    await audit(user.id, "revoked_credential", "integration", c.integrationId, `Revoked ${c.environment} ${c.credType} ending ${c.keyPrefix}. Reason: ${reason.trim().slice(0, 200)}`);
    done();
    return { ok: true };
  } catch (err) {
    return { ...errorState(err) };
  }
}

export async function requestIp(b: { integrationId: number; environment: string; cidr: string; label: string; reason: string }): Promise<Result> {
  try {
    const user = await gate("API.Integration.Edit");
    const e: Record<string, string> = {};
    const cidr = b.cidr.trim();
    const bad = cidrError(cidr);
    if (bad) e.cidr = bad;
    if (!b.label.trim()) e.label = "Enter a label.";
    if (!bad && wideRange(cidr) && !b.reason.trim()) e.reason = "Needed for ranges wider than /24.";
    const [dupe] = await db.select({ id: ipAllowlist.id }).from(ipAllowlist).where(and(eq(ipAllowlist.integrationId, b.integrationId), eq(ipAllowlist.cidr, cidr), inArray(ipAllowlist.status, ["pending", "active"])));
    if (dupe) e.cidr = "This range is already on the list for this integration.";
    if (Object.keys(e).length) return fail(e);
    await db.insert(ipAllowlist).values({ integrationId: b.integrationId, environment: b.environment, cidr, label: b.label.trim(), reason: b.reason.trim() || null, requestedBy: user.id });
    await audit(user.id, "updated", "integration", b.integrationId, `IP range ${cidr} (${b.label.trim()}) requested for ${b.environment}; waiting for a second admin${b.reason.trim() ? `. Reason: ${b.reason.trim()}` : ""}`);
    done();
    return { ok: true };
  } catch (err) {
    return { ...errorState(err) };
  }
}

/** approve / reject a pending range (a different System Administrator from the requester) or disable an active one */
export async function decideIp(id: number, decision: "approve" | "reject" | "disable", reason: string): Promise<Result> {
  try {
    const user = await gate("Settings.Configure");
    const [r] = await db.select().from(ipAllowlist).where(eq(ipAllowlist.id, id));
    if (!r) return { error: "IP range not found." };
    if (decision !== "disable") {
      if (r.status !== "pending") return { error: "Only pending ranges can be approved or rejected." };
      if (!user.permissions.includes("*")) return { error: "Only a System Administrator can approve IP ranges." };
      if (r.requestedBy === user.id) return { error: "A second System Administrator must approve a range you requested." };
    } else if (r.status !== "active") return { error: "Only active ranges can be disabled." };
    if (decision !== "approve" && !reason.trim()) return fail({ reason: "Give a reason." });
    await db.update(ipAllowlist).set(decision === "approve" ? { status: "active", approvedBy: user.id, approvedAt: new Date() } : { status: decision === "reject" ? "rejected" : "disabled" }).where(eq(ipAllowlist.id, id));
    await audit(user.id, "updated", "integration", r.integrationId, `IP range ${r.cidr} ${decision === "approve" ? "approved" : decision === "reject" ? "rejected" : "disabled"}${reason.trim() ? `. Reason: ${reason.trim().slice(0, 200)}` : ""}`);
    done();
    return { ok: true };
  } catch (err) {
    return { ...errorState(err) };
  }
}

export async function saveWebhook(id: number, b: { url: string; security: string; retries: number; firstRetry: number; timeoutMs: number; events: string[]; active: boolean }): Promise<Result> {
  try {
    const user = await gate("API.Integration.Edit");
    const e: Record<string, string> = {};
    if (!https(b.url)) e.url = "Must start with https://";
    if (!WEBHOOK_SECURITY.includes(b.security)) e.security = "Choose how the webhook is secured.";
    const { api_reject_unsigned } = await getSettings(["api_reject_unsigned"]);
    if (b.security === "None" && api_reject_unsigned === "1") e.security = "Unsigned webhooks are rejected by the platform defaults.";
    if (!(b.retries >= 0 && b.retries <= 10) || !(b.firstRetry >= 1) || !(b.timeoutMs >= 500 && b.timeoutMs <= 30000)) e.retries = "Retries 0 to 10, first retry 1s or more, timeout 500 to 30000 ms.";
    if (!b.events.length || b.events.some((x) => !WEBHOOK_EVENTS.includes(x))) e.events = "Choose at least one event.";
    if (Object.keys(e).length) return fail(e);
    const [w] = await db.select().from(webhookConfigs).where(eq(webhookConfigs.id, id));
    if (!w) return { error: "Webhook not found." };
    await db.update(webhookConfigs).set({ url: b.url.trim(), security: b.security, retries: b.retries, firstRetrySec: b.firstRetry, timeoutMs: b.timeoutMs, events: b.events, active: b.active, status: b.active ? (w.status === "inactive" ? "active" : w.status) : "inactive" }).where(eq(webhookConfigs.id, id));
    await audit(user.id, "updated", "integration", w.integrationId, `Webhook ${b.url.trim()} updated (${b.security}, ${b.events.length} events${b.active ? "" : ", off"})`);
    done();
    return { ok: true };
  } catch (err) {
    return { ...errorState(err) };
  }
}

/** POST a test event to the webhook URL and record the delivery */
export async function sendTestEvent(id: number): Promise<Result> {
  try {
    const user = await gate("API.Integration.Edit");
    const [w] = await db.select().from(webhookConfigs).where(eq(webhookConfigs.id, id));
    if (!w) return { error: "Webhook not found." };
    let code: number | null = null, msg: string;
    const started = Date.now();
    try {
      const res = await fetch(w.url, { method: "POST", headers: { "content-type": "application/json", "x-hbg-test": "1" }, body: JSON.stringify({ event: "test", sentAt: new Date().toISOString() }), signal: AbortSignal.timeout(w.timeoutMs), redirect: "manual" });
      code = res.status; msg = `${res.status} in ${Date.now() - started} ms`;
    } catch (err) {
      msg = `failed after ${Date.now() - started} ms (${err instanceof Error ? (err.cause as { code?: string })?.code ?? err.message : "error"})`;
    }
    await db.insert(webhooks).values({ integrationId: w.integrationId, event: "test", url: w.url, status: code && code < 400 ? "delivered" : "failed", attempts: 1, responseCode: code });
    await audit(user.id, "tested", "integration", w.integrationId, `Test event to ${w.url}: ${msg}`);
    done();
    return { ok: true, message: msg };
  } catch (err) {
    return { ...errorState(err) };
  }
}

export async function saveApiDefaults(values: Record<string, string>, reason: string): Promise<Result> {
  try {
    const user = await gate("Settings.Configure");
    const keys = API_DEFAULTS.map((d) => d.key);
    const cur = await getSettings(keys);
    const e: Record<string, string> = {};
    for (const d of API_DEFAULTS) {
      const v = String(values[d.key] ?? cur[d.key]).trim();
      if (d.type === "number" && !(Number(v) >= d.min! && Number(v) <= d.max!)) e[d.key] = `${d.label} must be ${d.min} to ${d.max}.`;
      if (d.type === "select" && !d.options!.some(([k]) => k === v)) e[d.key] = "Choose a value.";
    }
    if (Number(values.api_rph) < Number(values.api_rate_limit)) e.api_rph = "Requests per hour must be at least the per-minute limit.";
    if (Number(values.api_warn_days) >= Number(values.api_rotate_days)) e.api_warn_days = "Must be shorter than the rotation cycle.";
    const changed = API_DEFAULTS.filter((d) => String(values[d.key]).trim() !== cur[d.key]);
    if (!Object.keys(e).length && !changed.length) return { error: "Nothing has changed." };
    if (!reason.trim()) e.reason = "Give a reason.";
    if (Object.keys(e).length) return fail(e);
    for (const d of changed) await db.update(settings).set({ value: String(values[d.key]).trim() }).where(eq(settings.key, d.key));
    const show = (d: (typeof API_DEFAULTS)[number], v: string) => (d.type === "bool" ? (v === "1" ? "On" : "Off") : d.options?.find(([k]) => k === v)?.[1] ?? v);
    await audit(user.id, "updated", "setting", null, `API defaults: ${changed.map((d) => `${d.label} ${show(d, cur[d.key])} to ${show(d, String(values[d.key]))}`).join("; ")}. Reason: ${reason.trim().slice(0, 200)}`);
    done();
    revalidatePath("/admin/settings");
    return { ok: true };
  } catch (err) {
    return { ...errorState(err) };
  }
}
