"use server";

/* transactions.php Add Adjustment: a change to one complete's client revenue or supplier cost, with a reason. */

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, financeTransactions, transactionAdjustments } from "@/db";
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
