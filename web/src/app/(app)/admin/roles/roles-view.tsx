"use client";

/* roles-permissions.php: summary cards, Roles table (search, type / status filters, actions), Permission
   Matrix, Separation of Duties, and the Role modal (Details · Permissions · Users · History). */

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { RowMenu } from "@/components/row-menu";
import { StatCard } from "@/components/stat-card";
import { ClientPagination, usePaged } from "@/components/client-pagination";
import {
  ACTIONS, ADMIN_ROLE, CATALOG, FINANCE_ACCESS, HINTS, PERMS, PRIV_PERMS, REVIEW_DAYS, SOD, VIEWER_ROLE, actionOf, moduleOf, roleErrors,
} from "@/config/permission-catalog";
import { useFormSubmit } from "@/lib/use-form-submit";
import { cn } from "@/lib/utils";
import { saveRole, setRoleStatus } from "./actions";

type Role = {
  id: number; name: string; code: string; description: string; type: "System" | "Custom"; status: "Active" | "Inactive";
  perms: string[]; finance: string; review: number; mfa: boolean; changedAt: string; changedBy: string;
};
type User = { id: number; name: string; email: string; department: string | null; roleId: number; status: string; createdAt: string; roleIds: number[]; grants: { roleId: number; from: string; until: string }[] };
type History = { roleId: number; at: string; by: string; text: string };
type Draft = { id: number | null; name: string; description: string; finance: string; review: number; mfa: boolean; perms: string[]; copiedFrom: string; reason: string };
type SaveResult = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; id?: number };

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const label = "mb-1.5 block text-[12px] font-semibold text-heading";
const Priv = ({ p }: { p: string }) => PRIV_PERMS.includes(p) ? <span title="Privileged"><Icon name="fas fa-shield-alt" className="ml-1 text-[#9aa3b5]" /></span> : null;

function download(rows: unknown[][], name: string) {
  const cell = (x: unknown) => { const s = String(x ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  URL.revokeObjectURL(url);
}

export function RolesView({ roles, users, history, canEdit }: { roles: Role[]; users: User[]; history: History[]; canEdit: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [mod, setMod] = useState("");
  const [privOnly, setPrivOnly] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [tab, setTab] = useState("details");

  const holders = (r: { id: number | null }) => users.filter((u) => r.id != null && u.roleIds.includes(r.id) && u.status !== "inactive");
  const rolesOf = (u: User) => roles.filter((r) => u.roleIds.includes(r.id));
  const activeUsers = users.filter((u) => u.status !== "inactive");
  const permsOfUser = (u: User) => [...new Set(rolesOf(u).filter((r) => r.status === "Active").flatMap((r) => r.perms))];
  const isAdmin = (u: User) => rolesOf(u).some((r) => r.name === ADMIN_ROLE);
  const privUsers = activeUsers.filter((u) => permsOfUser(u).some((p) => PRIV_PERMS.includes(p)));
  const sodHits = ([, , a, b]: (typeof SOD)[number]) => ({
    roles: roles.filter((r) => r.name !== ADMIN_ROLE && r.perms.includes(a) && r.perms.includes(b)),
    users: activeUsers.filter((u) => !isAdmin(u) && permsOfUser(u).includes(a) && permsOfUser(u).includes(b)),
  });
  const sodUsers = new Set(SOD.flatMap((s) => sodHits(s).users.map((u) => u.id))), sodRoles = new Set(SOD.flatMap((s) => sodHits(s).roles.map((r) => r.id)));
  const sys = roles.filter((r) => r.type === "System").length;

  const term = q.trim().toLowerCase();
  const filtered = roles.filter((r) => (!type || r.type === type) && (!status || r.status === status) && (!term || `${r.name} ${r.description} ${r.perms.join(" ")}`.toLowerCase().includes(term)));
  const paged = usePaged(filtered, 10);
  const on = <T,>(set: (v: T) => void) => (v: T) => { set(v); paged.setPage(1); };

  const open = (r: Role | null, startTab = "details", copyOf?: Role) => {
    const src = copyOf ?? r;
    setDraft({ id: r?.id ?? null, name: r?.name ?? (copyOf ? `Copy of ${copyOf.name}` : ""), description: src?.description ?? "", finance: src?.finance ?? "None",
      review: src?.review ?? 90, mfa: src?.mfa ?? false, perms: [...(src?.perms ?? [])], copiedFrom: copyOf?.name ?? "", reason: "" });
    setTab(startTab);
  };
  const toggleStatus = async (r: Role) => {
    const res = await setRoleStatus(r.id, r.status === "Active" ? "Inactive" : "Active");
    if (res.error) { toast.error(res.error); open(r, "users"); return; }
    toast.success(`${r.name} ${r.status === "Active" ? "deactivated" : "activated"}.`);
    setDraft(null); router.refresh();
  };

  const activeRoles = roles.filter((r) => r.status === "Active");
  const matrixRows = CATALOG.filter(([m]) => !mod || m === mod).flatMap(([m, lbl, acts]) => acts.map((a) => ({ p: `${m}.${a}`, lbl }))).filter((x) => !privOnly || PRIV_PERMS.includes(x.p));

  return (
    <>
      <div className="mb-4 flex flex-wrap justify-end gap-2">
        <Button type="button" variant="light" size="sm" onClick={() => download([["Role", "Type", "Status", "Description", "Users", "Permissions", "Default Financial Data", "Review Days", "SSO or MFA Required", "Last Changed", "Changed By"],
          ...roles.map((r) => [r.name, r.type, r.status, r.description, holders(r).length, r.perms.length, FINANCE_ACCESS.find(([v]) => v === r.finance)?.[1], r.review, r.mfa ? "Yes" : "No", when(r.changedAt), r.changedBy])], "roles.csv")}>
          <Icon name="fas fa-file-csv" className="mr-1" />CSV</Button>
        <Link href="/admin/users" className="inline-flex items-center rounded-[7px] border border-[#dce3eb] bg-white px-3 py-1 text-xs text-[#657087] hover:text-primary"><Icon name="fas fa-users" className="mr-1" />Users</Link>
        {canEdit && <Button type="button" size="sm" onClick={() => open(null)}><Icon name="fas fa-plus" className="mr-1" />Create Role</Button>}
      </div>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Roles" value={roles.length} hint={`${sys} system · ${roles.length - sys} custom · ${roles.filter((r) => r.status === "Inactive").length} inactive`} hintTone="plain" tone="primary" icon={<Icon name="fas fa-user-tag" />} />
        <StatCard label="Permissions" value={PERMS.length} hint={`across ${CATALOG.length} modules · ${PRIV_PERMS.length} privileged`} hintTone="plain" tone="info" icon={<Icon name="fas fa-key" />} />
        <StatCard label="Privileged Users" value={privUsers.length} hint={`${privUsers.filter(isAdmin).length} System Administrators · of ${activeUsers.length} users`} hintTone="plain" tone="warning" icon={<Icon name="fas fa-shield-alt" />} />
        <StatCard label="Duty Conflicts" value={sodUsers.size} tone={sodUsers.size || sodRoles.size ? "danger" : "success"} icon={<Icon name="fas fa-balance-scale" />}
          hint={sodUsers.size || sodRoles.size ? `${plural(sodUsers.size, "user")} · ${plural(sodRoles.size, "role")} break a rule` : "no rule broken"} hintTone={sodUsers.size || sodRoles.size ? "danger" : "success"} />
      </div>

      <Card className="mb-4">
        <CardHeader title="Roles" description="Each role is a set of permissions. A user gets every permission of every role they hold." icon={<Icon name="fas fa-user-tag" />} />
        <div className="flex flex-wrap gap-2 border-b border-black/[.08] p-4">
          <Input placeholder="Search roles or permissions" aria-label="Search roles" className="h-8 max-w-72 text-xs" value={q} onChange={(e) => on(setQ)(e.target.value)} />
          <Select aria-label="Role type" className="h-8 w-48 text-xs" value={type} onChange={(e) => on(setType)(e.target.value)}>
            <option value="">System and Custom Roles</option><option value="System">System roles</option><option value="Custom">Custom roles</option>
          </Select>
          <Select aria-label="Status" className="h-8 w-36 text-xs" value={status} onChange={(e) => on(setStatus)(e.target.value)}>
            <option value="">Any Status</option><option>Active</option><option>Inactive</option>
          </Select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#f7f9fc]"><tr>{["Role", "Type", "Users", "Permissions", "Last Changed", "Status", "Actions"].map((h) => <th key={h} className={cn(th, h === "Actions" && "text-right")}>{h}</th>)}</tr></thead>
            <tbody>
              {!paged.shown.length && <tr><td colSpan={7} className="px-3 py-6 text-center text-muted">No roles match the selected filters.</td></tr>}
              {paged.shown.map((r) => {
                const mods = CATALOG.filter(([m]) => r.perms.some((p) => moduleOf(p) === m)).length, priv = r.perms.filter((p) => PRIV_PERMS.includes(p)).length, n = holders(r).length;
                return (
                  <tr key={r.id} className="border-t border-[#eef1f5] align-top">
                    <td className="px-3 py-2"><button type="button" className="text-left font-semibold text-primary hover:text-gold" onClick={() => open(r)}>{r.name}</button><div className="max-w-80 text-[11px] text-[#8d95a7]">{r.description}</div></td>
                    <td className="px-3 py-2">{r.type}<div className="text-[11px] text-[#8d95a7]">{r.type === "System" ? "cannot be renamed" : "made by HBG"}</div></td>
                    <td className="px-3 py-2 text-right">{n ? <Link href={`/admin/users?role=${r.id}`} className="text-primary hover:text-gold">{n}</Link> : 0}</td>
                    <td className="px-3 py-2">{r.perms.length} of {PERMS.length}<div className="text-[11px] text-[#8d95a7]">{mods} modules{priv ? ` · ${priv} privileged` : ""}</div></td>
                    <td className="whitespace-nowrap px-3 py-2">{when(r.changedAt)}<div className="text-[11px] text-[#8d95a7]">{r.changedBy}</div></td>
                    <td className="px-3 py-2"><StatusBadge value={r.status === "Active" ? "live" : "archived"} label={r.status} /><div className="text-[11px] text-[#8d95a7]">{r.mfa ? "SSO or MFA · " : ""}review {r.review} d</div></td>
                    <td className="px-3 py-2 text-right">
                      <RowMenu items={[]} actions={[
                        { label: "View", icon: "fas fa-eye", onClick: () => open(r) },
                        ...(canEdit && r.name !== ADMIN_ROLE ? [{ label: "Edit Permissions", icon: "fas fa-key", onClick: () => open(r, "perms") }] : []),
                        { label: "Users", icon: "fas fa-users", onClick: () => open(r, "users") },
                        ...(canEdit ? [{ label: "Copy", icon: "far fa-copy", onClick: () => open(null, "details", r) }] : []),
                        ...(canEdit && r.name !== ADMIN_ROLE ? [{ label: r.status === "Active" ? "Deactivate" : "Activate", icon: r.status === "Active" ? "fas fa-ban" : "fas fa-check", danger: r.status === "Active", onClick: () => toggleStatus(r) }] : []),
                      ]} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <ClientPagination {...paged} entity="roles" />
      </Card>

      <Card className="mb-4">
        <CardHeader title="Permission Matrix" description={`Active roles: ${activeRoles.map((r) => `${r.code} ${r.name}`).join(", ")}. Select a column or tick to edit that role.`} icon={<Icon name="fas fa-th" />}
          actions={<>
            <Select aria-label="Module" className="h-8 w-48 text-xs" value={mod} onChange={(e) => setMod(e.target.value)}><option value="">All Modules</option>{CATALOG.map(([m, l]) => <option key={m} value={m}>{l}</option>)}</Select>
            <label className="inline-flex items-center gap-1.5 text-xs"><input type="checkbox" className="accent-[var(--primary)]" checked={privOnly} onChange={(e) => setPrivOnly(e.target.checked)} />Privileged only</label>
            <Button type="button" variant="light" size="sm" onClick={() => download([["Permission", "Module", "Privileged", ...roles.map((r) => r.name + (r.status === "Inactive" ? " (inactive)" : ""))],
              ...PERMS.map((p) => [p, CATALOG.find(([m]) => m === moduleOf(p))?.[1], PRIV_PERMS.includes(p) ? "Yes" : "", ...roles.map((r) => (r.perms.includes(p) ? "Yes" : ""))])], "permission-matrix.csv")}><Icon name="fas fa-file-csv" className="mr-1" />CSV</Button>
          </>} />
        <div className="max-h-[480px] overflow-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0 z-10 bg-[#f7f9fc]"><tr><th className={th}>Permission</th>{activeRoles.map((r) => <th key={r.id} className="px-2 py-2 text-center text-[11px] font-semibold"><button type="button" title={r.name} className="text-primary hover:text-gold" onClick={() => open(r, r.name === ADMIN_ROLE ? "details" : "perms")}>{r.code}</button></th>)}</tr></thead>
            <tbody>
              {matrixRows.map(({ p, lbl }) => (
                <tr key={p} className="border-t border-[#eef1f5]">
                  <td className="whitespace-nowrap px-3 py-1.5"><span className="font-mono text-[11px]">{p}</span><Priv p={p} /><span className="ml-2 text-[10px] text-[#8d95a7]">{lbl}{HINTS[p] ? ` · ${HINTS[p]}` : ""}</span></td>
                  {activeRoles.map((r) => (
                    <td key={r.id} className="px-2 py-1.5 text-center">
                      <button type="button" aria-label={`${r.name}: ${p}`} onClick={() => open(r, r.name === ADMIN_ROLE ? "details" : "perms")}>
                        {r.perms.includes(p) ? <Icon name="fas fa-check" className="text-[#28a745]" /> : <span className="text-[#d0d5de]">·</span>}
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <CardHeader title="Separation of Duties" description="Permission pairs one person should not hold together, through one role or several. System Administrators are exempt and reviewed separately." icon={<Icon name="fas fa-balance-scale" />} />
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#f7f9fc]"><tr>{["Rule", "Permissions", "Roles Holding Both", "Users Holding Both"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody>
              {SOD.map((s) => {
                const h = sodHits(s);
                return (
                  <tr key={s[0]} className="border-t border-[#eef1f5] align-top">
                    <td className="px-3 py-2"><div className="font-semibold text-primary">{s[1]}</div><div className="text-[11px] text-[#8d95a7]">{s[0]}</div></td>
                    <td className="px-3 py-2 font-mono text-[11px]">{s[2]}<br />{s[3]}</td>
                    <td className="px-3 py-2">{h.roles.length ? h.roles.map((r, i) => <span key={r.id}>{i > 0 && ", "}<button type="button" className="text-primary hover:text-gold" onClick={() => open(r, "perms")}>{r.name}</button></span>) : <span className="text-muted">None</span>}</td>
                    <td className="px-3 py-2">{h.users.length ? h.users.map((u) => <div key={u.id}><Link href={`/admin/users?id=${u.id}`} className="text-primary hover:text-gold">{u.name}</Link><div className="text-[11px] text-[#8d95a7]">{rolesOf(u).map((r) => r.name).join(", ")}</div></div>) : <span className="text-muted">None</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {draft && <RoleModal draft={draft} setDraft={setDraft} tab={tab} setTab={setTab} role={roles.find((r) => r.id === draft.id) ?? null} roles={roles} canEdit={canEdit}
        holders={holders(draft)} allHolders={users.filter((u) => u.grants.some((g) => g.roleId === draft.id))} history={history.filter((h) => h.roleId === draft.id)}
        onToggle={toggleStatus} onCopy={(r) => open(null, "details", r)} onSaved={() => { setDraft(null); router.refresh(); }} />}
    </>
  );
}

function RoleModal({ draft, setDraft, tab, setTab, role, roles, canEdit, holders, allHolders, history, onToggle, onCopy, onSaved }: {
  draft: Draft; setDraft: (d: Draft | null) => void; tab: string; setTab: (t: string) => void; role: Role | null; roles: Role[]; canEdit: boolean;
  holders: User[]; allHolders: User[]; history: History[]; onToggle: (r: Role) => void; onCopy: (r: Role) => void; onSaved: () => void;
}) {
  const isNew = draft.id == null, sa = role?.name === ADMIN_ROLE, locked = sa || !canEdit;
  const set = (patch: Partial<Draft>) => setDraft({ ...draft, ...patch });
  const permsChanged = !!role && (draft.perms.length !== role.perms.length || draft.perms.some((p) => !role.perms.includes(p)));
  const rules = roleErrors(draft.name.trim(), draft.perms);
  const onOk = useCallback((s: SaveResult) => { toast.success(isNew ? "Role created." : "Role saved."); void s; onSaved(); }, [isNew, onSaved]);
  const { errors, onSubmit, pending } = useFormSubmit<SaveResult>(saveRole.bind(null, draft.id), onOk);
  /* ticking any action also gives View on that module */
  const toggle = (p: string, on: boolean) => {
    let next = on ? [...draft.perms, p] : draft.perms.filter((x) => x !== p);
    const view = `${moduleOf(p)}.View`;
    if (on && PERMS.includes(view)) next.push(view);
    if (!on && actionOf(p) === "View") next = next.filter((x) => moduleOf(x) !== moduleOf(p));
    set({ perms: [...new Set(next)] });
  };
  const TABS = [["details", "Details"], ["perms", `Permissions (${draft.perms.length})`], ...(isNew ? [] : [["users", "Users"], ["history", "History"]])];

  return (
    <Modal open size="xl" onClose={() => setDraft(null)}
      title={<span>{isNew ? "Create Role" : role!.name}<span className="block text-[11px] font-normal text-[#969daf]">
        {isNew ? "A custom role. Assign it to users from the Users page." : `${role!.type} role · ${role!.status} · ${plural(holders.length, "user")} · ${plural(role!.perms.length, "permission")}`}</span></span>}
      footer={<>
        {!isNew && canEdit && !sa && <Button type="button" variant={role!.status === "Active" ? "danger-outline" : "light"} className="mr-auto" onClick={() => onToggle(role!)}>{role!.status === "Active" ? "Deactivate" : "Activate"}</Button>}
        {!isNew && canEdit && <Button type="button" variant="light" onClick={() => onCopy(role!)}><Icon name="far fa-copy" className="mr-1" />Copy</Button>}
        <Button type="button" variant="light" onClick={() => setDraft(null)}>Cancel</Button>
        {!locked && <Button type="submit" form="role-form" disabled={pending}><Icon name="fas fa-save" className="mr-1" />{pending ? "Saving..." : isNew ? "Create Role" : "Save"}</Button>}
      </>}>
      <div role="tablist" className="mb-3 flex gap-1 border-b border-black/[.125]">
        {TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
          className={cn("-mb-px border-b-2 px-3 py-2 text-xs font-semibold", tab === k ? "border-gold text-primary" : "border-transparent text-[#7b8497] hover:text-primary")}>{l}</button>)}
      </div>
      {sa && <p className="mb-3 rounded-md bg-[#edf5ff] px-3 py-2 text-[11px] text-[#1f5fa8]">System Administrator always has every permission, so it cannot be edited here. Changes to who holds it are made on the <Link href="/admin/users" className="font-semibold underline">Users</Link> page.</p>}
      {role?.name === VIEWER_ROLE && <p className="mb-3 rounded-md bg-[#edf5ff] px-3 py-2 text-[11px] text-[#1f5fa8]">Executive Viewer is read-only: it can only hold View and Export permissions.</p>}
      {rules.length > 0 && draft.perms.length > 0 && !sa && <p className="mb-3 rounded-md bg-[#fdecec] px-3 py-2 text-[11px] text-[#c44242]">{rules.join(" ")}</p>}

      <form id="role-form" onSubmit={onSubmit} noValidate>
        <input type="hidden" name="payload" value={JSON.stringify({ name: draft.name, description: draft.description, finance: draft.finance, review: draft.review, mfa: draft.mfa, perms: draft.perms, reason: draft.reason })} />
        <div hidden={tab !== "details"} className="grid gap-3 sm:grid-cols-2">
          <div><label htmlFor="r-name" className={label}>Role name</label>
            <Input id="r-name" value={draft.name} maxLength={64} disabled={locked || role?.type === "System"} aria-invalid={!!errors?.name} onChange={(e) => set({ name: e.target.value })} />
            {errors?.name && <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{errors.name}</p>}</div>
          {isNew && <div><label htmlFor="r-copy" className={label}>Start from</label>
            <Select id="r-copy" value={draft.copiedFrom} onChange={(e) => { const r = roles.find((x) => x.name === e.target.value); set({ copiedFrom: e.target.value, perms: r ? [...r.perms] : [] }); }}>
              <option value="">Nothing (no permissions)</option>{roles.map((r) => <option key={r.id}>{r.name}</option>)}
            </Select></div>}
          <div className="sm:col-span-2"><label htmlFor="r-desc" className={label}>What this role is for</label>
            <Textarea id="r-desc" rows={2} maxLength={255} value={draft.description} disabled={locked} onChange={(e) => set({ description: e.target.value })} /></div>
          <div><label htmlFor="r-fin" className={label}>Default financial data for new users</label>
            <Select id="r-fin" value={draft.finance} disabled={locked} onChange={(e) => set({ finance: e.target.value })}>{FINANCE_ACCESS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></div>
          <div><label htmlFor="r-rev" className={label}>Access review</label>
            <Select id="r-rev" value={draft.review} disabled={locked} onChange={(e) => set({ review: Number(e.target.value) })}>{REVIEW_DAYS.map((d) => <option key={d} value={d}>Every {d} days</option>)}</Select></div>
          <label className="inline-flex items-center gap-2 text-xs sm:col-span-2"><input type="checkbox" className="accent-[var(--primary)]" checked={draft.mfa} disabled={locked} onChange={(e) => set({ mfa: e.target.checked })} />Holders must use SSO or MFA</label>
        </div>

        <div hidden={tab !== "perms"}>
          <p className="mb-2 text-[11px] text-muted">Ticking any action also gives View on that module. <Icon name="fas fa-shield-alt" /> marks privileged permissions. Data access (which clients, suppliers and projects) is set per user.</p>
          <div className="max-h-[50vh] overflow-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-[#f7f9fc]"><tr><th className={th}>Module</th>{ACTIONS.map((a) => <th key={a} className="px-1.5 py-2 text-center text-[10px] font-semibold text-[#7b8497]">{a}</th>)}</tr></thead>
              <tbody>
                {CATALOG.map(([m, lbl, acts]) => (
                  <tr key={m} className="border-t border-[#eef1f5]">
                    <td className="whitespace-nowrap px-3 py-1.5"><b className="text-primary">{lbl}</b><div className="font-mono text-[10px] text-[#8d95a7]">{m}</div></td>
                    {ACTIONS.map((a) => {
                      const p = `${m}.${a}`;
                      return <td key={a} className="px-1.5 py-1.5 text-center">{acts.includes(a) && (
                        <label title={`${p}${HINTS[p] ? `: ${HINTS[p]}` : ""}`} className="inline-flex items-center">
                          <input type="checkbox" aria-label={p} className="accent-[var(--primary)]" checked={draft.perms.includes(p)} disabled={locked} onChange={(e) => toggle(p, e.target.checked)} /><Priv p={p} />
                        </label>)}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {permsChanged && (
            <div className="mt-3"><label htmlFor="r-reason" className={label}>Reason for the change{holders.length ? ` (affects ${plural(holders.length, "user")})` : ""}</label>
              <Textarea id="r-reason" rows={2} maxLength={300} value={draft.reason} aria-invalid={!!errors?.reason} onChange={(e) => set({ reason: e.target.value })} />
              {errors?.reason ? <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{errors.reason}</p> : <p className="mt-1 text-[11px] text-muted">A reason is needed when the change affects users.</p>}</div>
          )}
        </div>
      </form>

      {tab === "users" && (
        <table className="w-full text-xs">
          <thead className="bg-[#f7f9fc]"><tr>{["User", "Department", "From", "Until", "Status"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {!allHolders.length && <tr><td colSpan={5} className="px-3 py-4 text-muted">Nobody holds this role.</td></tr>}
            {allHolders.map((u) => { const g = u.grants.find((x) => x.roleId === draft.id)!; return (
              <tr key={u.id} className="border-t border-[#eef1f5]">
                <td className="px-3 py-2"><Link href={`/admin/users?id=${u.id}`} className="text-primary hover:text-gold">{u.name}</Link><div className="text-[11px] text-[#8d95a7]">{u.email}</div></td>
                <td className="px-3 py-2">{u.department ?? "—"}</td><td className="px-3 py-2">{g.from}</td><td className="px-3 py-2">{g.until || "-"}</td>
                <td className="px-3 py-2"><StatusBadge value={u.status} /></td>
              </tr>
            ); })}
          </tbody>
        </table>
      )}
      {tab === "history" && (
        <ul className="space-y-3">
          {!history.length && <li className="text-xs text-muted">No changes recorded yet.</li>}
          {history.map((h, i) => <li key={i} className="text-xs"><div className="font-semibold text-primary">{h.text}</div><div className="text-[11px] text-[#8d95a7]">{when(h.at)} · {h.by}</div></li>)}
        </ul>
      )}
    </Modal>
  );
}
