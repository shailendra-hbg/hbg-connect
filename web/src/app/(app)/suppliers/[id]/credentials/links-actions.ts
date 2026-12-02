"use server";

/* Supplier respondent links: redirect URLs, postback URL, and the signing secret for entry links */

import { randomBytes } from "node:crypto";
import { sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { hasPermission } from "@/lib/permissions";
import { errorState, type ActionState } from "@/lib/actions";
import { SUPPLIER_REDIRECT_KEYS } from "@/config/supplier-links";

type Row = Record<string, unknown>;
const url = z.union([z.literal(""), z.url({ protocol: /^https?$/ })]);

async function editor() {
  const user = await assertPermission("suppliers");
  if (!hasPermission(user.permissions, "suppliers", "write")) throw new Error("You do not have permission to change supplier settings.");
  return user;
}

export async function updateSupplierLinks(id: number, _: ActionState | undefined, fd: FormData): Promise<ActionState | undefined> {
  try {
    const user = await editor();
    const next: Record<string, string> = {};
    for (const [k, label] of [...SUPPLIER_REDIRECT_KEYS, ["postback", "Postback"]]) {
      const v = String(fd.get(`l_${k}`) ?? "").trim();
      if (!url.safeParse(v).success || v.length > 500) return { error: `${label} URL must be a valid http(s) URL.` };
      if (v) next[k] = v;
    }
    const requireSigned = fd.get("requireSigned") === "on";
    const [[prev]] = (await db.execute(sql`SELECT redirect_urls, entry_secret, require_signed_entry FROM suppliers WHERE id = ${id}`)) as unknown as [Row[]];
    if (!prev) return { error: "Supplier not found." };
    if (requireSigned && !prev.entry_secret) return { error: "Generate a signing secret before requiring signed entry links." };
    await db.execute(sql`UPDATE suppliers SET redirect_urls = ${Object.keys(next).length ? JSON.stringify(next) : null}, require_signed_entry = ${requireSigned ? 1 : 0} WHERE id = ${id}`);
    await audit(user.id, "updated", "supplier", id, "updated the respondent redirect and postback URLs",
      { previous: JSON.stringify({ urls: prev.redirect_urls ?? null, signed: Number(prev.require_signed_entry) === 1 }), next: JSON.stringify({ urls: next, signed: requireSigned }) });
    revalidatePath(`/suppliers/${id}/credentials`);
    return { ok: true };
  } catch (e) {
    return errorState(e);
  }
}

/** a new secret replaces the old one at once; it is shown a single time so it can be shared with the supplier */
export async function rotateEntrySecret(id: number): Promise<{ ok?: boolean; error?: string; secret?: string }> {
  try {
    const user = await editor();
    const secret = randomBytes(24).toString("base64url");
    const r = (await db.execute(sql`UPDATE suppliers SET entry_secret = ${secret} WHERE id = ${id}`)) as unknown as [{ affectedRows: number }];
    if (!r[0].affectedRows) return { error: "Supplier not found." };
    await audit(user.id, "updated", "supplier", id, "generated a new entry link signing secret");
    revalidatePath(`/suppliers/${id}/credentials`);
    return { ok: true, secret };
  } catch (e) {
    return { ...errorState(e) };
  }
}
