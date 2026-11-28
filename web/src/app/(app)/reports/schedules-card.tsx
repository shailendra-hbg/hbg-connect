"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardHeader } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select } from "@/components/ui/form";
import { RowMenu } from "@/components/row-menu";
import { PAGE_HREF, SCHEDULE_GROUPS, WEEKDAYS, freqText, istNow, nextRun, type Schedule, type SchedulePage } from "@/config/report-schedules";
import { saveSchedule, scheduleCommand } from "./schedule-actions";

export type FilterLabels = Record<string, { name: string; values?: Record<string, string> }>;
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function filterText(f: Record<string, string>, labels: FilterLabels) {
  const parts = Object.entries(f).filter(([, v]) => v).map(([k, v]) => `${labels[k]?.name ?? k}: ${labels[k]?.values?.[v] ?? v}`);
  return parts.length ? parts.join(", ") : "None, every row";
}

/* the "Scheduled Deliveries" card on each Reports page */
export function SchedulesCard({ page, schedules, today, current, labels, canEdit }: { page: SchedulePage; schedules: Schedule[]; today: string; current: Record<string, string>; labels: FilterLabels; canEdit: boolean }) {
  const [edit, setEdit] = useState<Schedule | "new" | null>(null), [del, setDel] = useState<Schedule | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = (s: Schedule, kind: "toggle" | "run" | "delete") => start(async () => { const r = await scheduleCommand(s.id, kind); if (r.error) toast.error(r.error); else { toast.success(r.message); setDel(null); router.refresh(); } });
  return (
    <Card>
      <CardHeader title="Scheduled Deliveries" description="Reports sent on a schedule with the filters saved on them" icon={<Icon name="fas fa-calendar-alt" />}
        actions={canEdit ? <Button type="button" size="sm" onClick={() => setEdit("new")}><Icon name="fas fa-plus" className="mr-1" />Schedule Report</Button> : undefined} />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Name", "Frequency", "Recipients", "Filters", "Format", "Next Run", "Status", "Actions"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>
          <tbody>
            {schedules.map((s) => (
              <tr key={s.id}>
                <td className={td}><div className="font-semibold text-primary">{s.name}</div><div className={sub}>{s.code} • {s.by}</div></td>
                <td className={td}>{freqText(s)}</td>
                <td className={`${td} max-w-[220px]`}>{[...s.groups, ...s.emails].join(", ")}</td>
                <td className={`${td} max-w-[220px]`}>{filterText(s.filters, labels)}</td>
                <td className={td}>{s.format}</td>
                <td className={`${td} whitespace-nowrap`}>{s.active ? day(nextRun(s, today, istNow())) : <span className={sub}>paused</span>}{s.lastRun && <div className={sub}>last sent {day(s.lastRun)}</div>}</td>
                <td className={td}><Badge tone={s.active ? "success" : "neutral"}>{s.active ? "Active" : "Paused"}</Badge></td>
                <td className={td}><RowMenu items={[]} actions={[
                  { label: "Apply Its Filters", icon: "fas fa-filter", onClick: () => router.push(`${PAGE_HREF[page]}?${new URLSearchParams(s.filters).toString()}`) },
                  ...(canEdit ? [
                    { label: "Edit", icon: "fas fa-pen", onClick: () => setEdit(s) },
                    { label: s.active ? "Pause" : "Resume", icon: s.active ? "fas fa-pause" : "fas fa-play", onClick: () => run(s, "toggle") },
                    { label: "Send Now", icon: "fas fa-paper-plane", onClick: () => run(s, "run") },
                    { label: "Delete", icon: "fas fa-trash", danger: true, onClick: () => setDel(s) },
                  ] : []),
                ]} /></td>
              </tr>
            ))}
            {!schedules.length && <tr><td colSpan={8} className="py-10 text-center text-muted">No scheduled deliveries. Use Schedule Report to send this report on a schedule.</td></tr>}
          </tbody>
        </table>
      </div>
      {edit && <ScheduleDialog page={page} s={edit === "new" ? null : edit} current={current} labels={labels} onClose={() => setEdit(null)} />}
      {del && <Modal open onClose={() => setDel(null)} title="Delete Schedule" footer={<><Button type="button" variant="light" onClick={() => setDel(null)}>Cancel</Button><Button type="button" variant="danger" disabled={pending} onClick={() => run(del, "delete")}>Delete</Button></>}>
        <p className="text-xs text-[#4b5468]">Delete the schedule <b>{del.name}</b>? Its recipients stop getting this report.</p></Modal>}
    </Card>
  );
}

function ScheduleDialog({ page, s, current, labels, onClose }: { page: SchedulePage; s: Schedule | null; current: Record<string, string>; labels: FilterLabels; onClose: () => void }) {
  const [name, setName] = useState(s?.name ?? ({ executive: "Executive report", surveys: "Survey report", routing: "Routing report", quality: "Quality report", projects: "Project report", clients: "Client report", suppliers: "Supplier report", api: "API report", finance: "Finance report", template: "Template report" } as Record<string, string>)[page]), [freq, setFreq] = useState<string>(s?.freq ?? "weekly");
  const [dayV, setDay] = useState(String(s?.day ?? 1)), [time, setTime] = useState(s?.time ?? "08:00"), [format, setFormat] = useState(s?.format ?? "Excel");
  const [groups, setGroups] = useState<string[]>(s?.groups ?? [SCHEDULE_GROUPS[page][0]]), [emails, setEmails] = useState(s?.emails.join(", ") ?? "");
  const [tried, setTried] = useState(false), [pending, start] = useTransition();
  const router = useRouter();
  const filters = s ? s.filters : current, list = emails.split(",").map((e) => e.trim()).filter(Boolean);
  const badEmail = list.some((e) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)), noOne = !groups.length && !list.length;
  const go = () => {
    setTried(true);
    if (!name.trim() || badEmail || noOne) return;
    start(async () => { const r = await saveSchedule(page, s?.id ?? null, { name, freq, day: Number(dayV), time, groups, emails: list, format, filters }); if (r.error) toast.error(r.error); else { toast.success(r.message); onClose(); router.refresh(); } });
  };
  return (
    <Modal open onClose={onClose} title={s ? "Edit Schedule" : "Schedule Report"} footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={pending} onClick={go}>{s ? "Save" : "Schedule"}</Button></>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2"><Label htmlFor="sName">Name *</Label><Input id="sName" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} className={tried && !name.trim() ? "border-[#dc3545]" : ""} /></div>
        <div><Label htmlFor="sFreq">Frequency</Label><Select id="sFreq" value={freq} onChange={(e) => { setFreq(e.target.value); setDay("1"); }}><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></Select></div>
        {freq !== "daily" && <div><Label htmlFor="sDay">{freq === "weekly" ? "Day" : "Day of month"}</Label><Select id="sDay" value={dayV} onChange={(e) => setDay(e.target.value)}>
          {freq === "weekly" ? WEEKDAYS.map((w, i) => <option key={w} value={i}>{w}</option>) : Array.from({ length: 28 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</Select></div>}
        <div><Label htmlFor="sTime">Time (IST)</Label><Input id="sTime" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></div>
        <div><Label htmlFor="sFormat">Format</Label><Select id="sFormat" value={format} onChange={(e) => setFormat(e.target.value)}><option>Excel</option><option>CSV</option></Select></div>
      </div>
      <div className="mt-3"><Label>Send to *</Label>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">{SCHEDULE_GROUPS[page].map((g) => <label key={g} className="inline-flex items-center gap-1.5"><input type="checkbox" checked={groups.includes(g)} onChange={(e) => setGroups((x) => (e.target.checked ? [...x, g] : x.filter((y) => y !== g)))} />{g}</label>)}</div>
        <Input className={`mt-2 ${tried && (badEmail || noOne) ? "border-[#dc3545]" : ""}`} placeholder="Other email addresses, separated by commas" value={emails} onChange={(e) => setEmails(e.target.value)} aria-label="Other email addresses" />
        {tried && (badEmail || noOne) && <p className="mt-1 text-[11px] text-[#dc3545]">{badEmail ? "Check the email addresses." : "Choose at least one group or enter an email address."}</p>}</div>
      <div className="mt-3"><Label>Filters</Label><p className="text-xs text-[#4b5468]">{filterText(filters, labels)}</p><p className={sub}>{s ? "The filters saved with this schedule." : "The filters on the page now. Change them on the page before scheduling to send a different cut."}</p></div>
    </Modal>
  );
}
