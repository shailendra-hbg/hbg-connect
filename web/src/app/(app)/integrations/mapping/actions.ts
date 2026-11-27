"use server";

/* mapping.php: Add / Edit Mapping (Save Mapping) and Validate (re-checks every mapping against HBG master data,
   duplicates and direction conflicts, then stores the result) */

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, integrations, valueMappings } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { errorState, type ActionState } from "@/lib/actions";
import { hbgOptions, mapRef } from "@/lib/mapping";
import { MAP_DIRECTIONS, MAP_TYPES, nextVersion, validateMapping, type MapRow } from "@/config/mapping";

type Result = NonNullable<ActionState> & { message?: string };
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
async function gate(perm: string) {
  const user = await assertPermission("integrations");
  if (!canDo(user.permissions, perm)) throw new Error("You don't have permission to do that");
  return user;
}

export async function saveMapping(id: number | null, _: Result | undefined, fd: FormData): Promise<Result> {
  try {
    const user = await gate(id ? "API.Integration.Edit" : "API.Integration.Create");
    const f = { integrationId: Number(str(fd, "integrationId")), mapType: str(fd, "mapType"), externalKey: str(fd, "externalKey"), externalValue: str(fd, "externalValue"), hbgValue: str(fd, "hbgValue"),
      direction: str(fd, "direction"), effectiveDate: str(fd, "effectiveDate"), status: str(fd, "status") || "active", reason: str(fd, "changeReason") };
    const e: Record<string, string> = {};
    const [int] = f.integrationId ? await db.select({ id: integrations.id }).from(integrations).where(eq(integrations.id, f.integrationId)) : [];
    if (!int) e.integrationId = "Select an integration.";
    if (!MAP_TYPES.includes(f.mapType)) e.mapType = "Select a mapping type.";
    if (!/^[A-Za-z0-9_.:-]{1,80}$/.test(f.externalKey)) e.externalKey = "Use letters, numbers, _ . : - (max 80).";
    if (!f.externalValue || f.externalValue.length > 120) e.externalValue = "Enter the partner value (max 120 characters).";
    if (!MAP_DIRECTIONS.some((d) => d.value === f.direction)) e.direction = "Select a direction.";
    if (!["active", "inactive"].includes(f.status)) e.status = "Select a status.";
    if (f.effectiveDate && !/^\d{4}-\d{2}-\d{2}$/.test(f.effectiveDate)) e.effectiveDate = "Enter a valid date.";
    if (id && !f.reason) e.changeReason = "A change reason is required when updating a mapping.";
    const options = await hbgOptions();
    const opt = (options[f.mapType] ?? []).find((o) => o.id === f.hbgValue);
    if (!opt) e.hbgValue = "Select an HBG standard value from master data.";
    if (Object.keys(e).length) return { error: "Please fix the highlighted fields.", fieldErrors: e };

    const [dupe] = await db.select({ id: valueMappings.id }).from(valueMappings).where(and(eq(valueMappings.integrationId, f.integrationId), eq(valueMappings.mapType, f.mapType), eq(valueMappings.externalKey, f.externalKey),
      eq(valueMappings.externalValue, f.externalValue), eq(valueMappings.hbgValue, f.hbgValue), eq(valueMappings.status, "active"), id ? ne(valueMappings.id, id) : undefined));
    if (dupe && f.status === "active") return { error: "Please fix the highlighted fields.", fieldErrors: { externalValue: `Duplicate of ${mapRef(dupe.id)}.` } };

    /* a mapping is only activated when it validates: conflicting rules must be resolved first */
    const peers = (await db.select().from(valueMappings).where(and(eq(valueMappings.integrationId, f.integrationId), eq(valueMappings.mapType, f.mapType)))) as MapRow[];
    const draft: MapRow = { id: id ?? 0, integrationId: f.integrationId, mapType: f.mapType, externalKey: f.externalKey, externalValue: f.externalValue, hbgValue: f.hbgValue, direction: f.direction, status: f.status };
    const validation = validateMapping(draft, options, peers);
    if (validation === "conflict") return { error: "This mapping conflicts with another active mapping for the same direction. Change the value, direction or deactivate the other rule first.", fieldErrors: { direction: "Conflicts with an active mapping." } };

    const values = { integrationId: f.integrationId, mapType: f.mapType, externalKey: f.externalKey, externalValue: f.externalValue, hbgValue: f.hbgValue, hbgEntityId: opt!.entity, direction: f.direction,
      effectiveDate: f.effectiveDate || new Date().toISOString().slice(0, 10), status: f.status, validation, modifiedBy: user.id, changeReason: f.reason || null };
    if (id) {
      const [cur] = await db.select().from(valueMappings).where(eq(valueMappings.id, id));
      if (!cur) return { error: "Mapping not found." };
      const version = nextVersion(cur.version);
      await db.update(valueMappings).set({ ...values, version }).where(eq(valueMappings.id, id));
      await audit(user.id, "updated", "value_mapping", id, `${mapRef(id)} ${version}: ${f.reason}`, { previous: cur.hbgValue ?? "Unmapped", next: f.hbgValue });
    } else {
      const [r] = await db.insert(valueMappings).values({ ...values, version: "v1.0" }).$returningId();
      await audit(user.id, "created", "value_mapping", r.id, `${mapRef(r.id)} v1.0: ${f.mapType} ${f.externalKey}=${f.externalValue}${f.reason ? ` (${f.reason})` : ""}`, { next: f.hbgValue });
    }
    revalidatePath("/integrations/mapping");
    return { ok: true };
  } catch (err) {
    return errorState(err) as Result;
  }
}

export async function validateAllMappings(): Promise<{ message?: string; error?: string }> {
  try {
    const user = await gate("API.Integration.Edit");
    const [rows, options] = await Promise.all([db.select().from(valueMappings), hbgOptions()]);
    let changed = 0;
    const tally: Record<string, number> = { valid: 0, unmapped: 0, conflict: 0, invalid: 0 };
    for (const r of rows) {
      const v = validateMapping(r as MapRow, options, rows as MapRow[]);
      tally[v]++;
      if (v === r.validation) continue;
      changed++;
      await db.update(valueMappings).set({ validation: v }).where(eq(valueMappings.id, r.id));
      if (v !== "valid") await audit(user.id, `detected_${v}`, "value_mapping", r.id, `${mapRef(r.id)} ${r.version}: ${v} after validation`, { previous: r.validation, next: v });
    }
    await audit(user.id, "validated", "value_mapping", null, `Validated ${rows.length} mappings: ${tally.valid} valid, ${tally.unmapped} unmapped, ${tally.conflict} conflict, ${tally.invalid} invalid`);
    revalidatePath("/integrations/mapping");
    return { message: `${rows.length} mappings validated • ${changed} changed • ${tally.unmapped} unmapped • ${tally.conflict + tally.invalid} conflict / invalid` };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Validation failed" };
  }
}
