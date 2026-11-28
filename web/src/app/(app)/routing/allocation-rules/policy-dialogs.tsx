"use client";
import { createContext, useContext, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Switch, Textarea } from "@/components/ui/form";
import { Select2 } from "@/components/ui/select2";
import { RowMenu } from "@/components/row-menu";
import { METHODS, PACE_OPTIONS, money, shares, splitError, supColor, type PolicyCommercial, type PolicyPacing, type PolicyPerf, type PolicyScope, type PolicySplit, type SupPerf } from "@/config/allocation-policies";
import { applyPolicy, savePolicy, setPolicyState } from "./actions";

export type PolicyView = {
  id: number; code: string; name: string; method: string; isDefault: boolean; splits: PolicySplit[]; perf: PolicyPerf; commercial: PolicyCommercial; pacing: PolicyPacing; scope: PolicyScope;
  startDate: string | null; endDate: string | null; active: boolean; status: string; version: number; surveys: number[];
};
type Opt = { value: string; label: string };
export type PolicyOpts = { clients: Opt[]; countries: string[]; surveys: (Opt & { country: string; clientId: number; policyId: number | null })[]; suppliers: Opt[] };
type Kind = "on" | "off" | "delete" | "default";
type Ctx = { edit: (p: PolicyView | null, copy?: boolean) => void; preview: (p: PolicyView) => void; apply: (p: PolicyView) => void; confirm: (p: PolicyView, k: Kind) => void; canEdit: boolean; pending: boolean };
const C = createContext<Ctx | null>(null);
const usePolicies = () => useContext(C)!;
const sec = "mb-2 mt-4 text-xs font-semibold uppercase tracking-wide text-[#8d95a7]";
const today = () => new Date().toISOString().slice(0, 10);

export function SplitBar({ items, height = 8 }: { items: { sup: number; share: number }[]; height?: number }) {
  return <div className="flex w-full overflow-hidden rounded-full bg-[#eef1f5]" style={{ height }}>{items.filter((x) => x.share > 0).map((x) => <span key={x.sup} style={{ width: `${x.share}%`, background: supColor(x.sup) }} />)}</div>;
}
export function SplitLegend({ items, sup }: { items: { sup: number; share: number }[]; sup: SupPerf }) {
  return <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-[#657087]">{items.map((x) => <span key={x.sup} className="inline-flex items-center gap-1"><span className="size-2 rounded-full" style={{ background: supColor(x.sup) }} />{sup[x.sup]?.name ?? x.sup} {x.share.toFixed(0)}%</span>)}</div>;
}

export function PolicyProvider({ policies, sup, opts, clients, canEdit, children }: { policies: PolicyView[]; sup: SupPerf; opts: PolicyOpts; clients: Record<string, string>; canEdit: boolean; children: React.ReactNode }) {
  const [form, setForm] = useState<{ p: PolicyView | null; copy: boolean } | null>(null);
  const [prev, setPrev] = useState<(Pick<PolicyView, "name" | "method" | "splits" | "perf" | "commercial">) | null>(null);
  const [apply, setApply] = useState<PolicyView | null>(null);
  const [conf, setConf] = useState<{ p: PolicyView; kind: Kind } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = (fn: () => Promise<{ error?: string; message?: string }>, after?: () => void) => start(async () => { const r = await fn(); if (r.error) toast.error(r.error); else { toast.success(r.message); after?.(); router.refresh(); } });
  const confirm = (p: PolicyView, kind: Kind) => {
    if ((kind === "off" || kind === "delete") && p.isDefault) { toast.error(`The default policy cannot be ${kind === "off" ? "turned off" : "deleted"}. Set another policy as default first.`); return; }
    setConf({ p, kind });
  };
  return (
    <C.Provider value={{ edit: (p, copy = false) => setForm({ p, copy }), preview: setPrev, apply: setApply, confirm, canEdit, pending }}>
      {children}
      {form && <PolicyForm key={`${form.p?.id ?? "new"}-${form.copy}`} p={form.p} copy={form.copy} sup={sup} opts={opts} pending={pending} onClose={() => setForm(null)} onPreview={setPrev}
        onSave={(v) => run(() => savePolicy(form.copy ? null : form.p?.id ?? null, v), () => setForm(null))} />}
      {prev && <PreviewDialog p={prev} sup={sup} onClose={() => setPrev(null)} />}
      {apply && <ApplyDialog key={apply.id} p={apply} policies={policies} opts={opts} clients={clients} pending={pending} onClose={() => setApply(null)} onOk={(ids, reason) => run(() => applyPolicy(apply.id, ids, reason), () => setApply(null))} />}
      {conf && <ConfirmDialog key={`${conf.p.id}-${conf.kind}`} {...conf} current={policies.find((x) => x.isDefault)} pending={pending} onClose={() => setConf(null)} onOk={(r) => run(() => setPolicyState(conf.p.id, conf.kind, r), () => setConf(null))} />}
    </C.Provider>
  );
}

export function AddPolicyButton() {
  const x = usePolicies();
  return x.canEdit ? <Button type="button" size="sm" onClick={() => x.edit(null)}><Icon name="fas fa-plus" className="mr-1" />Add Policy</Button> : null;
}
export function PolicyToggle({ p }: { p: PolicyView }) {
  const x = usePolicies();
  return <Switch label={<span className="text-[11px] font-normal text-[#657087]">Policy on</span>} checked={p.active} disabled={!x.canEdit || x.pending} onChange={(e) => x.confirm(p, e.target.checked ? "on" : "off")} />;
}
export function PolicyActions({ p }: { p: PolicyView }) {
  const x = usePolicies();
  return <RowMenu items={[]} viewHref="" actions={[
    ...(x.canEdit ? [{ label: "Edit Policy", icon: "fas fa-pen", onClick: () => x.edit(p) }] : []),
    { label: "Preview Split", icon: "fas fa-chart-pie", onClick: () => x.preview(p) },
    ...(x.canEdit ? [
      { label: "Apply to Surveys", icon: "fas fa-link", onClick: () => x.apply(p) },
      { label: "Duplicate", icon: "far fa-copy", onClick: () => x.edit(p, true) },
      ...(p.isDefault ? [] : [{ label: "Set as Default", icon: "fas fa-star", onClick: () => x.confirm(p, "default") }]),
      { label: "Delete Policy", icon: "far fa-trash-alt", danger: true, onClick: () => x.confirm(p, "delete") },
    ] : []),
  ]} />;
}

/* ---------------------------------------------------------------- confirm */
function ConfirmDialog({ p, kind, current, pending, onClose, onOk }: { p: PolicyView; kind: Kind; current?: PolicyView; pending: boolean; onClose: () => void; onOk: (r: string) => void }) {
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const n = p.surveys.length, fall = n ? `${n} survey${n > 1 ? "s" : ""} will fall back to the default policy.` : "";
  const t = { on: [`Turn on ${p.name}`, "", "Turn On"], off: [`Turn off ${p.name}`, fall, "Turn Off"], delete: [`Delete ${p.name}`, fall, "Delete"],
    default: [`Make ${p.name} the default`, `Every survey without its own policy will use this split${current ? ` instead of ${current.name}` : ""}.`, "Set as Default"] }[kind];
  return (
    <Modal open onClose={onClose} title={t[0]} footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button>
      <Button type="button" variant={kind === "delete" ? "danger" : "primary"} disabled={pending} onClick={() => { setTried(true); if (reason.trim()) onOk(reason); }}>{t[2]}</Button></>}>
      <div className="text-[11px] text-[#8d95a7]">{p.code} • {p.name}</div>
      {t[1] && <p className="mt-2 rounded-md bg-[#fff4e5] p-2 text-xs text-[#8a5a00]">{t[1]}</p>}
      <div className="mt-3"><Label htmlFor="pcReason">Reason *</Label><Textarea id="pcReason" rows={2} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} className={tried && !reason.trim() ? "border-[#dc3545]" : ""} />
        {tried && !reason.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Add a reason.</p>}</div>
    </Modal>
  );
}

/* ---------------------------------------------------------------- apply */
function ApplyDialog({ p, policies, opts, clients, pending, onClose, onOk }: { p: PolicyView; policies: PolicyView[]; opts: PolicyOpts; clients: Record<string, string>; pending: boolean; onClose: () => void; onOk: (ids: number[], reason: string) => void }) {
  const [sel, setSel] = useState<string[]>(p.surveys.map(String));
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const moved = sel.map((v) => opts.surveys.find((s) => s.value === v)!).filter((s) => s && s.policyId && s.policyId !== p.id).map((s) => `${s.label.split(" • ")[0]} (from ${policies.find((x) => x.id === s.policyId)?.code ?? "another policy"})`);
  const out = sel.map((v) => opts.surveys.find((s) => s.value === v)!).filter((s) => s && ((p.scope.clients.length && !p.scope.clients.includes(s.clientId)) || (p.scope.countries.length && !p.scope.countries.includes(s.country)))).map((s) => s.label.split(" • ")[0]);
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-link" />} title={`Apply ${p.name}`}
      footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={pending} onClick={() => { setTried(true); if (reason.trim()) onOk(sel.map(Number), reason); }}>Apply</Button></>}>
      <p className="text-[11px] text-[#8d95a7]">Surveys not listed here use the default policy, unless another policy covers them.</p>
      <div className="mt-3"><Label>Surveys</Label><Select2 name="applySurveys" multiple options={opts.surveys} placeholder="Choose surveys" defaultValue={sel} onChange={setSel} /></div>
      {(moved.length > 0 || out.length > 0) && <p className="mt-2 text-[11px] text-[#657087]">{moved.length ? `Moves ${moved.join(", ")}. ` : ""}{out.length ? <span className="text-[#c26a00]">Outside this policy&apos;s scope ({[p.scope.clients.map((c) => clients[c]).join(", "), p.scope.countries.join(", ")].filter(Boolean).join("; ")}): {out.join(", ")}.</span> : null}</p>}
      <div className="mt-3"><Label htmlFor="apReason">Reason *</Label><Textarea id="apReason" rows={2} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} className={tried && !reason.trim() ? "border-[#dc3545]" : ""} />
        {tried && !reason.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Add a reason.</p>}</div>
    </Modal>
  );
}

/* ---------------------------------------------------------------- preview */
function PreviewDialog({ p, sup, onClose }: { p: Pick<PolicyView, "name" | "method" | "splits" | "perf" | "commercial">; sup: SupPerf; onClose: () => void }) {
  const [entries, setEntries] = useState("1000"), [cpi, setCpi] = useState("6.00");
  const E = Math.max(1, Number(entries) || 1000), CPI = Number(cpi) || 0;
  const sh = shares(p, sup, E);
  let totE = 0, totC = 0, totCost = 0, flags = 0;
  const rows = sh.map((x) => {
    const s = sup[x.sup] ?? { name: String(x.sup), conv: 0, cpi: 0, quality: 0 };
    const e = Math.round((E * x.share) / 100), c = Math.round((e * s.conv) / 100), scpi = Math.min(s.cpi, CPI || s.cpi), cost = c * scpi;
    const maxOk = CPI ? (scpi / CPI) * 100 <= p.commercial.maxCpi : true, mOk = CPI ? ((CPI - scpi) / CPI) * 100 >= p.commercial.margin : true;
    totE += e; totC += c; totCost += cost; if (!maxOk || !mOk) flags++;
    return { ...x, name: s.name, e, c, scpi, cost, ok: maxOk && mOk, why: !mOk ? `Under ${p.commercial.margin}% margin` : `CPI over ${p.commercial.maxCpi}%` };
  });
  const rev = totC * CPI;
  const cost = "cost" in p.commercial ? p.commercial.cost : null;
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-chart-pie" />} title={`Preview: ${p.name || "New policy"}`} footer={<Button type="button" variant="light" onClick={onClose}>Close</Button>}>
      <p className="text-[11px] text-[#8d95a7]">How a day of traffic would be split under this policy</p>
      <div className="mt-3 grid max-w-md grid-cols-2 gap-3">
        <div><Label htmlFor="vEntries">Entries per day</Label><Input id="vEntries" type="number" min={1} value={entries} onChange={(e) => setEntries(e.target.value)} /></div>
        <div><Label htmlFor="vCpi">Client CPI ($)</Label><Input id="vCpi" type="number" min={0} step="0.01" value={cpi} onChange={(e) => setCpi(e.target.value)} /></div>
      </div>
      <div className="mt-3"><SplitBar items={sh} height={14} /><SplitLegend items={sh} sup={sup} /></div>
      <table className="mt-3 w-full text-xs"><thead><tr className="bg-[#f7f9fc] text-[11px] text-[#7b8497]">{["Supplier", "Share", "Entries", "Est. Completes", "Supplier CPI", "Cost", "Guardrails"].map((h, i) => <th key={h} className={`px-2 py-1 ${i && i < 6 ? "text-right" : "text-left"}`}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.sup} className="border-t border-[#eef1f5]"><td className="px-2 py-1">{r.name}</td><td className="px-2 py-1 text-right">{r.share.toFixed(1)}%</td><td className="px-2 py-1 text-right">{r.e.toLocaleString("en-US")}</td>
          <td className="px-2 py-1 text-right">{r.c.toLocaleString("en-US")}</td><td className="px-2 py-1 text-right">{money(r.scpi)}</td><td className="px-2 py-1 text-right">{money(r.cost, 0)}</td>
          <td className="px-2 py-1">{r.ok ? <span className="text-[#1e7b34]">OK</span> : <span className="text-[#a3262f]">{r.why}</span>}</td></tr>)}</tbody>
        <tfoot><tr className="border-t-2 border-[#dce3eb] font-semibold"><td className="px-2 py-1">Total</td><td className="px-2 py-1 text-right">100%</td><td className="px-2 py-1 text-right">{totE.toLocaleString("en-US")}</td><td className="px-2 py-1 text-right">{totC.toLocaleString("en-US")}</td>
          <td className="px-2 py-1 text-right">{totC ? money(totCost / totC) : "—"}</td><td className="px-2 py-1 text-right">{money(totCost, 0)}</td><td className="px-2 py-1">{rev ? `${(((rev - totCost) / rev) * 100).toFixed(1)}% margin` : ""}</td></tr></tfoot></table>
      <div className="mt-2 space-y-1 text-[11px] text-[#657087]">
        <p>Completes use each supplier&apos;s conversion over the last {p.perf.window} days. Supplier CPI is capped at the client CPI.</p>
        {cost != null && totCost > cost && <p className="text-[#a3262f]">Supplier cost {money(totCost, 0)} is over the {money(cost, 0)} daily threshold.</p>}
        {flags > 0 && <p className="text-[#c26a00]">{flags} supplier{flags > 1 ? "s break" : " breaks"} a guardrail at this client CPI and would not get traffic.</p>}
      </div>
    </Modal>
  );
}

/* ---------------------------------------------------------------- add / edit */
function PolicyForm({ p, copy, sup, opts, pending, onClose, onSave, onPreview }: { p: PolicyView | null; copy: boolean; sup: SupPerf; opts: PolicyOpts; pending: boolean; onClose: () => void; onSave: (v: Parameters<typeof savePolicy>[1]) => void; onPreview: (p: Pick<PolicyView, "name" | "method" | "splits" | "perf" | "commercial">) => void }) {
  const src = p ?? { name: "", method: "fixed", splits: [{ sup: 1, pct: 60, priority: 1, cap: null }, { sup: 2, pct: 40, priority: 2, cap: null }], perf: { conv: 60, window: 30, min: 200, floor: 10, ceil: 60 },
    commercial: { margin: 30, maxCpi: 70, cost: null }, pacing: { mode: "even", hourly: null, supplier: true }, scope: { clients: [], countries: [] }, startDate: today(), endDate: null, active: true, version: 0, surveys: [] as number[], isDefault: false };
  const [name, setName] = useState(copy ? `${src.name} (copy)` : src.name);
  const [method, setMethod] = useState(src.method);
  const [splits, setSplits] = useState<PolicySplit[]>(src.splits.map((s) => ({ ...s })));
  const [perf, setPerf] = useState<PolicyPerf>({ ...src.perf });
  const [com, setCom] = useState<PolicyCommercial>({ ...src.commercial });
  const [pace, setPace] = useState<PolicyPacing>({ ...src.pacing });
  const [scope, setScope] = useState<PolicyScope>({ ...src.scope });
  const [start, setStart] = useState(src.startDate ?? ""), [end, setEnd] = useState(src.endDate ?? "");
  const [active, setActive] = useState(copy ? false : src.active);
  const [note, setNote] = useState(""), [tried, setTried] = useState(false);
  const [add, setAdd] = useState("");
  const draft = { name, method, splits, perf, commercial: com };
  const sh = shares(draft, sup), err = splitError(draft), badDates = !!start && !!end && end < start;
  const left = opts.suppliers.filter((s) => !splits.some((x) => String(x.sup) === s.value));
  const setSplit = (i: number, v: Partial<PolicySplit>) => setSplits(splits.map((s, j) => (j === i ? { ...s, ...v } : s)));
  const numOrNull = (v: string) => (v === "" ? null : Number(v));
  const submit = () => {
    setTried(true);
    if (!name.trim() || !note.trim() || badDates || err) return;
    onSave({ name, method, splits, perf, commercial: com, pacing: pace as Parameters<typeof savePolicy>[1]["pacing"], scope, startDate: start || null, endDate: end || null, active, note });
  };
  const n = (label: string, value: number | null, set: (v: number | null) => void, suffix?: string, id?: string) => (
    <div><Label htmlFor={id}>{label}</Label><div className="flex items-center gap-1"><Input id={id} type="number" min={0} value={value ?? ""} onChange={(e) => set(numOrNull(e.target.value))} />{suffix && <span className="whitespace-nowrap text-[11px] text-[#8d95a7]">{suffix}</span>}</div></div>
  );
  return (
    <Modal open onClose={onClose} size="xl" icon={<Icon name="fas fa-sliders-h" />} title={p && !copy ? `Edit ${p.code}` : copy ? "Duplicate Policy" : "Add Policy"}
      footer={<><Button type="button" variant="light" className="mr-auto" onClick={() => onPreview(draft)}><Icon name="fas fa-chart-pie" className="mr-1" />Preview</Button>
        <Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={pending} onClick={submit}>Save Policy</Button></>}>
      <p className="text-[11px] text-[#8d95a7]">{p && !copy ? `Saving creates version ${p.version + 1}. ${p.surveys.length ? `${p.surveys.length} survey(s) use this policy.` : ""}` : copy ? "The copy starts turned off and is not applied to any survey." : "New policies are not applied to any survey until you apply them."}</p>
      {tried && err && <p className="mt-2 rounded-md bg-[#fdecee] p-2 text-xs text-[#a3262f]">Fix the supplier split: {err}</p>}
      <div className={sec}>Policy</div>
      <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
        <div><Label htmlFor="pName">Policy Name *</Label><Input id="pName" maxLength={160} value={name} onChange={(e) => setName(e.target.value)} className={tried && !name.trim() ? "border-[#dc3545]" : ""} />
          {tried && !name.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Enter a policy name.</p>}</div>
        <div><Label htmlFor="pMethod">Method</Label><Select id="pMethod" value={method} onChange={(e) => setMethod(e.target.value)}>{Object.entries(METHODS).map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}</Select></div>
      </div>
      <div className={sec}>Traffic Splitting</div>
      <p className="mb-2 text-[11px] text-[#657087]">{METHODS[method].help}</p>
      <table className="w-full text-xs"><thead><tr className="bg-[#f7f9fc] text-[11px] text-[#7b8497]"><th className="px-2 py-1 text-left">Supplier</th><th className="px-2 py-1 text-right">Conv.</th><th className="px-2 py-1 text-right">Quality</th>
        {method === "fixed" && <th className="px-2 py-1 text-left">Share</th>}{method === "priority" && <><th className="px-2 py-1 text-left">Priority</th><th className="px-2 py-1 text-left">Daily Cap</th></>}<th className="px-2 py-1 text-right">Preview</th><th /></tr></thead>
        <tbody>{splits.map((s, i) => { const m = sup[s.sup]; return (
          <tr key={s.sup} className="border-t border-[#eef1f5]">
            <td className="px-2 py-1"><span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: supColor(s.sup) }} />{m?.name ?? s.sup}</td>
            <td className="px-2 py-1 text-right">{m?.conv ?? "—"}%</td><td className="px-2 py-1 text-right">{m?.quality ?? "—"}</td>
            {method === "fixed" && <td className="px-2 py-1"><div className="flex items-center gap-1"><Input aria-label="Share" type="number" min={0} max={100} value={s.pct} onChange={(e) => setSplit(i, { pct: Number(e.target.value) || 0 })} className="h-7 w-20" />%</div></td>}
            {method === "priority" && <><td className="px-2 py-1"><Input aria-label="Priority" type="number" min={1} value={s.priority} onChange={(e) => setSplit(i, { priority: Math.max(1, Number(e.target.value) || 1) })} className="h-7 w-16" /></td>
              <td className="px-2 py-1"><Input aria-label="Daily cap" type="number" min={1} placeholder="No cap" value={s.cap ?? ""} onChange={(e) => setSplit(i, { cap: numOrNull(e.target.value) })} className="h-7 w-24" /></td></>}
            <td className="px-2 py-1 text-right font-semibold">{(sh[i]?.share ?? 0).toFixed(0)}%</td>
            <td className="px-2 py-1 text-right"><button type="button" aria-label="Remove supplier" className="text-[#dc3545]" onClick={() => setSplits(splits.filter((_, j) => j !== i))}><Icon name="fas fa-times" /></button></td>
          </tr>); })}
          {!splits.length && <tr><td colSpan={7} className="px-2 py-2 text-center text-[#8d95a7]">Add at least one supplier.</td></tr>}</tbody></table>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Label htmlFor="addSup" className="mb-0">Suppliers</Label>
        <Select id="addSup" value={add} onChange={(e) => setAdd(e.target.value)} disabled={!left.length} className="max-w-[240px]"><option value="">Choose a supplier</option>{left.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</Select>
        <Button type="button" variant="light" size="sm" disabled={!add} onClick={() => { setSplits([...splits, { sup: Number(add), pct: 0, priority: splits.length + 1, cap: null }]); setAdd(""); }}>Add</Button>
        <span className={`ml-auto text-[11px] ${err ? "text-[#a3262f]" : "text-[#1e7b34]"}`}>{err || "Split is valid"}</span>
      </div>
      <div className="mt-2"><SplitBar items={sh} /></div>
      {method === "performance" && (
        <div className="mt-3 grid gap-3 rounded-md bg-[#f7f9fc] p-3 sm:grid-cols-6">
          {n("Conversion weight %", perf.conv, (v) => setPerf({ ...perf, conv: Math.max(0, Math.min(100, v ?? 0)) }), undefined, "wConv")}
          <div><Label htmlFor="wQuality">Quality weight %</Label><Input id="wQuality" value={100 - perf.conv} disabled /></div>
          {n("History window", perf.window, (v) => setPerf({ ...perf, window: v ?? 30 }), "days", "wWindow")}
          {n("Min starts", perf.min, (v) => setPerf({ ...perf, min: v ?? 0 }), undefined, "wMin")}
          {n("Floor per supplier", perf.floor, (v) => setPerf({ ...perf, floor: v ?? 0 }), "%", "wFloor")}
          {n("Ceiling per supplier", perf.ceil, (v) => setPerf({ ...perf, ceil: v ?? 100 }), "%", "wCeil")}
          <p className="text-[11px] text-[#8d95a7] sm:col-span-6">Suppliers with fewer starts than the minimum in the window get the floor share until they have enough history.</p>
        </div>
      )}
      <div className="grid gap-x-6 sm:grid-cols-2">
        <div>
          <div className={sec}>Commercial Guardrails</div>
          <div className="grid gap-3 sm:grid-cols-2">
            {n("Minimum Margin", com.margin, (v) => setCom({ ...com, margin: v ?? 0 }), "%", "pMargin")}
            {n("Max Supplier CPI", com.maxCpi, (v) => setCom({ ...com, maxCpi: v ?? 100 }), "% of client CPI", "pMaxCpi")}
            <div className="sm:col-span-2">{n("Daily Cost Threshold ($)", com.cost, (v) => setCom({ ...com, cost: v }), undefined, "pCost")}<p className="mt-1 text-[11px] text-[#8d95a7]">Alert when a survey&apos;s supplier cost passes this in a day.</p></div>
          </div>
        </div>
        <div>
          <div className={sec}>Pacing</div>
          <div className="grid gap-3">
            <div><Label htmlFor="pPace">Delivery</Label><Select id="pPace" value={pace.mode} onChange={(e) => setPace({ ...pace, mode: e.target.value })}>{PACE_OPTIONS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></div>
            {n("Hourly Cap per Survey", pace.hourly, (v) => setPace({ ...pace, hourly: v }), undefined, "pHourly")}
            <Switch label="Pace each supplier separately" checked={pace.supplier} onChange={(e) => setPace({ ...pace, supplier: e.target.checked })} />
          </div>
        </div>
      </div>
      <div className={sec}>Scope &amp; Schedule <span className="normal-case tracking-normal">empty scope = all clients and markets</span></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><Label>Clients</Label><Select2 name="pClients" multiple options={opts.clients} placeholder="All clients" defaultValue={scope.clients.map(String)} onChange={(v) => setScope({ ...scope, clients: v.map(Number) })} /></div>
        <div><Label>Markets</Label><Select2 name="pCountries" multiple options={opts.countries.map((c) => ({ value: c, label: c }))} placeholder="All markets" defaultValue={scope.countries} onChange={(v) => setScope({ ...scope, countries: v })} /></div>
      </div>
      <div className="mt-3 grid items-end gap-3 sm:grid-cols-3">
        <div><Label htmlFor="pStart">Start Date</Label><Input id="pStart" type="date" value={start} onChange={(e) => setStart(e.target.value)} /></div>
        <div><Label htmlFor="pEnd">End Date</Label><Input id="pEnd" type="date" value={end} onChange={(e) => setEnd(e.target.value)} className={badDates ? "border-[#dc3545]" : ""} />
          {badDates && <p className="mt-1 text-[11px] text-[#dc3545]">End date must be on or after the start date.</p>}</div>
        <Switch label="Policy is on" checked={active} disabled={!!p?.isDefault && !copy} onChange={(e) => setActive(e.target.checked)} className="mb-2" />
      </div>
      <div className="mt-3"><Label htmlFor="pNote">Change Note *</Label><Textarea id="pNote" rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} className={tried && !note.trim() ? "border-[#dc3545]" : ""} />
        {tried && !note.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Add a short note for the routing history.</p>}</div>
    </Modal>
  );
}
