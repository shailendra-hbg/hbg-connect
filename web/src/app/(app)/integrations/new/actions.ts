"use server";

/* add-integration.php: Save Draft (name, direction, partner) and Create Integration (full validation).
   Creates the integration, its endpoints and an optional webhook; never activates it. */

import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, clients, integrationEndpoints, integrations, suppliers, webhookConfigs } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { errorState, type ActionState } from "@/lib/actions";
import { nextCode } from "@/lib/utils";
import { INITIAL_STATUSES, METHODS, RETRY_STRATEGIES, integrationErrors, validEndpoint, type IntegrationForm } from "@/config/integrations";

export async function createIntegration(_: ActionState, fd: FormData): Promise<NonNullable<ActionState> & { id?: number; code?: string }> {
  try {
    const user = await assertPermission("integrations");
    if (!canDo(user.permissions, "API.Integration.Create")) return { error: "You don't have permission to add integrations." };
    const f = JSON.parse(String(fd.get("payload") ?? "{}")) as IntegrationForm;
    const draft = fd.get("mode") === "draft";
    const e = integrationErrors(f, draft);
    const partnerId = Number(f.partnerId);
    if (f.direction && partnerId) {
      const [p] = f.direction === "demand"
        ? await db.select({ id: clients.id }).from(clients).where(eq(clients.id, partnerId))
        : await db.select({ id: suppliers.id }).from(suppliers).where(eq(suppliers.id, partnerId));
      if (!p) e.partnerId = "Select a partner.";
    }
    if (!draft && !INITIAL_STATUSES.some(([k]) => k === f.status)) e.status = "Choose an initial status.";
    if (Object.keys(e).length) return { error: "Please fix the highlighted fields.", fieldErrors: e };

    const n = (v: string, d: number) => (v === "" || Number.isNaN(Number(v)) ? d : Number(v));
    const [last] = await db.select({ id: integrations.id }).from(integrations).orderBy(desc(integrations.id)).limit(1);
    const code = nextCode("INT", last?.id);
    const endpoints = f.endpoints.filter(validEndpoint);
    let id = 0;
    await db.transaction(async (tx) => {
      [{ id }] = await tx.insert(integrations).values({
        code, name: f.name.trim(), type: f.direction, clientId: f.direction === "demand" ? partnerId : null, supplierId: f.direction === "supply" ? partnerId : null,
        environment: f.environment === "production" ? "production" : "sandbox", apiVersion: f.apiVersion.trim() || "v1.0", authType: f.authType || "API Key",
        baseUrl: f.baseUrl.trim() || null, status: draft ? "draft" : f.status, health: "not monitored", ownerId: f.ownerId ? Number(f.ownerId) : null,
        requestsPerMinute: n(f.rpm, 1000), requestsPerHour: n(f.rph, 40000), timeoutSec: Math.max(1, Math.round(n(f.timeoutMs, 5000) / 1000)),
        retryCount: n(f.retries, 3), retryDelaySec: Math.max(0, Math.round(n(f.retryDelayMs, 2000) / 1000)), backoff: RETRY_STRATEGIES.some(([k]) => k === f.retryStrategy) ? f.retryStrategy : "Exponential",
        lifecycleStage: "sandbox", useDefaults: false, description: f.description.trim() || null, documentationUrl: f.documentationUrl.trim() || null,
        credentialRef: f.credentialRef.trim() || null, credentialEnv: f.credentialEnv || null, tokenExpiresAt: f.credentialExpires ? new Date(f.credentialExpires) : null,
      }).$returningId();
      if (endpoints.length) await tx.insert(integrationEndpoints).values(endpoints.map((ep) => ({
        integrationId: id, name: ep.name.trim(), method: (METHODS as readonly string[]).includes(ep.method) ? ep.method : "GET", path: ep.path.trim(),
        timeoutSec: Math.max(1, Math.round(Number(ep.timeoutMs) / 1000)), status: ep.active ? "testing" : "disabled",
      })));
      if (f.webhookDirection !== "disabled" && f.webhookUrl.trim()) await tx.insert(webhookConfigs).values({
        integrationId: id, direction: f.webhookDirection, url: f.webhookUrl.trim(), timeoutMs: n(f.webhookTimeoutMs, 5000), events: [f.webhookEvent || "complete"],
        security: f.webhookDirection === "incoming" ? "Bearer token" : "HMAC-SHA256 signature",
      });
    });
    await audit(user.id, "created", "integration", id, `${draft ? "Draft integration saved" : "Integration created"}: ${f.name.trim()} (${f.direction}, ${f.environment}) with ${endpoints.length} endpoint${endpoints.length === 1 ? "" : "s"}`);
    revalidatePath("/integrations");
    return { ok: true, id, code };
  } catch (err) {
    return { ...errorState(err) };
  }
}
