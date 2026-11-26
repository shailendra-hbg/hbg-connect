"use server";

/* users.php: Add / Save User, the Security actions (unlock, password reset, end sessions, resend invite,
   certify, reactivate), Deactivate and the bulk Add Role / Certify Access. Every change is audited. */

import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { and, eq, inArray, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, roles, userRoles, users } from "@/db";
import { assertPermission, type CurrentUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { toDateInput } from "@/lib/utils";
import { errorState, type ActionState } from "@/lib/actions";
import { emailUserLink } from "@/lib/user-mail";
import { DEACTIVATE_REASONS, REVIEW_DAYS, isHbgEmail, liveGrant, userErrors, type RoleGrant, type UserForm } from "@/config/users";

const DAY = 86_400_000;
const ymd = (d: Date) => toDateInput(d);
const plusDays = (n: number) => new Date(Date.now() + n * DAY);
async function gate(perm: string): Promise<CurrentUser> {
  const user = await assertPermission("admin");
  if (!canDo(user.permissions, perm)) throw new Error("You don't have permission to do that");
  return user;
}
const roleMap = async () => new Map((await db.select({ id: roles.id, name: roles.name, status: roles.status }).from(roles)).map((r) => [r.id, r]));
/** active users holding a live System Administrator grant */
async function activeAdmins() {
  const rows = await db.select({ userId: userRoles.userId, from: userRoles.fromDate, until: userRoles.untilDate }).from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id)).innerJoin(users, eq(userRoles.userId, users.id)).where(and(eq(roles.name, "System Administrator"), eq(users.status, "active")));
  const today = ymd(new Date());
  return [...new Set(rows.filter((r) => liveGrant({ roleId: 0, from: ymd(r.from), until: r.until ? ymd(r.until) : "" }, today)).map((r) => r.userId))];
}
const done = () => { revalidatePath("/admin/users"); revalidatePath("/admin/roles"); };

export async function saveUser(id: number | null, _: ActionState, fd: FormData): Promise<NonNullable<ActionState> & { id?: number; warning?: string }> {
  try {
    const me = await gate(id ? "User.Edit" : "User.Create");
    const f = JSON.parse(String(fd.get("payload") ?? "{}")) as UserForm;
    f.email = f.email.trim().toLowerCase();
    const rm = await roleMap();
    const e = userErrors(f, (rid) => rm.get(rid)?.name);
    if (f.roles.some((g) => !rm.has(g.roleId))) e.roles = "Unknown role.";
    if (f.roles.some((g) => rm.get(g.roleId)?.status !== "Active" && !g.until)) e.roles ??= "Inactive roles cannot be given.";
    const [dupe] = await db.select({ id: users.id }).from(users).where(eq(users.email, f.email));
    if (dupe && dupe.id !== id) e.email = "Another user already has this email.";
    const isAdmin = f.roles.some((g) => rm.get(g.roleId)?.name === "System Administrator");
    if (id === me.id && !isAdmin && (await activeAdmins()).includes(me.id)) e.roles = "You cannot remove your own System Administrator role.";
    if (id && !isAdmin) { const admins = await activeAdmins(); if (admins.includes(id) && admins.length <= 1) e.roles = "At least one active System Administrator is needed."; }
    if (Object.keys(e).length) return { error: "Please fix the highlighted fields.", fieldErrors: e };

    const [cur] = id ? await db.select().from(users).where(eq(users.id, id)) : [];
    const before = id ? await db.select().from(userRoles).where(eq(userRoles.userId, id)) : [];
    const row = {
      name: f.name.trim(), email: f.email, department: f.department || null, team: f.team.trim() || null, managerId: f.managerId, authMethod: f.auth, mfaEnabled: f.auth === "SSO" || f.mfa,
      roleId: f.roles[0].roleId, dataClients: f.clients, dataSuppliers: f.suppliers, dataProjects: f.projects, financeAccess: f.finance,
    };
    let userId = id;
    await db.transaction(async (tx) => {
      if (cur) await tx.update(users).set({ ...row, ...(cur.authMethod !== f.auth ? { sessionVersion: cur.sessionVersion + 1 } : {}) }).where(eq(users.id, cur.id));
      /* a new user is invited; the random password is replaced when they accept the invite */
      else [{ id: userId }] = await tx.insert(users).values({ ...row, status: "invited", invitedAt: new Date(), reviewDue: plusDays(REVIEW_DAYS), passwordHash: await bcrypt.hash(randomBytes(24).toString("hex"), 10) }).$returningId();
      await tx.delete(userRoles).where(eq(userRoles.userId, userId!));
      await tx.insert(userRoles).values(f.roles.map((g) => ({ userId: userId!, roleId: g.roleId, fromDate: new Date(g.from), untilDate: g.until ? new Date(g.until) : null })));
    });

    const names = (list: { roleId: number }[]) => list.map((g) => rm.get(g.roleId)?.name);
    /* the invite email carries a one-time set-password link */
    let warning: string | undefined;
    if (!cur) {
      const sent = await emailUserLink({ id: userId!, name: row.name, email: row.email }, "invite");
      if (!sent.ok) warning = `User created, but the invite email failed (${sent.error}). Use Resend Invite.`;
      await audit(me.id, "created", "user", userId, `Invited with ${names(f.roles).join(", ")}. ${sent.ok ? `Invite emailed to ${f.email}` : `Invite email failed: ${sent.error}`}.`);
    }
    else {
      const parts: string[] = [];
      if (cur.name !== row.name || cur.email !== row.email || cur.department !== row.department || cur.team !== row.team || cur.managerId !== row.managerId) parts.push("Profile updated");
      if (cur.authMethod !== f.auth || cur.mfaEnabled !== row.mfaEnabled) parts.push(`Sign-in changed to ${f.auth === "SSO" ? "single sign-on" : `password ${row.mfaEnabled ? "with" : "without"} MFA`}${cur.authMethod !== f.auth ? ". Sessions ended; they sign in again" : ""}`);
      const add = names(f.roles.filter((g) => !before.some((b) => b.roleId === g.roleId))), rem = names(before.filter((b) => !f.roles.some((g) => g.roleId === b.roleId)));
      if (add.length) parts.push(`Added role ${add.join(", ")}`);
      if (rem.length) parts.push(`Removed role ${rem.join(", ")}`);
      const key = (g: RoleGrant) => `${g.roleId}:${g.from}:${g.until}`;
      if (!add.length && !rem.length && before.map((b) => key({ roleId: b.roleId, from: ymd(b.fromDate), until: b.untilDate ? ymd(b.untilDate) : "" })).sort().join() !== f.roles.map(key).sort().join()) parts.push("Role dates changed");
      if (JSON.stringify([cur.dataClients, cur.dataSuppliers, cur.dataProjects, cur.financeAccess]) !== JSON.stringify([f.clients, f.suppliers, f.projects, f.finance])) parts.push(`Data access changed (financial data ${f.finance})`);
      await audit(me.id, "updated", "user", cur.id, parts.join(". ") || "Saved with no change");
    }
    done();
    return { ok: true, id: userId!, warning };
  } catch (err) {
    return { ...errorState(err) };
  }
}

type Act = "unlock" | "reset" | "sessions" | "resend" | "certify" | "reactivate";
export async function userAction(id: number, what: Act): Promise<{ error?: string; message?: string }> {
  try {
    const me = await gate(what === "resend" || what === "reactivate" ? "User.Create" : "User.Administer");
    const [u] = await db.select().from(users).where(eq(users.id, id));
    if (!u) return { error: "User not found." };
    const msg: Record<Act, string> = {
      unlock: `Unlocked. Failed sign-in count reset. ${u.name} notified by email.`, reset: `Password reset link emailed to ${u.email} (valid 1 hour)`,
      sessions: "All sessions ended. They must sign in again.", resend: `Invite resent to ${u.email}`,
      certify: `Access certified. Next review ${ymd(plusDays(REVIEW_DAYS))}.`, reactivate: "Reactivated. A new invite was emailed and roles restart today.",
    };
    if (what === "unlock" && u.status !== "locked") return { error: "This user is not locked." };
    if (what === "resend" && u.status !== "invited") return { error: "Only invited users get an invite." };
    if (what === "reset" && u.authMethod === "SSO") return { error: "Passwords are managed by single sign-on." };
    if (what === "reactivate" && u.status !== "inactive") return { error: "This user is not inactive." };
    const set = {
      unlock: { status: "active", failedLogins: 0, statusNote: null }, reset: {}, sessions: { sessionVersion: u.sessionVersion + 1 }, resend: { invitedAt: new Date() },
      certify: { reviewDue: plusDays(REVIEW_DAYS) }, reactivate: { status: "invited", invitedAt: new Date(), statusNote: null, reviewDue: plusDays(REVIEW_DAYS) },
    }[what];
    /* reset / resend / reactivate send a real email; nothing is changed if it fails */
    if (what === "reset" || what === "resend" || what === "reactivate") {
      const sent = await emailUserLink(u, what === "reset" ? "reset" : "invite");
      if (!sent.ok) return { error: `Email failed: ${sent.error}` };
    }
    if (Object.keys(set).length) await db.update(users).set(set).where(eq(users.id, id));
    if (what === "reactivate") await db.update(userRoles).set({ fromDate: new Date(new Date().toDateString()), untilDate: null }).where(eq(userRoles.userId, id));
    await audit(me.id, what === "certify" ? "certified" : what, "user", id, msg[what]);
    done();
    return { message: msg[what] };
  } catch (err) {
    return { error: errorState(err)?.error };
  }
}

export async function deactivateUsers(ids: number[], reason: string, note: string): Promise<{ error?: string; count?: number }> {
  try {
    const me = await gate("User.Deactivate");
    if (!(DEACTIVATE_REASONS as readonly string[]).includes(reason)) return { error: "Choose a reason." };
    if ((reason === "Security concern" || reason === "Other") && !note.trim()) return { error: "Add a note for this reason." };
    if (ids.includes(me.id)) return { error: "You cannot deactivate your own account." };
    const admins = await activeAdmins();
    if (admins.length && admins.every((a) => ids.includes(a))) return { error: "At least one active System Administrator must remain." };
    const list = await db.select().from(users).where(and(inArray(users.id, ids), ne(users.status, "inactive")));
    for (const u of list) {
      await db.update(users).set({ status: "inactive", statusNote: reason, sessionVersion: sql`${users.sessionVersion} + 1` }).where(eq(users.id, u.id));
      await audit(me.id, "deactivated", "user", u.id, `Deactivated (${reason}${note.trim() ? `: ${note.trim().slice(0, 200)}` : ""}). Sessions ended and API tokens revoked.`);
    }
    done();
    return { count: list.length };
  } catch (err) {
    return { error: errorState(err)?.error };
  }
}

export async function addRoleBulk(ids: number[], roleId: number, from: string, until: string): Promise<{ error?: string; added?: number; skipped?: string[] }> {
  try {
    const me = await gate("User.Edit");
    if (!from || (until && until < from)) return { error: "Must be after the start date." };
    const rm = await roleMap();
    const role = rm.get(roleId);
    if (!role || role.status !== "Active") return { error: "Choose an active role." };
    const list = await db.select().from(users).where(inArray(users.id, ids));
    const skipped: string[] = [];
    let added = 0;
    for (const u of list) {
      const errs = role.name === "System Administrator" && (!isHbgEmail(u.email) || (u.authMethod === "Password" && !u.mfaEnabled));
      const [has] = await db.select({ id: userRoles.id }).from(userRoles).where(and(eq(userRoles.userId, u.id), eq(userRoles.roleId, roleId)));
      if (errs || has || u.status === "inactive") { skipped.push(u.name); continue; }
      await db.insert(userRoles).values({ userId: u.id, roleId, fromDate: new Date(from), untilDate: until ? new Date(until) : null });
      if (role.name === "Finance User") await db.update(users).set({ financeAccess: "Full" }).where(eq(users.id, u.id));
      await audit(me.id, "updated", "user", u.id, `Added role ${role.name}${until ? ` until ${until}` : ""}`);
      added++;
    }
    done();
    return { added, skipped };
  } catch (err) {
    return { error: errorState(err)?.error };
  }
}

export async function certifyBulk(ids: number[]): Promise<{ error?: string; count?: number }> {
  try {
    const me = await gate("User.Administer");
    const list = await db.select({ id: users.id }).from(users).where(and(inArray(users.id, ids), inArray(users.status, ["active", "locked"])));
    for (const u of list) {
      await db.update(users).set({ reviewDue: plusDays(REVIEW_DAYS) }).where(eq(users.id, u.id));
      await audit(me.id, "certified", "user", u.id, `Access certified. Next review ${ymd(plusDays(REVIEW_DAYS))}.`);
    }
    done();
    return { count: list.length };
  } catch (err) {
    return { error: errorState(err)?.error };
  }
}
