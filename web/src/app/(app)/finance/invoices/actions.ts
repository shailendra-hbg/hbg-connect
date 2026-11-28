"use server";

/* invoices.php actions: Issue Credit Note, Record Invoice Received, Chase Supplier (recorded only, no email goes out from
   here), Request Credit Note, Record Credit Note, Send to Accounting */

import { eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, financeHistory, invoices, supplierPayables } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { batchRef, loadInvoices } from "@/lib/invoices";

export type DocAct = "credit" | "receive" | "chase" | "request" | "recordcn" | "export";
export type DocInput = { ref?: string; date?: string; amount?: number; reason?: string; note?: string };
const REASONS = ["Completes rejected after invoicing", "Price correction", "Duplicate completes", "Goodwill"];
const usd = (v: number) => `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const lastOf = (m: string) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).toISOString().slice(0, 10);
const day = (d: string) => new Date(`${d}T00:00:00Z`);
const PERM: Record<DocAct, string> = { credit: "Finance.Invoice.Approve", receive: "Finance.Payable.Approve", chase: "Finance.Payable.View", request: "Finance.Payable.Approve", recordcn: "Finance.Payable.Approve", export: "Finance.Invoice.Export" };

export async function docAction(kind: DocAct, keys: string[], f: DocInput): Promise<{ ok?: boolean; error?: string; message?: string }> {
  try {
    const user = await assertPermission("finance");
    if (!canDo(user.permissions, PERM[kind])) return { error: "You don't have permission to do that" };
    const d = await loadInvoices({});
    const docs = d.rows.filter((x) => keys.includes(x.key));
    const note = f.note?.trim().slice(0, 200) ?? "", tail = note ? `: ${note}` : "", now = new Date();
    const amt = Math.round(Number(f.amount) * 100) / 100, ref = f.ref?.trim().slice(0, 40) ?? "", date = f.date ?? "";
    const log = async (entity: "invoice" | "payable", id: number, text: string) => db.insert(financeHistory).values({ entity, entityId: id, at: now, userId: user.id, text: text.slice(0, 300) });

    if (kind === "export") {
      const list = docs.filter((x) => x.acc === "Waiting" && x.dbId);
      if (!list.length) return { error: "Nothing selected is waiting for accounting." };
      const batch = batchRef(d.today);
      await db.update(invoices).set({ accounting: "Sent", accountingAt: now }).where(inArray(invoices.id, list.map((x) => x.dbId)));
      for (const x of list) await log("invoice", x.dbId, `Sent to accounting in batch ${batch}`);
      await audit(user.id, "sent to accounting", "invoice", list[0].dbId, `${list.length} document${list.length === 1 ? "" : "s"} in batch ${batch}: ${list.map((x) => x.ref).join(", ")}`.slice(0, 300));
      revalidatePath("/finance/invoices");
      return { ok: true, message: `${list.length} document${list.length === 1 ? "" : "s"} sent in ${batch}` };
    }
    const x = docs[0];
    if (!x) return { error: "Document not found." };
    let text = "", auditId = x.dbId, entity = "invoice";

    if (kind === "credit") {
      if (x.type !== "sale" || x.unpaid <= 0) return { error: "Only an invoice with an open balance can be credited." };
      if (!(amt > 0) || amt > x.unpaid + 0.005) return { error: `Enter a credit up to the open balance, ${usd(x.unpaid)}.` };
      if (!REASONS.includes(f.reason ?? "")) return { error: "Choose a reason." };
      const n = d.rows.filter((c) => c.type === "credit" && c.against === x.ref).length + 1, number = `CN-${x.ref.slice(4)}-${n}`;
      await db.insert(invoices).values({ number, clientId: x.clientId, amount: -amt, currency: "USD", status: "sent", issueDate: day(d.today), dueDate: day(d.today), kind: "credit", period: x.month, paidAmount: 0, accounting: "Waiting", relatedInvoiceId: x.dbId, createdAt: now });
      const [cn] = await db.select({ id: invoices.id }).from(invoices).where(eq(invoices.number, number));
      await log("invoice", cn.id, `Issued for ${usd(amt)} against ${x.ref} (${f.reason})${tail}`);
      text = `Credit note ${number} for ${usd(amt)} issued (${f.reason})${tail}`;
    }
    if (kind === "receive") {
      if (x.type !== "bill" || x.ref) return { error: "This supplier invoice is already recorded." };
      if (!ref || !date || date <= lastOf(x.month) || date > d.today) return { error: "Enter the supplier's reference and a date after the month end." };
      if (!(amt > 0)) return { error: "Enter the invoice amount." };
      const off = Math.abs(amt - x.expected) > 0.005;
      await db.insert(invoices).values({ number: ref, supplierId: Number(x.party.slice(2)), amount: amt, currency: "USD", status: "sent", issueDate: day(date), dueDate: day(x.due), kind: "supplier", period: x.month, paidAmount: 0, matchStatus: off ? "Mismatch" : "Matched", accounting: "Waiting", payableId: x.payableId, completes: x.completes, createdAt: now });
      const [inv] = await db.select({ id: invoices.id }).from(invoices).where(eq(invoices.number, ref));
      await db.update(supplierPayables).set({ supplierInvoiceId: inv.id }).where(eq(supplierPayables.id, x.payableId));
      text = `Supplier invoice ${ref} received for ${usd(amt)}${off ? `. Does not match payable ${x.payableCode} by ${usd(amt - x.expected)}; held from accounting` : ""}${tail}`;
      entity = "payable"; auditId = x.payableId;
    }
    if (kind === "chase") {
      if (x.type !== "bill" || x.ref) return { error: "This invoice is already received." };
      text = `Invoice requested from ${x.partyName}${tail}`; entity = "payable"; auditId = x.payableId;
    }
    if (kind === "request") {
      if (x.type !== "bill" || x.match !== "Variance") return { error: "Only a supplier invoice with a variance needs a credit note." };
      if (d.rows.some((c) => c.type === "credit" && c.state === "requested" && c.against === x.ref)) return { error: "A credit note is already requested." };
      if (!(amt > 0)) return { error: "Enter the amount to ask for." };
      const number = `CNR-${x.ref}-${Date.now() % 100000}`;
      await db.insert(invoices).values({ number, supplierId: Number(x.party.slice(2)), amount: -amt, currency: "USD", status: "requested", issueDate: day(d.today), dueDate: day(d.today), kind: "credit", period: x.month, paidAmount: 0, accounting: "Waiting", relatedInvoiceId: x.dbId, payableId: x.payableId, createdAt: now });
      text = `Credit note for ${usd(amt)} requested from ${x.partyName}${tail}`;
    }
    if (kind === "recordcn") {
      if (x.type !== "credit" || x.state !== "requested") return { error: "This credit note is already recorded." };
      if (!ref || !date || date > d.today) return { error: "Enter the supplier's reference and the date." };
      if (!(amt > 0) || amt > -x.amount + 0.005) return { error: `Enter an amount up to ${usd(-x.amount)}.` };
      await db.update(invoices).set({ number: ref, amount: -amt, status: "received", issueDate: day(date) }).where(eq(invoices.id, x.dbId));
      const bill = d.rows.find((b) => b.key === x.againstKey);
      if (bill?.dbId) await log("invoice", bill.dbId, `Credit note ${ref} for ${usd(amt)} received`);
      text = `Received for ${usd(amt)}${tail}`;
    }
    await log(entity as "invoice" | "payable", auditId, text);
    await audit(user.id, { credit: "issued credit note", receive: "recorded invoice", chase: "chased supplier", request: "requested credit note", recordcn: "recorded credit note", export: "" }[kind], entity, auditId, `${x.ref || x.payableCode} ${x.partyName}: ${text}`.slice(0, 300));
    revalidatePath("/finance/invoices");
    return { ok: true, message: "Saved" };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}
