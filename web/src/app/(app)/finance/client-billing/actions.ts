"use server";

/* client-billing.php actions: Issue Invoice, Record Payment, Send Reminder (recorded on the invoice; no email goes out from here) */

import { eq, like, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, financeHistory, invoicePayments, invoices } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { loadBilling } from "@/lib/client-billing";

export type BillAct = "issue" | "pay" | "remind";
export type BillInput = { date?: string; po?: string; amount?: number; ref?: string; note?: string };
const usd = (v: number) => `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const lastOf = (m: string) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).toISOString().slice(0, 10);
const day = (d: string) => new Date(`${d}T00:00:00Z`);

export async function billingAction(kind: BillAct, key: string, f: BillInput): Promise<{ ok?: boolean; error?: string; message?: string }> {
  try {
    const user = await assertPermission("finance");
    if (!canDo(user.permissions, kind === "pay" ? "Finance.Invoice.Approve" : "Finance.Invoice.Create")) return { error: "You don't have permission to do that" };
    const d = await loadBilling({ status: "all" });
    const p = d.rows.find((r) => r.key === key);
    if (!p) return { error: "Billing period not found." };
    const note = f.note?.trim().slice(0, 200) ?? "", now = new Date();
    let invoiceId = p.invoice?.id ?? 0, text = "";
    if (kind === "issue") {
      if (p.status !== "Ready to Invoice") return { error: "Only a reconciled month without an invoice can be invoiced." };
      const date = f.date ?? "", po = f.po?.trim().slice(0, 40) ?? "";
      if (!date || date <= lastOf(p.month) || date > d.today) return { error: "Choose an invoice date after the month end, up to today." };
      if (p.poRequired && !po) return { error: `${p.client} needs a PO number on every invoice.` };
      const prefix = `INV-${p.month.replace("-", "")}-`;
      const [{ n }] = (await db.select({ n: sql<number>`COUNT(*)` }).from(invoices).where(like(invoices.number, `INV-%`)));
      const number = `${prefix}${String(Number(n) + 1).padStart(3, "0")}`;
      const due = new Date(day(date).getTime() + p.terms * 864e5);
      await db.insert(invoices).values({ number, clientId: p.clientId, amount: p.amount, currency: "USD", status: "sent", issueDate: day(date), dueDate: due, kind: "client", period: p.month, poNumber: po || null, paidAmount: 0, accounting: "Waiting", completes: p.approved, createdAt: now });
      const [inv] = await db.select({ id: invoices.id }).from(invoices).where(eq(invoices.number, number));
      invoiceId = inv.id;
      text = `Invoice ${number} issued and sent to ${p.contact}${po ? ` against PO ${po}` : ""}${note ? `: ${note}` : ""}`;
    }
    if (kind === "pay") {
      if (!p.invoice || p.balance <= 0) return { error: "Nothing is due on this invoice." };
      const amt = Math.round(Number(f.amount) * 100) / 100, ref = f.ref?.trim().slice(0, 60) ?? "", on = f.date ?? "";
      if (!(amt > 0) || amt > p.balance + 0.005) return { error: `Enter an amount up to the balance, ${usd(p.balance)}.` };
      if (!on || on < p.invoice.issued || on > d.today) return { error: "Choose a date between the invoice date and today." };
      if (!ref) return { error: "Enter the bank reference." };
      await db.insert(invoicePayments).values({ invoiceId, amount: amt, paidOn: on, reference: ref, note: note || null, userId: user.id, createdAt: now });
      const paid = Math.round((p.paid + amt) * 100) / 100, full = paid >= p.amount - 0.005;
      await db.update(invoices).set({ paidAmount: paid, ...(full ? { status: "paid", paidAt: day(on) } : {}) }).where(eq(invoices.id, invoiceId));
      text = `Payment of ${usd(amt)} recorded, reference ${ref}${note ? `: ${note}` : ""}`;
    }
    if (kind === "remind") {
      if (!["Sent", "Part Paid", "Overdue"].includes(p.status)) return { error: "Only an unpaid invoice can get a reminder." };
      text = `Payment reminder sent to ${p.contact}${note ? `: ${note}` : ""}`;
    }
    await db.insert(financeHistory).values({ entity: "invoice", entityId: invoiceId, at: now, userId: user.id, text: text.slice(0, 300) });
    await audit(user.id, { issue: "issued", pay: "recorded payment", remind: "sent reminder" }[kind], "invoice", invoiceId, `${p.client} ${p.month}: ${text}`.slice(0, 300));
    revalidatePath("/finance/client-billing");
    return { ok: true, message: kind === "issue" ? "Invoice issued" : kind === "pay" ? "Payment recorded" : "Reminder recorded" };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}
