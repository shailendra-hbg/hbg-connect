"use server";

import { sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { errorState, type ActionState } from "@/lib/actions";
import { apiPublicUrl } from "@/lib/supplier-links";
import { randomBytes } from "node:crypto";

type Row = Record<string, unknown>;

/* Sync Now only queues a run: the API service picks queued runs up within about 30 seconds and does the partner calls itself */
export async function queuePartnerSync(integrationId: number): Promise<ActionState> {
  try {
    const user = await assertPermission("integrations");
    if (!canDo(user.permissions, "API.Integration.Edit")) return { error: "You do not have permission to run a sync." };
    const [[busy]] = (await db.execute(sql`SELECT COUNT(*) AS c FROM partner_sync_runs WHERE integration_id = ${integrationId} AND outcome IN ('queued', 'running')`)) as unknown as [Row[]];
    if (Number(busy.c)) return { error: "A sync for this partner is already queued or running." };
    const [[it]] = (await db.execute(sql`SELECT name FROM integrations WHERE id = ${integrationId}`)) as unknown as [Row[]];
    if (!it) return { error: "Integration not found." };
    const at = new Date().toISOString().slice(0, 19).replace("T", " ");
    const [res] = (await db.execute(sql`INSERT INTO partner_sync_runs (integration_id, kind, mode, started_at, outcome) VALUES (${integrationId}, 'inventory', 'queued', ${at}, 'queued')`)) as unknown as [{ insertId: number }];
    await audit(user.id, "updated", "integration", integrationId, `queued an inventory sync for ${String(it.name)} (run #${res.insertId})`);
    revalidatePath("/integrations/partner-inventory");
    return { ok: true };
  } catch (e) {
    return errorState(e);
  }
}

const GENDERS = ["", "Male", "Female"], DEVICES = ["Desktop", "Mobile", "Tablet"];

/* Live Test: a one-time ticket (30 minutes) and the entry link that uses it. The API service runs the real
   security checks and routing, but the session earns and costs nothing and never reaches the supplier. */
export async function createTestEntry(_: unknown, fd: FormData): Promise<{ ok?: boolean; error?: string; url?: string }> {
  try {
    const user = await assertPermission("integrations");
    if (!canDo(user.permissions, "API.Integration.Edit")) return { error: "You do not have permission to run a test entry." };
    const supplierId = Number(fd.get("supplierId")), country = String(fd.get("country") ?? "").toUpperCase(), gender = String(fd.get("gender") ?? ""),
      device = String(fd.get("device") ?? "Desktop"), ageRaw = String(fd.get("age") ?? "").trim(), survey = Number(fd.get("survey")) || null;
    const zip = String(fd.get("zip") ?? "").trim();
    if (zip && !/^[A-Za-z0-9 -]{3,12}$/.test(zip)) return { error: "Enter a valid postal code." };
    if (!/^[A-Z]{2}$/.test(country)) return { error: "Select a country." };
    if (ageRaw && !/^\d{1,3}$/.test(ageRaw)) return { error: "Age must be a number." };
    if (!GENDERS.includes(gender) || !DEVICES.includes(device)) return { error: "Select a valid gender and device." };
    const [[sup]] = (await db.execute(sql`SELECT id, code, name FROM suppliers WHERE id = ${supplierId} AND status = 'active' AND traffic_status = 'enabled'`)) as unknown as [Row[]];
    if (!sup) return { error: "Select an active supplier with traffic enabled." };
    const ticket = randomBytes(16).toString("hex"), rid = `ADMIN-TEST-${Date.now().toString(36).toUpperCase()}`;
    const profile = [country, ageRaw && `age ${ageRaw}`, gender, device, survey ? `survey ${survey}` : "best match"].filter(Boolean).join(" • ");
    const at = (d: Date) => d.toISOString().slice(0, 19).replace("T", " ");
    await db.execute(sql`INSERT INTO partner_test_tickets (ticket, supplier_id, created_by, profile, created_at, expires_at)
      VALUES (${ticket}, ${supplierId}, ${user.id}, ${profile}, ${at(new Date())}, ${at(new Date(Date.now() + 30 * 60_000))})`);
    const q = new URLSearchParams({ sup: String(sup.code), rid, country, device, test: ticket });
    if (ageRaw) q.set("age", ageRaw);
    /* partners that ask for a birth date get 1 January of the matching year */
    if (zip) q.set("zip", zip);
    if (ageRaw) q.set("dob", `${new Date().getUTCFullYear() - Number(ageRaw)}-01-01`);
    if (gender) q.set("gender", gender);
    if (survey) q.set("ps", String(survey));
    await audit(user.id, "created", "supplier", supplierId, `created a Live Test entry for ${String(sup.name)} (${profile})`);
    revalidatePath("/integrations/partner-inventory");
    return { ok: true, url: `${apiPublicUrl()}/entry?${q.toString()}` };
  } catch (e) {
    return { ...errorState(e) };
  }
}
