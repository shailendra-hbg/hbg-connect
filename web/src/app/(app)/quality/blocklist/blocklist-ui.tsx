"use client";
import { createContext, useContext, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { PagedTable } from "@/components/client-pagination";
import { BL_SKIPS, BL_SOURCES, BL_TYPES, EXPIRY_OPTIONS } from "@/config/blocklist";
import { changeEntries, importEntries, saveEntry, type EntryInput } from "./actions";

export type EntryView = {
  id: number; list: string; type: string; typeName: string; value: string; label: string | null; reason: string; source: string; sourceName: string; scope: string; supplierId: number | null; clientId: number | null; scopeText: string;
  skips: string | null; added: string; addedBy: string; expiresAt: string | null; status: string; expiringSoon: boolean; removedAt: string | null; removedBy: string | null; removalReason: string | null;
  hits: number; prevHits: number; lastHit: string | null; recent: { day: string; hits: number }[]; history: { at: string; by: string; text: string }[];
};
type Opt = { value: string; label: string };
type Opts = { suppliers: Opt[]; clients: Opt[] };
type Act = "remove" | "restore" | "extend";
const Ctx = createContext<{ add: () => void; edit: (e: EntryView) => void; importOpen: () => void; canEdit: boolean }>({ add: () => {}, edit: () => {}, importOpen: () => {}, canEdit: false });
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const STATUS_TONE: Record<string, "success" | "neutral" | "danger"> = { Active: "success", Expired: "neutral", Removed: "danger" };

export function BlocklistProvider({ opts, canEdit, list, children }: { opts: Opts; canEdit: boolean; list: string; children: React.ReactNode }) {
  const [form, setForm] = useState<EntryView | "new" | null>(null);
  const [imp, setImp] = useState(false);
  return (
    <Ctx.Provider value={{ add: () => setForm("new"), edit: (e) => setForm(e), importOpen: () => setImp(true), canEdit }}>
      {children}
      {form && <EntryForm key={form === "new" ? "new" : form.id} e={form === "new" ? null : form} defaultList={list} opts={opts} onClose={() => setForm(null)} />}
      {imp && <ImportDialog opts={opts} onClose={() => setImp(false)} />}
    </Ctx.Provider>
  );
}
export function HeaderButtons() {
  const x = useContext(Ctx);
  if (!x.canEdit) return null;
  return <><Button type="button" variant="light" size="sm" onClick={x.importOpen}><Icon name="fas fa-file-import" className="mr-1" />Bulk Import</Button>
    <Button type="button" size="sm" onClick={x.add}><Icon name="fas fa-plus" className="mr-1" />Add Entry</Button></>;
}

export function EntriesTable({ rows, canEdit, empty }: { rows: EntryView[]; canEdit: boolean; empty: string }) {
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [view, setView] = useState<EntryView | null>(null);
  const [conf, setConf] = useState<{ ids: number[]; act: Act; label: string } | null>(null);
  const x = useContext(Ctx);
  const allOn = rows.length > 0 && rows.every((r) => sel.has(r.id));
  const toggle = (id: number, on: boolean) => { const s = new Set(sel); if (on) s.add(id); else s.delete(id); setSel(s); };
  const ask = (ids: number[], act: Act, label: string) => { setView(null); setConf({ ids, act, label }); };
  return (
    <>
      {canEdit && sel.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-y border-[#e3e8f0] bg-[#f4f6fb] px-4 py-2 text-xs">
          <span className="font-semibold text-primary">{sel.size} selected</span>
          <Button type="button" size="sm" variant="light" onClick={() => ask([...sel], "extend", `${sel.size} entries`)}><Icon name="far fa-calendar-plus" className="mr-1" />Extend 90 Days</Button>
          <Button type="button" size="sm" variant="light" onClick={() => ask([...sel], "remove", `${sel.size} entries`)}><Icon name="far fa-trash-alt" className="mr-1" />Remove</Button>
          <button type="button" className="ml-auto text-[#657087] hover:text-primary" onClick={() => setSel(new Set())}>Clear selection</button>
        </div>
      )}
      <PagedTable colSpan={9} entity="entries" empty={empty}
        head={<thead><tr className="bg-[#f7f9fc]"><th className={`${th} w-8`}>{canEdit && rows.length > 0 && <input type="checkbox" aria-label="Select all entries" checked={allOn} onChange={(e) => setSel(e.target.checked ? new Set(rows.map((r) => r.id)) : new Set())} />}</th>
          {["Entry", "Scope", "Source", "Added", "Expires", "Blocked", "Status", "Actions"].map((c, i) => <th key={c} className={`${th} ${i === 5 ? "text-right" : ""}`}>{c}</th>)}</tr></thead>}
        rows={rows.map((e) => (
          <tr key={e.id} className="text-xs">
            <td className={td}>{canEdit && <input type="checkbox" aria-label={`Select ${e.value}`} checked={sel.has(e.id)} onChange={(x) => toggle(e.id, x.target.checked)} />}</td>
            <td className={`${td} min-w-[200px] whitespace-normal`}><button type="button" onClick={() => setView(e)} className="text-left font-mono text-[11px] font-semibold text-primary hover:text-gold">{e.value}</button>
              <div className={sub}><span className="mr-1 inline-block size-2 rounded-full" style={{ background: BL_TYPES[e.type]?.color }} />{e.typeName}{e.label ? ` • ${e.label}` : ""}</div>
              <div className="mt-0.5 text-[11px] text-[#657087]">{e.reason}</div>{e.list === "allow" && e.skips && <Badge tone="info">Skips: {BL_SKIPS[e.skips]}</Badge>}</td>
            <td className={`${td} whitespace-nowrap`}>{e.scopeText}</td>
            <td className={`${td} whitespace-nowrap`}><Icon name={BL_SOURCES[e.source]?.icon ?? "fas fa-user-edit"} className="mr-1.5 text-[#8d95a7]" />{e.sourceName}</td>
            <td className={`${td} whitespace-nowrap`}>{fmt(e.added)}<div className={sub}>{e.addedBy}</div></td>
            <td className={`${td} whitespace-nowrap`}>{e.expiresAt ? <span className={e.expiringSoon ? "font-semibold text-[#c26a00]" : ""}>{fmt(e.expiresAt)}</span> : <span className={sub}>Never</span>}</td>
            <td className={`${td} text-right`}>{e.hits.toLocaleString("en-US")}<div className={sub}>{e.lastHit ? `last ${new Date(`${e.lastHit}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}` : "no hits"}</div></td>
            <td className={td}><Badge tone={STATUS_TONE[e.status]}>{e.status}</Badge>{e.expiringSoon && <div className="text-[11px] text-[#c26a00]">expires soon</div>}</td>
            <td className={td}><button type="button" onClick={() => setView(e)} className="inline-flex h-[29px] items-center rounded-[5px] border border-[#e1e3e7] px-2.5 text-xs font-semibold text-primary hover:bg-[#f8f9fa]">View</button></td>
          </tr>
        ))} />
      {view && <DetailDialog e={view} canEdit={canEdit} onClose={() => setView(null)} onAct={(act) => ask([view.id], act, view.value)} onEdit={() => { const e = view; setView(null); x.edit(e); }} />}
      {conf && <ConfirmDialog {...conf} onClose={() => setConf(null)} onDone={() => { setConf(null); setSel(new Set()); }} />}
    </>
  );
}

function Reason({ v, set, tried }: { v: string; set: (s: string) => void; tried: boolean }) {
  return <div className="mt-3"><Label htmlFor="bReason">Reason *</Label><Textarea id="bReason" rows={2} maxLength={300} value={v} onChange={(x) => set(x.target.value)} className={tried && !v.trim() ? "border-[#dc3545]" : ""} />
    {tried && !v.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Add a reason.</p>}</div>;
}

function DetailDialog({ e, canEdit, onClose, onAct, onEdit }: { e: EntryView; canEdit: boolean; onClose: () => void; onAct: (a: Act) => void; onEdit: () => void }) {
  const max = Math.max(1, ...e.recent.map((r) => r.hits));
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-ban" />} title={<span className="flex flex-wrap items-center gap-2"><span className="font-mono">{e.value}</span> <Badge tone={STATUS_TONE[e.status]}>{e.status}</Badge></span>}
      footer={<>{canEdit && (e.status === "Active" ? <Button type="button" variant="danger" className="mr-auto" onClick={() => onAct("remove")}>Remove</Button> : <Button type="button" variant="light" className="mr-auto" onClick={() => onAct("restore")}>Restore</Button>)}
        <Button type="button" variant="light" onClick={onClose}>Close</Button>
        {canEdit && <Button type="button" onClick={onEdit}>Edit Entry</Button>}</>}>
      <dl className="grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">{([["List", e.list === "allow" ? "Allowlist" : "Blocklist"], ["Type", `${e.typeName}${e.label ? ` • ${e.label}` : ""}`], ["Scope", e.scopeText], ["Source", e.sourceName], ["Added", `${fmt(e.added)} by ${e.addedBy}`], ["Expires", e.expiresAt ? fmt(e.expiresAt) : "Never"],
        ...(e.list === "allow" && e.skips ? [["Skips", BL_SKIPS[e.skips]]] : []), ...(e.removedAt ? [["Removed", `${fmt(e.removedAt)} by ${e.removedBy ?? "—"}`]] : [])] as [string, string][])
        .map(([k, v]) => <div key={k} className="grid grid-cols-[80px_1fr]"><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></div>)}</dl>
      <p className="mt-2 text-xs text-[#4b5468]">{e.reason}{e.removalReason ? ` • Removed: ${e.removalReason}` : ""}</p>
      <div className="mt-4 text-xs font-semibold text-primary">Recent attempts <span className="font-normal text-[#8d95a7]">(last 14 days)</span></div>
      <div className="mt-2 flex h-16 items-end gap-1">{[...e.recent].reverse().map((r) => <div key={r.day} title={`${r.day}: ${r.hits}`} className="flex-1 rounded-t bg-[#3f4bb0]" style={{ height: `${Math.max(2, (r.hits / max) * 100)}%`, opacity: r.hits ? 1 : 0.15 }} />)}</div>
      <div className="mt-1 flex justify-between text-[10px] text-[#8d95a7]"><span>14 days ago</span><span>today</span></div>
      <div className="mt-4 text-xs font-semibold text-primary">History</div>
      <ul className="mt-1 space-y-1 border-l-2 border-[#eef1f5] pl-3 text-xs">{e.history.map((h, i) => <li key={i}><span className="text-[#4b5468]">{h.text}</span> <span className={sub}>{h.by} • {fmt(h.at)}</span></li>)}</ul>
    </Modal>
  );
}

function ConfirmDialog({ ids, act, label, onClose, onDone }: { ids: number[]; act: Act; label: string; onClose: () => void; onDone: () => void }) {
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const title = { remove: "Remove from the list", restore: "Restore entry", extend: "Extend by 90 days" }[act];
  const go = () => { setTried(true); if (!reason.trim()) return; start(async () => { const r = await changeEntries(ids, act, reason); if (r.error) toast.error(r.error); else { toast.success(r.message); onDone(); router.refresh(); } }); };
  return (
    <Modal open onClose={onClose} title={title} footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" variant={act === "remove" ? "danger" : "primary"} disabled={pending} onClick={go}>Confirm</Button></>}>
      <div className="text-[11px] text-[#8d95a7]">{label}</div>
      <p className="mt-2 text-xs text-[#4b5468]">{act === "remove" ? "The entry stops applying straight away. Its history is kept." : act === "restore" ? "The entry applies again straight away. An expired entry gets 90 more days." : "Each entry's expiry moves 90 days later (from today if it has already expired)."}</p>
      <Reason v={reason} set={setReason} tried={tried} />
    </Modal>
  );
}

function EntryForm({ e, defaultList, opts, onClose }: { e: EntryView | null; defaultList: string; opts: Opts; onClose: () => void }) {
  const [list, setList] = useState<"block" | "allow">((e?.list ?? defaultList) as "block" | "allow");
  const [type, setType] = useState(e?.type ?? "ip"), [value, setValue] = useState(e?.value ?? "");
  const [scope, setScope] = useState<EntryInput["scope"]>((e?.scope ?? "global") as EntryInput["scope"]);
  const [sup, setSup] = useState(e?.supplierId ? String(e.supplierId) : ""), [cl, setCl] = useState(e?.clientId ? String(e.clientId) : "");
  const [skips, setSkips] = useState(e?.skips ?? "all");
  const [expiry, setExpiry] = useState(e?.expiresAt ? "date" : "0"), [date, setDate] = useState(e?.expiresAt ? e.expiresAt.slice(0, 10) : "");
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const T = BL_TYPES[type], badValue = !value.trim() || !T.test(value.trim()), effScope = type === "pid" ? "supplier" : scope;
  const save = () => {
    setTried(true);
    if (badValue || !reason.trim() || (effScope === "supplier" && !sup) || (effScope === "client" && !cl) || (expiry === "date" && !date)) return;
    start(async () => {
      const r = await saveEntry(e?.id ?? null, { list, type, value, scope: effScope, supplierId: sup ? Number(sup) : null, clientId: cl ? Number(cl) : null, skips: list === "allow" ? skips : null, expiry: expiry === "date" ? date : expiry, reason });
      if (r.error) toast.error(r.error); else { toast.success(r.message); onClose(); router.refresh(); }
    });
  };
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-ban" />} title={e ? "Edit Entry" : "Add Entry"}
      footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={pending} onClick={save}>{e ? "Save Entry" : "Add Entry"}</Button></>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><Label htmlFor="fList">List</Label><Select id="fList" value={list} disabled={!!e} onChange={(x) => setList(x.target.value as "block" | "allow")}><option value="block">Block</option><option value="allow">Allow</option></Select></div>
        <div><Label htmlFor="fType">Type *</Label><Select id="fType" value={type} onChange={(x) => setType(x.target.value)}>{Object.entries(BL_TYPES).map(([k, t]) => <option key={k} value={k}>{t.name}</option>)}</Select></div>
        <div className="sm:col-span-2"><Label htmlFor="fValue">Value *</Label><Input id="fValue" value={value} onChange={(x) => setValue(x.target.value)} className={`font-mono ${tried && badValue ? "border-[#dc3545]" : ""}`} />
          <p className={`mt-1 text-[11px] ${tried && badValue ? "text-[#dc3545]" : "text-[#8d95a7]"}`}>{T.help}</p></div>
        <div><Label htmlFor="fScope">Applies to</Label><Select id="fScope" value={effScope} disabled={type === "pid"} onChange={(x) => setScope(x.target.value as EntryInput["scope"])}><option value="global">All suppliers and surveys</option><option value="supplier">One supplier</option><option value="client">One client&apos;s surveys</option></Select></div>
        {effScope === "supplier" && <div><Label htmlFor="fSup">Supplier *</Label><Select id="fSup" value={sup} onChange={(x) => setSup(x.target.value)} className={tried && !sup ? "border-[#dc3545]" : ""}><option value="">Choose a supplier</option>{opts.suppliers.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</Select>
          {tried && !sup && <p className="mt-1 text-[11px] text-[#dc3545]">Choose a supplier.</p>}</div>}
        {effScope === "client" && <div><Label htmlFor="fCl">Client *</Label><Select id="fCl" value={cl} onChange={(x) => setCl(x.target.value)} className={tried && !cl ? "border-[#dc3545]" : ""}><option value="">Choose a client</option>{opts.clients.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</Select>
          {tried && !cl && <p className="mt-1 text-[11px] text-[#dc3545]">Choose a client.</p>}</div>}
        {list === "allow" && <div className="sm:col-span-2"><Label htmlFor="fSkips">Checks to skip</Label><Select id="fSkips" value={skips} onChange={(x) => setSkips(x.target.value)}>{Object.entries(BL_SKIPS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></div>}
        <div><Label htmlFor="fExp">Expires</Label><Select id="fExp" value={expiry} onChange={(x) => setExpiry(x.target.value)}>{EXPIRY_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></div>
        {expiry === "date" && <div><Label htmlFor="fDate">Expiry date *</Label><Input id="fDate" type="date" value={date} onChange={(x) => setDate(x.target.value)} className={tried && !date ? "border-[#dc3545]" : ""} />
          {tried && !date && <p className="mt-1 text-[11px] text-[#dc3545]">Pick a date after today.</p>}</div>}
      </div>
      <Reason v={reason} set={setReason} tried={tried} />
    </Modal>
  );
}

function ImportDialog({ opts, onClose }: { opts: Opts; onClose: () => void }) {
  const [text, setText] = useState(""), [sup, setSup] = useState(""), [expiry, setExpiry] = useState("0");
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const [lines, setLines] = useState<{ value: string; type: string | null; dup: boolean }[] | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const check = () => start(async () => { const r = await importEntries(text, "block", sup ? Number(sup) : null, expiry, reason, true); if (r.error) toast.error(r.error); else setLines(r.lines ?? []); });
  const run = () => { setTried(true); if (!reason.trim() || !text.trim()) return; start(async () => { const r = await importEntries(text, "block", sup ? Number(sup) : null, expiry, reason, false); if (r.error) toast.error(r.error); else { toast.success(r.message); onClose(); router.refresh(); } }); };
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-file-import" />} title="Bulk Import"
      footer={<><Button type="button" variant="light" className="mr-auto" disabled={pending || !text.trim()} onClick={check}>Check List</Button><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={pending} onClick={run}>Import</Button></>}>
      <p className="text-[11px] text-[#8d95a7]">One value per line. The type of each line is detected from its format.</p>
      <div className="mt-2"><Label htmlFor="iVals">Values *</Label><Textarea id="iVals" rows={6} value={text} onChange={(x) => { setText(x.target.value); setLines(null); }} className={`font-mono ${tried && !text.trim() ? "border-[#dc3545]" : ""}`} />
        <p className="mt-1 text-[11px] text-[#8d95a7]">Accepts IP addresses, IP ranges in CIDR form, networks (AS numbers), device fingerprints, email domains and respondent IDs. Supplier PIDs import only when one supplier is chosen.</p></div>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <div><Label htmlFor="iSup">Supplier (for PIDs)</Label><Select id="iSup" value={sup} onChange={(x) => { setSup(x.target.value); setLines(null); }}><option value="">All suppliers and surveys</option>{opts.suppliers.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</Select></div>
        <div><Label htmlFor="iExp">Expires</Label><Select id="iExp" value={expiry} onChange={(x) => setExpiry(x.target.value)}>{EXPIRY_OPTIONS.filter(([v]) => ["0", "30", "90", "365"].includes(v)).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></div>
      </div>
      {lines && <div className="mt-3 max-h-40 overflow-y-auto rounded-md border border-[#e3e8f0] text-xs">{lines.map((l) => (
        <div key={l.value} className="flex justify-between border-b border-[#eef1f5] px-2 py-1 last:border-0"><span className="font-mono">{l.value}</span>
          {l.type ? l.dup ? <span className="text-[#8d95a7]">already listed</span> : <span className="text-[#1e7b34]">{BL_TYPES[l.type].name}</span> : <span className="text-[#d9534f]">not recognised</span>}</div>))}
        <div className="bg-[#f7f9fc] px-2 py-1 text-[11px]">{lines.filter((l) => l.type && !l.dup).length} will be imported, {lines.filter((l) => !l.type || l.dup).length} skipped</div></div>}
      <Reason v={reason} set={setReason} tried={tried} />
    </Modal>
  );
}
