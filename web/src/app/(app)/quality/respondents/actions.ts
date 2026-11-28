"use server";

/* respondent-quality.php: add to the watch list, exclude (added to the Blocklist for the scope and time chosen),
   remove from the watch list or lift an exclusion. A reason is required and the change is audited. */

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, blocklist, respondents } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";

export async function setRespondentStatus(id: number, status: "Active" | "Watch" | "Excluded", scope: string, days: number, reasonIn: string): Promise<{ ok?: boolean; error?: string; message?: string }> {
  try {
    const user = await assertPermission("quality");
    if (!canDo(user.permissions, "Quality.Configure")) return { error: "You don't have permission to do that" };
    const reason = reasonIn.trim().slice(0, 300);
    if (!reason) return { error: "Add a reason." };
    if (!["Active", "Watch", "Excluded"].includes(status)) return { error: "Unknown status." };
    if (status === "Excluded" && ![0, 30, 90].includes(days)) return { error: "Choose a duration." };
    const [r] = await db.select().from(respondents).where(eq(respondents.id, id));
    if (!r) return { error: "Respondent not found." };
    if (r.status === status) return { error: `${r.code} is already ${status.toLowerCase()}.` };
    const now = new Date();
    let blocklistId: number | null = r.blocklistId;
    let until: string | null = null;
    if (status === "Excluded") {
      until = days ? new Date(now.getTime() + days * 86_400_000).toISOString().slice(0, 10) : null;
      const [b] = await db.insert(blocklist).values({ type: "respondent", value: r.pid, reason: `${reason} (${r.code}${scope && scope !== "All clients" ? `, ${scope} only` : ""})`.slice(0, 300), source: "respondent-quality", status: "active", expiresAt: until ? new Date(`${until}T23:59:59Z`) : null, createdById: user.id }).$returningId();
      blocklistId = b.id;
    } else if (r.status === "Excluded" && r.blocklistId) {
      await db.update(blocklist).set({ status: "removed" }).where(eq(blocklist.id, r.blocklistId));
      blocklistId = null;
    }
    await db.update(respondents).set({ status, statusScope: status === "Excluded" ? (scope || "All clients").slice(0, 160) : null, excludedUntil: until, statusBy: user.id, statusAt: now, blocklistId }).where(eq(respondents.id, id));
    const verb = status === "Excluded" ? `excluded (${scope || "All clients"}, ${days ? `${days} days` : "permanent"})` : status === "Watch" ? "added to the watch list" : r.status === "Excluded" ? "exclusion lifted" : "removed from the watch list";
    await audit(user.id, status === "Excluded" ? "excluded" : "status_changed", "respondent", id, `${r.code} ${verb}. ${reason}`.slice(0, 300), { previous: r.status, next: status });
    revalidatePath("/quality/respondents");
    revalidatePath("/quality/blocklist");
    return { ok: true, message: `${r.code} ${verb}` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}
