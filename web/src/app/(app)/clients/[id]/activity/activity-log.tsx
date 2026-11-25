"use client";

/* client-activity.php: filterable event log with a table / timeline switch, the Activity Details
   modal and CSV export. Rows are filtered and paged in the browser, like the original DataTable. */

import { useMemo, useState } from "react";
import Image from "next/image";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/ui/badge";
import { cn, fmt } from "@/lib/utils";
import { ClientPagination } from "@/components/client-pagination";

export type ActivityEvent = {
  key: string; type: "api" | "auth" | "webhook" | "project" | "credential" | "admin";
  title: string; description: string; status: "Success" | "Failed" | "Updated" | "Security";
  severity: "Low" | "Medium" | "High"; source: string; reference: string; at: string;
  details: Record<string, string | number | null>;
};

const TYPE_LABEL = { api: "API Request", auth: "Authentication", webhook: "Webhook", project: "Project", credential: "Credential", admin: "Admin" };
const TYPE_ICON: Record<ActivityEvent["type"], [string, string]> = {
  api: ["fas fa-exchange-alt", "bg-[#e9f8f1] text-[#18a660]"],
  auth: ["fas fa-lock", "bg-[#ffedf0] text-[#dc3545]"],
  webhook: ["fas fa-paper-plane", "bg-[#e9f8f1] text-[#18a660]"],
  project: ["fas fa-folder", "bg-[#f1edff] text-[#7655df]"],
  credential: ["fas fa-key", "bg-[#fff4df] text-[#e09a13]"],
  admin: ["fas fa-user-shield", "bg-[#edf5ff] text-[#1677ff]"],
};
const iconFor = (e: ActivityEvent): [string, string] => (e.status === "Failed" && e.type !== "auth" ? [TYPE_ICON[e.type][0], "bg-[#ffedf0] text-[#dc3545]"] : TYPE_ICON[e.type]);

/* .status-pill tones */
const PILL = {
  Success: "text-[#238c7d] bg-[rgba(73,174,156,.14)]", Failed: "text-[#c44242] bg-[rgba(217,70,70,.12)]",
  Updated: "bg-[#f0f1f3] text-[#686e78]", Security: "text-[#aa8100] bg-[rgba(227,177,14,.15)]",
  Low: "text-[#617088] bg-[#eef1f5]", Medium: "text-[#aa8100] bg-[rgba(227,177,14,.15)]", High: "text-[#c44242] bg-[rgba(217,70,70,.12)]",
};
const Pill = ({ v }: { v: keyof typeof PILL }) => <span className={cn("inline-flex rounded-[14px] px-[7px] py-1 text-[10px] font-semibold leading-none", PILL[v])}>{v}</span>;
const BADGE_TONE = { Success: "success", Failed: "danger", Updated: "neutral", Security: "warning" } as const;

const PAGE = 10;

export function ActivityLog({ events, clientName }: { events: ActivityEvent[]; clientName: string }) {
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [severity, setSeverity] = useState("");
  const [view, setView] = useState<"table" | "timeline">("table");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<ActivityEvent | null>(null);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return events.filter((e) => (!type || e.type === type) && (!status || e.status === status) && (!severity || e.severity === severity)
      && (!s || `${e.title} ${e.description} ${e.source} ${e.reference}`.toLowerCase().includes(s)));
  }, [events, q, type, status, severity]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const cur = Math.min(page, pages);
  const shown = filtered.slice((cur - 1) * PAGE, cur * PAGE);
  const reset = () => { setQ(""); setType(""); setStatus(""); setSeverity(""); setPage(1); };
  const on = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPage(1); };

  const exportCsv = () => {
    const rows = [["Time", "Event", "Description", "Type", "Status", "Severity", "User / Source", "Reference"],
      ...filtered.map((e) => [e.at, e.title, e.description, TYPE_LABEL[e.type], e.status, e.severity, e.source, e.reference])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `${clientName.replace(/\W+/g, "-").toLowerCase()}-activity.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const sel = "custom-select h-9 w-full rounded-[6px] border border-input text-[13px]";
  return (
    <Card className="mb-[10px]">
      <CardHeader icon={<Icon name="fas fa-history" />} iconTone="green" title="Activity Log" description="All client and system events"
        actions={<>
          <Button size="sm" className="rounded-[7px]" onClick={exportCsv}><Icon name="fas fa-download" />Export Activity</Button>
          <div className="inline-flex rounded-[7px] bg-[#f1f4f8] p-[3px]" role="tablist" aria-label="View">
            {([["table", "fas fa-list", "Table view"], ["timeline", "fas fa-stream", "Timeline view"]] as const).map(([v, icon, label]) => (
              <button key={v} type="button" role="tab" aria-selected={view === v} title={label} aria-label={label} onClick={() => setView(v)}
                className={cn("h-[29px] w-8 rounded-[5px]", view === v ? "bg-white text-primary shadow-[0_1px_4px_rgba(30,40,70,.1)]" : "text-[#8992a4]")}>
                <Icon name={icon} />
              </button>
            ))}
          </div>
        </>} />

      {/* .filter-row */}
      <div className="border-b border-[#eceef2] px-4 py-3.5">
        <div className="grid grid-cols-1 gap-x-[15px] gap-y-2 md:grid-cols-4 lg:grid-cols-12">
          <div className="flex md:col-span-2 lg:col-span-4">
            <Input value={q} onChange={(e) => on(setQ)(e.target.value)} placeholder="Search event, endpoint, user, reference..." aria-label="Search activity" className="min-w-0 rounded-r-none" />
            <span className="-ml-px grid h-9 w-[44.6px] flex-none place-items-center rounded-r-[6px] border border-[#d9dce5] bg-white text-xs text-primary"><Icon name="fas fa-search" /></span>
          </div>
          <div className="lg:col-span-2">
            <select value={type} onChange={(e) => on(setType)(e.target.value)} aria-label="Event type" className={sel}>
              <option value="">All Events</option>
              {Object.entries(TYPE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div className="lg:col-span-2">
            <select value={status} onChange={(e) => on(setStatus)(e.target.value)} aria-label="Status" className={sel}>
              <option value="">All Status</option>
              {["Success", "Failed", "Updated", "Security"].map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
          <div className="lg:col-span-2">
            <select value={severity} onChange={(e) => on(setSeverity)(e.target.value)} aria-label="Severity" className={sel}>
              <option value="">All Severity</option>
              {["Low", "Medium", "High"].map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
          <div className="lg:col-span-2">
            <Button className="h-9 w-full rounded-[7px] py-0" onClick={reset}><Icon name="fas fa-redo" />Reset</Button>
          </div>
        </div>
      </div>

      {view === "table" ? (
        <div className="scroll-thin w-full overflow-x-auto">
          <table className="hbg-table t-custom">
            <thead><tr><th>Event</th><th>Type</th><th>Status</th><th>Severity</th><th>User / Source</th><th>Reference</th><th>Time</th><th className="text-center">Action</th></tr></thead>
            <tbody>
              {shown.length === 0 && <tr><td colSpan={8} className="dt-empty">No activity matches the selected filters.</td></tr>}
              {shown.map((e) => {
                const [icon, tone] = iconFor(e);
                return (
                  <tr key={e.key}>
                    <td>
                      <div className="flex">
                        <span className={cn("mr-[11px] inline-flex size-[34px] flex-none items-center justify-center rounded-lg text-xs", tone)}><Icon name={icon} /></span>
                        <div className="min-w-0">
                          <div className="font-semibold text-primary">{e.title}</div>
                          <div className="mt-0.5 max-w-[300px] truncate text-[10px] text-[#979eae]">{e.description}</div>
                        </div>
                      </div>
                    </td>
                    <td>{TYPE_LABEL[e.type]}</td>
                    <td><Pill v={e.status} /></td>
                    <td><Pill v={e.severity} /></td>
                    <td>{e.source}</td>
                    <td>{e.reference}</td>
                    <td>{new Date(e.at).toTimeString().slice(0, 8)}<div className="text-[#6c757d]">{fmt.ago(e.at)}</div></td>
                    <td className="text-center">
                      <button type="button" onClick={() => setOpen(e)} title="View event" aria-label={`View ${e.title}`}
                        className="inline-flex size-[29px] items-center justify-center rounded-[5px] border border-[#e1e3e7] bg-white hover:bg-[#f7f9fc]">
                        <Image src="/img/eye.png" alt="" width={12} height={12} className="w-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white p-5">
          {shown.length === 0 && <p className="text-xs text-[#8f97a9]">No activity matches the selected filters.</p>}
          <ul>
            {shown.map((e, i) => {
              const [icon, tone] = iconFor(e);
              return (
                <li key={e.key} className="relative flex pb-5 last:pb-0">
                  {i < shown.length - 1 && <span className="absolute bottom-0 left-4 top-[34px] w-px bg-[#e3e8ef]" aria-hidden="true" />}
                  <span className={cn("relative z-[2] mr-3 flex size-[34px] flex-none items-center justify-center rounded-full text-xs", tone)}><Icon name={icon} /></span>
                  <button type="button" onClick={() => setOpen(e)} className="w-full flex-1 rounded-lg border border-[#e7ecf2] bg-[#f9fbfd] px-3.5 py-3 text-left hover:border-[#d6dde7]">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-semibold text-primary">{e.title}</div>
                      <StatusBadge value={e.status} tone={BADGE_TONE[e.status]} />
                    </div>
                    <div className="mt-0.5 text-[11px] leading-[1.6] text-[#747a84]">{e.description}</div>
                    <div className="mt-[3px] text-[10px] text-[#adb3bf]">{new Date(e.at).toTimeString().slice(0, 8)} • {e.source} • {fmt.ago(e.at)}</div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <ClientPagination page={cur} pages={pages} total={filtered.length} pageSize={PAGE} setPage={setPage} entity="events" />

      <Modal open={!!open} onClose={() => setOpen(null)} size="lg"
        title={<span>Activity Details<small className="block text-xs font-normal text-[#6c757d]">{open?.title}</small></span>}
        footer={<Button variant="light" size="sm" onClick={() => setOpen(null)}>Close</Button>}>
        {open && (
          <>
            <div className="grid grid-cols-1 gap-x-[15px] gap-y-4 md:grid-cols-2">
              {([["Event", open.title], ["Type", TYPE_LABEL[open.type]], ["Status", open.status], ["Severity", open.severity],
                ["User / Source", open.source], ["Reference", open.reference], ["Time", fmt.dateTime(open.at)], ["Client", clientName]] as const).map(([k, v]) => (
                <div key={k}>
                  <div className="mb-[3px] text-[9px] font-bold uppercase tracking-[.3px] text-[#9298a2]">{k}</div>
                  <div className="break-words text-[11px] font-medium text-[#565d68]">{v}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 text-[11px] leading-[1.6] text-[#747a84]">{open.description}</div>
            <h6 className="mb-2 mt-6 text-[11px] font-bold text-[#737d91]">EVENT METADATA</h6>
            <pre className="overflow-x-auto rounded-[7px] bg-[#f7f8fa] p-3 font-mono text-[11px] text-[#39435d]">{JSON.stringify(open.details, null, 2)}</pre>
          </>
        )}
      </Modal>
    </Card>
  );
}
