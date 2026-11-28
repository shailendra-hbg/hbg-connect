"use server";

/* quality-dashboard.php Quality Action: warn, cap, suspend, escalate for review or clear. The latest action is the supplier's
   state. Suspending also pauses its active allocations (logged as allocation changes); reinstating does not resume them. */

import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, allocationChanges, qualityEvents, supplierQualityActions, suppliers, surveySuppliers } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";

export type QualityAct = "Warning" | "Capped" | "Suspended" | "Escalated" | "Normal";
const VERB: Record<QualityAct, string> = { Warning: "warning sent", Capped: "traffic capped", Suspended: "suspended", Escalated: "escalated for review", Normal: "returned to normal traffic" };

export async function applyQualityAction(supplierId: number, act: QualityAct, cap: number | null, reasonIn: string): Promise<{ ok?: boolean; error?: string; message?: string }> {
  try {
    const user = await assertPermission("quality");
    if (!canDo(user.permissions, "Quality.Configure")) return { error: "You don't have permission to do that" };
    if (!(act in VERB)) return { error: "Choose an action." };
    const reason = reasonIn.trim().slice(0, 500);
    if (!reason) return { error: "Add a reason." };
    if (act === "Capped" && (!Number.isInteger(cap) || (cap ?? 0) < 1 || (cap ?? 0) > 1_000_000)) return { error: "Enter a cap of at least 1." };
    const [s] = await db.select().from(suppliers).where(eq(suppliers.id, supplierId));
    if (!s) return { error: "Supplier not found." };
    const [cur] = await db.select().from(supplierQualityActions).where(eq(supplierQualityActions.supplierId, supplierId)).orderBy(sql`${supplierQualityActions.createdAt} DESC, ${supplierQualityActions.id} DESC`).limit(1);
    const was = cur?.action ?? "Normal";
    if (act === was && act !== "Capped" && act !== "Escalated") return { error: `${s.name} is already ${act === "Normal" ? "on normal traffic" : act.toLowerCase()}.` };
    let extra = "";
    if (act === "Suspended") {
      const live = await db.select().from(surveySuppliers).where(and(eq(surveySuppliers.supplierId, supplierId), eq(surveySuppliers.status, "active")));
      if (live.length) {
        await db.update(surveySuppliers).set({ status: "paused" }).where(inArray(surveySuppliers.id, live.map((a) => a.id)));
        await db.insert(allocationChanges).values(live.map((a) => ({ allocationId: a.id, surveyId: a.surveyId, supplierId, field: "Allocation Status", previousValue: "Active", newValue: "Paused", userId: user.id, reason: `Supplier suspended: ${reason}`.slice(0, 300) })));
        extra = ` ${live.length} active allocation${live.length > 1 ? "s" : ""} paused.`;
      }
      await db.update(suppliers).set({ status: "suspended" }).where(eq(suppliers.id, supplierId));
    }
    if (act === "Normal" && was === "Suspended") await db.update(suppliers).set({ status: "active" }).where(eq(suppliers.id, supplierId));
    if (act === "Escalated") {
      const r = await db.update(qualityEvents).set({ status: "Pending", assigneeId: null, reviewedBy: null, reviewedAt: null })
        .where(and(eq(qualityEvents.supplierId, supplierId), eq(qualityEvents.autoDecided, false), gte(qualityEvents.at, new Date(Date.now() - 3 * 86_400_000))));
      const n = (r as unknown as [{ affectedRows: number }])[0]?.affectedRows ?? 0;
      extra = ` ${n} recent event${n === 1 ? "" : "s"} sent to the review queue.`;
    }
    await db.insert(supplierQualityActions).values({ supplierId, action: act, cap: act === "Capped" ? cap : null, reason, userId: user.id });
    await audit(user.id, act === "Suspended" ? "suspended" : "quality_action", "supplier", supplierId, `${s.name} ${VERB[act]}${act === "Capped" ? ` at ${cap} per hour` : ""}. ${reason}${extra}`.slice(0, 300), { previous: was, next: act });
    revalidatePath("/quality", "layout");
    revalidatePath("/routing/supplier-allocation");
    return { ok: true, message: `${s.name} ${VERB[act]}.${extra}` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}
