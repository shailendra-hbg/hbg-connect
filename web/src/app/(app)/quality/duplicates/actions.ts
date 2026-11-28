"use server";

/* duplicate-detection.php: mark a cluster reviewed, add its key to the Blocklist, and save the duplicate rules
   (device window = fraud rule FR-0001; IP window, cross-supplier matching and IP action in settings). */

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, blocklist, duplicateClusters, fraudRules, settings } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";

type Res = { ok?: boolean; error?: string; message?: string };
async function gate() {
  const user = await assertPermission("quality");
  if (!canDo(user.permissions, "Quality.Configure")) throw new Error("You don't have permission to do that");
  return user;
}
const fail = (e: unknown): Res => ({ error: e instanceof Error ? e.message : "Failed" });
const refresh = () => { revalidatePath("/quality/duplicates"); revalidatePath("/quality/blocklist"); revalidatePath("/quality/fraud"); };

export async function setClusterStatus(id: number, status: "Reviewed" | "Blocklisted", reasonIn: string): Promise<Res> {
  try {
    const user = await gate();
    const reason = reasonIn.trim().slice(0, 300);
    if (!reason) return { error: "Add a reason." };
    const [c] = await db.select().from(duplicateClusters).where(eq(duplicateClusters.id, id));
    if (!c) return { error: "Cluster not found." };
    if (c.status === status || (status === "Reviewed" && c.status !== "Open")) return { error: `${c.code} is already ${c.status.toLowerCase()}.` };
    let blocklistId = c.blocklistId;
    if (status === "Blocklisted") {
      const type = c.matchType === "ip" ? "ip" : c.matchType === "device" ? "device" : "respondent";
      const [b] = await db.insert(blocklist).values({ type, value: c.matchKey, reason: `${reason} (${c.code})`.slice(0, 300), source: "duplicate-detection", status: "active", createdById: user.id }).$returningId();
      blocklistId = b.id;
    }
    await db.update(duplicateClusters).set({ status, statusBy: user.id, statusAt: new Date(), statusReason: reason, blocklistId }).where(eq(duplicateClusters.id, id));
    await audit(user.id, status === "Blocklisted" ? "blocklisted" : "reviewed", "duplicate_cluster", id, `${c.code} ${status === "Blocklisted" ? `key ${c.matchKey} added to the blocklist` : "marked reviewed"}. ${reason}`.slice(0, 300), { previous: c.status, next: status });
    refresh();
    return { ok: true, message: `${c.code} ${status === "Blocklisted" ? "added to the blocklist" : "marked reviewed"}` };
  } catch (e) { return fail(e); }
}

export async function saveDuplicateRules(v: { device: number; ip: number; cross: boolean; ipAction: string }, reasonIn: string): Promise<Res> {
  try {
    const user = await gate();
    const reason = reasonIn.trim().slice(0, 300);
    if (!reason) return { error: "Add a reason." };
    if (!Number.isInteger(v.device) || v.device < 1 || v.device > 365) return { error: "Device window must be 1 to 365 days." };
    if (!Number.isInteger(v.ip) || v.ip < 1 || v.ip > 720) return { error: "IP window must be 1 to 720 hours." };
    if (!["Flag", "Block"].includes(v.ipAction)) return { error: "Choose an IP match action." };
    const [r] = await db.select().from(fraudRules).where(eq(fraudRules.code, "FR-0001"));
    const cur = await db.select().from(settings);
    const get = (k: string, d: string) => cur.find((s) => s.key === k)?.value ?? d;
    const before = `device ${r?.param ?? 30} days, IP ${get("dup_ip_window_hours", "24")} h, cross-supplier ${get("dup_cross_supplier", "on")}, IP ${get("dup_ip_action", "Flag")}`;
    const after = `device ${v.device} days, IP ${v.ip} h, cross-supplier ${v.cross ? "on" : "off"}, IP ${v.ipAction}`;
    const changed = Number(r?.param ?? 30) !== v.device || get("dup_ip_window_hours", "24") !== String(v.ip) || get("dup_cross_supplier", "on") !== (v.cross ? "on" : "off") || get("dup_ip_action", "Flag") !== v.ipAction;
    if (!changed) return { error: "No changes to save." };
    if (r && Number(r.param) !== v.device) await db.update(fraudRules).set({ param: v.device, version: r.version + 1, updatedBy: user.id, updatedAt: new Date() }).where(eq(fraudRules.id, r.id));
    for (const [key, value, label] of [["dup_ip_window_hours", String(v.ip), "Duplicate IP window (hours)"], ["dup_cross_supplier", v.cross ? "on" : "off", "Match duplicates across suppliers"], ["dup_ip_action", v.ipAction, "Duplicate IP match action"]] as const) {
      await db.insert(settings).values({ key, value, group: "quality", label }).onDuplicateKeyUpdate({ set: { value } });
    }
    await audit(user.id, "updated", "duplicate_rules", r?.id ?? 0, `Duplicate rules: ${after}. ${reason}`.slice(0, 300), { previous: before, next: after });
    refresh();
    return { ok: true, message: "Duplicate rules saved" };
  } catch (e) { return fail(e); }
}
