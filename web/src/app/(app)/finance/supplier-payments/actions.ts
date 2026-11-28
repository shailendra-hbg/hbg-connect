"use server";

/* supplier-payments.php actions: Record Supplier Invoice, Schedule Payment, Mark Paid, Put on Hold, Release Hold */

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, financeHistory, invoices, supplierPayables } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { PAY_METHODS, loadPayables } from "@/lib/supplier-payments";

type Res = { ok?: boolean; error?: string; message?: string };
export type PayAct = "invoice" | "schedule" | "paid" | "hold" | "release";
export type PayInput = { invRef?: string; invAmount?: number; payDate?: string; method?: string; payRef?: string; reason?: string };
const usd = (v: number) => `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export async function payableAction(kind: PayAct, ids: number[], f: PayInput): Promise<Res> {
  try {
    const user = await assertPermission("finance");
    if (!canDo(user.permissions, "Finance.Payable.Approve")) return { error: "You don't have permission to do that" };
    const d = await loadPayables({ status: "all" });
    let rows = d.rows.filter((p) => ids.includes(p.id) && !p.accruing);
    if (kind === "schedule") rows = rows.filter((p) => p.canSchedule);
    if (kind === "paid") rows = rows.filter((p) => p.canPay);
    if (kind === "invoice") rows = rows.filter((p) => p.needsInvoice).slice(0, 1);
    if (kind === "hold") rows = rows.filter((p) => !p.hold && p.status !== "Paid");
    if (kind === "release") rows = rows.filter((p) => p.hold);
    if (!rows.length) return { error: "Nothing to update: the selected payables no longer allow this." };
    const reason = f.reason?.trim().slice(0, 300) ?? "", payRef = f.payRef?.trim().slice(0, 60) ?? "", invRef = f.invRef?.trim().slice(0, 40) ?? "";
    if (kind === "invoice" && (!invRef || !(Number(f.invAmount) > 0))) return { error: "Enter the invoice number and amount." };
    if (kind === "schedule" && (!f.payDate || f.payDate < d.today || !PAY_METHODS.includes(f.method ?? ""))) return { error: "Choose a payment date from today on." };
    if (kind === "paid" && !payRef) return { error: "Enter the payment reference." };
    if ((kind === "hold" || kind === "release") && !reason) return { error: "Add a reason." };
    const now = new Date();
    for (const p of rows) {
      let text = "";
      if (kind === "invoice") {
        const amt = Math.round(Number(f.invAmount) * 100) / 100, off = Math.abs(amt - p.amount) >= 0.01;
        await db.insert(invoices).values({ number: invRef, clientId: null, supplierId: p.supplierId, amount: amt, currency: "USD", status: "sent", issueDate: new Date(`${d.today}T00:00:00Z`), dueDate: new Date(`${p.due}T00:00:00Z`), kind: "supplier", period: p.month, paidAmount: 0, matchStatus: off ? "Mismatch" : "Matched", accounting: "Waiting", payableId: p.id, completes: p.payCompletes, createdAt: now });
        const [inv] = await db.select({ id: invoices.id }).from(invoices).where(eq(invoices.number, invRef));
        await db.update(supplierPayables).set({ supplierInvoiceId: inv.id }).where(eq(supplierPayables.id, p.id));
        text = `Supplier invoice ${invRef} recorded for ${usd(amt)}`;
      }
      if (kind === "schedule") {
        await db.update(supplierPayables).set({ status: "Scheduled", scheduledFor: f.payDate!, scheduledAmount: p.payableNow, method: f.method! }).where(eq(supplierPayables.id, p.id));
        text = `Scheduled ${usd(p.payableNow)} for ${f.payDate} (${f.method})`;
      }
      if (kind === "paid") {
        const amt = p.scheduled!.amount, paid = Math.round((p.paid + amt) * 100) / 100, full = paid >= p.amount - 0.005;
        await db.update(supplierPayables).set({ status: full ? "Paid" : "Approved", paidAmount: paid, paidAt: now, reference: payRef, scheduledFor: null, scheduledAmount: null }).where(eq(supplierPayables.id, p.id));
        text = `Paid ${usd(amt)}, reference ${payRef}`;
      }
      if (kind === "hold") {
        await db.update(supplierPayables).set({ status: "On Hold", holdReason: reason, scheduledFor: null, scheduledAmount: null }).where(eq(supplierPayables.id, p.id));
        text = `Put on hold: ${reason}`;
      }
      if (kind === "release") {
        await db.update(supplierPayables).set({ status: p.pending > 0 ? "Pending" : "Approved", holdReason: null }).where(eq(supplierPayables.id, p.id));
        text = `Hold released: ${reason}`;
      }
      await db.insert(financeHistory).values({ entity: "payable", entityId: p.id, at: now, userId: user.id, text: text.slice(0, 300) });
      await audit(user.id, ({ invoice: "recorded invoice", schedule: "scheduled", paid: "marked paid", hold: "put on hold", release: "released hold" } as const)[kind], "payable", p.id, `${p.code} ${p.supplier}: ${text}`.slice(0, 300));
    }
    revalidatePath("/finance/supplier-payments");
    return { ok: true, message: rows.length === 1 ? `${rows[0].code} updated` : `${rows.length} payables updated` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}
