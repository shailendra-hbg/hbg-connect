"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, integrations, integrationVersions } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { errorState, type ActionState } from "@/lib/actions";
import { MIGRATION_STATUSES } from "@/config/api-versions";

/* PRD 11.7: record a new partner version, plan its migration, make it current, mark the current one deprecated */
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const optDate = (fd: FormData, k: string) => { const v = str(fd, k); return v ? (DATE.test(v) ? v : undefined) : null; };
const done = () => { revalidatePath("/integrations/versions"); return { ok: true }; };

export async function addVersion(_: ActionState | undefined, fd: FormData): Promise<ActionState | undefined> {
  try {
    const user = await assertPermission("integrations");
    const integrationId = Number(fd.get("integrationId")), version = str(fd, "version"), changelog = str(fd, "changelog"), status = str(fd, "migrationStatus") || "Not started";
    const releasedOn = optDate(fd, "releasedOn"), migrationDue = optDate(fd, "migrationDue"), ownerId = Number(fd.get("ownerId")) || null;
    if (!integrationId) return { error: "Select an integration." };
    if (!/^v?\d+(\.\d+){0,2}$/.test(version)) return { error: "Enter a version like v2.5." };
    if (releasedOn === undefined || migrationDue === undefined) return { error: "Enter valid dates." };
    if (!MIGRATION_STATUSES.includes(status as never)) return { error: "Select a migration status." };
    if (changelog.length > 500) return { error: "Keep the change notes under 500 characters." };
    const v = version.startsWith("v") ? version : `v${version}`;
    const existing = await db.select({ id: integrationVersions.id }).from(integrationVersions).where(and(eq(integrationVersions.integrationId, integrationId), eq(integrationVersions.version, v)));
    if (existing.length) return { error: `${v} is already recorded for this integration.` };
    const [{ id }] = await db.insert(integrationVersions).values({ integrationId, version: v, stage: "upcoming", releasedOn, migrationDue, migrationStatus: status, ownerId, changelog: changelog || null }).$returningId();
    await audit(user.id, "created", "integration_version", id, `recorded ${v} for integration #${integrationId}`);
    return done();
  } catch (e) {
    return errorState(e);
  }
}

export async function updateMigration(id: number, _: ActionState | undefined, fd: FormData): Promise<ActionState | undefined> {
  try {
    const user = await assertPermission("integrations");
    const status = str(fd, "migrationStatus"), migrationDue = optDate(fd, "migrationDue"), ownerId = Number(fd.get("ownerId")) || null, changelog = str(fd, "changelog");
    if (!MIGRATION_STATUSES.includes(status as never)) return { error: "Select a migration status." };
    if (migrationDue === undefined) return { error: "Enter a valid due date." };
    if (changelog.length > 500) return { error: "Keep the change notes under 500 characters." };
    const [prev] = await db.select().from(integrationVersions).where(eq(integrationVersions.id, id));
    if (!prev || prev.stage !== "upcoming") return { error: "Only an upcoming version has a migration plan." };
    const next = { migrationStatus: status, migrationDue, ownerId, changelog: changelog || null };
    await db.update(integrationVersions).set(next).where(eq(integrationVersions.id, id));
    await audit(user.id, "updated", "integration_version", id, `updated the migration plan for ${prev.version}`,
      { previous: JSON.stringify({ migrationStatus: prev.migrationStatus, migrationDue: prev.migrationDue, ownerId: prev.ownerId }), next: JSON.stringify({ migrationStatus: status, migrationDue, ownerId }) });
    return done();
  } catch (e) {
    return errorState(e);
  }
}

/** the upcoming version becomes current; the old current one is kept as previous, deprecated today */
export async function makeCurrent(id: number): Promise<ActionState> {
  try {
    const user = await assertPermission("integrations");
    const [v] = await db.select().from(integrationVersions).where(eq(integrationVersions.id, id));
    if (!v || v.stage !== "upcoming") return { error: "Only an upcoming version can be made current." };
    const today = new Date().toISOString().slice(0, 10);
    const [old] = await db.select().from(integrationVersions).where(and(eq(integrationVersions.integrationId, v.integrationId), eq(integrationVersions.stage, "current")));
    if (old) await db.update(integrationVersions).set({ stage: "previous", deprecatedOn: old.deprecatedOn ?? today }).where(eq(integrationVersions.id, old.id));
    await db.update(integrationVersions).set({ stage: "current", migrationStatus: null, migrationDue: null }).where(eq(integrationVersions.id, id));
    await db.update(integrations).set({ apiVersion: v.version }).where(eq(integrations.id, v.integrationId));
    await audit(user.id, "updated", "integration", v.integrationId, `moved the API version from ${old?.version ?? "—"} to ${v.version}`, { previous: old?.version ?? null, next: v.version });
    revalidatePath("/integrations");
    return done();
  } catch (e) {
    return errorState(e);
  }
}

/** the partner announced the end of the current version */
export async function deprecateCurrent(id: number, _: ActionState | undefined, fd: FormData): Promise<ActionState | undefined> {
  try {
    const user = await assertPermission("integrations");
    const sunsetOn = optDate(fd, "sunsetOn");
    if (!sunsetOn) return { error: "Enter the sunset date." };
    const [v] = await db.select().from(integrationVersions).where(eq(integrationVersions.id, id));
    if (!v || v.stage !== "current") return { error: "Version not found." };
    await db.update(integrationVersions).set({ deprecatedOn: v.deprecatedOn ?? new Date().toISOString().slice(0, 10), sunsetOn }).where(eq(integrationVersions.id, id));
    await audit(user.id, "updated", "integration_version", id, `marked ${v.version} deprecated, sunset ${sunsetOn}`, { previous: v.sunsetOn, next: sunsetOn });
    return done();
  } catch (e) {
    return errorState(e);
  }
}
