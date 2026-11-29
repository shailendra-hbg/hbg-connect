"use server";

import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, projects, projectTemplates } from "@/db";
import { materialize, snapshotProject, type Snapshot } from "@/lib/project-copy";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { errorState, parseForm, zf, type ActionState } from "@/lib/actions";
import { PROJECT_CURRENCIES, PROJECT_STATUSES, PROJECT_TYPES } from "@/config/options";

/* fields shared by create-project.php and project-configuration.php */
const fields = {
  clientId: zf.int(1),
  externalRef: zf.optStr(60),
  name: zf.str(200),
  projectType: zf.oneOf(PROJECT_TYPES),
  description: zf.optStr(2000),
  country: zf.str(300),
  language: zf.str(200),
  startDate: zf.date().refine((d) => d != null, "Select a start date"),
  endDate: zf.date().refine((d) => d != null, "Select an end date"),
  requiredCompletes: zf.int(0),
  expectedIr: zf.optInt().refine((v) => v == null || v <= 100, "Enter a percentage from 0 to 100"),
  expectedLoi: zf.optInt().refine((v) => v == null || (v >= 1 && v <= 120), "Enter minutes from 1 to 120"),
  currency: zf.oneOf(PROJECT_CURRENCIES.map(([c]) => c) as [string, ...string[]]),
  revenue: zf.num(0),
  managerId: zf.int(1),
  accountOwnerId: zf.optInt(),
  supplyOwnerId: zf.optInt(),
  apiOwnerId: zf.optInt(),
  qualityOwnerId: zf.optInt(),
  status: zf.oneOf(PROJECT_STATUSES),
};
const datesOk = (d: { startDate?: Date | null; endDate?: Date | null }) => !d.startDate || !d.endDate || d.endDate >= d.startDate;
const DATES = { message: "End date must be after start date", path: ["endDate"] };

const createSchema = z.object({ ...fields, commercialNotes: zf.optStr(300), source: z.literal("manual") }).refine(datesOk, DATES);
const configSchema = z.object({
  ...fields,
  minTargetMargin: z.string().optional().transform((v) => (v ? Number(v) : null)).pipe(z.number().min(0).max(100, "Enter a percentage from 0 to 100").nullable()),
  syncProject: zf.bool(), syncSurveys: zf.bool(), syncCommercial: zf.bool(), syncStatus: zf.bool(),
  changeReason: zf.optStr(300),
}).refine(datesOk, DATES);

const MESSAGES: Record<string, string> = {
  clientId: "Select a client", name: "Enter the project name", projectType: "Select a project type", country: "Select at least one country",
  managerId: "Select a project manager", currency: "Select a currency",
};
function friendly<T extends { state?: NonNullable<ActionState> }>(p: T) {
  for (const k of Object.keys(p.state?.fieldErrors ?? {})) if (MESSAGES[k]) p.state!.fieldErrors![k] = MESSAGES[k];
  return p.state;
}

export async function createProject(_: ActionState, fd: FormData): Promise<ActionState> {
  let id: number;
  try {
    const user = await assertPermission("projects");
    const p = parseForm(createSchema, fd);
    if (p.state) return friendly(p);
    const [last] = await db.select({ id: projects.id }).from(projects).orderBy(desc(projects.id)).limit(1);
    const code = `PRJ-${new Date().getFullYear()}-${String((last?.id ?? 0) + 1).padStart(6, "0")}`;
    [{ id }] = await db.insert(projects).values({ ...p.data, code }).$returningId();
    await audit(user.id, "created", "project", id, `created project “${p.data.name}”`);
  } catch (e) {
    return errorState(e);
  }
  revalidatePath("/projects");
  redirect(`/projects/${id}`);
}

/** project-configuration.php → Save: status changes keep the change reason in the audit history */
export async function updateProject(id: number, _: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const user = await assertPermission("projects");
    const p = parseForm(configSchema, fd);
    if (p.state) return friendly(p);
    const { changeReason, ...data } = p.data;
    const [before] = await db.select({ status: projects.status }).from(projects).where(eq(projects.id, id));
    if (!before) return { error: "Project not found." };
    const statusChanged = before.status !== data.status;
    if (statusChanged && !changeReason) return { error: "Please fix the highlighted fields.", fieldErrors: { changeReason: "Enter a reason for the status change" } };
    await db.update(projects).set(data).where(eq(projects.id, id));
    if (statusChanged) {
      await audit(user.id, "status_changed", "project", id, `moved project “${data.name}” to ${data.status}: ${changeReason}`, { previous: before.status, next: data.status });
    }
    await audit(user.id, "updated", "project", id, `updated the configuration of project “${data.name}”${!statusChanged && changeReason ? `: ${changeReason}` : ""}`);
  } catch (e) {
    return errorState(e);
  }
  revalidatePath("/projects");
  revalidatePath(`/projects/${id}`);
  return { ok: true };
}

/* PRD 11.6: clone a project, save it as a template, create a project from a template */
export type CopyState = (ActionState & { href?: string }) | undefined;
const on = (fd: FormData, k: string) => fd.get(k) === "on";

export async function cloneProject(id: number, _: CopyState, fd: FormData): Promise<CopyState> {
  try {
    const user = await assertPermission("projects");
    const name = String(fd.get("name") ?? "").trim();
    if (!name || name.length > 200) return { error: "Enter a name for the copy (up to 200 characters)." };
    const snap = await snapshotProject(id, { surveys: on(fd, "surveys"), supply: on(fd, "supply"), dates: true });
    if (!snap) return { error: "Project not found." };
    const r = await materialize(snap, { name });
    await audit(user.id, "created", "project", r.projectId, `cloned project #${id} as “${name}” with ${r.surveys} survey${r.surveys === 1 ? "" : "s"}`);
    revalidatePath("/projects");
    return { ok: true, href: `/projects/${r.projectId}` };
  } catch (e) {
    return errorState(e);
  }
}

export async function saveProjectTemplate(id: number, _: CopyState, fd: FormData): Promise<CopyState> {
  try {
    const user = await assertPermission("projects");
    const name = String(fd.get("name") ?? "").trim(), description = String(fd.get("description") ?? "").trim();
    if (!name || name.length > 160) return { error: "Enter a template name (up to 160 characters)." };
    if (description.length > 500) return { error: "The description can be at most 500 characters." };
    const snap = await snapshotProject(id, { surveys: on(fd, "surveys"), supply: on(fd, "supply"), dates: false });
    if (!snap) return { error: "Project not found." };
    const [{ id: tid }] = await db.insert(projectTemplates).values({ name, description: description || null, sourceProjectId: id, config: JSON.stringify(snap), surveys: snap.surveys.length, createdBy: user.id }).$returningId();
    await audit(user.id, "created", "project_template", tid, `saved project #${id} as template “${name}”`);
    revalidatePath("/projects/new");
    return { ok: true };
  } catch (e) {
    return errorState(e);
  }
}

export async function createFromTemplate(_: CopyState, fd: FormData): Promise<CopyState> {
  try {
    const user = await assertPermission("projects");
    const tid = Number(fd.get("templateId")), clientId = Number(fd.get("clientId")), managerId = Number(fd.get("managerId"));
    const name = String(fd.get("name") ?? "").trim(), start = String(fd.get("startDate") ?? ""), end = String(fd.get("endDate") ?? "");
    if (!name || name.length > 200) return { error: "Enter the project name." };
    if (!clientId) return { error: "Select a client." };
    if (!managerId) return { error: "Select a project manager." };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) return { error: "Select the start and end dates." };
    if (end < start) return { error: "End date must be after start date." };
    const [t] = await db.select().from(projectTemplates).where(eq(projectTemplates.id, tid));
    if (!t) return { error: "Template not found." };
    const r = await materialize(JSON.parse(t.config) as Snapshot, { name, client_id: clientId, manager_id: managerId, start_date: start, end_date: end });
    await audit(user.id, "created", "project", r.projectId, `created project “${name}” from template “${t.name}”`);
    revalidatePath("/projects");
    return { ok: true, href: `/projects/${r.projectId}` };
  } catch (e) {
    return errorState(e);
  }
}

export async function deleteProjectTemplate(id: number) {
  const user = await assertPermission("projects");
  const [t] = await db.select({ name: projectTemplates.name }).from(projectTemplates).where(eq(projectTemplates.id, id));
  if (!t) return;
  await db.delete(projectTemplates).where(eq(projectTemplates.id, id));
  await audit(user.id, "deleted", "project_template", id, `deleted template “${t.name}”`);
  revalidatePath("/projects/new");
}
