"use server";

/* targeting-qualifications.php: Save Targeting (versioned, audited). Rules replace the survey's
   qualifications in screener order; non-temporary custom questions join the shared library. */

import { asc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, customQualifications, surveys, surveyQualifications } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { errorState, type ActionState } from "@/lib/actions";
import { CONFIG_READ_ONLY } from "@/config/survey-config";
import { OP_LABEL, libraryOf, ruleError, ruleOf, targetingChanges, type LibraryQual, type Rule } from "@/config/targeting";

const CATEGORY: Record<string, string> = { "Standard Demographics": "Demographic", "B2B Qualifications": "B2B", "Device & Technology": "Technology", "Custom Questions": "Custom" };

export async function saveTargeting(id: number, _: ActionState, fd: FormData): Promise<NonNullable<ActionState> & { version?: number }> {
  try {
    const user = await assertPermission("surveys");
    const [s] = await db.select().from(surveys).where(eq(surveys.id, id));
    if (!s) return { error: "Survey not found" };
    if (CONFIG_READ_ONLY.includes(s.status)) return { error: `A ${s.status} survey cannot be edited.` };
    if (Number(fd.get("version")) !== s.targetingVersion) return { error: "Someone else saved this survey first. Reload to see their changes." };
    const note = String(fd.get("note") ?? "").trim();
    if (!note) return { error: "Please fix the highlighted fields.", fieldErrors: { note: "Add a short note for the version history." } };

    const [stored, custom] = await Promise.all([
      db.select().from(surveyQualifications).where(eq(surveyQualifications.surveyId, id)).orderBy(asc(surveyQualifications.sortOrder), asc(surveyQualifications.id)),
      db.select().from(customQualifications),
    ]);
    const library = libraryOf(custom);
    const rules = (JSON.parse(String(fd.get("payload") ?? "[]")) as Rule[]);
    const defOf = (r: Rule): LibraryQual | undefined => r.def ?? library.find((m) => m.code === r.code);
    if (new Set(rules.map((r) => r.code)).size !== rules.length) return { error: "Each qualification can be used once." };
    for (const r of rules) {
      const m = defOf(r);
      if (!m) return { error: `Unknown qualification ${r.code}.` };
      const err = ruleError(r, m);
      if (err) return { error: err };
    }
    const before = stored.map((q) => ruleOf(q, library));
    const changes = targetingChanges(before, rules, (r) => defOf(r) ?? { code: r.code, name: r.code, cat: "", q: "", type: "single", answers: [], countries: "All" });
    if (!changes.length) return { error: "No changes to save." };

    /* non-temporary custom questions are added to the shared library once */
    for (const r of rules) {
      if (r.def && !r.temp && !library.some((m) => m.code === r.code)) {
        await db.insert(customQualifications).values({ code: r.code, name: r.def.name, questionText: r.def.q, answerType: r.def.type, answers: r.def.answers.join("\n"), createdBy: user.id });
      }
    }
    const version = s.targetingVersion + 1;
    await db.transaction(async (tx) => {
      await tx.delete(surveyQualifications).where(eq(surveyQualifications.surveyId, id));
      if (rules.length) await tx.insert(surveyQualifications).values(rules.map((r, i) => {
        const m = defOf(r)!;
        const range = m.type === "range";
        return {
          surveyId: id, sortOrder: i + 1, code: r.code, question: m.name, category: CATEGORY[m.cat] ?? "Custom", conditionOp: OP_LABEL[r.op],
          answers: range ? (r.op === "between" ? `${r.min} – ${r.max}` : r.op === "gte" ? r.min : r.max) : r.values.join(", "), isRequired: r.required, source: r.source,
          /* temporary custom questions keep their definition on the survey */
          ...(r.def && r.temp ? { questionText: m.q, answerType: m.type, answerOptions: m.answers.join("\n") } : {}),
        };
      }));
      await tx.update(surveys).set({ targetingVersion: version }).where(eq(surveys.id, id));
    });
    const list = (k: "from" | "to") => changes.map((c) => `${c.label}: ${c[k]}`).join("; ");
    await audit(user.id, "updated", "survey", id, `saved targeting v${version} (${changes.length} change${changes.length > 1 ? "s" : ""}): ${note}`, { previous: list("from"), next: list("to") });
    revalidatePath(`/surveys/${id}`, "layout");
    return { ok: true, version };
  } catch (e) {
    return { ...errorState(e) };
  }
}
