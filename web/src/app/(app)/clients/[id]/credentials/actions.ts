"use server";

import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, apiCredentials, clients } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { errorState, type ActionState } from "@/lib/actions";
import { IP_OR_CIDR } from "@/lib/validators";

/* Actions behind the client API Credentials page (client-credentials.php). */

export type SecretState = (ActionState & { key?: string; secret?: string }) | undefined;

const KEEP_OLD = { now: 0, "24h": 86400000, "7d": 7 * 86400000 } as const;

/** Rotate: issue a new key for the same label/environment, then retire the old one now or after a grace period. */
export async function rotateCredential(credId: number, _: SecretState, fd: FormData): Promise<SecretState> {
  try {
    const user = await assertPermission("clients");
    const [old] = await db.select().from(apiCredentials).where(eq(apiCredentials.id, credId));
    if (!old || old.ownerType !== "client" || old.status !== "active") return { error: "This credential is no longer active." };
    const keep = KEEP_OLD[String(fd.get("keepOld")) as keyof typeof KEEP_OLD] ?? 0;

    const secret = randomBytes(24).toString("base64url");
    const prefix = `hbg_${old.environment === "production" ? "live" : "test"}_${randomBytes(3).toString("hex")}`;
    await db.insert(apiCredentials).values({
      ownerType: "client", ownerId: old.ownerId, label: old.label, environment: old.environment,
      keyPrefix: prefix, keyHash: await bcrypt.hash(secret, 10), expiresAt: old.expiresAt,
    });
    await db.update(apiCredentials).set(keep ? { expiresAt: new Date(Date.now() + keep) } : { status: "revoked" }).where(eq(apiCredentials.id, old.id));
    await audit(user.id, "rotated_credential", "client", old.ownerId,
      `rotated ${old.environment} API key ${old.keyPrefix} → ${prefix}${keep ? ` (old key valid for ${keep === KEEP_OLD["24h"] ? "24 hours" : "7 days"})` : ""}`);
    revalidatePath(`/clients/${old.ownerId}`, "layout");
    return { ok: true, key: prefix, secret };
  } catch (e) {
    return errorState(e);
  }
}

function readNotes(json: string | null): Record<string, string> {
  try { return json ? JSON.parse(json) : {}; } catch { return {}; }
}

export type IpState = (ActionState & { values?: { ip: string; description: string } }) | undefined;

export async function addClientIp(clientId: number, _: IpState, fd: FormData): Promise<IpState> {
  try {
    const user = await assertPermission("clients");
    const ip = String(fd.get("ip") ?? "").trim();
    const description = String(fd.get("description") ?? "").trim().slice(0, 120);
    const values = { ip, description };
    if (!IP_OR_CIDR.test(ip)) return { values, fieldErrors: { ip: "Enter a valid IP address or CIDR range, e.g. 203.0.113.10" } };
    const [c] = await db.select({ ipWhitelist: clients.ipWhitelist, ipNotes: clients.ipNotes }).from(clients).where(eq(clients.id, clientId));
    if (!c) return { error: "Client not found." };
    const list = (c.ipWhitelist ?? "").split(/\s+/).filter(Boolean);
    if (list.includes(ip)) return { values, fieldErrors: { ip: `${ip} is already on the whitelist` } };
    const notes = readNotes(c.ipNotes);
    if (description) notes[ip] = description;
    await db.update(clients).set({ ipWhitelist: [...list, ip].join("\n"), ipNotes: JSON.stringify(notes), ipRestriction: true }).where(eq(clients.id, clientId));
    await audit(user.id, "updated", "client", clientId, `added ${ip} to the IP whitelist`);
    revalidatePath(`/clients/${clientId}`, "layout");
    return { ok: true };
  } catch (e) {
    return errorState(e);
  }
}

export async function removeClientIp(clientId: number, ip: string) {
  const user = await assertPermission("clients");
  const [c] = await db.select({ ipWhitelist: clients.ipWhitelist, ipNotes: clients.ipNotes }).from(clients).where(eq(clients.id, clientId));
  if (!c) return;
  const list = (c.ipWhitelist ?? "").split(/\s+/).filter((x) => x && x !== ip);
  const notes = readNotes(c.ipNotes);
  delete notes[ip];
  // with no addresses left, IP restriction would block every request, so it is switched off
  await db.update(clients).set({ ipWhitelist: list.length ? list.join("\n") : null, ipNotes: JSON.stringify(notes), ...(list.length ? {} : { ipRestriction: false }) }).where(eq(clients.id, clientId));
  await audit(user.id, "updated", "client", clientId, `removed ${ip} from the IP whitelist`);
  revalidatePath(`/clients/${clientId}`, "layout");
}

/** New webhook signing secret: shown once, only its hash is kept. */
export async function rotateWebhookSecret(clientId: number): Promise<SecretState> {
  try {
    const user = await assertPermission("clients");
    const secret = `whsec_${randomBytes(18).toString("hex")}`;
    await db.update(clients).set({ webhookSecretHash: await bcrypt.hash(secret, 10), webhookSecretRotatedAt: new Date() }).where(eq(clients.id, clientId));
    await audit(user.id, "rotated_webhook_secret", "client", clientId, "rotated the webhook signing secret");
    revalidatePath(`/clients/${clientId}`, "layout");
    return { ok: true, secret };
  } catch (e) {
    return errorState(e);
  }
}
