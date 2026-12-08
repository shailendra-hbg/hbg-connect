"use server";

/* transactions.php: the client's review of a complete, and Add Adjustment (a change to one complete's client revenue or supplier cost, with a reason). */

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, financeTransactions, reconRecords, transactionAdjustments } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";

export async function addAdjustment(id: number, side: "rev" | "cost", amount: number, reasonIn: string): Promise<{ ok?: boolean; error?: string; message?: string }> {
  try {
    const user = await assertPermission("finance");
    if (!canDo(user.permissions, "Finance.Reconcile.Edit")) return { error: "You don't have permission to do that" };
    const reason = reasonIn.trim().slice(0, 300);
    if (!reason) return { error: "Add a reason." };
    if (!["rev", "cost"].includes(side)) return { error: "Choose revenue or cost." };
    const amt = Math.round(Number(amount) * 100) / 100;
    if (!Number.isFinite(amt) || amt === 0 || Math.abs(amt) > 1000) return { error: "Enter an amount other than 0, up to 1,000." };
    const [t] = await db.select().from(financeTransactions).where(eq(financeTransactions.id, id));
    if (!t) return { error: "Transaction not found." };
    await db.insert(transactionAdjustments).values({ transactionId: id, side, amount: amt, reason, userId: user.id, createdAt: new Date() });
    await audit(user.id, "adjusted", "transaction", id, `${t.code} ${side === "rev" ? "client revenue" : "supplier cost"} ${amt > 0 ? "+" : "−"}$${Math.abs(amt).toFixed(2)}. ${reason}`.slice(0, 300));
    revalidatePath("/finance/transactions");
    return { ok: true, message: `${t.code} adjusted` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}

/** The client's answer on a pending complete: approved ones are billed; ones rejected for supplier fault are not paid. */
export async function reviewTransaction(id: number, review: "Approved" | "Rejected", fault: "supplier" | "other" | null, reasonIn: string): Promise<{ ok?: boolean; error?: string; message?: string }> {
  try {
    const user = await assertPermission("finance");
    if (!canDo(user.permissions, "Finance.Reconcile.Edit")) return { error: "You don't have permission to do that" };
    if (review !== "Approved" && review !== "Rejected") return { error: "Choose approve or reject." };
    const rejected = review === "Rejected";
    const reason = rejected ? reasonIn.trim().slice(0, 60) : null;
    if (rejected && !reason) return { error: "Add a reason." };
    if (rejected && fault !== "supplier" && fault !== "other") return { error: "Choose whose fault it is." };
    const [t] = await db.select().from(financeTransactions).where(eq(financeTransactions.id, id));
    if (!t) return { error: "Transaction not found." };
    const [rec] = await db.select({ code: reconRecords.code, status: reconRecords.status }).from(reconRecords)
      .where(and(eq(reconRecords.surveyId, t.surveyId), eq(reconRecords.clientId, t.clientId), eq(reconRecords.month, t.month)));
    if (rec && rec.status !== "Open" && rec.status !== "In Field") return { error: `${rec.code} is ${rec.status.toLowerCase()}; settle this month on the Reconciliation screen.` };
    /* only a pending line can be decided, so two people cannot overwrite each other */
    const [r] = await db.update(financeTransactions).set({ review, fault: rejected ? fault : null, reason })
      .where(and(eq(financeTransactions.id, id), eq(financeTransactions.review, "Pending")));
    if (!r.affectedRows) return { error: `${t.code} has already been reviewed.` };
    await audit(user.id, "reviewed", "transaction", id, `${t.code} ${review.toLowerCase()} by client review${rejected ? ` (${fault} fault). ${reason}` : ""}`.slice(0, 300));
    revalidatePath("/finance/transactions");
    return { ok: true, message: `${t.code} ${review.toLowerCase()}` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}
