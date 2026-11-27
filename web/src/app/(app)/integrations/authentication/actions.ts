"use server";

/* authentication.php: Add / Edit Credential Reference, Request Credential Rotation, Add / Edit IP Rule.
   Only references and lifecycle metadata are stored; secret values never reach this app. */

import { and, eq, inArray, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, credentialRefs, integrations, ipAllowlist } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { errorState, type ActionState } from "@/lib/actions";
import { cidrError } from "@/config/api-settings";
import { AUTH_METHODS, SECRET_REF, overlaps } from "@/config/authentication";

type Result = NonNullable<ActionState>;
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
const fail = (fieldErrors: Record<string, string>): Result => ({ error: "Please fix the highlighted fields.", fieldErrors });
const done = () => { revalidatePath("/integrations/authentication"); revalidatePath("/admin/api-settings"); };
async function gate(perm: string) {
  const user = await assertPermission("integrations");
  if (!canDo(user.permissions, perm)) throw new Error("You don't have permission to do that");
  return user;
}

export async function saveCredentialRef(id: number | null, _: Result | undefined, fd: FormData): Promise<Result> {
  try {
    const f = { integrationId: Number(str(fd, "integrationId")), authType: str(fd, "authType"), secretRef: str(fd, "secretRef"), environment: str(fd, "environment"), createdOn: str(fd, "createdOn"),
      expiresOn: str(fd, "expiresOn"), nextRotationOn: str(fd, "nextRotationOn"), ownerId: Number(str(fd, "ownerId")) || null, changeReason: str(fd, "changeReason") };
    /* production references need the administer right; sandbox ones only edit */
    const user = await gate(f.environment === "production" ? "API.Credential.Administer" : "API.Credential.Edit");
    const e: Record<string, string> = {};
    const [int] = f.integrationId ? await db.select({ id: integrations.id }).from(integrations).where(eq(integrations.id, f.integrationId)) : [];
    if (!int) e.integrationId = "Select an integration.";
    if (!AUTH_METHODS.includes(f.authType)) e.authType = "Select an authentication type.";
    if (!SECRET_REF.test(f.secretRef)) e.secretRef = "Enter a secret-manager reference such as vault://integrations/int-000001/production/api-key, never the secret itself.";
    if (!["production", "sandbox"].includes(f.environment)) e.environment = "Select an environment.";
    for (const k of ["createdOn", "expiresOn", "nextRotationOn"] as const) if (f[k] && !isDate(f[k])) e[k] = "Enter a valid date.";
    if (f.createdOn && f.expiresOn && f.expiresOn < f.createdOn) e.expiresOn = "Expiry date cannot precede creation date.";
    if (f.createdOn && f.nextRotationOn && f.nextRotationOn < f.createdOn) e.nextRotationOn = "Next rotation cannot precede creation date.";
    if (id && !f.changeReason) e.changeReason = "A change reason is required when editing an existing credential.";
    if (f.changeReason.length > 300) e.changeReason = "Keep it under 300 characters.";
    const [dupe] = SECRET_REF.test(f.secretRef) ? await db.select({ id: credentialRefs.id }).from(credentialRefs).where(and(eq(credentialRefs.secretRef, f.secretRef), id ? ne(credentialRefs.id, id) : undefined)) : [];
    if (dupe) e.secretRef = "This reference is already registered.";
    if (Object.keys(e).length) return fail(e);
    const values = { integrationId: f.integrationId, authType: f.authType, secretRef: f.secretRef, environment: f.environment, expiresOn: f.expiresOn || null, nextRotationOn: f.nextRotationOn || null, ownerId: f.ownerId, changeReason: f.changeReason || null };
    if (id) {
      const [cur] = await db.select().from(credentialRefs).where(eq(credentialRefs.id, id));
      if (!cur) return { error: "Credential reference not found." };
      await db.update(credentialRefs).set({ ...values, ...(f.createdOn ? { createdOn: f.createdOn } : {}) }).where(eq(credentialRefs.id, id));
      const changed = (["authType", "secretRef", "environment", "expiresOn", "nextRotationOn"] as const).filter((k) => (cur[k] ?? "") !== (values[k] ?? ""));
      await audit(user.id, "updated", "credential_ref", id, `Credential metadata updated (${changed.join(", ") || "owner / reason"}): ${f.changeReason}`,
        { previous: changed.map((k) => `${k}: ${cur[k] ?? "—"}`).join("; ") || null, next: changed.map((k) => `${k}: ${values[k] ?? "—"}`).join("; ") || null });
    } else {
      const label = `${f.environment === "sandbox" ? "Sandbox" : "Production"} ${f.authType === "OAuth 2.0" ? "OAuth Client" : f.authType} Reference`;
      const [r] = await db.insert(credentialRefs).values({ ...values, label, createdOn: f.createdOn || new Date().toISOString().slice(0, 10) }).$returningId();
      await audit(user.id, "created", "credential_ref", r.id, `Credential reference added for integration #${f.integrationId} (${f.environment} ${f.authType})${f.changeReason ? `: ${f.changeReason}` : ""}`, { next: "Version 1" });
    }
    done();
    return { ok: true };
  } catch (err) {
    return errorState(err) as Result;
  }
}

/** queues a rotation for the secure backend workflow; the secret itself is rotated in the secret manager, not here */
export async function requestRotation(id: number, _: Result | undefined, fd: FormData): Promise<Result> {
  try {
    const user = await gate("API.Credential.Edit");
    const reason = str(fd, "reason");
    if (!reason) return fail({ reason: "Please provide a rotation reason." });
    const [cur] = await db.select().from(credentialRefs).where(eq(credentialRefs.id, id));
    if (!cur) return { error: "Credential reference not found." };
    if (cur.revoked) return { error: "A revoked reference cannot be rotated." };
    if (cur.rotationRequestedAt) return { error: "A rotation is already pending for this reference." };
    await db.update(credentialRefs).set({ rotationRequestedAt: new Date(), rotationReason: reason.slice(0, 300) }).where(eq(credentialRefs.id, id));
    await audit(user.id, "rotation_requested", "credential_ref", id, `Rotation requested: ${reason.slice(0, 300)}`, { previous: `Version ${cur.version}`, next: `Version ${cur.version + 1} (pending)` });
    done();
    return { ok: true };
  } catch (err) {
    return errorState(err) as Result;
  }
}

/** new rules wait for a second System Administrator in API Settings; turning a rule back on sends it for approval again */
export async function saveIpRule(id: number | null, _: Result | undefined, fd: FormData): Promise<Result> {
  try {
    const user = await gate("API.Integration.Edit");
    const f = { integrationId: Number(str(fd, "integrationId")), environment: str(fd, "environment"), cidr: str(fd, "cidr"), purpose: str(fd, "purpose"), status: str(fd, "status"), reason: str(fd, "reason") };
    const e: Record<string, string> = {};
    const [int] = f.integrationId ? await db.select({ id: integrations.id }).from(integrations).where(eq(integrations.id, f.integrationId)) : [];
    if (!int) e.integrationId = "Select an integration.";
    if (!["production", "sandbox"].includes(f.environment)) e.environment = "Select an environment.";
    const bad = cidrError(f.cidr);
    if (bad) e.cidr = bad;
    if (!f.purpose) e.purpose = "Enter the purpose of this rule.";
    if (!["active", "inactive"].includes(f.status)) e.status = "Select a status.";
    if (id && !f.reason) e.reason = "A reason is required when updating an IP rule.";
    if (!bad && int) {
      const others = await db.select({ id: ipAllowlist.id, cidr: ipAllowlist.cidr }).from(ipAllowlist).where(and(eq(ipAllowlist.integrationId, f.integrationId), eq(ipAllowlist.environment, f.environment), inArray(ipAllowlist.status, ["pending", "active"]), id ? ne(ipAllowlist.id, id) : undefined));
      const hit = others.find((o) => overlaps(o.cidr, f.cidr));
      if (hit && f.status === "active") e.cidr = `Overlaps ${hit.cidr} (IPR-${String(hit.id).padStart(6, "0")}) for this integration and environment.`;
    }
    if (Object.keys(e).length) return fail(e);
    if (id) {
      const [cur] = await db.select().from(ipAllowlist).where(eq(ipAllowlist.id, id));
      if (!cur) return { error: "IP rule not found." };
      const status = f.status === "inactive" ? "disabled" : cur.status === "active" && cur.cidr === f.cidr ? "active" : "pending";
      await db.update(ipAllowlist).set({ integrationId: f.integrationId, environment: f.environment, cidr: f.cidr, label: f.purpose.slice(0, 120), status, reason: f.reason.slice(0, 255), updatedAt: new Date(),
        ...(status === "pending" ? { requestedBy: user.id, approvedBy: null, approvedAt: null } : {}) }).where(eq(ipAllowlist.id, id));
      await audit(user.id, "ip_updated", "ip_rule", id, `IP rule ${f.cidr} updated: ${f.reason}`, { previous: `${cur.cidr} ${cur.status}`, next: `${f.cidr} ${status}` });
    } else {
      const status = f.status === "inactive" ? "disabled" : "pending";
      const [r] = await db.insert(ipAllowlist).values({ integrationId: f.integrationId, environment: f.environment, cidr: f.cidr, label: f.purpose.slice(0, 120), reason: f.reason.slice(0, 255) || null, status, requestedBy: user.id, updatedAt: new Date() }).$returningId();
      await audit(user.id, "ip_created", "ip_rule", r.id, `IP rule ${f.cidr} (${f.purpose}) added for ${f.environment}${status === "pending" ? "; waiting for a second admin" : ""}`, { next: `${f.cidr} ${status}` });
    }
    done();
    return { ok: true };
  } catch (err) {
    return errorState(err) as Result;
  }
}
