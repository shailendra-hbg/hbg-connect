import "server-only";
import { asc, eq } from "drizzle-orm";
import { db, reportSchedules, users } from "@/db";
import type { Schedule, SchedulePage } from "@/config/report-schedules";

export async function loadSchedules(page?: SchedulePage): Promise<Schedule[]> {
  const rows = await db.select({ s: reportSchedules, by: users.name }).from(reportSchedules).leftJoin(users, eq(users.id, reportSchedules.createdBy))
    .where(page ? eq(reportSchedules.page, page) : undefined).orderBy(asc(reportSchedules.code));
  return rows.map(({ s, by }) => {
    let filters: Record<string, string> = {};
    try { filters = JSON.parse(s.filters) as Record<string, string>; } catch { /* keep empty */ }
    return {
      id: s.id, code: s.code, name: s.name, page: s.page as SchedulePage, template: s.templateCode, freq: s.freq as Schedule["freq"], day: s.day, time: s.time,
      groups: s.groups ? s.groups.split("|") : [], emails: s.emails ? s.emails.split(",") : [], format: s.format, filters, rows: s.rowsSent, active: s.active,
      by: by ?? "—", lastRun: s.lastRunAt ? s.lastRunAt.toISOString().slice(0, 10) : "",
    };
  });
}
