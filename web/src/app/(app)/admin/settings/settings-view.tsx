"use client";

/* system-settings.php: summary cards and Platform Configuration tabs (General · Security & Sign-in · Notifications
   & Alert Rules · Master Data · Modules & Workflows · Change History), the Alert Rule and Value modals. */

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Switch, Textarea } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { StatCard } from "@/components/stat-card";
import { ClientPagination, usePaged } from "@/components/client-pagination";
import {
  AREAS, CHANNELS, FIELDS, MODULE_LIST, RULE_TYPES, RULE_WINDOWS, SEVERITIES, TEAMS, TIMEZONES, settingErrors, show, thresholdText, weakensSecurity, type Area, type Rule,
} from "@/config/system-settings";
import { cn } from "@/lib/utils";
import { saveMasterValue, saveSettings } from "./actions";

type Value = { id: number; code: string; name: string; extra: string; used: number; active: boolean };
type List = { key: string; name: string; desc: string; extra: string; values: Value[] };
type History = { id: number; at: string; by: string; text: string };

const SEV_TONE: Record<string, string> = { Critical: "closed", High: "paused", Medium: "testing", Low: "archived" };
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const label = "mb-1.5 block text-[12px] font-semibold text-heading";
const err = (m?: string) => m && <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{m}</p>;
const TABS: [string, string][] = [["general", "General"], ["security", "Security & Sign-in"], ["notify", "Notifications & Alert Rules"], ["master", "Master Data"], ["modules", "Modules & Workflows"], ["history", "Change History"]];

export function SettingsView({ values, modules, rules, lists, history, canEdit }: {
  values: Record<string, string>; modules: Record<string, string>; rules: Rule[]; lists: List[]; history: History[]; canEdit: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState("general");
  const [form, setForm] = useState(values);
  const [ruleDraft, setRuleDraft] = useState(rules);
  const [modDraft, setModDraft] = useState(modules);
  const [reason, setReason] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [editRule, setEditRule] = useState<Rule | null>(null);
  const [ruleType, setRuleType] = useState("");
  const [list, setList] = useState(lists[0]?.key ?? "");
  const [editVal, setEditVal] = useState<Value | "new" | null>(null);
  const [histArea, setHistArea] = useState("");

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const tz = TIMEZONES.find(([k]) => k === values.timezone);
  const activeRules = rules.filter((r) => r.active);
  const allVals = lists.flatMap((l) => l.values);
  const ruleDirty = JSON.stringify(ruleDraft) !== JSON.stringify(rules), modDirty = JSON.stringify(modDraft) !== JSON.stringify(modules);

  const save = async (area: Area) => {
    const keys = FIELDS[area].map((f) => f.key);
    const vals = Object.fromEntries(keys.map((k) => [k, form[k]]));
    const e = settingErrors(area, vals, area === "notify" ? ruleDraft : rules);
    const changed = keys.some((k) => form[k] !== values[k]) || (area === "notify" && ruleDirty) || (area === "modules" && modDirty);
    if (!changed && !Object.keys(e).length) { setErrors({ [`${area}:form`]: "Nothing has changed." }); return; }
    if (!Object.keys(e).length && !reason[area]?.trim()) e.reason = "Give a reason.";
    if (Object.keys(e).length) { setErrors(Object.fromEntries(Object.entries(e).map(([k, v]) => [k === "reason" ? `${area}:reason` : k, v]))); return; }
    if (area === "security" && weakensSecurity(values, vals) && !confirm("This makes sign-in less strict for everyone. Save anyway?")) return;
    setBusy(true);
    const r = await saveSettings(area, vals, reason[area] ?? "", area === "notify" ? ruleDraft : undefined, area === "modules" ? modDraft : undefined);
    setBusy(false);
    if (!r.ok) { setErrors(Object.fromEntries(Object.entries(r.fieldErrors ?? {}).map(([k, v]) => [k === "reason" ? `${area}:reason` : k, v]))); toast.error(r.error ?? "Could not save."); return; }
    toast.success(`${AREAS[area]} saved.`);
    setErrors({}); setReason((x) => ({ ...x, [area]: "" }));
    router.refresh();
  };
  const undo = (area: Area) => {
    setForm((f) => ({ ...f, ...Object.fromEntries(FIELDS[area].map((x) => [x.key, values[x.key]])) }));
    if (area === "notify") setRuleDraft(rules);
    if (area === "modules") setModDraft(modules);
    setErrors({});
  };

  const fieldsOf = (area: Area) => (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {FIELDS[area].map((f) => (
        <div key={f.key} className={cn(f.type === "bool" && "flex items-end", f.key.endsWith("_domains") && "sm:col-span-2 lg:col-span-3")}>
          {f.type === "bool" ? <Switch label={f.label} checked={form[f.key] === "1"} disabled={!canEdit} onChange={(e) => set(f.key, e.target.checked ? "1" : "0")} /> : <>
            <label htmlFor={`s-${f.key}`} className={label}>{f.label}</label>
            {f.type === "select"
              ? <Select id={`s-${f.key}`} value={form[f.key]} disabled={!canEdit} onChange={(e) => set(f.key, e.target.value)}>{f.options!.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
              : <Input id={`s-${f.key}`} type={f.type === "number" ? "number" : f.type === "time" ? "time" : "text"} value={form[f.key]} disabled={!canEdit} aria-invalid={!!errors[f.key]} onChange={(e) => set(f.key, e.target.value)} />}
          </>}
          {err(errors[f.key])}
        </div>
      ))}
    </div>
  );
  const footer = (area: Area, extraDirty = false) => {
    const dirty = FIELDS[area].some((f) => form[f.key] !== values[f.key]) || extraDirty;
    return canEdit ? (
      <div className="mt-4 border-t border-[#eef1f5] pt-4">
        {dirty && <p className="mb-2 text-[11px] text-[#b7791f]">Unsaved changes in this tab.</p>}
        {err(errors[`${area}:form`])}
        <label htmlFor={`r-${area}`} className={label}>Reason for the change</label>
        <Input id={`r-${area}`} value={reason[area] ?? ""} maxLength={200} aria-invalid={!!errors[`${area}:reason`]} onChange={(e) => setReason((x) => ({ ...x, [area]: e.target.value }))} />
        {err(errors[`${area}:reason`]) || <p className="mt-1 text-[11px] text-muted">Give a reason.</p>}
        <div className="mt-3 flex justify-end gap-2">
          <Button type="button" variant="light" onClick={() => undo(area)} disabled={!dirty}>Undo Changes</Button>
          <Button type="button" onClick={() => save(area)} disabled={busy}><Icon name="fas fa-save" className="mr-1" />Save</Button>
        </div>
      </div>
    ) : null;
  };

  const curList = lists.find((l) => l.key === list);
  const fmtSample = () => {
    const d = new Date(2026, 9, 19, 14, 0);
    const date = { "MMM d, yyyy": d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }), "dd/MM/yyyy": "19/10/2026", "MM/dd/yyyy": "10/19/2026", "yyyy-MM-dd": "2026-10-19" }[form.date_format];
    return `${date}, ${form.time_format === "24" ? "14:00" : "2:00 PM"} · ${(1234567.89).toLocaleString(form.number_format, { minimumFractionDigits: 2 })} ${form.default_currency}`;
  };
  const shownRules = ruleDraft.filter((r) => !ruleType || r.type === ruleType);
  const histRows = history.filter((h) => !histArea || h.text.startsWith(`${histArea}:`));
  const paged = usePaged(histRows, 10);

  const csv = () => {
    const cell = (x: unknown) => { const s = String(x ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const rows = [["Area", "Setting", "Value"], ...(Object.keys(FIELDS) as Area[]).flatMap((a) => FIELDS[a].map((f) => [AREAS[a], f.label, show(f.key, values[f.key])])),
      ...MODULE_LIST.map(([n]) => [AREAS.modules, `Module: ${n}`, modules[n]]), ...rules.map((r) => [AREAS.notify, `Alert rule: ${r.name}`, `${thresholdText(r)} over ${r.window}, ${r.severity}, ${r.active ? "on" : "off"}`])];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "system-settings.csv" }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap justify-end gap-2">
        <Button type="button" variant="light" size="sm" onClick={csv}><Icon name="fas fa-file-csv" className="mr-1" />CSV</Button>
        <Link href="/admin/api-settings" className="inline-flex items-center rounded-[7px] border border-[#dce3eb] bg-white px-3 py-1 text-xs text-[#657087] hover:text-primary"><Icon name="fas fa-plug" className="mr-1" />API Settings</Link>
        <Link href="/admin/audit-logs" className="inline-flex items-center rounded-[7px] border border-[#dce3eb] bg-white px-3 py-1 text-xs text-[#657087] hover:text-primary"><Icon name="fas fa-history" className="mr-1" />Audit Log</Link>
      </div>
      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Platform Time Zone" value={tz?.[1].split(" (")[0] ?? values.timezone} hint={`${(tz?.[1].split("(")[1] ?? "").replace(")", "")} · ${show("date_format", values.date_format)}, ${values.time_format === "24" ? "24-hour" : "12-hour"}`} hintTone="plain" tone="primary" icon={<Icon name="far fa-clock" />} />
        <StatCard label="Active Alert Rules" value={activeRules.length} hint={`of ${rules.length} · ${activeRules.filter((r) => r.severity === "Critical").length} critical · ${values.notify_email === "1" ? "in-app and email" : "in-app only"}`} hintTone="plain" tone="danger" icon={<Icon name="fas fa-bell" />} />
        <StatCard label="Master Data Values" value={allVals.length} hint={`in ${lists.length} lists · ${allVals.filter((v) => !v.active).length} inactive`} hintTone="plain" tone="info" icon={<Icon name="fas fa-database" />} />
        <StatCard label="Modules Switched On" value={MODULE_LIST.filter(([n]) => modules[n] === "On").length} hint={`of ${MODULE_LIST.length} · ${MODULE_LIST.filter(([n]) => modules[n] === "Beta").length} in beta · ${MODULE_LIST.filter(([n]) => modules[n] === "Off").length} off`} hintTone="plain" tone="success" icon={<Icon name="fas fa-th-large" />} />
      </div>

      <Card>
        <CardHeader title="Platform Configuration" description="Settings that apply to everyone. Each save is written to the Audit Log with its reason." icon={<Icon name="fas fa-sliders-h" />} />
        <div role="tablist" className="flex flex-wrap gap-1 border-b border-black/[.125] px-4">
          {TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={cn("-mb-px border-b-2 px-3 py-3 text-xs font-semibold", tab === k ? "border-gold text-primary" : "border-transparent text-[#7b8497] hover:text-primary")}>{l}</button>)}
        </div>
        <div className="p-4">
          {tab === "general" && <>{fieldsOf("general")}<p className="mt-3 text-[11px] text-muted">Preview: {fmtSample()}</p>{footer("general")}</>}
          {tab === "security" && <><p className="mb-3 text-[11px] text-muted">Used by the Users page: sign-in, lockout, invites and access reviews.</p>{fieldsOf("security")}{footer("security")}</>}
          {tab === "notify" && <>
            {fieldsOf("notify")}
            <p className="mt-3 text-[11px] text-muted">Critical alerts are always sent, even in quiet hours. Slack and Microsoft Teams are listed for later and stay off until they are approved as channels.</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="text-[14px] font-semibold text-primary">Alert Rules</div>
              <Select aria-label="Rule type" className="h-8 w-36 text-xs" value={ruleType} onChange={(e) => setRuleType(e.target.value)}><option value="">All Types</option>{RULE_TYPES.map((t) => <option key={t}>{t}</option>)}</Select>
            </div>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#f7f9fc]"><tr>{["Rule", "Threshold", "Severity", "Sent To", "Channels", "Status", "Actions"].map((h) => <th key={h} className={cn(th, h === "Actions" && "text-right")}>{h}</th>)}</tr></thead>
                <tbody>
                  {shownRules.map((r) => (
                    <tr key={r.id} className={cn("border-t border-[#eef1f5] align-top", !r.active && "opacity-60")}>
                      <td className="px-3 py-2"><b className="text-primary">{r.name}</b><div className="text-[11px] text-[#8d95a7]">{r.code} · {r.type} · {r.what}</div></td>
                      <td className="whitespace-nowrap px-3 py-2">{thresholdText(r)}<div className="text-[11px] text-[#8d95a7]">over {r.window}</div></td>
                      <td className="px-3 py-2"><StatusBadge value={SEV_TONE[r.severity]} label={r.severity} /></td>
                      <td className="px-3 py-2">{r.teams.join(", ")}</td><td className="px-3 py-2">{r.channels.join(", ")}</td>
                      <td className="px-3 py-2">{r.active ? "On" : "Off"}</td>
                      <td className="px-3 py-2 text-right"><Button type="button" variant="light" size="sm" onClick={() => setEditRule(r)}>{canEdit ? "Edit" : "View"}</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {ruleDirty && <p className="mt-2 text-[11px] text-[#b7791f]">Alert rule changes are applied when you save this tab.</p>}
            {footer("notify", ruleDirty)}
          </>}
          {tab === "master" && curList && <>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Select aria-label="Master list" className="h-8 w-60 text-xs" value={list} onChange={(e) => setList(e.target.value)}>{lists.map((l) => <option key={l.key} value={l.key}>{l.name} ({l.values.length})</option>)}</Select>
              <span className="text-[11px] text-muted">{curList.desc}</span>
              {canEdit && <Button type="button" size="sm" className="ml-auto" onClick={() => setEditVal("new")}><Icon name="fas fa-plus" className="mr-1" />Add Value</Button>}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#f7f9fc]"><tr>{["Code", "Name", curList.extra || "Details", "Used By", "Status", "Actions"].map((h) => <th key={h} className={cn(th, h === "Actions" && "text-right", h === "Used By" && "text-right")}>{h}</th>)}</tr></thead>
                <tbody>
                  {curList.values.map((v) => (
                    <tr key={v.id} className={cn("border-t border-[#eef1f5]", !v.active && "opacity-60")}>
                      <td className="px-3 py-2 font-mono text-[11px]">{v.code}</td><td className="px-3 py-2 font-semibold text-primary">{v.name}</td><td className="px-3 py-2">{v.extra || "—"}</td>
                      <td className="px-3 py-2 text-right">{v.used.toLocaleString()}</td><td className="px-3 py-2">{v.active ? "Active" : "Inactive"}</td>
                      <td className="px-3 py-2 text-right">{canEdit && <Button type="button" variant="light" size="sm" onClick={() => setEditVal(v)}>Edit</Button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[11px] text-muted">Qualification and answer masters are large lists managed in <Link href="/surveys" className="font-semibold text-primary">Targeting &amp; Qualifications</Link>.</p>
          </>}
          {tab === "modules" && <>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#f7f9fc]"><tr>{["Module", "Pages", "Availability", "Visible To"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                <tbody>
                  {MODULE_LIST.map(([name, pages, , who, locked]) => (
                    <tr key={name} className="border-t border-[#eef1f5]">
                      <td className="px-3 py-2"><b className="text-primary">{name}</b>{locked && <div className="text-[11px] text-[#8d95a7]">always on</div>}</td>
                      <td className="px-3 py-2">{pages}</td>
                      <td className="px-3 py-2"><Select aria-label={`${name} availability`} className="h-8 w-24 text-xs" value={modDraft[name]} disabled={!canEdit || locked} onChange={(e) => setModDraft((m) => ({ ...m, [name]: e.target.value }))}>{["On", "Beta", "Off"].map((a) => <option key={a}>{a}</option>)}</Select></td>
                      <td className="px-3 py-2">{modDraft[name] === "On" ? "Everyone with a role that allows it" : modDraft[name] === "Beta" ? (who === "-" ? "System Administrator" : who) : "Hidden from the menu"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 mb-2 text-[14px] font-semibold text-primary">Workflow Settings</div>
            {fieldsOf("modules")}
            {footer("modules", modDirty)}
          </>}
          {tab === "history" && <>
            <Select aria-label="Area" className="mb-3 h-8 w-56 text-xs" value={histArea} onChange={(e) => { setHistArea(e.target.value); paged.setPage(1); }}><option value="">All Areas</option>{Object.values(AREAS).map((a) => <option key={a}>{a}</option>)}</Select>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#f7f9fc]"><tr>{["When", "Who", "Area", "Change", "Reason"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                <tbody>
                  {!paged.shown.length && <tr><td colSpan={5} className="px-3 py-6 text-center text-muted">No settings changes recorded yet.</td></tr>}
                  {paged.shown.map((h) => {
                    const m = h.text.match(/^([^:]+):\s*(.*?)(?:\.\s*Reason:\s*(.*))?$/);
                    return <tr key={h.id} className="border-t border-[#eef1f5] align-top"><td className="whitespace-nowrap px-3 py-2">{when(h.at)}</td><td className="px-3 py-2">{h.by}</td><td className="px-3 py-2">{m?.[1] ?? "—"}</td><td className="px-3 py-2">{m?.[2] ?? h.text}</td><td className="px-3 py-2 text-[#657087]">{m?.[3] ?? "—"}</td></tr>;
                  })}
                </tbody>
              </table>
            </div>
            <ClientPagination {...paged} entity="changes" />
          </>}
        </div>
      </Card>

      {editRule && <RuleModal rule={ruleDraft.find((r) => r.id === editRule.id)!} canEdit={canEdit} onClose={() => setEditRule(null)} onApply={(r) => { setRuleDraft((x) => x.map((y) => (y.id === r.id ? r : y))); setEditRule(null); }} />}
      {editVal && curList && <ValueModal list={curList} value={editVal === "new" ? null : editVal} onClose={() => setEditVal(null)} onDone={() => { setEditVal(null); router.refresh(); }} />}
    </>
  );
}

function RuleModal({ rule, canEdit, onClose, onApply }: { rule: Rule; canEdit: boolean; onClose: () => void; onApply: (r: Rule) => void }) {
  const [r, setR] = useState(rule);
  const toggle = (k: "teams" | "channels", v: string, on: boolean) => setR({ ...r, [k]: on ? [...r[k], v] : r[k].filter((x) => x !== v) });
  const bad = !(Number(r.threshold) > 0) ? "Enter a threshold above 0." : !r.teams.length ? "Send it to at least one team." : !r.channels.length ? "Choose at least one channel." : "";
  return (
    <Modal open size="lg" onClose={onClose} title={<span>{r.name}<span className="block text-[11px] font-normal text-[#969daf]">{r.code} · {r.type} · {r.what}</span></span>}
      footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button>{canEdit && <Button type="button" disabled={!!bad} onClick={() => onApply(r)}>Apply</Button>}</>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label htmlFor="ar-th" className={label}>Threshold</label><div className="flex items-center gap-2"><Input id="ar-th" type="number" step="0.1" value={r.threshold} disabled={!canEdit} onChange={(e) => setR({ ...r, threshold: Number(e.target.value) })} /><span className="text-xs text-muted">{r.unit}</span></div></div>
        <div><label htmlFor="ar-win" className={label}>Measured over</label><Select id="ar-win" value={r.window} disabled={!canEdit} onChange={(e) => setR({ ...r, window: e.target.value })}>{RULE_WINDOWS.map((w) => <option key={w}>{w}</option>)}</Select></div>
        <div><label htmlFor="ar-sev" className={label}>Severity</label><Select id="ar-sev" value={r.severity} disabled={!canEdit} onChange={(e) => setR({ ...r, severity: e.target.value })}>{SEVERITIES.map((s) => <option key={s}>{s}</option>)}</Select></div>
        <div><label htmlFor="ar-cool" className={label}>Do not raise again for the same entity within (minutes)</label><Input id="ar-cool" type="number" min={0} value={r.cooldown} disabled={!canEdit} onChange={(e) => setR({ ...r, cooldown: Number(e.target.value) })} /></div>
        <div><div className={label}>Sent to</div>{TEAMS.map((t) => <label key={t} className="mr-3 inline-flex items-center gap-1.5 text-xs"><input type="checkbox" className="accent-[var(--primary)]" checked={r.teams.includes(t)} disabled={!canEdit} onChange={(e) => toggle("teams", t, e.target.checked)} />{t}</label>)}</div>
        <div><div className={label}>Channels</div>{CHANNELS.map(([c, ok]) => <label key={c} className={cn("mr-3 inline-flex items-center gap-1.5 text-xs", !ok && "opacity-50")}><input type="checkbox" className="accent-[var(--primary)]" checked={r.channels.includes(c)} disabled={!canEdit || !ok} onChange={(e) => toggle("channels", c, e.target.checked)} />{c}</label>)}</div>
        <div className="sm:col-span-2"><Switch label="Rule is on" checked={r.active} disabled={!canEdit} onChange={(e) => setR({ ...r, active: e.target.checked })} /></div>
      </div>
      {bad && canEdit && err(bad)}
      <p className="mt-3 text-[11px] text-muted"><Link href="/alerts/history" className="font-semibold text-primary">Alert History</Link> shows what this rule raised.</p>
    </Modal>
  );
}

function ValueModal({ list, value, onClose, onDone }: { list: List; value: Value | null; onClose: () => void; onDone: () => void }) {
  const [v, setV] = useState({ code: value?.code ?? "", name: value?.name ?? "", extra: value?.extra ?? "", active: value?.active ?? true });
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    const r = await saveMasterValue(value?.id ?? null, list.key, v, reason);
    setBusy(false);
    if (!r.ok) { setErrors(r.fieldErrors ?? {}); if (r.error && !r.fieldErrors) toast.error(r.error); return; }
    toast.success(value ? "Value saved." : "Value added.");
    onDone();
  };
  return (
    <Modal open centered onClose={onClose} title={<span>{value ? value.name : "Add Value"}<span className="block text-[11px] font-normal text-[#969daf]">{list.name}</span></span>}
      footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={busy} onClick={submit}>Save</Button></>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label htmlFor="mv-code" className={label}>Code</label><Input id="mv-code" value={v.code} maxLength={30} aria-invalid={!!errors.code} onChange={(e) => setV({ ...v, code: e.target.value })} />{err(errors.code)}</div>
        <div><label htmlFor="mv-name" className={label}>Name</label><Input id="mv-name" value={v.name} maxLength={120} aria-invalid={!!errors.name} onChange={(e) => setV({ ...v, name: e.target.value })} />{err(errors.name)}</div>
        <div className="sm:col-span-2"><label htmlFor="mv-extra" className={label}>{list.extra || "Details"}</label><Input id="mv-extra" value={v.extra} maxLength={160} onChange={(e) => setV({ ...v, extra: e.target.value })} /></div>
        <div className="sm:col-span-2"><Switch label="Active" checked={v.active} onChange={(e) => setV({ ...v, active: e.target.checked })} /></div>
        <div className="sm:col-span-2"><label htmlFor="mv-reason" className={label}>Reason</label><Textarea id="mv-reason" rows={2} maxLength={200} value={reason} aria-invalid={!!errors.reason} onChange={(e) => setReason(e.target.value)} />{err(errors.reason)}</div>
      </div>
    </Modal>
  );
}
