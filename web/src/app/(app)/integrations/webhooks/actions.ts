"use server";

/* webhooks-postbacks.php: Add Webhook / Edit (Save Configuration) and Test Webhook (sandbox validation, no HTTP request) */

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, integrations, webhookConfigs } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { errorState, type ActionState } from "@/lib/actions";
import { WH_EVENTS, webhookErrors, type WebhookForm } from "@/config/webhooks";

type Result = NonNullable<ActionState> & { id?: number };
async function gate(perm: string) {
  const user = await assertPermission("integrations");
  if (!canDo(user.permissions, perm)) throw new Error("You don't have permission to do that");
  return user;
}

export async function saveWebhookConfig(id: number | null, _: Result | undefined, fd: FormData): Promise<Result> {
  try {
    const user = await gate(id ? "API.Integration.Edit" : "API.Integration.Create");
    const f = Object.fromEntries(["name", "integrationId", "direction", "eventType", "status", "url", "security", "credentialRef", "retries", "retryStrategy", "timeoutSec", "effectiveDate", "changeReason"]
      .map((k) => [k, String(fd.get(k) ?? "").trim()])) as WebhookForm;
    if (f.direction === "incoming") { f.retries = "0"; f.retryStrategy = "none"; }
    const fieldErrors = webhookErrors(f);
    if (id && !f.changeReason) fieldErrors.changeReason = "Give a reason for the change.";
    const [int] = f.integrationId ? await db.select({ id: integrations.id, code: integrations.code }).from(integrations).where(eq(integrations.id, Number(f.integrationId))) : [];
    if (f.integrationId && !int) fieldErrors.integrationId = "Select an integration.";
    if (Object.keys(fieldErrors).length) return { error: "Please fix the highlighted fields.", fieldErrors };
    const values = {
      name: f.name, integrationId: int.id, direction: f.direction, eventType: f.eventType, status: f.status, active: f.status !== "inactive", url: f.url, security: f.security,
      credentialRef: f.credentialRef || null, retries: Number(f.retries), retryStrategy: f.retryStrategy, timeoutMs: Number(f.timeoutSec) * 1000,
      effectiveDate: f.effectiveDate || null, changeReason: f.changeReason || null,
    };
    let wid = id;
    if (id) {
      const [cur] = await db.select().from(webhookConfigs).where(eq(webhookConfigs.id, id));
      if (!cur) return { error: "Webhook not found." };
      await db.update(webhookConfigs).set(values).where(eq(webhookConfigs.id, id));
      await audit(user.id, "updated", "integration", int.id, `Webhook ${f.name} updated: ${f.changeReason}`, { previous: `${cur.status} ${cur.url}`, next: `${f.status} ${f.url}` });
    } else {
      const [r] = await db.insert(webhookConfigs).values({ ...values, events: f.eventType === "Survey Outcome" ? ["complete", "terminate", "overquota", "quality_fail"] : f.eventType === "Survey Status" ? ["survey.updated"] : f.eventType === "Quota Update" ? ["quota.updated"] : ["reconciliation"] }).$returningId();
      wid = r.id;
      await audit(user.id, "created", "integration", int.id, `Webhook ${f.name} added (${f.direction}, ${f.eventType})`);
    }
    revalidatePath("/integrations/webhooks");
    revalidatePath("/admin/api-settings");
    return { ok: true, id: wid ?? undefined };
  } catch (e) {
    return errorState(e) as Result;
  }
}

/** sandbox check of a configuration: never calls the partner URL */
export async function runSandboxTest(id: number, event: string): Promise<{ ok: boolean; checks: { label: string; pass: boolean }[] } | { error: string }> {
  try {
    await gate("API.Integration.View");
    const [c] = await db.select().from(webhookConfigs).where(eq(webhookConfigs.id, id));
    if (!c) return { error: "Webhook not found." };
    if (!WH_EVENTS.includes(event)) return { error: "Choose a test event." };
    const errs = webhookErrors({ name: c.name ?? "webhook", integrationId: String(c.integrationId), direction: c.direction, eventType: c.eventType, status: c.status, url: c.url, security: c.security, credentialRef: c.credentialRef ?? "", retries: String(c.retries), retryStrategy: c.retryStrategy, timeoutSec: String(Math.round(c.timeoutMs / 1000)), effectiveDate: "", changeReason: "" });
    const checks = [
      { label: "Destination URL is HTTPS and on an allowed host", pass: !errs.url },
      { label: "Authentication type is configured", pass: !errs.security },
      { label: "Credential stored as a secret-manager reference", pass: !!c.credentialRef && !errs.credentialRef },
      { label: `Subscribed to ${event}`, pass: c.eventType === event },
      { label: "Configuration is not inactive", pass: c.status !== "inactive" },
    ];
    return { ok: checks.every((x) => x.pass), checks };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Sandbox test failed" };
  }
}
