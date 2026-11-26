"use server";

/* roles-permissions.php: Create Role / Save (details + permissions) and Activate / Deactivate. Audited. */

import { and, eq, gte, isNull, lte, ne, or, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, roles, userRoles, users } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { errorState, type ActionState } from "@/lib/actions";
import { canDo } from "@/lib/permissions";
import { ADMIN_ROLE, FINANCE_ACCESS, PERMS, REVIEW_DAYS, roleErrors } from "@/config/permission-catalog";

type Payload = { name: string; description: string; finance: string; review: number; mfa: boolean; perms: string[]; reason: string };
const fail = (error: string, fieldErrors?: Record<string, string>) => ({ error, fieldErrors });
/** users who hold the role today (user_roles From/Until) and are not inactive */
const activeHolders = (roleId: number) =>
  db.select({ n: sql<number>`count(distinct ${users.id})` }).from(userRoles).innerJoin(users, eq(userRoles.userId, users.id))
    .where(and(eq(userRoles.roleId, roleId), ne(users.status, "inactive"), lte(userRoles.fromDate, sql`curdate()`), or(isNull(userRoles.untilDate), gte(userRoles.untilDate, sql`curdate()`)))).then(([r]) => Number(r.n));

export async function saveRole(id: number | null, _: ActionState, fd: FormData): Promise<NonNullable<ActionState> & { id?: number }> {
  try {
    const user = await assertPermission("admin");
    if (!canDo(user.permissions, "Role.Edit")) return fail("You don't have permission to change roles.");
    const b = JSON.parse(String(fd.get("payload") ?? "{}")) as Payload;
    const name = b.name?.trim() ?? "";
    const perms = [...new Set(b.perms ?? [])].filter((p) => PERMS.includes(p));
    const [cur] = id ? await db.select().from(roles).where(eq(roles.id, id)) : [];
    if (id && !cur) return fail("Role not found.");
    if (cur?.name === ADMIN_ROLE) return fail("System Administrator always has every permission and cannot be edited here.");
    if (!name) return fail("Please fix the highlighted fields.", { name: "Enter a name." });
    if (cur?.type === "System" && name !== cur.name) return fail("System roles cannot be renamed.");
    const [dupe] = await db.select({ id: roles.id }).from(roles).where(sql`lower(${roles.name}) = ${name.toLowerCase()}`);
    if (dupe && dupe.id !== id) return fail("Please fix the highlighted fields.", { name: "Another role already has this name." });
    if (!FINANCE_ACCESS.some(([v]) => v === b.finance) || !(REVIEW_DAYS as readonly number[]).includes(Number(b.review))) return fail("Check the role details.");
    const errs = roleErrors(name, perms);
    if (errs.length) return fail(errs.join(" "));

    const before = cur ? (cur.permissions as string[]) : [];
    const added = perms.filter((p) => !before.includes(p)), removed = before.filter((p) => !perms.includes(p));
    const holders = id ? await activeHolders(id) : 0;
    const reason = b.reason?.trim() ?? "";
    if (id && (added.length || removed.length) && holders && !reason)
      return fail("Please fix the highlighted fields.", { reason: `Give a reason: the change affects ${holders} user${holders === 1 ? "" : "s"}.` });

    const row = { name, description: b.description?.trim().slice(0, 255) || null, permissions: perms, defaultFinance: b.finance, reviewDays: Number(b.review), mfaRequired: !!b.mfa, updatedBy: user.id };
    let roleId = id;
    if (cur) await db.update(roles).set(row).where(eq(roles.id, cur.id));
    else [{ id: roleId }] = await db.insert(roles).values({ ...row, type: "Custom", status: "Active", code: name.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase() || "CUS" }).$returningId();

    const parts = [
      ...(added.length ? [`Added ${added.join(", ")}`] : []), ...(removed.length ? [`Removed ${removed.join(", ")}`] : []),
      ...(cur && (cur.description !== row.description || cur.defaultFinance !== row.defaultFinance || cur.reviewDays !== row.reviewDays || cur.mfaRequired !== row.mfaRequired || cur.name !== name) ? ["Updated role details"] : []),
    ];
    await audit(user.id, cur ? "updated" : "created", "role", roleId, cur ? `${parts.join(". ") || "Saved with no change"}${reason ? `. Reason: ${reason}` : ""}` : `Created with ${perms.length} permissions`,
      cur && (added.length || removed.length) ? { previous: `${before.length} permissions`, next: `${perms.length} permissions` } : undefined);
    revalidatePath("/admin/roles");
    return { ok: true, id: roleId! };
  } catch (e) {
    return { ...errorState(e) };
  }
}

export async function setRoleStatus(id: number, status: "Active" | "Inactive"): Promise<{ error?: string }> {
  const user = await assertPermission("admin");
  if (!canDo(user.permissions, "Role.Edit")) return { error: "You don't have permission to change roles." };
  const [cur] = await db.select().from(roles).where(eq(roles.id, id));
  if (!cur) return { error: "Role not found." };
  if (cur.name === ADMIN_ROLE) return { error: "System Administrator cannot be deactivated." };
  if (status === "Inactive") {
    const n = await activeHolders(id);
    if (n) return { error: `Move the ${n} users off this role before deactivating it.` };
  }
  await db.update(roles).set({ status, updatedBy: user.id }).where(eq(roles.id, id));
  await audit(user.id, "status_changed", "role", id, status === "Active" ? "Activated" : "Deactivated. Users can no longer be given this role.", { previous: cur.status, next: status });
  revalidatePath("/admin/roles");
  return {};
}
