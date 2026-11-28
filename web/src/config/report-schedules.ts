/* Scheduled deliveries on the Reports pages (client-safe helpers) */

export type SchedulePage = "projects" | "clients" | "suppliers" | "api" | "finance" | "template";
export const PAGE_LABEL: Record<SchedulePage, string> = { projects: "Project Reports", clients: "Client Reports", suppliers: "Supplier Reports", api: "API Reports", finance: "Finance Reports", template: "Template" };
export const PAGE_HREF: Record<SchedulePage, string> = { projects: "/reports/projects", clients: "/reports/clients", suppliers: "/reports/suppliers", api: "/reports/api", finance: "/reports/finance", template: "/reports/export" };
/* the recipient groups each report page offers */
export const SCHEDULE_GROUPS: Record<SchedulePage, string[]> = {
  projects: ["Project Managers", "Account Owners", "Finance", "Leadership"],
  clients: ["Account Owners", "Finance", "Leadership"],
  suppliers: ["Supply Owners", "Quality", "Finance", "Leadership"],
  api: ["Integration Team", "Operations", "Leadership"],
  finance: ["Finance", "Leadership", "Account Owners"],
  template: ["Finance", "Leadership", "Account Owners", "Supply Owners", "Project Managers", "Integration Team", "Operations", "Quality"],
};
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export type Schedule = { id: number; code: string; name: string; page: SchedulePage; template: string | null; freq: "daily" | "weekly" | "monthly"; day: number; time: string; groups: string[]; emails: string[]; format: string; filters: Record<string, string>; rows: number | null; active: boolean; by: string; lastRun: string };

export const freqText = (s: Pick<Schedule, "freq" | "day" | "time">) => `${s.freq === "daily" ? "Daily" : s.freq === "weekly" ? `Every ${WEEKDAYS[s.day]}` : `Monthly on day ${s.day}`}, ${s.time}`;

/** the next date (YYYY-MM-DD) the schedule runs, from today on */
export function nextRun(s: Pick<Schedule, "freq" | "day"> & { time?: string }, today: string, now?: string) {
  for (let i = now && s.time && s.time <= now ? 1 : 0; i < 400; i++) {
    const d = new Date(Date.parse(`${today}T00:00:00Z`) + i * 864e5);
    if (s.freq === "daily" || (s.freq === "weekly" && d.getUTCDay() === s.day) || (s.freq === "monthly" && d.getUTCDate() === s.day)) return d.toISOString().slice(0, 10);
  }
  return today;
}
/** the time now in IST (HH:MM), which schedule times are in */
export const istNow = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(11, 16);
