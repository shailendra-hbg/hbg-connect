"use client";
import { createContext, useContext, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Switch, Textarea } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Select2 } from "@/components/ui/select2";
import { RowMenu } from "@/components/row-menu";
import { DEVICES, EMPTY_SCOPE, FIELDS, NO_VALUE, RULE_TYPES, SURVEY_STATUSES, actionText, condsText, today, valueText, type Names, type RuleCond, type RuleScope, type RuleSettings } from "@/config/routing-rules";
import { deleteRule, moveRule, runSimulation, saveRule, toggleRule } from "./actions";

export type RuleView = {
  id: number; code: string; name: string; type: string; priority: number; conds: RuleCond[]; settings: RuleSettings; scope: RuleScope; startDate: string | null; endDate: string | null;
  active: boolean; status: string; version: number; history: { version: number; by: string; at: string; change: string; note: string | null }[];
};
type Opt = { value: string; label: string };
export type RuleOpts = { countries: string[]; languages: string[]; clients: Opt[]; suppliers: (Opt & { quality: number })[]; surveys: Opt[] };
type SimResult = Awaited<ReturnType<typeof runSimulation>> extends infer R ? R extends { result: infer X } ? X : never : never;
type Ctx = { edit: (r: RuleView | null, copy?: boolean) => void; confirm: (r: RuleView, kind: "on" | "off" | "delete") => void; history: (r: RuleView) => void; sim: (r?: RuleView) => void; move: (id: number, dir: "up" | "down") => void; canEdit: boolean; pending: boolean };
const C = createContext<Ctx | null>(null);
const useRules = () => useContext(C)!;
const stamp = (d: string) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const sec = "mb-2 mt-4 text-xs font-semibold uppercase tracking-wide text-[#8d95a7]";

export function RulesProvider({ rules, opts, names, canEdit, children }: { rules: RuleView[]; opts: RuleOpts; names: Names; canEdit: boolean; children: React.ReactNode }) {
  const [form, setForm] = useState<{ rule: RuleView | null; copy: boolean } | null>(null);
  const [conf, setConf] = useState<{ rule: RuleView; kind: "on" | "off" | "delete" } | null>(null);
  const [hist, setHist] = useState<RuleView | null>(null);
  const [sim, setSim] = useState<{ pre: SimPre; run: boolean } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = (fn: () => Promise<{ error?: string; message?: string }>, after?: () => void) => start(async () => { const r = await fn(); if (r.error) toast.error(r.error); else { toast.success(r.message); after?.(); router.refresh(); } });
  const openSim = (r?: RuleView) => {
    const pre: SimPre = { supplier: opts.suppliers[0]?.value ?? "", country: opts.countries.includes("US") ? "US" : opts.countries[0], language: "English", device: "M" };
    for (const c of r?.conds ?? []) if (c[1] === "is") { if (c[0] === "supplier") pre.supplier = c[2]; if (c[0] === "country") pre.country = c[2]; if (c[0] === "language") pre.language = c[2]; }
    if (r?.scope.suppliers.length) pre.supplier = String(r.scope.suppliers[0]);
    setSim({ pre, run: !!r });
  };
  return (
    <C.Provider value={{ edit: (rule, copy = false) => setForm({ rule, copy }), confirm: (rule, kind) => setConf({ rule, kind }), history: setHist, sim: openSim, move: (id, dir) => run(() => moveRule(id, dir)), canEdit, pending }}>
      {children}
      {form && <RuleForm key={`${form.rule?.id ?? "new"}-${form.copy}`} rule={form.rule} copy={form.copy} rules={rules} opts={opts} names={names} pending={pending} onClose={() => setForm(null)}
        onSave={(input) => run(() => saveRule(form.copy ? null : form.rule?.id ?? null, input), () => setForm(null))} />}
      {conf && <ConfirmDialog key={`${conf.rule.id}-${conf.kind}`} {...conf} pending={pending} onClose={() => setConf(null)}
        onOk={(reason) => run(() => (conf.kind === "delete" ? deleteRule(conf.rule.id, reason) : toggleRule(conf.rule.id, conf.kind === "on", reason)), () => setConf(null))} />}
      {hist && (
        <Modal open onClose={() => setHist(null)} icon={<Icon name="fas fa-history" />} title={<span>Rule History <span className="ml-1 text-xs font-normal text-[#8d95a7]">{hist.name}</span></span>}
          footer={<Button type="button" variant="light" onClick={() => setHist(null)}>Close</Button>}>
          <p className="mb-2 text-[11px] text-[#8d95a7]">Every version of this rule</p>
          <ul className="space-y-2 border-l-2 border-[#eef1f5] pl-3 text-xs">{hist.history.map((h, i) => (
            <li key={i}><div className="flex items-center gap-2"><Badge tone="info">v{h.version}</Badge><span className="text-[#4b5468]">{h.change}</span></div>
              {h.note && <div className="mt-0.5 italic text-[#657087]">{h.note}</div>}
              <div className="text-[11px] text-[#8d95a7]">{h.by} • {stamp(h.at)}</div></li>))}</ul>
        </Modal>
      )}
      {sim && <SimDialog key={JSON.stringify(sim.pre)} pre={sim.pre} autoRun={sim.run} opts={opts} onClose={() => setSim(null)} />}
    </C.Provider>
  );
}

export function RuleToggle({ r }: { r: RuleView }) {
  const x = useRules();
  return <Switch label={<span className="text-[11px] font-normal text-[#657087]">Rule on</span>} checked={r.active} disabled={!x.canEdit || x.pending} onChange={(e) => x.confirm(r, e.target.checked ? "on" : "off")} />;
}
export function RuleActions({ r, first, last }: { r: RuleView; first: boolean; last: boolean }) {
  const x = useRules();
  const btn = "inline-grid size-[29px] place-items-center rounded-[5px] border border-[#e1e3e7] text-primary hover:bg-[#f8f9fa] disabled:opacity-40";
  return (
    <div className="flex items-center gap-1">
      {x.canEdit && <>
        <button type="button" className={btn} title="Move up" disabled={first || x.pending} onClick={() => x.move(r.id, "up")}><Icon name="fas fa-arrow-up" /></button>
        <button type="button" className={btn} title="Move down" disabled={last || x.pending} onClick={() => x.move(r.id, "down")}><Icon name="fas fa-arrow-down" /></button>
      </>}
      <RowMenu items={[]} viewHref="" actions={[
        ...(x.canEdit ? [{ label: "Edit Rule", icon: "fas fa-pen", onClick: () => x.edit(r) }, { label: "Duplicate", icon: "far fa-copy", onClick: () => x.edit(r, true) }] : []),
        { label: "Test in Simulation", icon: "fas fa-flask", onClick: () => x.sim(r) },
        { label: "View History", icon: "fas fa-history", onClick: () => x.history(r) },
        ...(x.canEdit ? [{ label: "Delete Rule", icon: "far fa-trash-alt", danger: true, onClick: () => x.confirm(r, "delete") }] : []),
      ]} />
    </div>
  );
}
export function HeaderButtons() {
  const x = useRules();
  return <>
    <Button type="button" variant="light" size="sm" onClick={() => x.sim()}><Icon name="fas fa-flask" className="mr-1" />Simulate Routing</Button>
    {x.canEdit && <Button type="button" size="sm" onClick={() => x.edit(null)}><Icon name="fas fa-plus" className="mr-1" />Add Rule</Button>}
  </>;
}

/* ---------------------------------------------------------------- confirm */
function ConfirmDialog({ rule, kind, pending, onClose, onOk }: { rule: RuleView; kind: "on" | "off" | "delete"; pending: boolean; onClose: () => void; onOk: (reason: string) => void }) {
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const warn = kind === "delete" ? "The rule stops applying straight away. Its history stays in Routing History."
    : kind === "off" && ["Exclusion", "Commercial", "Quality"].includes(rule.type) ? "Turning this off lets traffic through that this rule currently blocks." : "";
  return (
    <Modal open onClose={onClose} title={kind === "delete" ? `Delete ${rule.name}` : `${kind === "on" ? "Turn on" : "Turn off"} ${rule.name}`}
      footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button>
        <Button type="button" variant={kind === "delete" ? "danger" : "primary"} disabled={pending} onClick={() => { setTried(true); if (reason.trim()) onOk(reason); }}>{kind === "delete" ? "Delete" : kind === "on" ? "Turn On" : "Turn Off"}</Button></>}>
      <div className="text-[11px] text-[#8d95a7]">{rule.code} • {rule.type}</div>
      {warn && <p className="mt-2 rounded-md bg-[#fff4e5] p-2 text-xs text-[#8a5a00]">{warn}</p>}
      <div className="mt-3"><Label htmlFor="cReason">Reason *</Label><Textarea id="cReason" rows={2} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} className={tried && !reason.trim() ? "border-[#dc3545]" : ""} />
        {tried && !reason.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Add a reason.</p>}</div>
    </Modal>
  );
}

/* ---------------------------------------------------------------- add / edit */
function RuleForm({ rule, copy, rules, opts, names, pending, onClose, onSave }: { rule: RuleView | null; copy: boolean; rules: RuleView[]; opts: RuleOpts; names: Names; pending: boolean; onClose: () => void; onSave: (v: Parameters<typeof saveRule>[1]) => void }) {
  const nextPri = rules.filter((r) => r.priority < 99).reduce((m, r) => Math.max(m, r.priority), 0) + 1;
  const src = rule ?? { name: "", type: "Eligibility", priority: nextPri, conds: [["country", "matches survey", ""]] as RuleCond[], settings: {}, scope: EMPTY_SCOPE, startDate: today(), endDate: null, active: true, version: 0 };
  const [name, setName] = useState(copy ? `${src.name} (copy)` : src.name);
  const [type, setType] = useState(src.type);
  const [priority, setPriority] = useState(String(copy ? src.priority + 1 : src.priority));
  const [conds, setConds] = useState<RuleCond[]>(src.conds);
  const [a, setA] = useState<RuleSettings>({ boost: 10, mode: "percent", cap: 100, per: "hour", margin: 30, quality: 75, then: "next", tries: 3, ...src.settings });
  const [scope, setScope] = useState<RuleScope>(src.scope);
  const [start, setStart] = useState(src.startDate ?? ""), [end, setEnd] = useState(src.endDate ?? "");
  const [active, setActive] = useState(copy ? false : src.active);
  const [note, setNote] = useState(""), [tried, setTried] = useState(false);
  const values = (f: string): Opt[] => f === "country" ? opts.countries.map((v) => ({ value: v, label: v })) : f === "language" ? opts.languages.map((v) => ({ value: v, label: v }))
    : f === "device" ? DEVICES.map((v) => ({ value: v, label: v })) : f === "status" ? SURVEY_STATUSES.map((v) => ({ value: v, label: valueText("status", v, names) })) : f === "client" ? opts.clients : f === "supplier" ? opts.suppliers : [];
  const setCond = (i: number, c: RuleCond) => setConds(conds.map((x, j) => (j === i ? c : x)));
  const badDates = !!start && !!end && end < start;
  const settingsFor = (): RuleSettings => ({ Priority: { boost: a.boost }, Allocation: { mode: a.mode }, "Traffic Cap": { cap: a.cap, per: a.per }, Commercial: { margin: a.margin }, Quality: { quality: a.quality },
    Fallback: { then: a.then, tries: a.tries, survey: a.then === "alt" ? a.survey ?? null : null } } as Record<string, RuleSettings>)[type] ?? {};
  const submit = () => {
    setTried(true);
    if (!name.trim() || !note.trim() || badDates) return;
    onSave({ name, type, priority: Number(priority) || 1, conds, settings: settingsFor() as Parameters<typeof saveRule>[1]["settings"], scope, startDate: start || null, endDate: end || null, active, note });
  };
  const num = (k: keyof RuleSettings, label: string, suffix?: string) => (
    <div><Label htmlFor={`a-${k}`}>{label}</Label><div className="flex items-center gap-2"><Input id={`a-${k}`} type="number" min={0} value={String(a[k] ?? "")} onChange={(e) => setA({ ...a, [k]: Number(e.target.value) })} className="max-w-[140px]" />{suffix && <span className="text-xs text-[#8d95a7]">{suffix}</span>}</div></div>
  );
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-random" />} title={rule && !copy ? `Edit ${rule.code}` : copy ? "Duplicate Rule" : "Add Rule"}
      footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={pending} onClick={submit}>Save Rule</Button></>}>
      <p className="text-[11px] text-[#8d95a7]">{rule && !copy ? `Saving creates version ${rule.version + 1}. Rules apply to the next respondent entry.` : `Rules apply to the next respondent entry after saving.${copy ? " The copy starts turned off." : ""}`}</p>
      <div className={sec}>Rule</div>
      <div className="grid gap-3 sm:grid-cols-[1fr_180px_110px]">
        <div><Label htmlFor="rName">Rule Name *</Label><Input id="rName" maxLength={160} value={name} onChange={(e) => setName(e.target.value)} className={tried && !name.trim() ? "border-[#dc3545]" : ""} />
          {tried && !name.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Enter a rule name.</p>}</div>
        <div><Label htmlFor="rType">Rule Type</Label><Select id="rType" value={type} onChange={(e) => setType(e.target.value)}>{Object.keys(RULE_TYPES).map((t) => <option key={t}>{t}</option>)}</Select></div>
        <div><Label htmlFor="rPriority">Priority</Label><Input id="rPriority" type="number" min={1} value={priority} onChange={(e) => setPriority(e.target.value)} /></div>
      </div>
      <div className={sec}>Conditions <span className="normal-case tracking-normal">({RULE_TYPES[type].help})</span></div>
      <div className="space-y-2">
        {conds.map((c, i) => {
          const f = FIELDS[c[0]], vals = values(c[0]);
          return (
            <div key={i} className="grid grid-cols-[1fr_150px_1fr_32px] gap-2">
              <Select aria-label="Field" value={c[0]} onChange={(e) => { const k = e.target.value, nf = FIELDS[k]; setCond(i, [k, nf.ops[0], nf.number ? "" : values(k)[0]?.value ?? ""]); }}>{Object.entries(FIELDS).map(([k, x]) => <option key={k} value={k}>{x.label}</option>)}</Select>
              <Select aria-label="Operator" value={c[1]} onChange={(e) => setCond(i, [c[0], e.target.value, c[2] || (f.number ? "" : vals[0]?.value ?? "")])}>{f.ops.map((o) => <option key={o}>{o}</option>)}</Select>
              {NO_VALUE.includes(c[1]) ? <span /> : f.number ? <Input aria-label="Value" type="number" value={c[2]} onChange={(e) => setCond(i, [c[0], c[1], e.target.value])} />
                : <Select aria-label="Value" value={c[2]} onChange={(e) => setCond(i, [c[0], c[1], e.target.value])}>{vals.map((v) => <option key={v.value} value={v.value}>{v.label}</option>)}</Select>}
              <button type="button" aria-label="Remove condition" className="text-[#dc3545]" onClick={() => setConds(conds.filter((_, j) => j !== i))}><Icon name="fas fa-times" /></button>
            </div>
          );
        })}
        {!conds.length && <p className="text-xs text-[#8d95a7]">No conditions. {type === "Fallback" ? "Fallback runs when no survey is left." : "The rule applies to all traffic in its scope."}</p>}
        <Button type="button" variant="light" size="sm" onClick={() => setConds([...conds, ["country", "matches survey", ""]])}><Icon name="fas fa-plus" className="mr-1" />Add Condition</Button>
      </div>
      <div className={sec}>Action</div>
      <div className="grid gap-3 sm:grid-cols-2">
        {type === "Eligibility" && <p className="text-xs text-[#657087] sm:col-span-2">Keep surveys that match every condition. Others are excluded for this respondent.</p>}
        {type === "Exclusion" && <p className="text-xs text-[#657087] sm:col-span-2">Exclude surveys that match every condition. Use this for prohibited supplier and client combinations, device or market restrictions.</p>}
        {type === "Priority" && <>{num("boost", "Score boost", "+ points")}<p className="self-end text-[11px] text-[#8d95a7]">Surveys are ranked by expected conversion × margin. The boost is added to that score.</p></>}
        {type === "Allocation" && <div className="sm:col-span-2"><Label htmlFor="aMode">Split traffic</Label><Select id="aMode" value={a.mode} onChange={(e) => setA({ ...a, mode: e.target.value })}>
          <option value="percent">By each supplier&apos;s allocation %</option><option value="even">Evenly across suppliers</option><option value="priority">By supplier priority (fill top first)</option></Select>
          <p className="mt-1 text-[11px] text-[#8d95a7]">Per-survey percentages are set in Supplier Allocation.</p></div>}
        {type === "Traffic Cap" && <>{num("cap", "Maximum entries")}<div><Label htmlFor="aPer">Per</Label><Select id="aPer" value={a.per} onChange={(e) => setA({ ...a, per: e.target.value })}><option value="hour">per hour</option><option value="day">per day</option></Select></div></>}
        {type === "Commercial" && <>{num("margin", "Minimum margin %", "%")}<p className="self-end text-[11px] text-[#8d95a7]">Margin = (client CPI − supplier CPI) / client CPI.</p></>}
        {type === "Quality" && num("quality", "Minimum supplier quality score")}
        {type === "Fallback" && <>
          <div><Label htmlFor="aThen">When no survey is left</Label><Select id="aThen" value={a.then} onChange={(e) => setA({ ...a, then: e.target.value })}><option value="next">Try the next best survey</option><option value="alt">Route to an alternative survey</option><option value="nomatch">Send to supplier no-match redirect</option></Select></div>
          {a.then === "next" && num("tries", "Tries")}
          {a.then === "alt" && <div><Label htmlFor="aAlt">Alternative survey</Label><Select id="aAlt" value={String(a.survey ?? "")} onChange={(e) => setA({ ...a, survey: Number(e.target.value) || null })}><option value="">Choose a survey</option>{opts.surveys.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</Select></div>}
        </>}
      </div>
      <div className={sec}>Scope <span className="normal-case tracking-normal">leave empty to apply to all</span></div>
      <div className="grid gap-3 sm:grid-cols-3">
        {(["clients", "surveys", "suppliers"] as const).map((k) => (
          <div key={k}><Label>{k[0].toUpperCase() + k.slice(1)}</Label>
            <Select2 name={`scope-${k}`} multiple options={k === "clients" ? opts.clients : k === "surveys" ? opts.surveys : opts.suppliers} placeholder={`All ${k}`} defaultValue={scope[k].map(String)} onChange={(v) => setScope({ ...scope, [k]: v.map(Number) })} /></div>
        ))}
      </div>
      <div className={sec}>Schedule</div>
      <div className="grid items-end gap-3 sm:grid-cols-3">
        <div><Label htmlFor="rStart">Start Date</Label><Input id="rStart" type="date" value={start} onChange={(e) => setStart(e.target.value)} /></div>
        <div><Label htmlFor="rEnd">End Date</Label><Input id="rEnd" type="date" value={end} onChange={(e) => setEnd(e.target.value)} className={badDates ? "border-[#dc3545]" : ""} />
          {badDates && <p className="mt-1 text-[11px] text-[#dc3545]">End date must be on or after the start date.</p>}</div>
        <Switch label="Rule is on" checked={active} onChange={(e) => setActive(e.target.checked)} className="mb-2" />
      </div>
      <div className="mt-3"><Label htmlFor="rNote">Change Note *</Label><Textarea id="rNote" rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} className={tried && !note.trim() ? "border-[#dc3545]" : ""} />
        {tried && !note.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Add a short note for the routing history.</p>}
        <p className="mt-1 text-[11px] text-[#8d95a7]">Preview: {condsText(type, conds, names)} → {actionText(type, settingsFor(), names)}</p></div>
    </Modal>
  );
}

/* ---------------------------------------------------------------- simulation */
type SimPre = { supplier: string; country: string; language: string; device: "D" | "M" | "T" };
const RES_TONE = { ok: "success", out: "danger", skip: "neutral" } as const;
function SimDialog({ pre, autoRun, opts, onClose }: { pre: SimPre; autoRun: boolean; opts: RuleOpts; onClose: () => void }) {
  const [p, setP] = useState(pre);
  const [res, setRes] = useState<SimResult | null>(null);
  const [pending, start] = useTransition();
  const go = (x = p) => start(async () => { const r = await runSimulation({ supplier: Number(x.supplier), country: x.country, language: x.language, device: x.device }); if ("result" in r && r.result) setRes(r.result); else toast.error(r.error ?? "Failed"); });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (autoRun) go(pre); }, []);
  return (
    <Modal open onClose={onClose} size="xl" icon={<Icon name="fas fa-flask" />} title="Simulate Routing" footer={<Button type="button" variant="light" onClick={onClose}>Close</Button>}>
      <p className="text-[11px] text-[#8d95a7]">Test a respondent profile against the current rules. Nothing is sent to any survey.</p>
      <div className="mt-3 grid items-end gap-3 sm:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
        <div><Label htmlFor="sSupplier">Supplier</Label><Select id="sSupplier" value={p.supplier} onChange={(e) => setP({ ...p, supplier: e.target.value })}>{opts.suppliers.map((s) => <option key={s.value} value={s.value}>{s.label} (Q {s.quality})</option>)}</Select></div>
        <div><Label htmlFor="sCountry">Country</Label><Select id="sCountry" value={p.country} onChange={(e) => setP({ ...p, country: e.target.value })}>{opts.countries.map((c) => <option key={c}>{c}</option>)}</Select></div>
        <div><Label htmlFor="sLanguage">Language</Label><Select id="sLanguage" value={p.language} onChange={(e) => setP({ ...p, language: e.target.value })}>{opts.languages.map((c) => <option key={c}>{c}</option>)}</Select></div>
        <div><Label htmlFor="sDevice">Device</Label><Select id="sDevice" value={p.device} onChange={(e) => setP({ ...p, device: e.target.value as SimPre["device"] })}><option value="D">Desktop</option><option value="M">Mobile</option><option value="T">Tablet</option></Select></div>
        <Button type="button" disabled={pending} onClick={() => go()}><Icon name="fas fa-play" className="mr-1" />Run Simulation</Button>
      </div>
      {!res ? <p className="mt-6 text-center text-xs text-[#8d95a7]">{pending ? "Running…" : "Choose a profile and run the simulation."}</p> : (
        <div className={`mt-4 space-y-4 ${pending ? "opacity-50" : ""}`}>
          {res.winner ? (
            <div className="rounded-md border border-[#c3e6cb] bg-[#eaf7ee] p-3 text-xs"><div className="font-semibold text-[#1e7b34]"><Icon name="fas fa-check-circle" className="mr-1" />Routed to {res.winner.name} ({res.winner.code})</div>
              <div className="mt-1 text-[#4b5468]">Score {res.winner.score} • {res.winner.client} • supplier CPI ${res.winner.supCpi.toFixed(2)} on client CPI ${res.winner.cpi.toFixed(2)} ({res.winner.margin}% margin){res.more ? `. ${res.more} more eligible survey${res.more > 1 ? "s" : ""} as fallback.` : "."}</div></div>
          ) : (
            <div className="rounded-md border border-[#f5c6cb] bg-[#fdecee] p-3 text-xs"><div className="font-semibold text-[#a3262f]"><Icon name="fas fa-times-circle" className="mr-1" />No eligible survey</div>
              <div className="mt-1 text-[#4b5468]">{res.fallback ? `${res.fallback.code}: ${res.fallback.text}` : "No fallback rule. The respondent gets the supplier's no-match redirect."}</div></div>
          )}
          <div><div className="mb-1 text-xs font-semibold text-primary">Rules Applied</div>
            <table className="w-full text-xs"><tbody>
              {res.steps.map((s, i) => <tr key={i} className="border-t border-[#eef1f5]"><td className="w-10 px-2 py-1 text-[#8d95a7]">{s.priority}</td><td className="px-2 py-1">{s.name} <span className="text-[11px] text-[#8d95a7]">{s.type}</span></td><td className="px-2 py-1 text-right"><Badge tone={RES_TONE[s.result]}>{s.text}</Badge></td></tr>)}
              {res.fallback && <tr className="border-t border-[#eef1f5]"><td className="px-2 py-1 text-[#8d95a7]">{res.fallback.priority}</td><td className="px-2 py-1">{res.fallback.name} <span className="text-[11px] text-[#8d95a7]">Fallback</span></td><td className="px-2 py-1 text-right"><Badge tone={res.winner ? "neutral" : "warning"}>{res.winner ? "not needed" : "used"}</Badge></td></tr>}
            </tbody></table></div>
          <div><div className="mb-1 text-xs font-semibold text-primary">Surveys Considered ({res.surveys.length})</div>
            <div className="max-h-72 overflow-y-auto"><table className="w-full text-xs"><thead><tr className="bg-[#f7f9fc] text-[11px] text-[#7b8497]"><th className="px-2 py-1 text-left">Survey</th><th className="px-2 py-1 text-left">Market</th><th className="px-2 py-1 text-left">Status</th><th className="px-2 py-1 text-right">Score</th><th className="px-2 py-1 text-left">Result</th></tr></thead>
              <tbody>{res.surveys.map((s) => <tr key={s.code} className="border-t border-[#eef1f5]">
                <td className="px-2 py-1"><div className="font-semibold text-primary">{s.name}</div><div className="text-[11px] text-[#8d95a7]">{s.code} • {s.client}</div></td>
                <td className="px-2 py-1">{s.market}</td><td className="px-2 py-1 capitalize">{s.status}</td>
                <td className="px-2 py-1 text-right">{s.score == null ? "—" : <>{s.score}{s.boost ? <span className="ml-1 text-[11px] text-[#1e7b34]">+{s.boost} boost</span> : null}</>}</td>
                <td className="px-2 py-1">{s.out ? <span className="text-[11px] text-[#a3262f]">{s.out}</span> : <Badge tone={s.selected ? "success" : "info"}>{s.selected ? "Selected" : "Eligible"}</Badge>}</td></tr>)}</tbody></table></div></div>
        </div>
      )}
    </Modal>
  );
}
