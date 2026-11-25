"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, feasibilityRequests, projects, supplierRates, suppliers, surveys } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { errorState, parseForm, zf, type ActionState } from "@/lib/actions";
import { estimateFeasibility, type FeasibilityResult } from "@/lib/feasibility";

const criterion = z.object({ qualification: z.string().min(1).max(60), operator: z.string().min(1).max(20), value: z.string().trim().min(1, "Enter a value").max(200) });

const schema = z.object({
  projectId: z.coerce.number().int().positive("Select a project"),
  surveyId: zf.optInt(),
  country: z.string().min(2, "Select a country").max(8),
  language: zf.str(40),
  device: z.enum(["Any", "Desktop", "Mobile", "Tablet"]),
  requiredN: zf.int(1),
  ir: z.coerce.number().int("Whole number").min(1, "1–100").max(100, "1–100"),
  loi: z.coerce.number().int("Whole number").min(1, "At least 1 minute").max(120, "120 minutes at most"),
  clientCpi: zf.num(0),
  requestedById: zf.optInt(),
  validityHours: z.coerce.number().refine((v) => [1, 4, 24].includes(v), "Select a validity"),
  criteria: z.string().transform((v, ctx) => {
    try { return z.array(criterion).max(20).parse(JSON.parse(v || "[]")); } catch { ctx.addIssue({ code: "custom", message: "Complete every qualification row" }); return z.NEVER; }
  }),
});

export type FeasibilityState = (ActionState & { result?: FeasibilityResult & { id: number; requiredN: number; responseMs: number; clientCpi: number } }) | undefined;

export async function requestFeasibility(supplierId: number, _: FeasibilityState, fd: FormData): Promise<FeasibilityState> {
  try {
    const user = await assertPermission("suppliers");
    const p = parseForm(schema, fd);
    if (p.state) return p.state;
    const d = p.data;
    const started = Date.now();
    const [[s], [proj], [rate]] = await Promise.all([
      db.select().from(suppliers).where(eq(suppliers.id, supplierId)),
      db.select({ id: projects.id }).from(projects).where(eq(projects.id, d.projectId)),
      db.select({ rate: supplierRates.rate }).from(supplierRates)
        .where(and(eq(supplierRates.supplierId, supplierId), eq(supplierRates.status, "active"), eq(supplierRates.scope, d.country))).limit(1),
    ]);
    if (!s) return { error: "Supplier not found." };
    if (!proj) return { error: "Please fix the highlighted fields.", fieldErrors: { projectId: "Project not found" } };
    if (d.surveyId) {
      const [sv] = await db.select({ projectId: surveys.projectId }).from(surveys).where(eq(surveys.id, d.surveyId));
      if (sv?.projectId !== d.projectId) return { error: "Please fix the highlighted fields.", fieldErrors: { surveyId: "This survey belongs to another project" } };
    }
    const res = estimateFeasibility({
      dailyCapacity: s.dailyCapacity, markets: s.markets, desktop: s.desktop, mobile: s.mobile, tablet: s.tablet,
      qualityScore: s.qualityScore, apiHealth: s.apiHealth, conversionPct: s.conversionPct, baseCpi: rate?.rate ?? s.defaultCpi,
    }, { ...d, criteriaCount: d.criteria.length });
    const responseMs = Date.now() - started;
    const [row] = await db.insert(feasibilityRequests).values({
      supplierId, projectId: d.projectId, surveyId: d.surveyId, country: d.country, language: d.language, device: d.device,
      requiredN: d.requiredN, ir: d.ir, loi: d.loi, clientCpi: d.clientCpi, criteria: JSON.stringify(d.criteria),
      requestedById: d.requestedById ?? user.id, validityHours: d.validityHours, ...res, responseMs,
      expiresAt: new Date(Date.now() + d.validityHours * 3600000),
    }).$returningId();
    await audit(user.id, "feasibility_requested", "supplier", supplierId, `requested feasibility FEA-${String(row.id).padStart(6, "0")} (${d.country}, N=${d.requiredN}): ${res.status}`);
    revalidatePath(`/suppliers/${supplierId}/feasibility`);
    return { ok: true, result: { ...res, id: row.id, requiredN: d.requiredN, responseMs, clientCpi: d.clientCpi } };
  } catch (e) {
    return errorState(e);
  }
}
