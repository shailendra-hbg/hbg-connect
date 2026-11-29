"use server";

import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, clients, apiCredentials } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { IP_OR_CIDR } from "@/lib/validators";
import { errorState, parseForm, zf, type ActionState } from "@/lib/actions";
import { nextCode } from "@/lib/utils";
import { REDIRECT_KEYS, type QualityRequirements } from "@/config/client-rules";
import { CLIENT_TYPES, PARTNER_STATUSES, INTEGRATION_KINDS, API_ENVIRONMENTS, CURRENCIES, PAYMENT_TERMS, COUNTRY_REGIONS } from "@/config/options";

const optUrl = () => z.union([z.literal(""), z.url("Enter a valid URL, e.g. https://example.com")]).optional().transform((v) => v || null);

const schema = z.object({
  name: zf.str(160),
  code: z.string().max(20).regex(/^[A-Za-z0-9-]*$/, "Letters, numbers and dashes only").optional().transform((v) => v?.toUpperCase() || null),
  type: z.enum(CLIENT_TYPES, "Select a client type"),
  status: zf.oneOf(PARTNER_STATUSES),
  industry: zf.optStr(60),
  website: optUrl(),
  accountOwnerId: zf.optInt(),
  contactName: zf.str(120),
  contactTitle: zf.optStr(120),
  contactEmail: zf.email(),
  contactPhone: zf.optStr(40),
  addressLine: zf.optStr(255),
  country: z.string("Select a country").min(1, "Select a country").max(80),
  state: zf.optStr(80),
  city: zf.optStr(80),
  postalCode: zf.optStr(20),
  apiEnabled: zf.bool(),
  webhooksEnabled: zf.bool(),
  ipRestriction: zf.bool(),
  ipWhitelist: z.string().optional().transform((v) => [...new Set((v ?? "").split(/[\s,]+/).filter(Boolean))]),
  integrationType: zf.oneOf(INTEGRATION_KINDS),
  environment: zf.oneOf(API_ENVIRONMENTS),
  rateLimitPerMin: zf.int(1),
  monthlyRequestLimit: zf.int(0),
  callbackUrl: optUrl(),
  currency: zf.oneOf(CURRENCIES),
  paymentTerms: zf.oneOf(PAYMENT_TERMS),
  taxId: zf.optStr(60),
  creditLimit: zf.num(0),
  billingEmail: zf.optEmail(),
  notes: zf.optStr(2000),
}).superRefine((d, ctx) => {
  const bad = d.ipWhitelist.find((ip) => !IP_OR_CIDR.test(ip));
  if (bad) ctx.addIssue({ code: "custom", path: ["ipWhitelist"], message: `“${bad}” is not a valid IP address or CIDR range` });
  else if (d.ipRestriction && !d.ipWhitelist.length) ctx.addIssue({ code: "custom", path: ["ipWhitelist"], message: "Add at least one IP address, or turn IP Restriction off" });
  if (d.webhooksEnabled && !d.callbackUrl) ctx.addIssue({ code: "custom", path: ["callbackUrl"], message: "A callback URL is required when webhooks are enabled" });
});

/** Form values → table columns (region follows the country; the IP list is stored one per line). */
function toRow({ code: _code, ipWhitelist, ...d }: z.infer<typeof schema>) {
  void _code;
  return { ...d, region: COUNTRY_REGIONS[d.country] ?? null, ipWhitelist: ipWhitelist.length ? ipWhitelist.join("\n") : null };
}

export type ClientState = (ActionState & { id?: number; name?: string }) | undefined;

export async function createClient(_: ClientState, fd: FormData): Promise<ClientState> {
  try {
    const user = await assertPermission("clients");
    const p = parseForm(schema, fd);
    if (p.state) return p.state;
    const [last] = await db.select({ id: clients.id }).from(clients).orderBy(desc(clients.id)).limit(1);
    const code = p.data.code ?? nextCode("CL", last?.id);
    if (p.data.code) {
      const [dup] = await db.select({ id: clients.id }).from(clients).where(eq(clients.code, code));
      if (dup) return { error: "Please fix the highlighted fields.", fieldErrors: { code: `${code} is already used by another client` } };
    }
    // API health is measured, not entered: new clients start in testing (or n/a without API access)
    const [res] = await db.insert(clients).values({ ...toRow(p.data), code, apiHealth: p.data.apiEnabled ? "testing" : "n/a" }).$returningId();
    await audit(user.id, "created", "client", res.id, `created client “${p.data.name}” (${code})`);
    revalidatePath("/clients");
    return { ok: true, id: res.id, name: p.data.name };
  } catch (e) {
    return errorState(e);
  }
}

export async function updateClient(id: number, _: ClientState, fd: FormData): Promise<ClientState> {
  try {
    const user = await assertPermission("clients");
    const p = parseForm(schema, fd);
    if (p.state) return p.state;
    await db.update(clients).set(toRow(p.data)).where(eq(clients.id, id));
    await audit(user.id, "updated", "client", id, `updated client “${p.data.name}”`);
  } catch (e) {
    return errorState(e);
  }
  revalidatePath("/clients");
  redirect(`/clients/${id}`);
}

export async function setClientStatus(id: number, status: (typeof PARTNER_STATUSES)[number]) {
  const user = await assertPermission("clients");
  const [c] = await db.select({ name: clients.name }).from(clients).where(eq(clients.id, id));
  await db.update(clients).set({ status }).where(eq(clients.id, id));
  await audit(user.id, "status_changed", "client", id, `set client “${c?.name}” to ${status}`);
  revalidatePath(`/clients/${id}`);
  revalidatePath("/clients");
}

/** Internal Notes card on the client overview */
export async function updateClientNotes(id: number, _: ActionState | undefined, fd: FormData): Promise<ActionState | undefined> {
  try {
    const user = await assertPermission("clients");
    const notes = String(fd.get("notes") ?? "").trim();
    if (notes.length > 2000) return { error: "Notes can be at most 2,000 characters." };
    await db.update(clients).set({ notes: notes || null }).where(eq(clients.id, id));
    await audit(user.id, "updated", "client", id, "updated the internal notes");
    revalidatePath(`/clients/${id}`);
    return { ok: true };
  } catch (e) {
    return errorState(e);
  }
}

export type KeyState = (ActionState & { key?: string }) | undefined;

const credSchema = z.object({
  ownerType: z.enum(["client", "supplier"]),
  ownerId: zf.int(1),
  label: zf.str(120),
  environment: z.enum(["production", "sandbox"]),
  expiresInDays: z.coerce.number().int().min(0).max(730),
});

/** Generates an API key; the plain key is returned once and only a hash is stored. */
export async function generateCredential(_: KeyState, fd: FormData): Promise<KeyState> {
  try {
    const p = parseForm(credSchema, fd);
    if (p.state) return p.state;
    const { ownerType, ownerId, label, environment, expiresInDays } = p.data;
    const user = await assertPermission(ownerType === "client" ? "clients" : "suppliers");
    const secret = randomBytes(24).toString("base64url");
    const prefix = `hbg_${environment === "production" ? "live" : "test"}_${randomBytes(3).toString("hex")}`;
    const key = `${prefix}.${secret}`;
    await db.insert(apiCredentials).values({
      ownerType, ownerId, label, environment, keyPrefix: prefix, keyHash: await bcrypt.hash(secret, 10),
      expiresAt: expiresInDays ? new Date(Date.now() + expiresInDays * 86400000) : null,
    });
    await audit(user.id, "created", ownerType, ownerId, `generated ${environment} API key “${label}” (${prefix})`);
    revalidatePath("/", "layout");
    return { ok: true, key };
  } catch (e) {
    return errorState(e);
  }
}

export async function revokeCredential(id: number) {
  const [cred] = await db.select().from(apiCredentials).where(eq(apiCredentials.id, id));
  if (!cred) return;
  const user = await assertPermission(cred.ownerType === "client" ? "clients" : "suppliers");
  await db.update(apiCredentials).set({ status: "revoked" }).where(and(eq(apiCredentials.id, id)));
  await audit(user.id, "revoked", cred.ownerType, cred.ownerId, `revoked API key ${cred.keyPrefix}`);
  revalidatePath("/", "layout");
}

/* PRD 11.5: the client's redirect URLs and quality requirements */
export async function updateClientRules(id: number, _: ActionState | undefined, fd: FormData): Promise<ActionState | undefined> {
  try {
    const user = await assertPermission("clients");
    const url = z.union([z.literal(""), z.url()]);
    const redirects: Record<string, string> = {};
    for (const [k, label] of REDIRECT_KEYS) {
      const v = String(fd.get(`r_${k}`) ?? "").trim();
      if (!url.safeParse(v).success || v.length > 500) return { error: `${label} redirect must be a valid URL.` };
      if (v) redirects[k] = v;
    }
    const num = (k: string, min: number, max: number) => { const n = Number(fd.get(k)); return Number.isFinite(n) && n >= min && n <= max ? n : null; };
    const maxRejectionPct = num("maxRejectionPct", 0, 100), minSupplierQuality = num("minSupplierQuality", 0, 100), dedupeDays = num("dedupeDays", 0, 365), speederPct = num("speederPct", 0, 100);
    if (maxRejectionPct == null || minSupplierQuality == null || dedupeDays == null || speederPct == null) return { error: "Check the quality numbers: percentages are 0 to 100 and dedupe is 0 to 365 days." };
    const text = (k: string) => String(fd.get(k) ?? "").trim().slice(0, 1000);
    const quality: QualityRequirements = { maxRejectionPct, minSupplierQuality, blockVpn: fd.get("blockVpn") === "on", dedupeDays: Math.round(dedupeDays), speederPct,
      rejectionPolicy: text("rejectionPolicy"), securityNotes: text("securityNotes"), restrictions: text("restrictions") };
    const [prev] = await db.select({ r: clients.redirectRules, q: clients.qualityRequirements }).from(clients).where(eq(clients.id, id));
    if (!prev) return { error: "Client not found." };
    await db.update(clients).set({ redirectRules: redirects, qualityRequirements: quality }).where(eq(clients.id, id));
    await audit(user.id, "updated", "client", id, "updated the redirect rules and quality requirements", { previous: JSON.stringify({ redirects: prev.r, quality: prev.q }), next: JSON.stringify({ redirects, quality }) });
    revalidatePath(`/clients/${id}`);
    return { ok: true };
  } catch (e) {
    return errorState(e);
  }
}
