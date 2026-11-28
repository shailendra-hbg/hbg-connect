"use server";

/* api-exceptions.php: Save an exception (owner, status, note), Replay one failed call or all of an exception's failed calls.
   A replay re-queues the logged request for the integration worker; calls whose category is not retried stay held
   until the exception is resolved. */

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, apiErrors, apiLogs, users } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { errRef, logRef } from "@/lib/api-exceptions";
import { ERROR_CATEGORY, LOG_CATEGORY, RETRY_POLICY } from "@/config/api-exceptions";

type Res = { ok?: boolean; error?: string; message?: string };
async function gate(perm: string) {
  const user = await assertPermission("alerts");
  if (!canDo(user.permissions, perm)) throw new Error("You don't have permission to do that");
  return user;
}
const refresh = () => { revalidatePath("/alerts/api"); revalidatePath("/integrations/errors"); revalidatePath("/integrations/activity"); };

export async function saveException(id: number, status: string, ownerId: number | null, note: string): Promise<Res> {
  try {
    const user = await gate("Alert.Edit");
    if (!["open", "investigating", "monitoring", "resolved"].includes(status)) return { error: "Choose a status." };
    note = note.trim().slice(0, 1000);
    const [cur] = await db.select().from(apiErrors).where(eq(apiErrors.id, id));
    if (!cur) return { error: "Exception not found." };
    if (status === "resolved" && cur.status !== "resolved" && !note) return { error: "Say what fixed it." };
    if (ownerId) { const [o] = await db.select({ status: users.status }).from(users).where(eq(users.id, ownerId)); if (o?.status !== "active") return { error: "Choose an active owner." }; }
    const changes = [cur.status !== status && `status ${cur.status} → ${status}`, (cur.ownerId ?? null) !== ownerId && "owner"].filter(Boolean);
    if (!changes.length && !note) return { error: "Change the owner or status, or add a note." };
    await db.update(apiErrors).set({ status, ownerId, ...(status === "resolved" && cur.status !== "resolved" ? { resolvedAt: new Date().toISOString().slice(0, 10), notes: note } : {}), ...(status !== "resolved" ? { resolvedAt: null } : {}) }).where(eq(apiErrors.id, id));
    await audit(user.id, "updated", "api_error", id, [changes.length ? `${errRef(id)}: ${changes.join(", ")}` : errRef(id), note].filter(Boolean).join(". "), { previous: cur.status, next: status });
    refresh();
    return { ok: true, message: `${errRef(id)} saved` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}

async function replayable(logIds: number[]) {
  const rows = await db.select().from(apiLogs).where(and(inArray(apiLogs.id, logIds), inArray(apiLogs.retryOutcome, ["failed", "not_retried"])));
  const recs = await db.select().from(apiErrors);
  return rows.filter((l) => {
    const cat = LOG_CATEGORY[l.errorType ?? ""] ?? "";
    const rec = recs.find((r) => r.integrationId === l.integrationId && r.logErrorType === l.errorType);
    return !!RETRY_POLICY[cat]?.[0] || !rec || rec.status === "resolved";
  });
}

export async function replayCall(logId: number): Promise<Res> {
  try {
    const user = await gate("API.Logs.Configure");
    const [ok] = await replayable([logId]);
    if (!ok) return { error: "This call is not waiting for a replay, or it is held until its exception is resolved." };
    await db.update(apiLogs).set({ retryOutcome: "replayed", replayedAt: new Date(), replayedBy: user.id }).where(eq(apiLogs.id, logId));
    await audit(user.id, "replayed", "api_log", logId, `${logRef(logId)} replayed (${ok.method} ${ok.endpoint}, ${ok.correlationId ?? "no correlation id"})`, { previous: ok.retryOutcome, next: "replayed" });
    refresh();
    return { ok: true, message: `${logRef(logId)} queued for replay` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}

export async function replayException(id: number): Promise<Res> {
  try {
    const user = await gate("API.Logs.Configure");
    const [rec] = await db.select().from(apiErrors).where(eq(apiErrors.id, id));
    if (!rec || !rec.logErrorType) return { error: "This exception has no replayable API calls." };
    const cat = ERROR_CATEGORY[rec.category] ?? "";
    if (!RETRY_POLICY[cat]?.[0] && rec.status !== "resolved") return { error: `${cat} calls are held until the exception is resolved; fix the cause first.` };
    const pending = await db.select({ id: apiLogs.id }).from(apiLogs).where(and(eq(apiLogs.integrationId, rec.integrationId), eq(apiLogs.errorType, rec.logErrorType), inArray(apiLogs.retryOutcome, ["failed", "not_retried"])));
    if (!pending.length) return { error: "No failed calls are waiting for a replay." };
    await db.update(apiLogs).set({ retryOutcome: "replayed", replayedAt: new Date(), replayedBy: user.id }).where(inArray(apiLogs.id, pending.map((p) => p.id)));
    await audit(user.id, "replayed", "api_error", id, `${errRef(id)}: ${pending.length} failed calls queued for replay`);
    refresh();
    return { ok: true, message: `${pending.length} failed calls queued for replay` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}
