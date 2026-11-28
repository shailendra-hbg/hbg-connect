"use server";

/* Scheduled deliveries on the Reports pages: save, pause or resume, send now, delete. Sending is queued for the report
   mailer; nothing is emailed from this action. */

import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, reportSchedules } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { PAGE_HREF, SCHEDULE_GROUPS, type SchedulePage } from "@/config/report-schedules";

type Res = { ok?: boolean; error?: string; message?: string };
export type ScheduleInput = { name: string; freq: string; day: number; time: string; groups: string[]; emails: string[]; format: string; filters: Record<string, string> };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function guard() {
  const user = await assertPermission("reports");
  if (!canDo(user.permissions, "Report.Export")) throw new Error("You don't have permission to do that");
  return user;
}

export async function saveSchedule(page: SchedulePage, id: number | null, f: ScheduleInput, templateCode: string | null = null): Promise<Res> {
  try {
    const user = await guard();
    const name = f.name.trim().slice(0, 120), groups = f.groups.filter((g) => SCHEDULE_GROUPS[page]?.includes(g)), emails = f.emails.map((e) => e.trim()).filter(Boolean);
    if (!name) return { error: "Enter a name." };
    if (!["daily", "weekly", "monthly"].includes(f.freq)) return { error: "Choose how often." };
    const day = Math.round(Number(f.day));
    if (f.freq === "weekly" && !(day >= 0 && day <= 6)) return { error: "Choose a weekday." };
    if (f.freq === "monthly" && !(day >= 1 && day <= 28)) return { error: "Choose a day from 1 to 28." };
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(f.time)) return { error: "Enter a time." };
    if (emails.some((e) => !EMAIL.test(e))) return { error: "Check the email addresses." };
    if (!groups.length && !emails.length) return { error: "Choose at least one group or enter an email address." };
    if (!["Excel", "CSV"].includes(f.format)) return { error: "Choose a format." };
    const values = { ...(page === "template" && templateCode ? { templateCode } : {}), name, freq: f.freq, day: f.freq === "daily" ? 1 : day, time: f.time, groups: groups.join("|"), emails: emails.join(",").slice(0, 500), format: f.format, filters: JSON.stringify(f.filters ?? {}).slice(0, 500) };
    let code: string;
    if (id) {
      const [s] = await db.select().from(reportSchedules).where(eq(reportSchedules.id, id));
      if (!s) return { error: "Schedule not found." };
      await db.update(reportSchedules).set(values).where(eq(reportSchedules.id, id));
      code = s.code;
    } else {
      const res = (await db.execute(sql`SELECT COALESCE(MAX(CAST(SUBSTRING(code, 5) AS UNSIGNED)), 0) + 1 AS n FROM report_schedules`)) as unknown as [{ n: number }[]];
      code = `SCH-${String(Number(res[0][0].n)).padStart(4, "0")}`;
      if (page === "template" && !templateCode) return { error: "Choose a report template." };
      await db.insert(reportSchedules).values({ ...values, code, page, templateCode: page === "template" ? templateCode : null, active: true, createdBy: user.id, createdAt: new Date() });
    }
    const [s] = await db.select({ id: reportSchedules.id }).from(reportSchedules).where(eq(reportSchedules.code, code));
    await audit(user.id, id ? "updated" : "created", "report_schedule", s.id, `${code} ${name}: ${f.freq} at ${f.time}, ${f.format}`);
    revalidatePath(PAGE_HREF[page]); revalidatePath("/reports/export");
    return { ok: true, message: id ? "Schedule saved" : `${code} scheduled` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}

export async function scheduleCommand(id: number, kind: "toggle" | "run" | "delete"): Promise<Res> {
  try {
    const user = await guard();
    const [s] = await db.select().from(reportSchedules).where(eq(reportSchedules.id, id));
    if (!s) return { error: "Schedule not found." };
    if (kind === "toggle") await db.update(reportSchedules).set({ active: !s.active }).where(eq(reportSchedules.id, id));
    if (kind === "run") await db.update(reportSchedules).set({ lastRunAt: new Date() }).where(eq(reportSchedules.id, id));
    if (kind === "delete") await db.delete(reportSchedules).where(eq(reportSchedules.id, id));
    await audit(user.id, kind === "toggle" ? (s.active ? "paused" : "resumed") : kind === "run" ? "sent now" : "deleted", "report_schedule", id, `${s.code} ${s.name}`, kind === "delete" ? { previous: JSON.stringify({ name: s.name, freq: s.freq, groups: s.groups }) } : undefined);
    revalidatePath(PAGE_HREF[s.page as SchedulePage] ?? "/reports/export"); revalidatePath("/reports/export");
    return { ok: true, message: kind === "toggle" ? (s.active ? "Schedule paused" : "Schedule resumed") : kind === "run" ? `${s.name} queued for sending` : "Schedule deleted" };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}
