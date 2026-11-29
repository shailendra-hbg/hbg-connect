"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, quotaSyncLog, surveys } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { errorState, type ActionState } from "@/lib/actions";

/* PRD 11.9: queue a quota sync retry (the sync worker picks it up; nothing is called from here) or resolve the error */
const openOf = (surveyId: number) => and(eq(quotaSyncLog.surveyId, surveyId), eq(quotaSyncLog.outcome, "failed"), isNull(quotaSyncLog.resolvedAt));

export async function retryQuotaSync(surveyId: number): Promise<ActionState> {
  try {
    const user = await assertPermission("surveys");
    const [s] = await db.select({ code: surveys.code }).from(surveys).where(eq(surveys.id, surveyId));
    if (!s) return { error: "Survey not found." };
    await db.update(quotaSyncLog).set({ retryQueuedAt: new Date() }).where(openOf(surveyId));
    await audit(user.id, "updated", "survey", surveyId, `queued a quota sync retry for ${s.code}`);
    revalidatePath("/surveys/quotas");
    return { ok: true };
  } catch (e) {
    return errorState(e);
  }
}

export async function resolveQuotaSync(surveyId: number, _: ActionState | undefined, fd: FormData): Promise<ActionState | undefined> {
  try {
    const user = await assertPermission("surveys");
    const note = String(fd.get("resolution") ?? "").trim();
    if (note.length < 5 || note.length > 300) return { error: "Say how it was resolved (5 to 300 characters)." };
    const [s] = await db.select({ code: surveys.code }).from(surveys).where(eq(surveys.id, surveyId));
    if (!s) return { error: "Survey not found." };
    await db.update(quotaSyncLog).set({ resolvedAt: new Date(), resolvedBy: user.id, resolution: note }).where(openOf(surveyId));
    await audit(user.id, "updated", "survey", surveyId, `resolved the quota sync error on ${s.code}: ${note}`);
    revalidatePath("/surveys/quotas");
    return { ok: true };
  } catch (e) {
    return errorState(e);
  }
}
