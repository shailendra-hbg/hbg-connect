"use server";

/* reconciliation.php actions: Enter Client File, Add Adjustment, Mark Reconciled, Change Owner, Approve / Reject Adjustment */

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, financeAdjustments, financeHistory, financeTransactions, reconLines, reconRecords } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { FILE_REASONS, PAID_REASONS, loadReconciliation } from "@/lib/reconciliation";

export type RecAct = "file" | "adjust" | "reconcile" | "assign" | "approve" | "reject";
export type RecInput = { counts?: number[]; reason?: string; side?: string; amount?: number; owner?: number; note?: string; adjId?: number };
const usd = (v: number) => `${v < 0 ? "−" : ""}$${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export async function recAction(kind: RecAct, recordId: number, f: RecInput): Promise<{ ok?: boolean; error?: string; message?: string }> {
  try {
    const user = await assertPermission("finance");
    if (!canDo(user.permissions, ["reconcile", "approve", "reject"].includes(kind) ? "Finance.Reconcile.Approve" : "Finance.Reconcile.Edit")) return { error: "You don't have permission to do that" };
    const d = await loadReconciliation({ status: "all" });
    const r = d.all.find((x) => x.id === recordId);
    if (!r) return { error: "Record not found." };
    if (r.month >= d.cur) return { error: "The month is still in field." };
    const note = f.note?.trim().slice(0, 300) ?? "", now = new Date();
    let text = "", entity = "record", entityId = r.id;

    if (kind === "file") {
      if (r.status === "Reconciled") return { error: "The record is already reconciled." };
      const counts = f.counts ?? [];
      if (counts.length !== r.lines.length || counts.some((c, i) => !Number.isInteger(c) || c < 0 || c > r.lines[i].hbg)) return { error: "Each count must be between 0 and HBG's completes." };
      if (!FILE_REASONS.includes(f.reason ?? "")) return { error: "Choose the main rejection reason." };
      const paid = PAID_REASONS.includes(f.reason!);
      for (const [i, l] of r.lines.entries()) {
        const rej = l.hbg - counts[i];
        await db.update(reconLines).set({ clientApproved: counts[i], rejectedSupplier: paid ? 0 : rej, rejectedOther: paid ? rej : 0, reasons: rej ? f.reason! : null }).where(eq(reconLines.id, l.id));
      }
      await db.update(reconRecords).set({ fileAt: now, status: r.status === "Discrepancy" ? "Discrepancy" : "In Progress" }).where(eq(reconRecords.id, r.id));
      text = `Client counts entered: ${counts.reduce((t, c) => t + c, 0).toLocaleString("en-US")} approved of ${r.t.hbg.toLocaleString("en-US")}${note ? `: ${note}` : ""}`;
    }
    if (kind === "adjust") {
      if (r.status === "Reconciled") return { error: "The record is already reconciled." };
      const amt = Math.round(Number(f.amount) * 100) / 100, side = f.side ?? "";
      if (!Number.isFinite(amt) || amt === 0) return { error: "Enter an amount other than 0." };
      if (!note) return { error: "Add a reason." };
      const sup = side === "rev" ? null : r.lines.find((l) => String(l.supplierId) === side);
      if (side !== "rev" && !sup) return { error: "Choose what the adjustment applies to." };
      const res = (await db.execute(sql`SELECT COALESCE(MAX(CAST(SUBSTRING(code, 5) AS UNSIGNED)), 0) + 1 AS n FROM finance_adjustments`)) as unknown as [{ n: number }[]];
      const n = Number(res[0][0].n);
      const code = `ADJ-${String(n).padStart(6, "0")}`;
      await db.insert(financeAdjustments).values({ code, recordId: r.id, target: side === "rev" ? "revenue" : "cost", supplierId: sup?.supplierId ?? null, amount: amt, reason: note, raisedBy: user.id, raisedAt: now, status: "Pending", dispute: false });
      text = `${code} raised for ${usd(amt)} to ${sup ? `${sup.supplier} cost` : `${r.client} revenue`}: ${note}`;
      revalidatePath("/finance/reconciliation");
      await audit(user.id, "raised adjustment", "record", r.id, `${r.code}: ${text}`.slice(0, 300));
      return { ok: true, message: `${code} raised` };
    }
    if (kind === "reconcile") {
      if (r.status === "Reconciled") return { error: "The record is already reconciled." };
      if (r.blockers.length) return { error: `Cannot reconcile yet: ${r.blockers.join(" and ")}.` };
      await db.update(reconRecords).set({ status: "Reconciled", reconciledAt: now, reconciledBy: user.id }).where(eq(reconRecords.id, r.id));
      /* a line the client accepted in full settles its pending completes; with rejections we cannot tell which ones */
      for (const l of r.lines.filter((x) => x.appr === x.hbg)) {
        await db.update(financeTransactions).set({ review: "Approved" }).where(and(eq(financeTransactions.review, "Pending"), eq(financeTransactions.surveyId, r.surveyId), eq(financeTransactions.clientId, r.clientId),
          eq(financeTransactions.month, r.month), eq(financeTransactions.supplierId, l.supplierId), eq(financeTransactions.clientCpi, l.cpi), eq(financeTransactions.supplierCpi, l.scpi)));
      }
      text = `Reconciled at ${usd(r.t.rev)} revenue and ${usd(r.t.cost)} cost${note ? `: ${note}` : ""}`;
    }
    if (kind === "assign") {
      const o = d.owners.find((x) => x.id === Number(f.owner));
      if (!o) return { error: "Choose an owner." };
      if (o.id === r.ownerId) return { error: "That is already the owner." };
      await db.update(reconRecords).set({ ownerId: o.id }).where(eq(reconRecords.id, r.id));
      text = `Owner changed from ${r.owner} to ${o.name}${note ? `: ${note}` : ""}`;
    }
    if (kind === "approve" || kind === "reject") {
      const a = r.adjustments.find((x) => x.id === Number(f.adjId));
      if (!a || a.status !== "Pending Approval") return { error: "This adjustment is already decided." };
      if (a.byId === user.id) return { error: "You raised this, so someone else approves it." };
      if (kind === "reject" && !note) return { error: "Add a reason." };
      await db.update(financeAdjustments).set({ status: kind === "approve" ? "Approved" : "Rejected", approvedBy: user.id, approvedAt: now, decision: note || null }).where(eq(financeAdjustments.id, a.id));
      /* a record with a discrepancy and no other open adjustment moves back to In Progress */
      const others = r.adjustments.filter((x) => x.id !== a.id && x.status === "Pending Approval").length;
      if (r.status === "Discrepancy" && !others) {
        await db.update(reconRecords).set({ status: "In Progress" }).where(eq(reconRecords.id, r.id));
        await db.insert(financeHistory).values({ entity: "record", entityId: r.id, at: now, userId: user.id, text: "Discrepancy resolved; back to In Progress" });
      }
      await audit(user.id, kind === "approve" ? "approved adjustment" : "rejected adjustment", "record", r.id, `${r.code} ${a.code} ${usd(a.amount)}${note ? `: ${note}` : ""}`.slice(0, 300));
      revalidatePath("/finance/reconciliation");
      return { ok: true, message: `${a.code} ${kind === "approve" ? "approved" : "rejected"}` };
    }
    await db.insert(financeHistory).values({ entity, entityId, at: now, userId: user.id, text: text.slice(0, 300) });
    await audit(user.id, { file: "entered client file", reconcile: "reconciled", assign: "changed owner" }[kind as "file" | "reconcile" | "assign"], entity, entityId, `${r.code}: ${text}`.slice(0, 300));
    revalidatePath("/finance/reconciliation");
    return { ok: true, message: kind === "reconcile" ? `${r.code} reconciled` : "Saved" };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}
