"use server";

import { sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { errorState, type ActionState } from "@/lib/actions";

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
