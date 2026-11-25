"use server";

/* survey-setup.php: Save Survey, Add Survey (Manual / Clone Existing / Template), qualifications and quotas. */

import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, projects, surveys, surveyQualifications, surveyQuotas, surveySuppliers } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { errorState, parseForm, zf, type ActionState } from "@/lib/actions";
import { nextCode } from "@/lib/utils";
import { DEVICE_TYPES, QUAL_CATEGORIES, QUAL_CONDITIONS, QUOTA_TYPES, SURVEY_STATUSES, SURVEY_TRANSITIONS, deviceLabel } from "@/config/options";

const pctField = z.coerce.number().min(1, "Enter a percentage from 1 to 100").max(100, "Enter a percentage from 1 to 100");
const url = z.union([z.literal(""), z.url("Enter a valid URL")]).optional().transform((v) => v || null);

const setupSchema = z.object({
  name: zf.str(200),
  externalRef: zf.optStr(60),
  country: zf.str(8),
  language: zf.str(60),
  cpi: zf.num(0),
  loi: z.coerce.number().min(1, "Enter minutes from 1 to 120").max(120, "Enter minutes from 1 to 120"),
  ir: pctField,
  requiredCompletes: zf.int(1),
  startDate: zf.date(),
  endDate: zf.date(),
  status: zf.oneOf(SURVEY_STATUSES),
  targetAudience: zf.optStr(500),
  surveyUrl: url,
  entryParam: z.string().trim().min(1, "Enter the entry parameter").max(60).regex(/^[A-Za-z0-9_]+$/, "Use letters, numbers and _ only"),
  testUrl: url,
}).refine((d) => !d.startDate || !d.endDate || d.endDate >= d.startDate, { message: "End date must be after start date", path: ["endDate"] });

const MESSAGES: Record<string, string> = { name: "Enter the survey name", requiredCompletes: "Enter the required completes", cpi: "Enter the client CPI" };
function friendly(p: { state?: NonNullable<ActionState> }) {
  for (const k of Object.keys(p.state?.fieldErrors ?? {})) if (MESSAGES[k]) p.state!.fieldErrors![k] = MESSAGES[k];
  return p.state;
}

export type SetupState = (NonNullable<ActionState> & { id?: number }) | undefined;

const touch = (projectId: number) => {
  revalidatePath(`/projects/${projectId}`, "layout");
  revalidatePath("/surveys");
};

export async function saveSurveySetup(projectId: number, surveyId: number, _: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const user = await assertPermission("surveys");
    const p = parseForm(setupSchema, fd);
    if (p.state) return friendly(p);
    const devices = fd.getAll("devices").map(String).filter((d) => (DEVICE_TYPES as readonly string[]).includes(d));
    if (!devices.length) return { error: "Please fix the highlighted fields.", fieldErrors: { devices: "Select at least one device" } };
    const [s] = await db.select().from(surveys).where(and(eq(surveys.id, surveyId), eq(surveys.projectId, projectId)));
    if (!s) return { error: "Survey not found." };
    const { status, ir, loi, ...data } = p.data;
    if (status !== s.status) {
      if (!SURVEY_TRANSITIONS[s.status]?.includes(status)) return { error: `A ${s.status} survey cannot be moved to ${status}.`, fieldErrors: { status: `Allowed next: ${SURVEY_TRANSITIONS[s.status]?.join(", ") || "none"}` } };
      if (status === "live") {
        const [alloc] = await db.select({ id: surveySuppliers.id }).from(surveySuppliers).where(and(eq(surveySuppliers.surveyId, surveyId), eq(surveySuppliers.status, "active"))).limit(1);
        if (!alloc) return { error: "Add at least one active supplier before going live.", fieldErrors: { status: "No active supplier allocated" } };
        if (!data.surveyUrl) return { error: "Set the client survey URL before going live.", fieldErrors: { surveyUrl: "Required before going live" } };
      }
    }
    await db.update(surveys).set({ ...data, status, ir: Math.round(ir), loi: Math.round(loi), device: deviceLabel(devices) }).where(eq(surveys.id, surveyId));
    if (status !== s.status) await audit(user.id, "status_changed", "survey", surveyId, `moved survey “${data.name}” from ${s.status} to ${status}`, { previous: s.status, next: status });
    await audit(user.id, "updated", "survey", surveyId, `updated the setup of survey “${data.name}”`);
  } catch (e) {
    return errorState(e);
  }
  touch(projectId);
  return { ok: true };
}

/* ---------------- Add Survey ---------------- */
const createSchema = z.object({
  name: zf.str(200),
  method: z.enum(["manual", "clone", "template"]),
  cloneFrom: zf.optInt(),
  country: zf.str(8),
  language: zf.str(60),
  requiredCompletes: zf.int(1),
}).refine((d) => d.method !== "clone" || d.cloneFrom, { message: "Select the survey to clone", path: ["cloneFrom"] });

/** Template: the standard HBG qualification set and a total quota */
const TEMPLATE_QUALS = [
  { code: "QUAL-AGE", question: "Age", category: "Demographic", conditionOp: "Between", answers: "18 – 64" },
  { code: "QUAL-GENDER", question: "Gender", category: "Demographic", conditionOp: "In", answers: "All" },
  { code: "QUAL-DEVICE", question: "Device", category: "Technology", conditionOp: "In", answers: "Desktop, Mobile, Tablet" },
];

export async function createProjectSurvey(projectId: number, _: ActionState, fd: FormData): Promise<SetupState> {
  try {
    const user = await assertPermission("surveys");
    const p = parseForm(createSchema, fd);
    if (p.state) return friendly(p);
    const [proj] = await db.select().from(projects).where(eq(projects.id, projectId));
    if (!proj) return { error: "Project not found." };
    const { method, cloneFrom, ...base } = p.data;
    const [src] = method === "clone" ? await db.select().from(surveys).where(and(eq(surveys.id, cloneFrom!), eq(surveys.projectId, projectId))) : [];
    if (method === "clone" && !src) return { error: "Please fix the highlighted fields.", fieldErrors: { cloneFrom: "Survey not found in this project" } };
    const [last] = await db.select({ id: surveys.id }).from(surveys).orderBy(desc(surveys.id)).limit(1);
    const values = {
      ...base, code: nextCode("SUR", last?.id), projectId, clientId: proj.clientId, status: "draft", source: "manual",
      startDate: proj.startDate, endDate: proj.endDate,
      ...(src && { cpi: src.cpi, loi: src.loi, ir: src.ir, device: src.device, targetAudience: src.targetAudience, surveyUrl: src.surveyUrl, entryParam: src.entryParam, testUrl: src.testUrl }),
      ...(!src ? { ir: proj.expectedIr ?? 50, loi: proj.expectedLoi ?? 10 } : {}),
    };
    const [{ id }] = await db.insert(surveys).values(values).$returningId();
    if (src) {
      const [quals, quotas] = await Promise.all([
        db.select().from(surveyQualifications).where(eq(surveyQualifications.surveyId, src.id)),
        db.select().from(surveyQuotas).where(eq(surveyQuotas.surveyId, src.id)),
      ]);
      if (quals.length) await db.insert(surveyQualifications).values(quals.map((q) => ({ code: q.code, question: q.question, category: q.category, conditionOp: q.conditionOp, answers: q.answers, isRequired: q.isRequired, surveyId: id, source: "HBG" })));
      if (quotas.length) await db.insert(surveyQuotas).values(quotas.map((q) => ({
        surveyId: id, name: q.name, quotaType: q.quotaType, criteria: q.criteria, enforcement: q.enforcement,
        target: q.quotaType === "Total" ? base.requiredCompletes : q.target,
      })));
    } else if (method === "template") {
      await db.insert(surveyQualifications).values(TEMPLATE_QUALS.map((q) => ({ ...q, surveyId: id })));
      await db.insert(surveyQuotas).values({ surveyId: id, name: "Total Completes", quotaType: "Total", criteria: "All respondents", target: base.requiredCompletes });
    }
    const how = src ? ` (cloned from ${src.code})` : method === "template" ? " from the standard template" : "";
    await audit(user.id, "created", "survey", id, `created survey “${base.name}”${how}`);
    touch(projectId);
    return { ok: true, id };
  } catch (e) {
    return errorState(e);
  }
}

/* ---------------- qualifications ---------------- */
const qualSchema = z.object({
  question: zf.str(160),
  category: zf.oneOf(QUAL_CATEGORIES),
  conditionOp: zf.oneOf(QUAL_CONDITIONS),
  answers: zf.str(500),
  isRequired: zf.bool(),
});

export async function saveQualification(projectId: number, surveyId: number, qualId: number | null, _: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const user = await assertPermission("surveys");
    const p = parseForm(qualSchema, fd);
    if (p.state) return p.state;
    if (qualId) {
      await db.update(surveyQualifications).set(p.data).where(and(eq(surveyQualifications.id, qualId), eq(surveyQualifications.surveyId, surveyId)));
    } else {
      const code = `QUAL-${p.data.question.toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "")}`.slice(0, 40);
      await db.insert(surveyQualifications).values({ ...p.data, surveyId, code });
    }
    await audit(user.id, "updated", "survey", surveyId, `${qualId ? "updated" : "added"} qualification “${p.data.question}”`);
  } catch (e) {
    return errorState(e);
  }
  touch(projectId);
  return { ok: true };
}

/* ---------------- quotas ---------------- */
const quotaSchema = z.object({
  name: zf.str(120),
  quotaType: zf.oneOf(QUOTA_TYPES),
  criteria: zf.str(255),
  target: zf.int(1),
  enforcement: z.enum(["hard", "soft"]),
  status: z.enum(["open", "closed"]),
});

export async function saveQuota(projectId: number, surveyId: number, quotaId: number | null, _: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const user = await assertPermission("surveys");
    const p = parseForm(quotaSchema, fd);
    if (p.state) return p.state;
    if (quotaId) await db.update(surveyQuotas).set(p.data).where(and(eq(surveyQuotas.id, quotaId), eq(surveyQuotas.surveyId, surveyId)));
    else await db.insert(surveyQuotas).values({ ...p.data, surveyId });
    await audit(user.id, "updated", "survey", surveyId, `${quotaId ? "updated" : "added"} quota “${p.data.name}” (${p.data.target})`);
  } catch (e) {
    return errorState(e);
  }
  touch(projectId);
  revalidatePath("/surveys/quotas");
  return { ok: true };
}
