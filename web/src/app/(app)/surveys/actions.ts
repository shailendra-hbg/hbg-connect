"use server";

import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, surveys, surveyQuotas, surveyQualifications, surveySuppliers } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { errorState, type ActionState } from "@/lib/actions";
import { nextCode } from "@/lib/utils";
import { SURVEY_TRANSITIONS } from "@/config/options";

/** Lifecycle move; the target status comes from the clicked button (name="to"). */
export async function moveSurvey(id: number, _: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const user = await assertPermission("surveys");
    const to = String(fd.get("to") ?? "");
    /* the status modal sends a reason; lifecycle changes are audited with it */
    const reason = fd.get("reason") == null ? null : String(fd.get("reason")).trim();
    if (reason === "") return { error: "Please fix the highlighted fields.", fieldErrors: { reason: "Enter a reason for this status change" } };
    const [s] = await db.select().from(surveys).where(eq(surveys.id, id));
    if (!s) return { error: "Survey not found" };
    if (!SURVEY_TRANSITIONS[s.status]?.includes(to)) return { error: `Cannot move a ${s.status} survey to ${to}` };
    if (to === "live") {
      const allocs = await db.select().from(surveySuppliers).where(and(eq(surveySuppliers.surveyId, id), eq(surveySuppliers.status, "active")));
      if (!allocs.length) return { error: "Add at least one active supplier before going live." };
      if (!s.surveyUrl) return { error: "Set the live survey URL before going live." };
    }
    await db.update(surveys).set({ status: to }).where(eq(surveys.id, id));
    await audit(user.id, "status_changed", "survey", id, `moved survey “${s.name}” from ${s.status} to ${to}${reason ? `: ${reason.slice(0, 300)}` : ""}`, { previous: s.status, next: to });
  } catch (e) {
    return errorState(e);
  }
  revalidatePath(`/surveys/${id}`, "layout");
  revalidatePath("/surveys");
  return { ok: true };
}

export async function cloneSurvey(id: number) {
  const user = await assertPermission("surveys");
  const [s] = await db.select().from(surveys).where(eq(surveys.id, id));
  if (!s) throw new Error("Survey not found");
  const [last] = await db.select({ id: surveys.id }).from(surveys).orderBy(desc(surveys.id)).limit(1);
  const { id: _omit, createdAt: _c, updatedAt: _u, ...rest } = s;
  void _omit; void _c; void _u;
  const [{ id: newId }] = await db.insert(surveys).values({ ...rest, code: nextCode("SUR", last?.id), name: `${s.name} (copy)`, status: "draft", completes: 0, source: "manual", externalRef: null }).$returningId();
  const [quals, quotas] = await Promise.all([
    db.select().from(surveyQualifications).where(eq(surveyQualifications.surveyId, id)),
    db.select().from(surveyQuotas).where(eq(surveyQuotas.surveyId, id)),
  ]);
  if (quals.length) await db.insert(surveyQualifications).values(quals.map((q) => ({ surveyId: newId, question: q.question, answers: q.answers })));
  if (quotas.length) await db.insert(surveyQuotas).values(quotas.map((q) => ({ surveyId: newId, name: q.name, criteria: q.criteria, target: q.target })));
  await audit(user.id, "created", "survey", newId, `cloned survey “${s.name}” from ${s.code}`);
  redirect(`/surveys/${newId}`);
}

/* ---------------- quotas ---------------- */
export async function setQuotaStatus(id: number, surveyId: number, status: "open" | "closed") {
  const user = await assertPermission("surveys");
  await db.update(surveyQuotas).set({ status }).where(eq(surveyQuotas.id, id));
  await audit(user.id, "updated", "survey", surveyId, `${status === "closed" ? "closed" : "reopened"} a quota`);
  revalidatePath(`/surveys/${surveyId}/quotas`);
  revalidatePath("/surveys/quotas");
}

export async function deleteQuota(id: number, surveyId: number) {
  const user = await assertPermission("surveys");
  await db.delete(surveyQuotas).where(eq(surveyQuotas.id, id));
  await audit(user.id, "updated", "survey", surveyId, `deleted a quota`);
  revalidatePath(`/surveys/${surveyId}/quotas`);
}
