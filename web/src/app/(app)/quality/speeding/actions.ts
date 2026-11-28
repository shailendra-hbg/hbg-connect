"use server";

/* speeding-detection.php: save the default speeding rules or one survey's override, go back to the default, and review a
   flagged complete (uphold and reject, or overturn and accept). Each needs a reason and is audited. */

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, settings, speedingCompletes, speedingOverrides, surveys } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";

type Res = { ok?: boolean; error?: string; message?: string };
async function gate(perm: string) {
  const user = await assertPermission("quality");
  if (!canDo(user.permissions, perm)) throw new Error("You don't have permission to do that");
  return user;
}
const fail = (e: unknown): Res => ({ error: e instanceof Error ? e.message : "Failed" });
const refresh = () => revalidatePath("/quality/speeding");

export async function saveSpeedingRules(surveyId: number | null, flag: number, reject: number, min: number, reasonIn: string): Promise<Res> {
  try {
    const user = await gate("Quality.Configure");
    const reason = reasonIn.trim().slice(0, 300);
    if (!reason) return { error: "Add a reason." };
    if (![flag, reject, min].every(Number.isInteger) || flag < 5 || flag > 95 || reject < 1 || reject >= flag) return { error: "Reject must be below flag, and flag between 5% and 95%." };
    if (surveyId == null) {
      if (min < 1 || min > 1000) return { error: "Minimum completes must be 1 to 1,000." };
      const cur = await db.select().from(settings);
      const get = (k: string, d: string) => cur.find((s) => s.key === k)?.value ?? d;
      const before = `flag ${get("speed_flag_pct", "40")}%, reject ${get("speed_reject_pct", "25")}%, min ${get("speed_min_completes", "30")}`, after = `flag ${flag}%, reject ${reject}%, min ${min}`;
      if (before === after) return { error: "No changes to save." };
      for (const [key, value, label] of [["speed_flag_pct", String(flag), "Speeding: flag below % of median LOI"], ["speed_reject_pct", String(reject), "Speeding: reject below % of median LOI"], ["speed_min_completes", String(min), "Speeding: completes before the median is trusted"]] as const)
        await db.insert(settings).values({ key, value, group: "quality", label }).onDuplicateKeyUpdate({ set: { value } });
      await audit(user.id, "updated", "speeding_rules", 0, `Default speeding rules: ${after}. ${reason}`.slice(0, 300), { previous: before, next: after });
      refresh();
      return { ok: true, message: "Default speeding rules saved" };
    }
    const [s] = await db.select({ code: surveys.code }).from(surveys).where(eq(surveys.id, surveyId));
    if (!s) return { error: "Survey not found." };
    const [o] = await db.select().from(speedingOverrides).where(eq(speedingOverrides.surveyId, surveyId));
    if (o && o.flagPct === flag && o.rejectPct === reject) return { error: "No changes to save." };
    await db.insert(speedingOverrides).values({ surveyId, flagPct: flag, rejectPct: reject, setBy: user.id, setAt: new Date() }).onDuplicateKeyUpdate({ set: { flagPct: flag, rejectPct: reject, setBy: user.id, setAt: new Date() } });
    await audit(user.id, "updated", "survey", surveyId, `${s.code} speeding override: flag ${flag}%, reject ${reject}%. ${reason}`.slice(0, 300), { previous: o ? `flag ${o.flagPct}%, reject ${o.rejectPct}%` : "default", next: `flag ${flag}%, reject ${reject}%` });
    refresh();
    return { ok: true, message: `${s.code} override saved` };
  } catch (e) { return fail(e); }
}

export async function clearSpeedingOverride(surveyId: number, reasonIn: string): Promise<Res> {
  try {
    const user = await gate("Quality.Configure");
    const reason = reasonIn.trim().slice(0, 300);
    if (!reason) return { error: "Add a reason." };
    const [o] = await db.select().from(speedingOverrides).where(eq(speedingOverrides.surveyId, surveyId));
    if (!o) return { error: "This survey already uses the default." };
    const [s] = await db.select({ code: surveys.code }).from(surveys).where(eq(surveys.id, surveyId));
    await db.delete(speedingOverrides).where(eq(speedingOverrides.surveyId, surveyId));
    await audit(user.id, "updated", "survey", surveyId, `${s?.code ?? "Survey"} speeding override removed; uses the default. ${reason}`.slice(0, 300), { previous: `flag ${o.flagPct}%, reject ${o.rejectPct}%`, next: "default" });
    refresh();
    return { ok: true, message: `${s?.code ?? "Survey"} uses the default rules` };
  } catch (e) { return fail(e); }
}

export async function reviewSpeeder(id: number, review: "Upheld" | "Overturned", reasonIn: string): Promise<Res> {
  try {
    const user = await gate("Quality.Approve");
    const reason = reasonIn.trim().slice(0, 300);
    if (!reason) return { error: "Add a reason." };
    const [r] = await db.select().from(speedingCompletes).where(eq(speedingCompletes.id, id));
    if (!r) return { error: "Complete not found." };
    if (r.action === "Rejected") return { error: "Auto-rejected completes cannot be reviewed here." };
    if (r.review === review) return { error: `Already ${review.toLowerCase()}.` };
    await db.update(speedingCompletes).set({ review, reviewBy: user.id, reviewAt: new Date(), reviewReason: reason }).where(eq(speedingCompletes.id, id));
    await audit(user.id, review === "Upheld" ? "rejected" : "accepted", "speeding_complete", id, `${r.respondentRef} speeding ${review === "Upheld" ? "upheld; complete rejected and not paid" : "overturned; complete accepted"}. ${reason}`.slice(0, 300), { previous: r.review, next: review });
    refresh();
    return { ok: true, message: `${r.respondentRef} ${review === "Upheld" ? "rejected" : "accepted"}` };
  } catch (e) { return fail(e); }
}
