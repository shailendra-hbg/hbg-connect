"use server";

/* allocation-exceptions.php: Apply Decision. A status decision sets the session's final status (the supplier postback
   goes with it) and is written to the exception's activity and the Audit Log. */

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, allocationExceptionEvents, allocationExceptions, suppliers } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { AEX_OUTCOME, decisionsOf } from "@/config/allocation-exceptions";

export async function applyDecision(id: number, key: string, noteIn: string): Promise<{ ok?: boolean; error?: string; message?: string }> {
  try {
    const user = await assertPermission("alerts");
    if (!canDo(user.permissions, "Alert.Edit")) return { error: "You don't have permission to do that" };
    const [x] = await db.select().from(allocationExceptions).where(eq(allocationExceptions.id, id));
    if (!x) return { error: "Exception not found." };
    if (x.status === "Resolved") return { error: "This exception is already resolved." };
    const a = decisionsOf(x.category, x.status).find((d) => d[0] === key);
    if (!a) return { error: "Pick a decision." };
    const note = noteIn.trim().slice(0, 500);
    if (a[3] && !note) return { error: "A note is needed for this decision." };

    let text = a[1] + (note ? `: ${note}` : "");
    const final = x.sessionRef ? AEX_OUTCOME[key] : undefined;
    if (final) {
      const [s] = x.supplierId ? await db.select({ name: suppliers.name }).from(suppliers).where(eq(suppliers.id, x.supplierId)) : [];
      text += `. Supplier postback sent to ${s?.name ?? "the supplier"}: ${final.toLowerCase()}.`;
    }
    const next = a[4] ?? x.status, now = new Date();
    await db.update(allocationExceptions).set({
      status: next, ...(final ? { finalStatus: final } : {}),
      ...(next === "Resolved" ? { resolvedBy: user.id, resolvedAt: now, decision: final ?? "resolved" } : {}),
    }).where(eq(allocationExceptions.id, id));
    await db.insert(allocationExceptionEvents).values({ exceptionId: id, userId: user.id, note: text.slice(0, 600), createdAt: now });
    await audit(user.id, "decision", "allocation_exception", id, `${x.code}: ${text}`.slice(0, 300), { previous: x.status, next });
    revalidatePath("/alerts/allocation");
    return { ok: true, message: `${x.code}: ${a[1]}` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}
