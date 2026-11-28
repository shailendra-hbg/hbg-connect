"use server";

/* PRD 11.13 Operational Exceptions: set a status by hand, resend the supplier redirect, replay the postback, or mark
   resolved. Redirects and postbacks are queued for the delivery service; nothing is called from here. */

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, trafficEvents, trafficTransactions } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { MANUAL_STATUSES } from "@/config/traffic";

export type ExcAct = "status" | "redirect" | "postback" | "resolve";

const SUPPLIER_CODE: Record<string, string> = { Complete: "complete", Terminate: "terminate", "Quota Full": "overquota", "Security Terminate": "security", Dropout: "drop" };
const TERM_REASON: Record<string, string> = { Terminate: "Qualification Failure", "Quota Full": "Quota Full", "Security Terminate": "Security Failure", Dropout: "Client Termination" };

export async function exceptionAction(id: number, kind: ExcAct, f: { status?: string; note?: string }): Promise<{ ok?: boolean; error?: string; message?: string }> {
  try {
    const user = await assertPermission("routing");
    if (!canDo(user.permissions, "Routing.Edit")) return { error: "You don't have permission to do that" };
    const [t] = await db.select().from(trafficTransactions).where(eq(trafficTransactions.id, id));
    if (!t || !t.exceptionType) return { error: "Exception not found." };
    if (t.resolvedAt) return { error: "This exception is already resolved." };
    const note = f.note?.trim().slice(0, 300) ?? "", now = new Date();
    if (note.length < 5) return { error: "Add a note of at least 5 characters." };
    const log = (stage: string, detail: string) => db.insert(trafficEvents).values({ transactionId: id, at: now, stage, detail: detail.slice(0, 300), result: "ok", userId: user.id });
    let resolution = "";
    if (kind === "status") {
      if (!["Stuck session", "Missing status"].includes(t.exceptionType)) return { error: "Set a status only on a stuck session or a missing status." };
      const st = f.status ?? "";
      if (!MANUAL_STATUSES.includes(st)) return { error: "Choose the status to set." };
      await db.update(trafficTransactions).set({ hbgStatus: st, supplierStatus: SUPPLIER_CODE[st], terminationReason: TERM_REASON[st] ?? null, exitAt: t.exitAt ?? now, redirectStatus: "Sent", postbackStatus: "Pending" }).where(eq(trafficTransactions.id, id));
      await log("Manual Status", `Set to ${st} by hand: ${note}`);
      await log("Supplier Redirect", `Status ${SUPPLIER_CODE[st]} queued for ${t.supplierId ? "the supplier" : "delivery"}`);
      resolution = `Status set to ${st}. ${note}`;
    }
    if (kind === "redirect") {
      if (t.exceptionType !== "Invalid redirect") return { error: "Resend applies to an invalid redirect." };
      await db.update(trafficTransactions).set({ redirectStatus: "Sent", postbackStatus: "Pending" }).where(eq(trafficTransactions.id, id));
      await log("Supplier Redirect", `Redirect resent (${t.supplierStatus ?? "status"}) and postback queued: ${note}`);
      resolution = `Redirect resent. ${note}`;
    }
    if (kind === "postback") {
      if (t.exceptionType !== "Unresolved transaction") return { error: "Replay applies to an unresolved transaction." };
      await db.update(trafficTransactions).set({ postbackStatus: "Pending" }).where(eq(trafficTransactions.id, id));
      await log("Postback", `Postback replay queued: ${note}`);
      resolution = `Postback replay queued. ${note}`;
    }
    if (kind === "resolve") { await log("Resolved", `Marked resolved: ${note}`); resolution = note; }
    await db.update(trafficTransactions).set({ resolvedAt: now, resolvedBy: user.id, resolution: resolution.slice(0, 300) }).where(eq(trafficTransactions.id, id));
    await audit(user.id, "resolved exception", "transaction", id, `${t.code} ${t.exceptionType}: ${resolution}`.slice(0, 300), kind === "status" ? { previous: t.hbgStatus, next: f.status ?? "" } : undefined);
    revalidatePath("/traffic/exceptions"); revalidatePath("/traffic"); revalidatePath(`/traffic/transactions/${t.code}`);
    return { ok: true, message: `${t.code} resolved` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}
