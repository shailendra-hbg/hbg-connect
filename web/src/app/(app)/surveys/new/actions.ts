"use server";

/* create-survey.php: Copy Setup (clone), Fetch Survey (API ingestion) and Create Survey / Save as Draft. */

import { and, asc, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, integrations, projects, surveys, surveyQualifications, surveyQuotas, surveySuppliers, suppliers } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { errorState, type ActionState } from "@/lib/actions";
import { nextCode, toDateInput } from "@/lib/utils";
import { DEVICE_TYPES, deviceLabel, devicesOf } from "@/config/options";
import { QUALIFICATION_MASTER, qualRowOf, type QualRow, type QuotaRow, type SupplierRow } from "@/config/survey-create";

export type SurveyPrefill = {
  name: string; clientId: string; projectId: string; country: string; language: string; startDate: string; endDate: string; externalRef: string;
  cpi: string; currency: string; loi: string; ir: string; requiredCompletes: string; devices: string[]; audience: string;
  surveyUrl: string; testUrl: string; params: [string, string][]; quals: QualRow[]; quotas: QuotaRow[]; suppliers: SupplierRow[]; excluded: string[];
};

/* entry_params is stored readable ("rid=[RID]&psid=[SUPPLIER_ID]"), not URL-encoded */
const params = (s: string | null): [string, string][] =>
  (s ?? "").split("&").filter(Boolean).map((p) => {
    const i = p.indexOf("=");
    return i < 0 ? [p, ""] : [p.slice(0, i), p.slice(i + 1)];
  });

/** a saved survey as create-form values */
async function prefillOf(id: number, keepLinks: boolean): Promise<SurveyPrefill | null> {
  const [s] = await db.select().from(surveys).where(eq(surveys.id, id));
  if (!s) return null;
  const [quals, quotas, sups] = await Promise.all([
    db.select().from(surveyQualifications).where(eq(surveyQualifications.surveyId, id)).orderBy(asc(surveyQualifications.id)),
    db.select().from(surveyQuotas).where(eq(surveyQuotas.surveyId, id)).orderBy(asc(surveyQuotas.id)),
    db.select().from(surveySuppliers).where(eq(surveySuppliers.surveyId, id)).orderBy(asc(surveySuppliers.priority)),
  ]);
  return {
    name: s.name, clientId: String(s.clientId), projectId: String(s.projectId), country: s.country, language: s.language,
    /* a clone gets no URLs, dates or external ID, so it cannot send traffic to the original survey */
    startDate: keepLinks ? toDateInput(s.startDate) : "", endDate: keepLinks ? toDateInput(s.endDate) : "", externalRef: keepLinks ? s.externalRef ?? "" : "",
    surveyUrl: keepLinks ? s.surveyUrl ?? "" : "", testUrl: keepLinks ? s.testUrl ?? "" : "",
    cpi: s.cpi.toFixed(2), currency: s.currency, loi: String(s.loi), ir: String(s.ir), requiredCompletes: String(s.requiredCompletes),
    devices: devicesOf(s.device), audience: s.targetAudience ?? "", params: params(s.entryParams),
    quals: quals.map(qualRowOf),
    quotas: quotas.map((q) => ({ name: q.name, type: q.quotaType === "Demographic" || q.quotaType === "Interlocked" ? "Custom" : q.quotaType, target: String(q.target), enforcement: q.enforcement === "soft" ? "soft" : "hard" })),
    suppliers: sups.map((a) => ({ supplierId: String(a.supplierId), cpi: a.cpi.toFixed(2), pct: String(a.allocationPct), cap: a.maxCompletes ? String(a.maxCompletes) : "", daily: a.dailyCap ? String(a.dailyCap) : "", priority: String(a.priority) })),
    excluded: (s.excludedSuppliers ?? "").split(",").filter(Boolean),
  };
}

export async function copySurveySetup(surveyId: number) {
  await assertPermission("surveys", "write");
  return prefillOf(surveyId, false);
}

/** API ingestion: looks the client survey ID up among the surveys this demand integration has delivered */
export async function fetchApiSurvey(integrationId: number, externalRef: string): Promise<{ error: string } | { prefill: SurveyPrefill; integration: string }> {
  await assertPermission("surveys", "write");
  const ext = externalRef.trim();
  if (!integrationId || !ext) return { error: "Select an integration and enter the external survey ID." };
  const [int] = await db.select({ name: integrations.name, clientId: integrations.clientId }).from(integrations).where(and(eq(integrations.id, integrationId), eq(integrations.type, "demand")));
  if (!int?.clientId) return { error: "Integration not found." };
  const [s] = await db.select({ id: surveys.id }).from(surveys).where(and(eq(surveys.clientId, int.clientId), eq(surveys.externalRef, ext))).orderBy(desc(surveys.id)).limit(1);
  if (!s) return { error: `No survey with ID ${ext} was returned by ${int.name}.` };
  const prefill = (await prefillOf(s.id, true))!;
  /* supplier allocation is an HBG decision, so nothing is imported for it */
  return { prefill: { ...prefill, suppliers: [] }, integration: int.name };
}

/* ---------------- create ---------------- */
const num = (msg: string, min: number, max = Number.MAX_SAFE_INTEGER) => z.coerce.number({ error: msg }).min(min, msg).max(max, msg);
const httpsUrl = z.string().trim().url("Enter a valid https URL.").refine((u) => u.startsWith("https://"), "Enter a valid https URL.");

const base = z.object({
  mode: z.enum(["manual", "api", "clone", "template"]),
  integrationId: z.coerce.number().int().optional(),
  externalRef: z.string().trim().max(60).optional(),
  name: z.string().trim().min(1, "Enter a survey name.").max(200),
  clientId: z.coerce.number({ error: "Select a client." }).int().min(1, "Select a client."),
  projectId: z.coerce.number({ error: "Select a project." }).int().min(1, "Select a project."),
});
const full = base.extend({
  country: z.string().min(1, "Select a country."),
  language: z.string().min(1, "Select a language."),
  startDate: z.string().min(1, "Select a start date."),
  endDate: z.string().min(1, "Select an end date after the start date."),
  surveyUrl: httpsUrl,
  testUrl: z.union([z.literal(""), httpsUrl]),
  cpi: num("Enter the client CPI.", 0.01),
  loi: num("Enter LOI in minutes (1–120).", 1, 120),
  ir: num("Enter IR between 1 and 100.", 1, 100),
  requiredCompletes: num("Enter the number of completes.", 1),
  devices: z.array(z.enum(DEVICE_TYPES)).min(1, "Select at least one device."),
}).refine((d) => d.endDate > d.startDate, { message: "Select an end date after the start date.", path: ["endDate"] });

type Payload = SurveyPrefill & { mode: string; integrationId?: string };

function issues(e: z.ZodError) {
  const fieldErrors: Record<string, string> = {};
  for (const i of e.issues) fieldErrors[String(i.path[0])] ??= i.message;
  return { error: "Please fix the highlighted fields.", fieldErrors };
}

/** status "testing" (Create Survey) validates everything; "draft" only needs name, client and project */
export async function createSurveyFull(_: ActionState, fd: FormData): Promise<(NonNullable<ActionState> & { id?: number; code?: string }) | undefined> {
  try {
    const user = await assertPermission("surveys", "write");
    const status = fd.get("status") === "draft" ? "draft" : "testing";
    const raw = JSON.parse(String(fd.get("payload") ?? "{}")) as Payload;
    const parsed = (status === "draft" ? base : full).safeParse(raw);
    if (!parsed.success) return issues(parsed.error);
    const b = parsed.data;
    const [proj] = await db.select({ clientId: projects.clientId }).from(projects).where(eq(projects.id, b.projectId));
    if (!proj || proj.clientId !== b.clientId) return { error: "Please fix the highlighted fields.", fieldErrors: { projectId: "Select a project of this client." } };

    /* rows: drop blank ones; complete ones are checked */
    const quals = raw.quals.filter((q) => q.code);
    for (const q of quals) {
      const bad = q.op === "between" ? !(Number(q.min) >= 0 && Number(q.max) >= Number(q.min) && q.min !== "" && q.max !== "") : !q.values.length;
      if (bad && status === "testing") return { error: "Please fix the highlighted fields.", fieldErrors: { quals: `Complete the values for ${QUALIFICATION_MASTER[q.code]?.name ?? "each qualification"}.` } };
    }
    const quotas = raw.quotas.filter((q) => q.name.trim());
    if (status === "testing" && quotas.some((q) => !(Number(q.target) >= 1))) return { error: "Please fix the highlighted fields.", fieldErrors: { quotas: "Enter a target for each quota." } };
    const sups = raw.suppliers.filter((s) => s.supplierId);
    const pctTotal = sups.reduce((t, s) => t + (Number(s.pct) || 0), 0);
    if (pctTotal > 100) return { error: "Please fix the highlighted fields.", fieldErrors: { suppliers: `Allocation adds up to ${pctTotal}%; keep it at 100% or less.` } };
    if (new Set(sups.map((s) => s.supplierId)).size !== sups.length) return { error: "Please fix the highlighted fields.", fieldErrors: { suppliers: "Each supplier can be added once." } };

    const f = status === "testing" ? (parsed.data as z.infer<typeof full>) : null;
    const [last] = await db.select({ id: surveys.id }).from(surveys).orderBy(desc(surveys.id)).limit(1);
    const code = nextCode("SUR", last?.id);
    const entryParams = raw.params.filter(([k]) => k.trim()).map(([k, v]) => `${k.trim()}=${v.trim()}`).join("&").slice(0, 500);
    const [{ id }] = await db.insert(surveys).values({
      code, name: b.name, projectId: b.projectId, clientId: b.clientId, status,
      source: b.mode === "api" ? "api" : "manual", integrationId: b.mode === "api" ? b.integrationId ?? null : null, externalRef: b.externalRef || null,
      country: f?.country ?? raw.country ?? "", language: f?.language ?? (raw.language || "English"),
      startDate: (f?.startDate ?? raw.startDate) ? new Date(f?.startDate ?? raw.startDate) : null, endDate: (f?.endDate ?? raw.endDate) ? new Date(f?.endDate ?? raw.endDate) : null,
      cpi: f?.cpi ?? (Number(raw.cpi) || 0), currency: ["USD", "EUR", "GBP", "INR"].includes(raw.currency) ? raw.currency : "USD",
      loi: Math.round(f?.loi ?? (Number(raw.loi) || 10)), ir: Math.round(f?.ir ?? (Number(raw.ir) || 50)), requiredCompletes: Math.round(f?.requiredCompletes ?? (Number(raw.requiredCompletes) || 0)),
      device: deviceLabel(raw.devices), targetAudience: raw.audience.trim().slice(0, 500) || null,
      surveyUrl: (f?.surveyUrl ?? raw.surveyUrl.trim()) || null, testUrl: raw.testUrl.trim() || null,
      entryParam: raw.params.find(([k]) => k.trim())?.[0].trim().slice(0, 60) || "rid", entryParams: entryParams || null,
      excludedSuppliers: raw.excluded.filter((x) => !sups.some((s) => s.supplierId === x)).join(",") || null,
      lastSyncedAt: b.mode === "api" ? new Date() : null,
    }).$returningId();

    const qsrc = b.mode === "api" ? "Client API" : "HBG";
    const qualRows = quals.filter((q) => q.op === "between" ? q.min !== "" && q.max !== "" : q.values.length);
    if (qualRows.length) await db.insert(surveyQualifications).values(qualRows.map((q) => {
      const m = QUALIFICATION_MASTER[q.code];
      return {
        surveyId: id, code: q.code.replace(/_/g, "-"), question: m?.name ?? q.code, category: m?.category ?? "Demographic", source: qsrc, isRequired: q.required,
        conditionOp: q.op === "between" ? "Between" : q.op === "not_in" ? "Not In" : "In",
        answers: q.op === "between" ? `${q.min} – ${q.max}` : q.values.join(", "),
      };
    }));
    const quotaRows = quotas.filter((q) => Number(q.target) >= 1);
    if (quotaRows.length) await db.insert(surveyQuotas).values(quotaRows.map((q) => ({
      surveyId: id, name: q.name.trim().slice(0, 120), quotaType: q.type, criteria: q.type === "Total" ? "All respondents" : `${q.type}: ${q.name.trim()}`.slice(0, 255),
      target: Math.round(Number(q.target)), enforcement: q.enforcement, syncedAt: b.mode === "api" ? new Date() : null,
    })));
    if (sups.length) {
      const active = await db.select({ id: suppliers.id, defaultCpi: suppliers.defaultCpi, status: suppliers.status }).from(suppliers);
      const byId = new Map(active.map((s) => [String(s.id), s]));
      await db.insert(surveySuppliers).values(sups.filter((s) => byId.get(s.supplierId)?.status === "active").map((s) => ({
        surveyId: id, supplierId: Number(s.supplierId), cpi: Number(s.cpi) || byId.get(s.supplierId)!.defaultCpi, allocationPct: Math.round(Number(s.pct) || 0),
        maxCompletes: Math.round(Number(s.cap) || 0), dailyCap: Math.round(Number(s.daily) || 0), priority: Math.min(3, Math.max(1, Number(s.priority) || 2)),
        startDate: f ? new Date(f.startDate) : null, endDate: f ? new Date(f.endDate) : null, status: "active",
      })));
    }
    const how = { manual: "", api: " from API ingestion", clone: " as a clone", template: " from a template" }[b.mode];
    await audit(user.id, "created", "survey", id, `created survey “${b.name}”${how} in ${status}`);
    revalidatePath("/surveys");
    revalidatePath(`/projects/${b.projectId}`, "layout");
    return { ok: true, id, code };
  } catch (e) {
    return errorState(e);
  }
}

