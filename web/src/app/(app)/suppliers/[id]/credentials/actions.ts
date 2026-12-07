"use server";

/* Actions behind the supplier API Configuration page (supplier-api-configuration.php). */

import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, apiCredentials, fieldMappings, integrationEndpoints, integrations, suppliers } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { errorState, parseForm, zf, type ActionState } from "@/lib/actions";
import { IP_OR_CIDR } from "@/lib/validators";
import { nextCode } from "@/lib/utils";
import { probeUrl } from "@/lib/probe";

const AUTH_TYPES = ["API Key", "Bearer Token", "OAuth 2.0", "Basic Auth", "Signature", "Certificate"] as const;
const NEW_STATUSES = ["setup", "testing", "uat", "ready"] as const;
const EDIT_STATUSES = ["active", "testing", "inactive"] as const;
/* a new integration starts at the lifecycle step that matches its status */
const STAGE_OF: Record<string, string> = { setup: "sandbox", testing: "integration_test", uat: "uat", ready: "certification" };

const url = z.url("Enter a valid URL, e.g. https://api.supplier.com/v2").refine((u) => u.startsWith("https://"), "Use an https:// URL");
const refresh = (supplierId: number) => revalidatePath(`/suppliers/${supplierId}`, "layout");

async function supplierIntegration(intId: number) {
  const [i] = await db.select().from(integrations).where(and(eq(integrations.id, intId), eq(integrations.type, "supply")));
  if (!i?.supplierId) throw new Error("Integration not found.");
  return i as typeof i & { supplierId: number };
}

export type IntegrationState = (ActionState & { id?: number }) | undefined;

export async function addIntegration(supplierId: number, _: IntegrationState, fd: FormData): Promise<IntegrationState> {
  try {
    const user = await assertPermission("suppliers");
    const p = parseForm(z.object({
      name: zf.str(160), apiVersion: zf.str(20), environment: z.enum(["sandbox", "production"]), baseUrl: url,
      authType: zf.oneOf(AUTH_TYPES), status: zf.oneOf(NEW_STATUSES),
    }), fd);
    if (p.state) return p.state;
    const [s] = await db.select({ name: suppliers.name }).from(suppliers).where(eq(suppliers.id, supplierId));
    if (!s) return { error: "Supplier not found." };
    const [last] = await db.select({ id: integrations.id }).from(integrations).orderBy(desc(integrations.id)).limit(1);
    const code = nextCode("INT", last?.id);
    // creating an integration never activates it: production activation is a separate step
    const [res] = await db.insert(integrations).values({
      ...p.data, code, type: "supply", supplierId, ownerId: user.id, health: "not monitored", lifecycleStage: STAGE_OF[p.data.status],
    }).$returningId();
    await audit(user.id, "created", "supplier", supplierId, `added integration ${code} “${p.data.name}” (${p.data.environment})`, { next: code });
    refresh(supplierId);
    return { ok: true, id: res.id };
  } catch (e) {
    return errorState(e);
  }
}

export async function updateIntegration(intId: number, _: ActionState | undefined, fd: FormData): Promise<ActionState | undefined> {
  try {
    const user = await assertPermission("suppliers");
    const p = parseForm(z.object({ name: zf.str(160), apiVersion: zf.str(20), status: zf.oneOf(EDIT_STATUSES), baseUrl: url, ownerId: zf.optInt() }), fd);
    if (p.state) return p.state;
    const i = await supplierIntegration(intId);
    await db.update(integrations).set(p.data).where(eq(integrations.id, intId));
    const changed = (["name", "apiVersion", "status", "baseUrl"] as const).filter((k) => String(i[k] ?? "") !== String(p.data[k] ?? ""));
    if (changed.length || i.ownerId !== p.data.ownerId) {
      const first = changed[0];
      await audit(user.id, "updated", "supplier", i.supplierId, `updated integration ${i.code}`,
        first ? { previous: String(i[first] ?? "—"), next: String(p.data[first] ?? "—") } : undefined);
    }
    refresh(i.supplierId);
    return { ok: true };
  } catch (e) {
    return errorState(e);
  }
}

export async function addEndpoint(intId: number, _: ActionState | undefined, fd: FormData): Promise<ActionState | undefined> {
  try {
    const user = await assertPermission("suppliers");
    const p = parseForm(z.object({
      name: zf.str(120), method: z.enum(["GET", "POST", "PUT"]),
      path: zf.str(200).regex(/^\/[\w\-./{}]*$/, "Start with / and use letters, numbers, - _ . / { }"),
      timeoutSec: zf.int(1).max(120, "120 seconds at most"), rateLimitPerMin: zf.int(1),
    }), fd);
    if (p.state) return p.state;
    const i = await supplierIntegration(intId);
    await db.insert(integrationEndpoints).values({ ...p.data, integrationId: intId, status: "testing" });
    await audit(user.id, "updated", "supplier", i.supplierId, `added endpoint ${p.data.method} ${p.data.path} to ${i.code}`, { next: `${p.data.method} ${p.data.path}` });
    refresh(i.supplierId);
    return { ok: true };
  } catch (e) {
    return errorState(e);
  }
}

export type TestResult = { ok: boolean; message: string; ms?: number } | { error: string };

/** "Test": a reachability request (HEAD) to the endpoint on the integration's base URL. */
export async function testEndpoint(endpointId: number): Promise<TestResult> {
  try {
    await assertPermission("suppliers");
    const [e] = await db.select({ e: integrationEndpoints, baseUrl: integrations.baseUrl, timeout: integrations.timeoutSec })
      .from(integrationEndpoints).innerJoin(integrations, eq(integrationEndpoints.integrationId, integrations.id)).where(eq(integrationEndpoints.id, endpointId));
    if (!e) return { error: "Endpoint not found." };
    if (!e.baseUrl) return { ok: false, message: "No base URL is configured for this integration." };
    const target = e.baseUrl.replace(/\/$/, "") + e.e.path.replace(/\{[^}]+\}/g, "test");
    const r = await probeUrl(target, e.e.timeoutSec * 1000);
    return r.ok ? { ok: true, message: `responded with HTTP ${r.status}`, ms: r.ms } : { ok: false, message: r.message, ms: r.ms };
  } catch (err) {
    return { error: errorState(err)?.error ?? "Test failed." };
  }
}

/** Run Integration Test: credentials, endpoints and mappings; the result is stored on the integration. */
export async function runIntegrationTest(intId: number): Promise<TestResult> {
  try {
    const user = await assertPermission("suppliers");
    const i = await supplierIntegration(intId);
    const now = new Date();
    const [[cred], eps, maps] = await Promise.all([
      db.select().from(apiCredentials).where(and(eq(apiCredentials.ownerType, "supplier"), eq(apiCredentials.ownerId, i.supplierId), eq(apiCredentials.status, "active"))).limit(1),
      db.select().from(integrationEndpoints).where(eq(integrationEndpoints.integrationId, intId)),
      db.select({ status: fieldMappings.status }).from(fieldMappings).where(eq(fieldMappings.integrationId, intId)),
    ]);
    const problems: string[] = [];
    if (!cred) problems.push("no active credential");
    else if (cred.expiresAt && cred.expiresAt < now) problems.push("credential expired");
    if (!eps.length) problems.push("no endpoints configured");
    const unreachable: string[] = [];
    if (i.baseUrl) {
      for (const ep of eps) {
        const r = await probeUrl(i.baseUrl.replace(/\/$/, "") + ep.path.replace(/\{[^}]+\}/g, "test"), ep.timeoutSec * 1000);
        if (!r.ok) unreachable.push(ep.name);
      }
    } else problems.push("no base URL");
    if (unreachable.length) problems.push(`unreachable: ${unreachable.join(", ")}`);
    const unmapped = maps.filter((m) => m.status !== "mapped").length;
    if (unmapped) problems.push(`${unmapped} unmapped value${unmapped === 1 ? "" : "s"}`);

    const ok = problems.length === 0;
    const message = ok ? "authentication, endpoints, mappings and postback connectivity passed." : `failed: ${problems.join("; ")}.`;
    await db.update(integrations).set({ lastTestAt: now, lastTestResult: `${ok ? "pass" : "fail"}|${message}`.slice(0, 300) }).where(eq(integrations.id, intId));
    await audit(user.id, "tested", "supplier", i.supplierId, `ran integration test on ${i.code}: ${ok ? "passed" : "failed"}`, { next: ok ? "Passed" : "Failed" });
    refresh(i.supplierId);
    return { ok, message };
  } catch (err) {
    return { error: errorState(err)?.error ?? "Test failed." };
  }
}

export type SecretState = (ActionState & { key?: string; secret?: string }) | undefined;

/** First key for a supplier that has none (rotate needs an existing one). The secret is shown once. */
export async function createSupplierCredential(supplierId: number): Promise<SecretState> {
  try {
    const user = await assertPermission("suppliers");
    const [sup] = await db.select({ id: suppliers.id, environment: suppliers.environment }).from(suppliers).where(eq(suppliers.id, supplierId));
    if (!sup) return { error: "Supplier not found." };
    const [active] = await db.select({ id: apiCredentials.id }).from(apiCredentials)
      .where(and(eq(apiCredentials.ownerType, "supplier"), eq(apiCredentials.ownerId, supplierId), eq(apiCredentials.status, "active"))).limit(1);
    if (active) return { error: "This supplier already has an active API key; rotate it instead." };
    const secret = randomBytes(24).toString("base64url");
    const prefix = `hbg_sup_${sup.environment === "production" ? "live" : "test"}_${randomBytes(3).toString("hex")}`;
    const [res] = await db.insert(apiCredentials).values({
      ownerType: "supplier", ownerId: supplierId, label: "Supply key", environment: sup.environment, keyPrefix: prefix, keyHash: await bcrypt.hash(secret, 10),
    }).$returningId();
    await audit(user.id, "created_credential", "supplier", supplierId, `generated ${sup.environment} API key ${prefix}`, { next: `CRD-${String(res.id).padStart(6, "0")}` });
    return { ok: true, key: prefix, secret };
  } catch (e) {
    return errorState(e);
  }
}

/** Rotate: issue a new key for the supplier and revoke the old one. The secret is shown once. */
export async function rotateSupplierCredential(credId: number): Promise<SecretState> {
  try {
    const user = await assertPermission("suppliers");
    const [old] = await db.select().from(apiCredentials).where(eq(apiCredentials.id, credId));
    if (!old || old.ownerType !== "supplier" || old.status !== "active") return { error: "This credential is no longer active." };
    const secret = randomBytes(24).toString("base64url");
    const prefix = `hbg_sup_${old.environment === "production" ? "live" : "test"}_${randomBytes(3).toString("hex")}`;
    const [res] = await db.insert(apiCredentials).values({
      ownerType: "supplier", ownerId: old.ownerId, label: old.label, environment: old.environment,
      keyPrefix: prefix, keyHash: await bcrypt.hash(secret, 10), expiresAt: old.expiresAt,
    }).$returningId();
    await db.update(apiCredentials).set({ status: "revoked" }).where(eq(apiCredentials.id, old.id));
    await audit(user.id, "rotated_credential", "supplier", old.ownerId, `rotated ${old.environment} API credential ${old.keyPrefix} → ${prefix}`,
      { previous: `CRD-${String(old.id).padStart(6, "0")}`, next: `CRD-${String(res.id).padStart(6, "0")}` });
    refresh(old.ownerId);
    return { ok: true, key: prefix, secret };
  } catch (e) {
    return errorState(e);
  }
}

export type IpEntry = { ip: string; description: string };
const readIps = async (json: string | null): Promise<IpEntry[]> => {
  try { const v = json ? JSON.parse(json) : []; return Array.isArray(v) ? v : []; } catch { return []; }
};

export type IpState = (ActionState & { values?: IpEntry }) | undefined;

export async function addSupplierIp(supplierId: number, _: IpState, fd: FormData): Promise<IpState> {
  try {
    const user = await assertPermission("suppliers");
    const values = { ip: String(fd.get("ip") ?? "").trim(), description: String(fd.get("description") ?? "").trim().slice(0, 120) };
    if (!IP_OR_CIDR.test(values.ip)) return { values, fieldErrors: { ip: "Enter a valid IP address or CIDR range, e.g. 203.0.113.10" } };
    const [s] = await db.select({ ipWhitelist: suppliers.ipWhitelist }).from(suppliers).where(eq(suppliers.id, supplierId));
    if (!s) return { error: "Supplier not found." };
    const list = await readIps(s.ipWhitelist);
    if (list.some((x) => x.ip === values.ip)) return { values, fieldErrors: { ip: `${values.ip} is already on the whitelist` } };
    await db.update(suppliers).set({ ipWhitelist: JSON.stringify([...list, { ip: values.ip, description: values.description || "Approved IP" }]) }).where(eq(suppliers.id, supplierId));
    await audit(user.id, "updated", "supplier", supplierId, `added ${values.ip} to the IP whitelist`, { previous: "—", next: values.ip });
    refresh(supplierId);
    return { ok: true };
  } catch (e) {
    return errorState(e);
  }
}

export async function removeSupplierIp(supplierId: number, ip: string) {
  const user = await assertPermission("suppliers");
  const [s] = await db.select({ ipWhitelist: suppliers.ipWhitelist }).from(suppliers).where(eq(suppliers.id, supplierId));
  if (!s) return;
  const list = (await readIps(s.ipWhitelist)).filter((x) => x.ip !== ip);
  // with no addresses left, IP restriction would block every request, so it is switched off
  await db.update(suppliers).set({ ipWhitelist: list.length ? JSON.stringify(list) : null, ...(list.length ? {} : { ipRestriction: false }) }).where(eq(suppliers.id, supplierId));
  await audit(user.id, "updated", "supplier", supplierId, `removed ${ip} from the IP whitelist`, { previous: ip, next: "—" });
  refresh(supplierId);
}
