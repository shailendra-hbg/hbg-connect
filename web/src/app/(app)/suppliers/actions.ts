"use server";

import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, supplierRates, suppliers } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { errorState, parseForm, zf, type ActionState } from "@/lib/actions";
import { nextCode } from "@/lib/utils";
import {
  SUPPLIER_TYPES, PARTNER_STATUSES, CURRENCIES, PAYMENT_TERMS, MARKET_OPTIONS, SOURCE_TYPES, TRAFFIC_STATUSES, PRIORITIES,
  SUPPLIER_INTEGRATION_KINDS, SUPPLIER_AUTH_TYPES, INTEGRATION_STAGES, QUALITY_STATUSES, RISK_CLASSES, ONBOARDING_STAGES, DUE_DILIGENCE_STATUSES,
  COMMERCIAL_APPROVALS, VSA_STATUSES,
} from "@/config/options";

const optUrl = () => z.union([z.literal(""), z.url("Enter a valid URL, e.g. https://example.com")]).optional().transform((v) => v || null);
const pct = (max = 100) => z.coerce.number().min(0, "Must be 0 or more").max(max, `Must be ${max} or less`);
const MARKET_CODES = MARKET_OPTIONS.map(([c]) => c) as string[];

const schema = z.object({
  name: zf.str(160),
  code: z.string().max(20).regex(/^[A-Za-z0-9-]*$/, "Letters, numbers and dashes only").optional().transform((v) => v?.toUpperCase() || null),
  type: z.enum(SUPPLIER_TYPES, "Select a supplier type"),
  legalName: zf.optStr(190),
  status: zf.oneOf(PARTNER_STATUSES),
  supplyManagerId: zf.optInt(),
  country: zf.optStr(80),
  website: optUrl(),
  accountRef: zf.optStr(60),
  contactName: zf.str(120),
  contactEmail: zf.email(),
  contactPhone: zf.optStr(40),
  techContactName: zf.optStr(120),
  techContactEmail: zf.optEmail(),
  techDepartment: zf.optStr(120),
  financeContactName: zf.optStr(120),
  financeContactEmail: zf.optEmail(),
  financeTitle: zf.optStr(120),
  markets: z.string().optional().transform((v) => (v ?? "").split(/[\s,]+/).filter((m) => MARKET_CODES.includes(m)))
    .refine((m) => m.length > 0, "Select at least one market"),
  languages: zf.optStr(255),
  sourceType: z.union([z.literal(""), z.enum(SOURCE_TYPES)]).optional().transform((v) => v || null),
  dailyCapacity: zf.int(0),
  desktop: zf.bool(), mobile: zf.bool(), b2c: zf.bool(), b2b: zf.bool(),
  defaultCpi: zf.num(0),
  currency: zf.oneOf(CURRENCIES),
  paymentTerms: zf.oneOf(PAYMENT_TERMS),
  commercialEffectiveDate: zf.date(),
  trafficStatus: zf.oneOf(TRAFFIC_STATUSES),
  dailyTrafficCap: zf.int(0),
  hourlyTrafficCap: zf.int(0),
  defaultPriority: zf.oneOf(PRIORITIES),
  apiEnabled: zf.bool(), postbacksEnabled: zf.bool(), ipRestriction: zf.bool(),
  integrationType: zf.oneOf(SUPPLIER_INTEGRATION_KINDS),
  environment: z.enum(["sandbox", "production"]),
  apiVersion: zf.str(20),
  baseUrl: optUrl(),
  authType: zf.oneOf(SUPPLIER_AUTH_TYPES),
  integrationStage: zf.oneOf(INTEGRATION_STAGES),
  qualityStatus: zf.oneOf(QUALITY_STATUSES),
  riskClass: zf.oneOf(RISK_CLASSES),
  qualityThreshold: pct().pipe(z.number().int("Whole number")),
  rejectionAlertPct: pct(),
  onboardingStage: zf.oneOf(ONBOARDING_STAGES),
  dueDiligence: zf.oneOf(DUE_DILIGENCE_STATUSES),
  goLiveDate: zf.date(),
  notes: zf.optStr(2000),
}).superRefine((d, ctx) => {
  if (d.hourlyTrafficCap > d.dailyTrafficCap && d.dailyTrafficCap > 0)
    ctx.addIssue({ code: "custom", path: ["hourlyTrafficCap"], message: "Hourly cap cannot be higher than the daily cap" });
  if (!d.desktop && !d.mobile) ctx.addIssue({ code: "custom", path: ["desktop"], message: "Support at least one device type" });
  if (!d.b2c && !d.b2b) ctx.addIssue({ code: "custom", path: ["b2c"], message: "Support B2C, B2B or both" });
  // activation is a controlled step: due diligence must be approved first
  if (d.status === "active" && d.dueDiligence !== "approved")
    ctx.addIssue({ code: "custom", path: ["status"], message: "Approve due diligence before setting the supplier Active" });
  if (d.environment === "production" && d.apiEnabled && d.integrationStage !== "ready")
    ctx.addIssue({ code: "custom", path: ["environment"], message: "Move the integration to Ready before using Production" });
});

/* fields only on the Edit Supplier page (Ownership & Compliance card) */
const editSchema = z.object({
  qualityContactName: zf.optStr(120),
  qualityContactEmail: zf.optEmail(),
  qualityContactTitle: zf.optStr(120),
  qualityOwnerId: zf.optInt(),
  financeOwnerId: zf.optInt(),
  escalationOwnerId: zf.optInt(),
  audienceSegments: zf.optStr(255),
  commercialApproval: zf.oneOf(COMMERCIAL_APPROVALS),
  vsaStatus: zf.oneOf(VSA_STATUSES),
  tablet: zf.bool(),
});

/** Form values → table columns (markets stored as "US, UK"). */
function toRow({ code: _code, markets, ...d }: z.infer<typeof schema>) {
  void _code;
  return { ...d, markets: markets.join(", ") };
}

export type SupplierState = (ActionState & { id?: number; name?: string }) | undefined;

export async function createSupplier(_: SupplierState, fd: FormData): Promise<SupplierState> {
  try {
    const user = await assertPermission("suppliers");
    const p = parseForm(schema, fd);
    if (p.state) return p.state;
    const [last] = await db.select({ id: suppliers.id }).from(suppliers).orderBy(desc(suppliers.id)).limit(1);
    const code = p.data.code ?? nextCode("SUP", last?.id);
    if (p.data.code) {
      const [dup] = await db.select({ id: suppliers.id }).from(suppliers).where(eq(suppliers.code, code));
      if (dup) return { error: "Please fix the highlighted fields.", fieldErrors: { code: `${code} is already used by another supplier` } };
    }
    // API health is measured, not entered
    const [res] = await db.insert(suppliers).values({ ...toRow(p.data), code, apiHealth: p.data.apiEnabled ? "testing" : "n/a" }).$returningId();
    await db.insert(supplierRates).values({
      supplierId: res.id, rateType: "default_cpi", scope: "Global", rate: p.data.defaultCpi, currency: p.data.currency,
      effectiveFrom: p.data.commercialEffectiveDate ?? new Date(), status: "active", updatedById: user.id,
    });
    await audit(user.id, "created", "supplier", res.id, `created supplier “${p.data.name}” (${code})`);
    revalidatePath("/suppliers");
    return { ok: true, id: res.id, name: p.data.name };
  } catch (e) {
    return errorState(e);
  }
}

export async function updateSupplier(id: number, _: SupplierState, fd: FormData): Promise<SupplierState> {
  try {
    const user = await assertPermission("suppliers");
    const p = parseForm(schema, fd);
    if (p.state) return p.state;
    const extra = parseForm(editSchema, fd);
    if (extra.state) return extra.state;
    const [before] = await db.select({ cpi: suppliers.defaultCpi, currency: suppliers.currency }).from(suppliers).where(eq(suppliers.id, id));
    await db.update(suppliers).set({ ...toRow(p.data), ...extra.data }).where(eq(suppliers.id, id));
    /* keep the Commercial Terms history: a new default CPI expires the current one */
    if (before && (before.cpi !== p.data.defaultCpi || before.currency !== p.data.currency)) {
      const today = new Date();
      await db.update(supplierRates).set({ status: "expired", effectiveTo: today })
        .where(and(eq(supplierRates.supplierId, id), eq(supplierRates.rateType, "default_cpi"), eq(supplierRates.status, "active")));
      await db.insert(supplierRates).values({
        supplierId: id, rateType: "default_cpi", scope: "Global", rate: p.data.defaultCpi, currency: p.data.currency,
        effectiveFrom: p.data.commercialEffectiveDate ?? today, status: "active", updatedById: user.id,
      });
    }
    await audit(user.id, "updated", "supplier", id, `updated supplier “${p.data.name}”`);
  } catch (e) {
    return errorState(e);
  }
  revalidatePath("/suppliers");
  revalidatePath(`/suppliers/${id}`, "layout");
  redirect(`/suppliers/${id}`);
}

/** Activate / Deactivate from the list's status modal; the reason goes into the audit trail. */
export async function changeSupplierStatus(id: number, status: "active" | "inactive", reason: string): Promise<{ error?: string }> {
  try {
    const user = await assertPermission("suppliers");
    const why = reason.trim().slice(0, 500);
    if (!why) return { error: "Enter a reason for this status change." };
    const [s] = await db.select({ name: suppliers.name, dueDiligence: suppliers.dueDiligence }).from(suppliers).where(eq(suppliers.id, id));
    if (!s) return { error: "Supplier not found." };
    if (status === "active" && s.dueDiligence !== "approved") return { error: "Approve due diligence before activating this supplier." };
    await db.update(suppliers).set({ status }).where(eq(suppliers.id, id));
    await audit(user.id, "status_changed", "supplier", id, `${status === "active" ? "activated" : "deactivated"} supplier “${s.name}”: ${why}`);
  } catch (e) {
    return { error: errorState(e)?.error ?? "Could not change the status." };
  }
  revalidatePath("/suppliers");
  revalidatePath(`/suppliers/${id}`, "layout");
  return {};
}

export async function updateSupplierNotes(id: number, _: ActionState | undefined, fd: FormData): Promise<ActionState | undefined> {
  try {
    const user = await assertPermission("suppliers");
    const notes = String(fd.get("notes") ?? "").trim();
    if (notes.length > 2000) return { error: "Notes can be at most 2,000 characters." };
    await db.update(suppliers).set({ notes: notes || null }).where(eq(suppliers.id, id));
    await audit(user.id, "updated", "supplier", id, "updated the operational notes");
    revalidatePath(`/suppliers/${id}`);
    return { ok: true };
  } catch (e) {
    return errorState(e);
  }
}
