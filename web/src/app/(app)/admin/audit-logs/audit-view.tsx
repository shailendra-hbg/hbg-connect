"use client";

/* audit-logs.php: summary cards (events, sensitive changes, failed sign-ins, log integrity), the Audit Trail
   (period, category, entity type, actor and sign-in filters, CSV) and the Audit Entry modal with related entries. */

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Card, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { StatCard } from "@/components/stat-card";
import { ClientPagination, usePaged } from "@/components/client-pagination";
import { AUDIT_CATEGORIES, AUDIT_PERIODS, ENTITY_LABEL, SIGNIN_ACTIONS, entityHref } from "@/config/audit";
import { cn } from "@/lib/utils";
import { verifyLog } from "./actions";

type Row = {
  id: number; at: string; who: string; system: boolean; category: string; sensitive: boolean; entityType: string; entityId: number | null; entityName: string;
  action: string; summary: string; previous: string | null; next: string | null; reason: string; ip: string; hash: string; prevHash: string;
};
type Chain = { ok: boolean; checked: number; last: string; brokenAt?: number };

const DAY = 86_400_000;
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" });
const audId = (id: number) => `AUD-${String(id).padStart(6, "0")}`;
const label = (t: string) => ENTITY_LABEL[t] ?? t[0].toUpperCase() + t.slice(1);
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

export function AuditView({ rows, chain: initialChain, today, canExport, initialEntity }: { rows: Row[]; chain: Chain; today: number; canExport: boolean; initialEntity: string }) {
  const [period, setPeriod] = useState(30);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [etype, setEtype] = useState("");
  const [who, setWho] = useState("");
  const [signin, setSignin] = useState("hide");
  const [entity, setEntity] = useState(initialEntity); // "type:id" from All Entries for This Entity
  const [open, setOpen] = useState<Row | null>(null);
  const [chain, setChain] = useState(initialChain);
  const [busy, setBusy] = useState(false);

  const inPeriod = (r: Row) => new Date(r.at).getTime() >= today - (period - 1) * DAY;
  const isSignin = (r: Row) => SIGNIN_ACTIONS.includes(r.action);
  const term = q.trim().toLowerCase();
  const filtered = rows.filter((r) => inPeriod(r) &&
    (!entity || `${r.entityType}:${r.entityId}` === entity) &&
    (cat === "sensitive" ? r.sensitive : !cat || r.category === cat) && (!etype || r.entityType === etype) &&
    (who === "system" ? r.system : !who || r.who === who) &&
    (entity || (signin === "hide" ? !isSignin(r) : signin === "only" ? isSignin(r) : true)) &&
    (!term || `${r.summary} ${r.who} ${r.entityName} ${r.previous ?? ""} ${r.next ?? ""} ${audId(r.id)}`.toLowerCase().includes(term)));
  const paged = usePaged(filtered, 10);
  const on = <T,>(set: (v: T) => void) => (v: T) => { set(v); paged.setPage(1); };

  const list = rows.filter(inPeriod);
  const sens = list.filter((r) => r.sensitive), noReason = sens.filter((r) => !r.reason).length;
  const failed = list.filter((r) => r.action === "login_failed" || r.action === "locked");
  const people = [...new Set(rows.filter((r) => !r.system).map((r) => r.who))].sort();
  const etypes = [...new Set(rows.map((r) => r.entityType))].sort();

  const verify = async () => {
    setBusy(true);
    const r = await verifyLog();
    setBusy(false);
    if (r.error) { toast.error(r.error); return; }
    setChain(r);
    if (r.ok) toast.success(`Log intact: ${r.checked.toLocaleString()} entries checked.`); else toast.error(`Chain broken at ${audId(r.brokenAt!)}.`);
  };
  const csv = () => {
    const cell = (x: unknown) => { const s = String(x ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const out = [["Entry ID", "When", "Who", "Category", "Entity Type", "Entity ID", "Entity", "Change", "Previous Value", "New Value", "Reason", "IP Address", "Hash"],
      ...filtered.map((r) => [audId(r.id), when(r.at), r.who, r.category, label(r.entityType), r.entityId ?? "", r.entityName, r.summary, r.previous ?? "", r.next ?? "", r.reason, r.ip, r.hash])];
    const url = URL.createObjectURL(new Blob([out.map((l) => l.map(cell).join(",")).join("\n")], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "audit-log.csv" }).click();
    URL.revokeObjectURL(url);
  };
  const related = open ? rows.filter((r) => r.id !== open.id && r.entityType === open.entityType && r.entityId === open.entityId && open.entityId != null).slice(0, 5) : [];

  return (
    <>
      <div className="mb-4 flex flex-wrap justify-end gap-2">
        {canExport && <Button type="button" variant="light" size="sm" onClick={csv}><Icon name="fas fa-file-csv" className="mr-1" />CSV</Button>}
        <Link href="/admin/settings" className="inline-flex items-center rounded-[7px] border border-[#dce3eb] bg-white px-3 py-1 text-xs text-[#657087] hover:text-primary"><Icon name="fas fa-sliders-h" className="mr-1" />Settings History</Link>
        <Button type="button" size="sm" disabled={busy} onClick={verify}><Icon name={cn("fas fa-shield-alt", busy && "fa-spin")} className="mr-1" />Verify Log</Button>
      </div>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Events Recorded" value={list.length.toLocaleString()} hint={`${plural(list.filter((r) => !isSignin(r)).length, "change")} · ${plural(list.filter(isSignin).length, "sign-in")}`} hintTone="plain" tone="primary" icon={<Icon name="fas fa-list" />} />
        <StatCard label="Sensitive Changes" value={sens.length} hint={noReason ? `${noReason} without a reason` : "every one has a reason"} hintTone={noReason ? "yellow" : "success"} tone="warning" icon={<Icon name="fas fa-exclamation-triangle" />} />
        <StatCard label="Failed Sign-ins" value={failed.filter((r) => r.action === "login_failed").length} tone="danger" icon={<Icon name="fas fa-user-lock" />} hintTone="plain"
          hint={`${plural(failed.filter((r) => r.action === "locked").length, "account")} locked${failed.length ? ` · ${[...new Set(failed.map((r) => r.entityName))].join(", ")}` : ""}`} />
        <StatCard label="Log Integrity" value={chain.ok ? "Intact" : "Broken"} tone={chain.ok ? "success" : "danger"} icon={<Icon name="fas fa-link" />} hintTone={chain.ok ? "plain" : "danger"}
          hint={chain.ok ? `${chain.checked.toLocaleString()} entries checked · last ${chain.last.slice(0, 8)}` : `first mismatch at ${audId(chain.brokenAt!)}`} />
      </div>

      <Card>
        <CardHeader title="Audit Trail" icon={<Icon name="fas fa-history" />}
          description={`${entity ? `Entries for ${label(entity.split(":")[0])} ${rows.find((r) => `${r.entityType}:${r.entityId}` === entity)?.entityName ?? ""}` : period === 1 ? "Today" : `Last ${period} days`}. Who changed what, when, from what to what, and why. Entries cannot be edited or deleted.`}
          actions={<div className="inline-flex rounded-md border border-[#dce3eb]">
            {AUDIT_PERIODS.map(([d, l]) => <button key={d} type="button" aria-pressed={period === d} onClick={() => on(setPeriod)(d)}
              className={cn("px-3 py-1.5 text-xs first:rounded-l-md last:rounded-r-md", period === d ? "bg-primary text-white" : "text-[#657087] hover:bg-[#f7f9fc]")}>{l}</button>)}
          </div>} />
        <div className="flex flex-wrap gap-2 border-b border-black/[.08] p-4">
          <Input placeholder="Search change, user, entity or entry ID" aria-label="Search audit log" className="h-8 max-w-72 text-xs" value={q} onChange={(e) => on(setQ)(e.target.value)} />
          <Select aria-label="Category" className="h-8 w-52 text-xs" value={cat} onChange={(e) => on(setCat)(e.target.value)}>
            <option value="">All Categories</option><option value="sensitive">Sensitive changes only</option>{AUDIT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </Select>
          <Select aria-label="Entity type" className="h-8 w-40 text-xs" value={etype} onChange={(e) => on(setEtype)(e.target.value)}><option value="">All Entity Types</option>{etypes.map((t) => <option key={t} value={t}>{label(t)}</option>)}</Select>
          <Select aria-label="Who" className="h-8 w-40 text-xs" value={who} onChange={(e) => on(setWho)(e.target.value)}><option value="">Everyone</option><option value="system">System only</option>{people.map((p) => <option key={p}>{p}</option>)}</Select>
          <Select aria-label="Sign-ins" className="h-8 w-44 text-xs" value={signin} onChange={(e) => on(setSignin)(e.target.value)}><option value="hide">Hide routine sign-ins</option><option value="include">Include sign-ins</option><option value="only">Sign-ins only</option></Select>
          {entity && <Button type="button" variant="link" size="sm" onClick={() => on(setEntity)("")}>Show all entities</Button>}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#f7f9fc]"><tr>{["When", "Who", "Category", "Entity", "Change", "Reason", "Actions"].map((h) => <th key={h} className={cn(th, h === "Actions" && "text-right")}>{h}</th>)}</tr></thead>
            <tbody>
              {!paged.shown.length && <tr><td colSpan={7} className="px-3 py-6 text-center text-muted">No entries match the selected filters.</td></tr>}
              {paged.shown.map((r) => (
                <tr key={r.id} className="border-t border-[#eef1f5] align-top">
                  <td className="whitespace-nowrap px-3 py-2">{when(r.at)}<div className="font-mono text-[10px] text-[#8d95a7]">{audId(r.id)}</div></td>
                  <td className="whitespace-nowrap px-3 py-2"><Icon name={r.system ? "fas fa-cog" : "fas fa-user"} className="mr-1 text-[#788196]" />{r.who}<div className="text-[11px] text-[#8d95a7]">{r.ip || "—"}</div></td>
                  <td className="px-3 py-2"><StatusBadge value={r.sensitive ? "paused" : "archived"} label={r.category} /></td>
                  <td className="px-3 py-2">{label(r.entityType)}<div className="max-w-40 truncate text-[11px] text-[#8d95a7]" title={r.entityName}>{r.entityName}</div></td>
                  <td className="max-w-96 px-3 py-2"><div className="font-semibold text-primary">{r.summary.replace(/\.?\s*Reason:.*$/i, "")}</div>
                    {(r.previous || r.next) && <div className="mt-0.5 break-words text-[11px]"><del className="text-[#c44242]">{r.previous ?? "—"}</del> → <ins className="text-[#17815b] no-underline">{r.next ?? "—"}</ins></div>}</td>
                  <td className="max-w-48 px-3 py-2 text-[11px] text-[#657087]">{r.reason || "—"}</td>
                  <td className="px-3 py-2 text-right"><button type="button" title="View entry" aria-label="View entry" onClick={() => setOpen(r)} className="grid size-[29px] place-items-center rounded-[5px] border border-[#e1e3e7] text-primary hover:bg-[#f8f9fa]"><Icon name="far fa-eye" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ClientPagination {...paged} entity="entries" />
      </Card>

      {open && (
        <Modal open size="lg" onClose={() => setOpen(null)} title={<span>Audit Entry<span className="block text-[11px] font-normal text-[#969daf]">{audId(open.id)} · {when(open.at)}</span></span>}
          footer={<>
            {open.entityId != null && <Button type="button" variant="light" className="mr-auto" onClick={() => { on(setEntity)(`${open.entityType}:${open.entityId}`); setOpen(null); }}>All Entries for This Entity</Button>}
            {entityHref(open.entityType, open.entityId) && <Link href={entityHref(open.entityType, open.entityId)!} className="inline-flex items-center rounded-[7px] border border-[#dce3eb] bg-white px-3 py-1.5 text-xs text-[#657087] hover:text-primary"><Icon name="fas fa-external-link-alt" className="mr-1" />Open</Link>}
            <Button type="button" onClick={() => setOpen(null)}>Close</Button>
          </>}>
          <dl className="grid grid-cols-[130px_1fr] gap-x-3 gap-y-2 text-xs">
            <dt className="text-[#7b8497]">Who</dt><dd>{open.who} <span className="text-[#8d95a7]">({open.system ? "System" : "User"}) · {open.ip || "no IP recorded"}</span></dd>
            <dt className="text-[#7b8497]">Category</dt><dd>{open.category}{open.sensitive && <span className="ml-1 text-[#b7791f]">(sensitive)</span>}</dd>
            <dt className="text-[#7b8497]">Entity</dt><dd>{label(open.entityType)} · {open.entityName}{open.entityId != null && <span className="text-[#8d95a7]"> (#{open.entityId})</span>}</dd>
            <dt className="text-[#7b8497]">Change</dt><dd>{open.summary}</dd>
            <dt className="text-[#7b8497]">Reason</dt><dd>{open.reason || <span className="text-muted">No reason given</span>}</dd>
            <dt className="text-[#7b8497]">Hash</dt><dd className="font-mono text-[11px]">{open.hash} <span className="text-[#8d95a7]">after {open.prevHash}</span></dd>
          </dl>
          {(open.previous || open.next) && (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-md bg-[#fdecec] p-3 text-xs"><div className="mb-1 text-[11px] font-semibold text-[#c44242]">Previous value</div><div className="break-words">{open.previous ?? "—"}</div></div>
              <div className="rounded-md bg-[#e9f8f1] p-3 text-xs"><div className="mb-1 text-[11px] font-semibold text-[#17815b]">New value</div><div className="break-words">{open.next ?? "—"}</div></div>
            </div>
          )}
          <div className="mt-4">
            <div className="mb-1.5 text-[13px] font-semibold text-primary">Related entries</div>
            {related.length ? <ul className="space-y-1.5">{related.map((r) => <li key={r.id} className="text-xs"><button type="button" className="text-left text-primary hover:text-gold" onClick={() => setOpen(r)}>{audId(r.id)}</button> · {r.summary}<span className="text-[11px] text-[#8d95a7]"> · {when(r.at)} · {r.who}</span></li>)}</ul>
              : <p className="text-xs text-muted">No other entries for this entity.</p>}
          </div>
        </Modal>
      )}
    </>
  );
}
