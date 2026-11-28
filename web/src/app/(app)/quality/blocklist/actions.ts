"use server";

/* blocklist.php: add or edit an entry, bulk import, remove / restore, and extend by 90 days (one or many). A reason is
   required; each change is added to the entry's history and the Audit Log. */

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, blocklist, blocklistHistory } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { BL_SKIPS, BL_TYPES, blStatus, detectType } from "@/config/blocklist";

type Res = { ok?: boolean; error?: string; message?: string };
async function gate() {
  const user = await assertPermission("quality");
  if (!canDo(user.permissions, "Quality.Configure")) throw new Error("You don't have permission to do that");
  return user;
}
const fail = (e: unknown): Res => ({ error: e instanceof Error ? e.message : "Failed" });
const refresh = () => revalidatePath("/quality", "layout");
const expiryOf = (exp: string) => (exp === "0" || !exp ? null : /^\d{4}-\d{2}-\d{2}$/.test(exp) ? new Date(`${exp}T23:59:59Z`) : new Date(Date.now() + Number(exp) * 86_400_000));
const histRow = (entryId: number, userId: number, text: string) => ({ entryId, at: new Date(), userId, text: text.slice(0, 300) });

export type EntryInput = { list: "block" | "allow"; type: string; value: string; scope: "global" | "supplier" | "client"; supplierId: number | null; clientId: number | null; skips: string | null; expiry: string; reason: string };

function validate(v: EntryInput) {
  const value = v.value.trim();
  if (!["block", "allow"].includes(v.list)) return "Choose a list.";
  if (!BL_TYPES[v.type]) return "Choose a type.";
  if (!value || !BL_TYPES[v.type].test(value)) return `Enter a valid ${BL_TYPES[v.type].noun}. ${BL_TYPES[v.type].help}`;
  if (v.type === "pid" && v.scope !== "supplier") return "A supplier PID is always tied to one supplier.";
  if (v.scope === "supplier" && !v.supplierId) return "Choose a supplier.";
  if (v.scope === "client" && !v.clientId) return "Choose a client.";
  if (v.list === "allow" && (!v.skips || !BL_SKIPS[v.skips])) return "Choose the checks to skip.";
  if (/^\d{4}-\d{2}-\d{2}$/.test(v.expiry) && v.expiry <= new Date().toISOString().slice(0, 10)) return "Pick a date after today.";
  if (!v.reason.trim()) return "Add a reason.";
  return "";
}

export async function saveEntry(id: number | null, v: EntryInput): Promise<Res> {
  try {
    const user = await gate();
    const err = validate(v);
    if (err) return { error: err };
    const value = v.value.trim(), reason = v.reason.trim().slice(0, 300);
    const row = { list: v.list, type: v.type, value, scope: v.scope, supplierId: v.scope === "supplier" ? v.supplierId : null, clientId: v.scope === "client" ? v.clientId : null, skips: v.list === "allow" ? v.skips : null, expiresAt: expiryOf(v.expiry), reason };
    if (id) {
      const [e] = await db.select().from(blocklist).where(eq(blocklist.id, id));
      if (!e) return { error: "Entry not found." };
      await db.update(blocklist).set(row).where(eq(blocklist.id, id));
      await db.insert(blocklistHistory).values(histRow(id, user.id, `Edited: ${reason}`));
      await audit(user.id, "updated", "blocklist", id, `${BL_TYPES[v.type].name} ${value} edited. ${reason}`.slice(0, 300));
      refresh();
      return { ok: true, message: `${value} saved` };
    }
    const [dup] = await db.select({ id: blocklist.id }).from(blocklist).where(and(eq(blocklist.value, value), eq(blocklist.list, v.list), eq(blocklist.status, "active")));
    if (dup) return { error: `${value} is already on the ${v.list === "allow" ? "allowlist" : "blocklist"}.` };
    const [res] = await db.insert(blocklist).values({ ...row, source: "manual", status: "active", createdById: user.id }).$returningId();
    await db.insert(blocklistHistory).values(histRow(res.id, user.id, v.list === "allow" ? "Added to the allowlist" : "Added"));
    await audit(user.id, "created", "blocklist", res.id, `${BL_TYPES[v.type].name} ${value} added to the ${v.list === "allow" ? "allowlist" : "blocklist"}. ${reason}`.slice(0, 300));
    refresh();
    return { ok: true, message: `${value} added` };
  } catch (e) { return fail(e); }
}

/** check or import lines: each line's type is detected from its format */
export async function importEntries(text: string, list: "block" | "allow", supplierId: number | null, expiry: string, reasonIn: string, dryRun: boolean): Promise<Res & { lines?: { value: string; type: string | null; dup: boolean }[] }> {
  try {
    const user = await gate();
    const reason = reasonIn.trim().slice(0, 300);
    const values = [...new Set(text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean))].slice(0, 500);
    if (!values.length) return { error: "Add at least one value." };
    const existing = new Set((await db.select({ value: blocklist.value }).from(blocklist).where(and(inArray(blocklist.value, values), eq(blocklist.list, list), eq(blocklist.status, "active")))).map((r) => r.value));
    const lines = values.map((v) => ({ value: v, type: detectType(v, !!supplierId), dup: existing.has(v) }));
    if (dryRun) return { ok: true, lines };
    if (!reason) return { error: "Add a reason." };
    if (list === "allow") return { error: "Import adds blocks only; add allowlist entries one at a time." };
    const ok = lines.filter((l) => l.type && !l.dup);
    if (!ok.length) return { error: "No new valid values to import." };
    const expires = expiryOf(expiry);
    for (const l of ok) {
      const [r] = await db.insert(blocklist).values({ list, type: l.type!, value: l.value, scope: l.type === "pid" ? "supplier" : "global", supplierId: l.type === "pid" ? supplierId : null, reason, source: "import", status: "active", expiresAt: expires, createdById: user.id }).$returningId();
      await db.insert(blocklistHistory).values(histRow(r.id, user.id, "Added by bulk import"));
    }
    await audit(user.id, "imported", "blocklist", 0, `${ok.length} entries imported (${lines.length - ok.length} skipped). ${reason}`.slice(0, 300));
    refresh();
    return { ok: true, message: `${ok.length} entr${ok.length === 1 ? "y" : "ies"} imported, ${lines.length - ok.length} skipped` };
  } catch (e) { return fail(e); }
}

export async function changeEntries(ids: number[], act: "remove" | "restore" | "extend", reasonIn: string): Promise<Res> {
  try {
    const user = await gate();
    const reason = reasonIn.trim().slice(0, 300);
    if (!reason) return { error: "Add a reason." };
    const list = ids.length ? await db.select().from(blocklist).where(inArray(blocklist.id, [...new Set(ids)].slice(0, 500))) : [];
    const now = new Date();
    const target = list.filter((e) => (act === "restore" ? blStatus(e, now) !== "Active" : act === "remove" ? e.status !== "removed" : blStatus(e, now) !== "Removed"));
    if (!target.length) return { error: "Nothing to change in the selection." };
    for (const e of target) {
      if (act === "remove") await db.update(blocklist).set({ status: "removed", removedAt: now, removedBy: user.id, removalReason: reason }).where(eq(blocklist.id, e.id));
      else if (act === "restore") await db.update(blocklist).set({ status: "active", removedAt: null, removedBy: null, removalReason: null, expiresAt: e.expiresAt && e.expiresAt < now ? new Date(now.getTime() + 90 * 86_400_000) : e.expiresAt }).where(eq(blocklist.id, e.id));
      else {
        const base = e.expiresAt && e.expiresAt > now ? e.expiresAt : now;
        await db.update(blocklist).set({ status: "active", expiresAt: new Date(base.getTime() + 90 * 86_400_000) }).where(eq(blocklist.id, e.id));
      }
      await db.insert(blocklistHistory).values(histRow(e.id, user.id, `${act === "remove" ? "Removed" : act === "restore" ? "Restored" : "Extended 90 days"}: ${reason}`));
    }
    const verb = act === "remove" ? "removed" : act === "restore" ? "restored" : "extended by 90 days";
    await audit(user.id, act === "remove" ? "deleted" : "updated", "blocklist", target[0].id, `${target.length} entr${target.length === 1 ? "y" : "ies"} ${verb}: ${target.slice(0, 5).map((e) => e.value).join(", ")}${target.length > 5 ? "…" : ""}. ${reason}`.slice(0, 300));
    refresh();
    return { ok: true, message: `${target.length} entr${target.length === 1 ? "y" : "ies"} ${verb}` };
  } catch (e) { return fail(e); }
}
