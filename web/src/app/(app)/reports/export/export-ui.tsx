"use client";
import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select } from "@/components/ui/form";
import { RowMenu } from "@/components/row-menu";
import { DIMS, FORMATS, METRICS, RELS, type ExportSpec } from "@/config/export-center";
import { PAGE_HREF, PAGE_LABEL, SCHEDULE_GROUPS, WEEKDAYS, freqText, istNow, nextRun, type Schedule } from "@/config/report-schedules";
import { saveSchedule, scheduleCommand } from "../schedule-actions";
import { deleteTemplate, historyCommand, previewExport, runExport, saveTemplate } from "./actions";
import type { ExportCenter } from "@/lib/export-center";

type Tpl = ExportCenter["templates"][number];
type Hist = ExportCenter["rows"][number];
type Opt = { value: string; label: string };
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const day = (d: string) => (d ? new Date(`${d.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "");
const when = (d: string) => (d ? `${day(d)}, ${d.slice(11, 16)}` : "—");
const STATE: Record<string, "success" | "info" | "warning" | "danger" | "neutral"> = { Ready: "success", Processing: "warning", Emailed: "info", Failed: "danger", Expired: "neutral" };
const monthAdd = (m: string, n: number) => { const d = new Date(`${m}-01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
const mName = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

/* ---------- Report Templates ---------- */
export function TemplatesTable({ templates, cur, opts, canEdit }: { templates: Tpl[]; cur: string; opts: { clients: Opt[]; suppliers: Opt[] }; canEdit: boolean }) {
  const [builder, setBuilder] = useState<{ tpl: Tpl | null; mode: "new" | "edit" | "export" } | null>(null), [sched, setSched] = useState<Tpl | null>(null), [del, setDel] = useState<Tpl | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const quick = (t: Tpl) => start(async () => { const r = await runExport(t.name, t.format, t.spec, t.code); if (r.error) toast.error(r.error); else { toast.success(r.message); router.refresh(); } });
  return (
    <>
      <div className="flex justify-end px-4 pt-3">{canEdit && <Button type="button" size="sm" onClick={() => setBuilder({ tpl: null, mode: "new" })}><Icon name="fas fa-plus" className="mr-1" />New Export</Button>}</div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Template", "Contains", "Date Range", "Format", "Last Exported", "Actions"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>
          <tbody>
            {templates.map((t) => (
              <tr key={t.id}>
                <td className={td}><div className="font-semibold text-primary">{t.name}</div><div className={sub}>{t.code} • {t.by}{t.schedules ? ` • ${t.schedules} schedule${t.schedules === 1 ? "" : "s"}` : ""}</div></td>
                <td className={`${td} max-w-[320px]`}>{t.contains}</td>
                <td className={td}>{t.range}</td>
                <td className={td}>{t.format}</td>
                <td className={`${td} whitespace-nowrap`}>{t.last ? when(t.last) : <span className={sub}>never</span>}</td>
                <td className={td}>{canEdit && <RowMenu items={[]} actions={[
                  { label: "Export Now", icon: "fas fa-file-export", onClick: () => quick(t) },
                  { label: "Edit and Export", icon: "fas fa-sliders-h", onClick: () => setBuilder({ tpl: t, mode: "edit" }) },
                  { label: "Schedule", icon: "fas fa-clock", onClick: () => setSched(t) },
                  { label: "Delete", icon: "fas fa-trash", danger: true, onClick: () => setDel(t) },
                ]} />}</td>
              </tr>
            ))}
            {!templates.length && <tr><td colSpan={6} className="py-10 text-center text-muted">No templates. Use New Export and Save as Template.</td></tr>}
          </tbody>
        </table>
      </div>
      {pending && <span className="sr-only">Exporting</span>}
      {builder && <Builder tpl={builder.tpl} cur={cur} opts={opts} onClose={() => setBuilder(null)} />}
      {sched && <TemplateSchedule s={null} templates={templates} tplCode={sched.code} onClose={() => setSched(null)} />}
      {del && <Modal open onClose={() => setDel(null)} title="Delete Template" footer={<><Button type="button" variant="light" onClick={() => setDel(null)}>Cancel</Button>
        <Button type="button" variant="danger" onClick={() => start(async () => { const r = await deleteTemplate(del.id); if (r.error) toast.error(r.error); else { toast.success(r.message); setDel(null); router.refresh(); } })}>Delete</Button></>}>
        <p className="text-xs text-[#4b5468]">Delete the template <b>{del.name}</b>? Exports already made from it stay in the history.</p></Modal>}
    </>
  );
}

function Builder({ tpl, cur, opts, onClose }: { tpl: Tpl | null; cur: string; opts: { clients: Opt[]; suppliers: Opt[] }; onClose: () => void }) {
  const s0: ExportSpec = tpl?.spec ?? { dims: ["month", "client"], metrics: ["rec", "appr", "rev", "cost", "margin"], rel: "last", totals: true };
  const [name, setName] = useState(tpl?.name ?? "New export"), [format, setFormat] = useState(tpl?.format ?? "CSV"), [totals, setTotals] = useState(s0.totals !== false);
  const [dims, setDims] = useState<string[]>(s0.dims), [metrics, setMetrics] = useState<string[]>(s0.metrics);
  const [rel, setRel] = useState(s0.rel ?? ""), [from, setFrom] = useState(s0.from ?? monthAdd(cur, -2)), [to, setTo] = useState(s0.to ?? cur);
  const [client, setClient] = useState(s0.client ?? ""), [supplier, setSupplier] = useState(s0.supplier ?? "");
  const [preview, setPreview] = useState<{ head?: string[]; rows?: (string | number)[][]; total?: number; error?: string } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const spec: ExportSpec = { dims, metrics, totals, ...(rel ? { rel } : { from, to }), ...(client ? { client } : {}), ...(supplier ? { supplier } : {}) };
  const key = JSON.stringify(spec);
  useEffect(() => { const t = setTimeout(() => { previewExport(JSON.parse(key)).then(setPreview); }, 350); return () => clearTimeout(t); }, [key]);
  const months = Array.from({ length: 24 }, (_, i) => monthAdd(cur, -i));
  const toggle = (xs: string[], set: (v: string[]) => void, k: string) => set(xs.includes(k) ? xs.filter((x) => x !== k) : [...xs, k]);
  const go = (kind: "export" | "save") => start(async () => {
    const r = kind === "export" ? await runExport(name, format, spec, tpl?.code ?? null) : await saveTemplate(tpl?.id ?? null, name, format, spec);
    if (r.error) toast.error(r.error); else { toast.success(r.message); onClose(); router.refresh(); }
  });
  return (
    <Modal open onClose={onClose} size="xl" title={tpl ? `Export: ${tpl.name}` : "New Export"}
      footer={<><Button type="button" variant="light" className="mr-auto" disabled={pending || !metrics.length} onClick={() => go("save")}><Icon name="fas fa-save" className="mr-1" />{tpl ? "Save Template" : "Save as Template"}</Button>
        <Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={pending || !metrics.length} onClick={() => go("export")}><Icon name="fas fa-file-export" className="mr-1" />Export</Button></>}>
      <div className="grid gap-3 sm:grid-cols-3">
        <div><Label htmlFor="bName">Name *</Label><Input id="bName" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} /></div>
        <div><Label htmlFor="bFormat">Format</Label><Select id="bFormat" value={format} onChange={(e) => setFormat(e.target.value)}>{FORMATS.map((f) => <option key={f}>{f}</option>)}</Select></div>
        <div><Label htmlFor="bTotals">Totals Row</Label><Select id="bTotals" value={totals ? "1" : "0"} onChange={(e) => setTotals(e.target.value === "1")}><option value="1">Include</option><option value="0">Leave out</option></Select></div>
      </div>
      <div className="mt-3"><Label>Dimensions</Label><div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">{DIMS.map(([k, l]) => <label key={k} className="inline-flex items-center gap-1.5"><input type="checkbox" checked={dims.includes(k)} onChange={() => toggle(dims, setDims, k)} />{l}</label>)}</div>
        <p className={sub}>Leave all unticked for one total row.</p></div>
      <div className="mt-3"><Label>Metrics *</Label><div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">{METRICS.map(([k, l]) => <label key={k} className="inline-flex items-center gap-1.5"><input type="checkbox" checked={metrics.includes(k)} onChange={() => toggle(metrics, setMetrics, k)} />{l.replace(" (USD)", "")}</label>)}</div>
        {!metrics.length && <p className="mt-1 text-[11px] text-[#dc3545]">Choose at least one metric.</p>}</div>
      <div className="mt-3 grid gap-3 sm:grid-cols-4">
        <div><Label htmlFor="bRel">Date Range</Label><Select id="bRel" value={rel} onChange={(e) => setRel(e.target.value)}>{RELS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}<option value="">Custom months</option></Select></div>
        {!rel && <><div><Label htmlFor="bFrom">From</Label><Select id="bFrom" value={from} onChange={(e) => setFrom(e.target.value)}>{months.map((m) => <option key={m} value={m}>{mName(m)}</option>)}</Select></div>
          <div><Label htmlFor="bTo">To</Label><Select id="bTo" value={to} onChange={(e) => setTo(e.target.value)}>{months.map((m) => <option key={m} value={m}>{mName(m)}</option>)}</Select></div></>}
        <div><Label htmlFor="bClient">Client</Label><Select id="bClient" value={client} onChange={(e) => setClient(e.target.value)}><option value="">All Clients</option>{opts.clients.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</Select></div>
        <div><Label htmlFor="bSupplier">Supplier</Label><Select id="bSupplier" value={supplier} onChange={(e) => setSupplier(e.target.value)}><option value="">All Suppliers</option>{opts.suppliers.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</Select></div>
      </div>
      <div className="mt-4 text-xs font-semibold text-primary">Preview {preview?.total != null && <span className="font-normal text-[#8d95a7]">• {preview.total} row{preview.total === 1 ? "" : "s"}{preview.total > 8 ? ", first 8 shown" : ""}</span>}</div>
      <div className="mt-1 overflow-x-auto rounded border border-[#eef1f5]">
        {preview?.error ? <p className="p-4 text-xs text-[#dc3545]">{preview.error}</p> : !preview?.head ? <p className="p-4 text-xs text-muted">Building the preview…</p> :
          <table className="w-full text-xs"><thead><tr className="bg-[#f7f9fc]">{preview.head.map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody>{preview.rows!.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j} className={`${td} ${typeof v === "number" ? "text-right" : ""}`}>{typeof v === "number" ? v.toLocaleString("en-US", Number.isInteger(v) ? {} : { minimumFractionDigits: 1, maximumFractionDigits: 2 }) : v}</td>)}</tr>)}
              {!preview.rows!.length && <tr><td colSpan={preview.head.length} className="py-6 text-center text-muted">No data for this range and filters.</td></tr>}</tbody></table>}
      </div>
    </Modal>
  );
}

/* ---------- Scheduled Reports (all pages) ---------- */
export function SchedulesTable({ schedules, templates, today, canEdit }: { schedules: Schedule[]; templates: Tpl[]; today: string; canEdit: boolean }) {
  const [edit, setEdit] = useState<Schedule | "new" | null>(null), [del, setDel] = useState<Schedule | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = (s: Schedule, kind: "toggle" | "run" | "delete") => start(async () => { const r = await scheduleCommand(s.id, kind); if (r.error) toast.error(r.error); else { toast.success(r.message); setDel(null); router.refresh(); } });
  return (
    <>
      <div className="flex justify-end px-4 pt-3">{canEdit && <Button type="button" size="sm" onClick={() => setEdit("new")}><Icon name="fas fa-plus" className="mr-1" />Schedule Report</Button>}</div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[950px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Name", "Report Template", "Frequency", "Recipients", "Format", "Next Run", "Status", "Actions"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>
          <tbody>
            {schedules.map((s) => {
              const tpl = s.template ? templates.find((t) => t.code === s.template) : null;
              return (
                <tr key={s.id}>
                  <td className={td}><div className="font-semibold text-primary">{s.name}</div><div className={sub}>{s.code} • {s.by}</div></td>
                  <td className={td}>{s.page === "template" ? <>{tpl?.name ?? s.template}<div className={sub}>{s.template}</div></> : <Link href={PAGE_HREF[s.page]} className="text-primary hover:text-gold">{PAGE_LABEL[s.page]}</Link>}</td>
                  <td className={td}>{freqText(s)}</td>
                  <td className={`${td} max-w-[200px]`}>{[...s.groups, ...s.emails].join(", ")}</td>
                  <td className={td}>{s.format}</td>
                  <td className={`${td} whitespace-nowrap`}>{s.active ? day(nextRun(s, today, istNow())) : <span className={sub}>paused</span>}{s.lastRun && <div className={sub}>last sent {day(s.lastRun)}</div>}</td>
                  <td className={td}><Badge tone={s.active ? "success" : "neutral"}>{s.active ? "Active" : "Paused"}</Badge></td>
                  <td className={td}><RowMenu items={s.page === "template" ? [] : [{ label: `Open ${PAGE_LABEL[s.page]}`, href: PAGE_HREF[s.page], icon: "fas fa-external-link-alt" }]} viewHref=""
                    actions={canEdit ? [
                      ...(s.page === "template" ? [{ label: "Edit", icon: "fas fa-pen", onClick: () => setEdit(s) }] : []),
                      { label: s.active ? "Pause" : "Resume", icon: s.active ? "fas fa-pause" : "fas fa-play", onClick: () => run(s, "toggle") },
                      { label: "Send Now", icon: "fas fa-paper-plane", onClick: () => run(s, "run") },
                      { label: "Delete", icon: "fas fa-trash", danger: true, onClick: () => setDel(s) },
                    ] : []} /></td>
                </tr>
              );
            })}
            {!schedules.length && <tr><td colSpan={8} className="py-10 text-center text-muted">No scheduled reports.</td></tr>}
          </tbody>
        </table>
      </div>
      {edit && <TemplateSchedule s={edit === "new" ? null : edit} templates={templates} tplCode={edit === "new" ? templates[0]?.code ?? "" : edit.template ?? ""} onClose={() => setEdit(null)} />}
      {del && <Modal open onClose={() => setDel(null)} title="Delete Schedule" footer={<><Button type="button" variant="light" onClick={() => setDel(null)}>Cancel</Button><Button type="button" variant="danger" disabled={pending} onClick={() => run(del, "delete")}>Delete</Button></>}>
        <p className="text-xs text-[#4b5468]">Delete the schedule <b>{del.name}</b>? Its recipients stop getting this report.</p></Modal>}
    </>
  );
}

function TemplateSchedule({ s, templates, tplCode, onClose }: { s: Schedule | null; templates: Tpl[]; tplCode: string; onClose: () => void }) {
  const groupsAll = SCHEDULE_GROUPS.template;
  const [tpl, setTpl] = useState(tplCode), t0 = templates.find((t) => t.code === tplCode);
  const [name, setName] = useState(s?.name ?? (t0 ? `Scheduled ${t0.name}` : "Scheduled report")), [freq, setFreq] = useState<string>(s?.freq ?? "weekly");
  const [dayV, setDay] = useState(String(s?.day ?? 1)), [time, setTime] = useState(s?.time ?? "08:00"), [format, setFormat] = useState(s?.format ?? t0?.format ?? "Excel");
  const [groups, setGroups] = useState<string[]>(s?.groups ?? ["Finance"]), [emails, setEmails] = useState(s?.emails.join(", ") ?? "");
  const [tried, setTried] = useState(false), [pending, start] = useTransition();
  const router = useRouter();
  const list = emails.split(",").map((e) => e.trim()).filter(Boolean), badEmail = list.some((e) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)), noOne = !groups.length && !list.length;
  const go = () => {
    setTried(true);
    if (!name.trim() || badEmail || noOne || !tpl) return;
    start(async () => { const r = await saveSchedule("template", s?.id ?? null, { name, freq, day: Number(dayV), time, groups, emails: list, format, filters: {} }, tpl); if (r.error) toast.error(r.error); else { toast.success(r.message); onClose(); router.refresh(); } });
  };
  return (
    <Modal open onClose={onClose} title={s ? "Edit Schedule" : "Schedule Report"} footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={pending} onClick={go}>{s ? "Save" : "Schedule"}</Button></>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2"><Label htmlFor="sName">Name *</Label><Input id="sName" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} className={tried && !name.trim() ? "border-[#dc3545]" : ""} /></div>
        <div className="sm:col-span-2"><Label htmlFor="sTpl">Report Template</Label><Select id="sTpl" value={tpl} onChange={(e) => setTpl(e.target.value)}>{templates.map((t) => <option key={t.code} value={t.code}>{t.name} ({t.code})</option>)}</Select>
          <p className={sub}>{templates.find((t) => t.code === tpl)?.contains}</p></div>
        <div><Label htmlFor="sFreq">Frequency</Label><Select id="sFreq" value={freq} onChange={(e) => { setFreq(e.target.value); setDay("1"); }}><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></Select></div>
        {freq !== "daily" && <div><Label htmlFor="sDay">{freq === "weekly" ? "Day" : "Day of month"}</Label><Select id="sDay" value={dayV} onChange={(e) => setDay(e.target.value)}>
          {freq === "weekly" ? WEEKDAYS.map((w, i) => <option key={w} value={i}>{w}</option>) : Array.from({ length: 28 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</Select></div>}
        <div><Label htmlFor="sTime">Time (IST)</Label><Input id="sTime" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></div>
        <div><Label htmlFor="sFormat">Format</Label><Select id="sFormat" value={format} onChange={(e) => setFormat(e.target.value)}><option>Excel</option><option>CSV</option></Select></div>
      </div>
      <div className="mt-3"><Label>Send to *</Label>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">{groupsAll.map((g) => <label key={g} className="inline-flex items-center gap-1.5"><input type="checkbox" checked={groups.includes(g)} onChange={(e) => setGroups((x) => (e.target.checked ? [...x, g] : x.filter((y) => y !== g)))} />{g}</label>)}</div>
        <Input className={`mt-2 ${tried && (badEmail || noOne) ? "border-[#dc3545]" : ""}`} placeholder="Other email addresses, separated by commas" value={emails} onChange={(e) => setEmails(e.target.value)} aria-label="Other email addresses" />
        {tried && (badEmail || noOne) && <p className="mt-1 text-[11px] text-[#dc3545]">{badEmail ? "Check the email addresses." : "Choose at least one group or enter an email address."}</p>}</div>
    </Modal>
  );
}

/* ---------- Export History ---------- */
export function HistoryTable({ rows, canEdit, empty }: { rows: Hist[]; canEdit: boolean; empty: string }) {
  const [page, setPage] = useState(1), [del, setDel] = useState<Hist | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const PAGE = 10, pages = Math.max(1, Math.ceil(rows.length / PAGE)), pg = Math.min(page, pages), shown = rows.slice((pg - 1) * PAGE, pg * PAGE);
  const cmd = (h: Hist, kind: "rerun" | "delete") => start(async () => { const r = await historyCommand(h.id, kind); if (r.error) toast.error(r.error); else { toast.success(r.message); setDel(null); router.refresh(); } });
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[950px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Export", "Contains", "Format", "Rows", "Requested", "Status", "Actions"].map((c) => <th key={c} className={`${th} ${c === "Rows" ? "text-right" : ""}`}>{c}</th>)}</tr></thead>
          <tbody>
            {shown.map((h) => {
              const can = canEdit && (h.state === "Ready" || h.state === "Emailed") && !!h.spec;
              return (
                <tr key={h.id}>
                  <td className={td}><div className="font-semibold text-primary">{h.name}</div><div className={sub}>{h.code}{h.schedule ? ` • ${h.schedule}` : h.template ? ` • ${h.template}` : ""}</div></td>
                  <td className={`${td} max-w-[320px]`}>{h.contains}</td>
                  <td className={td}>{h.format}</td>
                  <td className={`${td} text-right`}>{h.rows == null ? "—" : h.rows.toLocaleString("en-US")}</td>
                  <td className={`${td} whitespace-nowrap`}>{when(h.at)}<div className={sub}>{h.schedule ? "scheduled" : h.by}</div></td>
                  <td className={`${td} max-w-[240px]`}><Badge tone={STATE[h.state] ?? "neutral"}>{h.state}</Badge>
                    <div className={sub}>{h.state === "Failed" ? h.error : h.state === "Expired" ? `removed ${day(h.expires)}` : h.state === "Emailed" ? `to ${h.recipients}` : `kept until ${day(h.expires)}`}</div></td>
                  <td className={td}><RowMenu viewHref="" items={can ? [{ label: "Download", href: `/api/export-center/${h.code}`, icon: "fas fa-file-download" }] : h.page ? [{ label: `Open ${PAGE_LABEL[h.page as keyof typeof PAGE_LABEL] ?? "Report"}`, href: PAGE_HREF[h.page as keyof typeof PAGE_HREF] ?? "/reports/export", icon: "fas fa-external-link-alt" }] : []}
                    actions={canEdit ? [
                      ...(h.spec ? [{ label: h.state === "Failed" ? "Try Again" : "Run Again", icon: "fas fa-redo", onClick: () => cmd(h, "rerun") }] : []),
                      ...(!h.schedule ? [{ label: "Delete", icon: "fas fa-trash", danger: true, onClick: () => setDel(h) }] : []),
                    ] : []} /></td>
                </tr>
              );
            })}
            {!rows.length && <tr><td colSpan={7} className="py-10 text-center text-muted">{empty}</td></tr>}
          </tbody>
        </table>
      </div>
      {rows.length > 0 && <div className="flex items-center justify-between border-t border-[#eef1f5] px-4 py-3 text-xs text-[#8d95a7]">
        <span>Showing {(pg - 1) * PAGE + 1} to {Math.min(pg * PAGE, rows.length)} of {rows.length} exports</span>
        {pages > 1 && <div className="flex flex-wrap gap-1">{Array.from({ length: pages }, (_, i) => i + 1).map((n) => <button key={n} type="button" onClick={() => setPage(n)} className={`size-7 rounded ${n === pg ? "bg-primary text-white" : "border border-[#dce3eb] text-primary"}`}>{n}</button>)}</div>}
      </div>}
      {del && <Modal open onClose={() => setDel(null)} title="Delete Export" footer={<><Button type="button" variant="light" onClick={() => setDel(null)}>Cancel</Button><Button type="button" variant="danger" disabled={pending} onClick={() => cmd(del, "delete")}>Delete</Button></>}>
        <p className="text-xs text-[#4b5468]">Delete <b>{del.code} {del.name}</b> from the history? The file can no longer be downloaded.</p></Modal>}
    </>
  );
}
