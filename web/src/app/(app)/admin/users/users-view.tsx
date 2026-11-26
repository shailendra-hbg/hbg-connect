"use client";

/* users.php: summary cards, User Directory (filters, bulk Add Role / Certify Access / Deactivate, CSV), the User
   modal (Profile · Roles · Data Access · Security & Activity), and the Deactivate and Add Role modals. */

import { Fragment, useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { RowMenu } from "@/components/row-menu";
import { StatCard } from "@/components/stat-card";
import { ClientPagination, usePaged } from "@/components/client-pagination";
import {
  DEACTIVATE_REASONS, DEPARTMENTS, INVITE_DAYS, LOCK_AFTER, REVIEW_WARN, USER_FINANCE, liveGrant, userErrors, type RoleGrant, type Scope, type UserForm,
} from "@/config/users";
import { useFormSubmit } from "@/lib/use-form-submit";
import { cn } from "@/lib/utils";
import { addRoleBulk, certifyBulk, deactivateUsers, saveUser, userAction } from "./actions";

type U = UserForm & { id: number; status: string; failed: number; last: string | null; created: string; invited: string | null; review: string; note: string; pwd: string | null };
type Role = { id: number; name: string; status: string; finance: string; privileged: boolean };
type Opt = { id: number; name: string };
type Log = { userId: number; at: string; by: string; text: string };
type Can = { create: boolean; edit: boolean; deactivate: boolean; administer: boolean };
type SaveResult = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; id?: number; warning?: string };

const DAY = 86_400_000;
const STATUS_TONE: Record<string, string> = { active: "live", invited: "testing", locked: "closed", inactive: "archived" };
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const day = (s: string) => new Date(`${s}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const authLabel = (u: Pick<U, "auth" | "mfa">) => (u.auth === "SSO" ? "single sign-on" : `password ${u.mfa ? "with" : "without"} MFA`);
const scopeText = (s: Scope, all: string, plural: string, opts: Opt[]) => (s === "*" ? all : s.length === 1 ? opts.find((o) => o.id === s[0])?.name ?? `1 ${plural}` : s.length ? `${s.length} ${plural}` : `No ${plural}`);
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const label = "mb-1.5 block text-[12px] font-semibold text-heading";
const err = (m?: string) => m && <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{m}</p>;

export function UsersView({ users, roles, clients, suppliers, projects, logs, alerts, meId, today, can, initial }: {
  users: U[]; roles: Role[]; clients: Opt[]; suppliers: Opt[]; projects: Opt[]; logs: Log[]; alerts: { id: number; title: string; ownerId: number | null }[];
  meId: number; today: string; can: Can; initial: { role: string; id: number | null };
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("");
  const [role, setRole] = useState(initial.role);
  const [status, setStatus] = useState("current");
  const [auth, setAuth] = useState("");
  const [sel, setSel] = useState<number[]>([]);
  const [editing, setEditing] = useState<U | "new" | null>(() => users.find((u) => u.id === initial.id) ?? null);
  const [deact, setDeact] = useState<number[] | null>(null);
  const [addRole, setAddRole] = useState(false);

  const todayMs = new Date(`${today}T00:00:00`).getTime();
  const live = (u: U) => u.roles.filter((g) => liveGrant(g, today));
  const roleName = (id: number) => roles.find((r) => r.id === id)?.name;
  const reviewDue = (u: U) => u.status !== "inactive" && u.status !== "invited" && !!u.review && (new Date(`${u.review}T00:00:00`).getTime() - todayMs) / DAY <= REVIEW_WARN;
  const current = users.filter((u) => u.status !== "inactive");
  const term = q.trim().toLowerCase();
  const filtered = users.filter((u) =>
    (!dept || u.department === dept) && (!role || u.roles.some((g) => String(g.roleId) === role)) &&
    (status === "current" ? u.status !== "inactive" : status === "review" ? reviewDue(u) : status === "all" ? true : u.status === status) &&
    (!auth || (auth === "SSO" ? u.auth === "SSO" : u.auth === "Password" && (auth === "mfa") === u.mfa)) &&
    (!term || `${u.name} ${u.email} ${u.team} ${u.department} ${live(u).map((g) => roleName(g.roleId)).join(" ")}`.toLowerCase().includes(term)));
  const paged = usePaged(filtered, 10);
  const on = <T,>(set: (v: T) => void) => (v: T) => { set(v); paged.setPage(1); };
  const refresh = () => { setSel([]); router.refresh(); };

  const bulkCertify = async () => {
    const r = await certifyBulk(sel);
    if (r.error) toast.error(r.error); else { toast.success(`Access certified for ${r.count} user${r.count === 1 ? "" : "s"}.`); refresh(); }
  };
  const csv = () => {
    const cell = (x: unknown) => { const s = String(x ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const rows = [["User ID", "Name", "Email", "Department", "Team", "Manager", "Roles", "Status", "Sign-in", "MFA", "Last Sign-in", "Clients", "Suppliers", "Projects", "Financial Data", "Next Access Review", "Created"],
      ...filtered.map((u) => [u.id, u.name, u.email, u.department, u.team, users.find((m) => m.id === u.managerId)?.name ?? "", u.roles.map((g) => `${roleName(g.roleId)} (${g.from} to ${g.until || "no end"})`).join("; "),
        cap(u.status), u.auth, u.mfa ? "Yes" : "No", u.last ? when(u.last) : "Never", scopeText(u.clients, "All clients", "clients", clients), scopeText(u.suppliers, "All suppliers", "suppliers", suppliers),
        scopeText(u.projects, "All projects", "projects", projects), USER_FINANCE.find(([v]) => v === u.finance)?.[1], u.review, when(u.created)])];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "users.csv" }).click();
    URL.revokeObjectURL(url);
  };

  const pageIds = paged.shown.map((u) => u.id);
  const allOnPage = pageIds.length > 0 && pageIds.every((id) => sel.includes(id));

  return (
    <>
      <div className="mb-4 flex flex-wrap justify-end gap-2">
        <Button type="button" variant="light" size="sm" onClick={csv}><Icon name="fas fa-file-csv" className="mr-1" />CSV</Button>
        <Link href="/admin/roles" className="inline-flex items-center rounded-[7px] border border-[#dce3eb] bg-white px-3 py-1 text-xs text-[#657087] hover:text-primary"><Icon name="fas fa-user-tag" className="mr-1" />Roles &amp; Permissions</Link>
        {can.create && <Button type="button" size="sm" onClick={() => setEditing("new")}><Icon name="fas fa-user-plus" className="mr-1" />Add User</Button>}
      </div>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active Users" value={users.filter((u) => u.status === "active").length} hint={`${users.filter((u) => u.status === "active" && u.auth === "SSO").length} on single sign-on · ${users.filter((u) => u.status === "active" && u.auth === "Password" && !u.mfa).length} without MFA`} hintTone="plain" tone="success" icon={<Icon name="fas fa-user-check" />} />
        <StatCard label="Pending Invites" value={users.filter((u) => u.status === "invited").length} hint={`expire after ${INVITE_DAYS} days`} hintTone="plain" tone="info" icon={<Icon name="fas fa-envelope" />} />
        <StatCard label="Locked Out" value={users.filter((u) => u.status === "locked").length} hint={`after ${LOCK_AFTER} failed sign-ins`} hintTone={users.some((u) => u.status === "locked") ? "danger" : "plain"} tone="danger" icon={<Icon name="fas fa-lock" />} />
        <StatCard label="Access Review Due" value={current.filter(reviewDue).length} hint={`due within ${REVIEW_WARN} days`} hintTone={current.some(reviewDue) ? "yellow" : "plain"} tone="warning" icon={<Icon name="fas fa-clipboard-check" />} />
      </div>

      <Card>
        <CardHeader title="User Directory" description="Everyone with access to HBG Connect, their roles and what data they can see" icon={<Icon name="fas fa-users" />} />
        <div className="flex flex-wrap gap-2 border-b border-black/[.08] p-4">
          <Input placeholder="Search name, email, team or role" aria-label="Search users" className="h-8 max-w-64 text-xs" value={q} onChange={(e) => on(setQ)(e.target.value)} />
          <Select aria-label="Department" className="h-8 w-40 text-xs" value={dept} onChange={(e) => on(setDept)(e.target.value)}><option value="">All Departments</option>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</Select>
          <Select aria-label="Role" className="h-8 w-44 text-xs" value={role} onChange={(e) => on(setRole)(e.target.value)}><option value="">All Roles</option>{roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</Select>
          <Select aria-label="Status" className="h-8 w-48 text-xs" value={status} onChange={(e) => on(setStatus)(e.target.value)}>
            {[["current", "Active, Invited and Locked"], ["active", "Active"], ["invited", "Invited"], ["locked", "Locked"], ["inactive", "Inactive"], ["review", "Access review due"], ["all", "All users"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
          <Select aria-label="Sign-in method" className="h-8 w-44 text-xs" value={auth} onChange={(e) => on(setAuth)(e.target.value)}>
            <option value="">Any Sign-in Method</option><option value="SSO">Single sign-on</option><option value="mfa">Password with MFA</option><option value="nomfa">Password without MFA</option>
          </Select>
        </div>
        {sel.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-black/[.08] bg-[#f7f9fc] px-4 py-2 text-xs">
            <b className="mr-2">{sel.length} selected</b>
            {can.edit && <Button type="button" variant="light" size="sm" onClick={() => setAddRole(true)}><Icon name="fas fa-user-tag" className="mr-1" />Add Role</Button>}
            {can.administer && <Button type="button" variant="light" size="sm" onClick={bulkCertify}><Icon name="fas fa-clipboard-check" className="mr-1" />Certify Access</Button>}
            {can.deactivate && <Button type="button" variant="danger-outline" size="sm" onClick={() => setDeact(sel)}><Icon name="fas fa-user-slash" className="mr-1" />Deactivate</Button>}
            <Button type="button" variant="link" size="sm" onClick={() => setSel([])}>Clear</Button>
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#f7f9fc]"><tr>
              <th className="w-8 px-3 py-2"><input type="checkbox" aria-label="Select all on this page" className="accent-[var(--primary)]" checked={allOnPage} onChange={(e) => setSel(e.target.checked ? [...new Set([...sel, ...pageIds])] : sel.filter((id) => !pageIds.includes(id)))} /></th>
              {["User", "Department", "Roles", "Data Access", "Last Sign-in", "Status", "Actions"].map((h) => <th key={h} className={cn(th, h === "Actions" && "text-right")}>{h}</th>)}
            </tr></thead>
            <tbody>
              {!paged.shown.length && <tr><td colSpan={8} className="px-3 py-6 text-center text-muted">No users match the selected filters.</td></tr>}
              {paged.shown.map((u) => {
                const lr = live(u);
                return (
                  <tr key={u.id} className={cn("border-t border-[#eef1f5] align-top", u.status === "inactive" && "opacity-60")}>
                    <td className="px-3 py-2"><input type="checkbox" aria-label={`Select ${u.name}`} className="accent-[var(--primary)]" checked={sel.includes(u.id)} onChange={(e) => setSel(e.target.checked ? [...sel, u.id] : sel.filter((x) => x !== u.id))} /></td>
                    <td className="px-3 py-2"><button type="button" className="text-left font-semibold text-primary hover:text-gold" onClick={() => setEditing(u)}>{u.name}</button>{u.id === meId && <Badge tone="info" className="ml-1">You</Badge>}<div className="text-[11px] text-[#8d95a7]">{u.email}</div></td>
                    <td className="px-3 py-2">{u.department || "—"}<div className="text-[11px] text-[#8d95a7]">{u.team}</div></td>
                    <td className="px-3 py-2">{lr.length ? lr.map((g) => <div key={g.roleId}>{roleName(g.roleId)}{roles.find((r) => r.id === g.roleId)?.privileged && <Icon name="fas fa-shield-alt" className="ml-1 text-[#9aa3b5]" />}{g.until && <span className="text-[11px] text-[#b7791f]"> until {day(g.until)}</span>}</div>) : <span className="text-muted">No live role</span>}</td>
                    <td className="px-3 py-2 text-[11px]">{scopeText(u.clients, "All clients", "clients", clients)}<div className="text-[#8d95a7]">{scopeText(u.suppliers, "All suppliers", "suppliers", suppliers)} · finance {u.finance === "None" ? "hidden" : u.finance === "View" ? "view" : "full"}</div></td>
                    <td className="whitespace-nowrap px-3 py-2">{u.last ? when(u.last) : "Never"}<div className="text-[11px] text-[#8d95a7]">{authLabel(u)}</div></td>
                    <td className="px-3 py-2"><StatusBadge value={STATUS_TONE[u.status]} label={cap(u.status)} />{reviewDue(u) && <div className="text-[11px] text-[#b7791f]">review {day(u.review)}</div>}{u.note && <div className="text-[11px] text-[#8d95a7]">{u.note}</div>}</td>
                    <td className="px-3 py-2 text-right"><RowMenu items={[]} actions={[
                      { label: "View", icon: "fas fa-eye", onClick: () => setEditing(u) },
                      ...(can.deactivate && u.status !== "inactive" && u.id !== meId ? [{ label: "Deactivate", icon: "fas fa-user-slash", danger: true, onClick: () => setDeact([u.id]) }] : []),
                    ]} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <ClientPagination {...paged} entity="users" />
      </Card>

      {editing && <UserModal user={editing === "new" ? null : editing} users={users} roles={roles} clients={clients} suppliers={suppliers} projects={projects} today={today} meId={meId} can={can}
        logs={logs.filter((l) => editing !== "new" && l.userId === editing.id)} onClose={() => setEditing(null)} onDone={() => { setEditing(null); refresh(); }} onDeactivate={(id) => { setEditing(null); setDeact([id]); }} />}
      {deact && <DeactivateModal list={users.filter((u) => deact.includes(u.id))} alerts={alerts} onClose={() => setDeact(null)} onDone={() => { setDeact(null); refresh(); }} />}
      {addRole && <AddRoleModal ids={sel} roles={roles.filter((r) => r.status === "Active")} today={today} onClose={() => setAddRole(false)} onDone={() => { setAddRole(false); refresh(); }} />}
    </>
  );
}

function ScopeBox({ title, all, value, opts, onChange, error, disabled }: { title: string; all: string; value: Scope; opts: Opt[]; onChange: (s: Scope) => void; error?: string; disabled: boolean }) {
  return (
    <div>
      <div className={label}>{title}</div>
      <label className="mb-1.5 inline-flex items-center gap-1.5 text-xs"><input type="checkbox" className="accent-[var(--primary)]" checked={value === "*"} disabled={disabled} onChange={(e) => onChange(e.target.checked ? "*" : [])} />{all}</label>
      {value !== "*" && (
        <div className="max-h-36 overflow-y-auto rounded-md border border-[#e3e7ee] p-2">
          {opts.map((o) => <label key={o.id} className="flex items-center gap-1.5 py-0.5 text-xs"><input type="checkbox" className="accent-[var(--primary)]" checked={value.includes(o.id)} disabled={disabled} onChange={(e) => onChange(e.target.checked ? [...value, o.id] : value.filter((x) => x !== o.id))} />{o.name}</label>)}
        </div>
      )}
      {err(error)}
    </div>
  );
}

function UserModal({ user, users, roles, clients, suppliers, projects, today, meId, can, logs, onClose, onDone, onDeactivate }: {
  user: U | null; users: U[]; roles: Role[]; clients: Opt[]; suppliers: Opt[]; projects: Opt[]; today: string; meId: number; can: Can; logs: Log[];
  onClose: () => void; onDone: () => void; onDeactivate: (id: number) => void;
}) {
  const isNew = !user;
  const editable = isNew ? can.create : can.edit && user!.status !== "inactive";
  const [tab, setTab] = useState("profile");
  const [f, setF] = useState<UserForm>(() => user ? { name: user.name, email: user.email, department: user.department, team: user.team, managerId: user.managerId, auth: user.auth, mfa: user.mfa, roles: user.roles, clients: user.clients, suppliers: user.suppliers, projects: user.projects, finance: user.finance }
    : { name: "", email: "", department: "Operations", team: "", managerId: null, auth: "SSO", mfa: true, roles: [], clients: [], suppliers: "*", projects: "*", finance: "None" });
  const [busy, setBusy] = useState(false);
  const set = (p: Partial<UserForm>) => setF((x) => ({ ...x, ...p }));
  const onOk = useCallback((s: SaveResult) => { if (s.warning) toast.warning(s.warning); else toast.success(isNew ? "Invite sent." : "User saved."); onDone(); }, [isNew, onDone]);
  const { errors: serverErrors, onSubmit, pending } = useFormSubmit<SaveResult>(saveUser.bind(null, user?.id ?? null), onOk);
  const live = userErrors(f, (id) => roles.find((r) => r.id === id)?.name);
  const errors = { ...serverErrors };
  const toggleRole = (r: Role, on: boolean) => {
    const roles2 = on ? [...f.roles, { roleId: r.id, from: today, until: "" }] : f.roles.filter((g) => g.roleId !== r.id);
    /* a new user's financial data follows their first role's default */
    set({ roles: roles2, ...(on && r.name === "Finance User" ? { finance: "Full" } : isNew && on && roles2.length === 1 ? { finance: r.finance } : {}) });
  };
  const setGrant = (id: number, p: Partial<RoleGrant>) => set({ roles: f.roles.map((g) => (g.roleId === id ? { ...g, ...p } : g)) });
  const act = async (what: Parameters<typeof userAction>[1]) => {
    setBusy(true);
    const r = await userAction(user!.id, what);
    setBusy(false);
    if (r.error) toast.error(r.error); else { toast.success(r.message ?? "Done."); onDone(); }
  };
  const TABS = [["profile", "Profile"], ["roles", `Roles (${f.roles.length})`], ["data", "Data Access"], ...(isNew ? [] : [["security", "Security & Activity"]])];
  const info: [string, string][] = user ? [
    ["Sign-in", authLabel(user)], ["Last sign-in", user.last ? when(user.last) : "Never"], ["Failed sign-ins", `${user.failed} of ${LOCK_AFTER}`],
    ["Password changed", user.auth === "SSO" ? "Managed by SSO" : user.pwd ? when(user.pwd) : "Not set yet"], ["Created", when(user.created)],
    ["Next access review", user.review ? day(user.review) : "—"], ...(user.status === "invited" && user.invited ? [["Invited", when(user.invited)] as [string, string]] : []),
  ] : [];

  return (
    <Modal open size="xl" onClose={onClose}
      title={<span>{isNew ? "Add User" : user!.name}<span className="block text-[11px] font-normal text-[#969daf]">{isNew ? `They get an email invite that is valid for ${INVITE_DAYS} days.` : `USR-${String(user!.id).padStart(4, "0")} · ${cap(user!.status)}${user!.note ? ` · ${user!.note}` : ""}`}</span></span>}
      footer={<>
        {!isNew && can.deactivate && user!.status !== "inactive" && user!.id !== meId && <Button type="button" variant="danger-outline" className="mr-auto" onClick={() => onDeactivate(user!.id)}>Deactivate</Button>}
        {!isNew && can.create && user!.status === "inactive" && <Button type="button" variant="light" className="mr-auto" disabled={busy} onClick={() => act("reactivate")}>Reactivate</Button>}
        {!isNew && can.administer && ["active", "locked"].includes(user!.status) && <Button type="button" variant="light" disabled={busy} onClick={() => act("certify")}><Icon name="fas fa-clipboard-check" className="mr-1" />Certify Access</Button>}
        <Button type="button" variant="light" onClick={onClose}>Cancel</Button>
        {editable && <Button type="submit" form="user-form" disabled={pending}><Icon name="fas fa-save" className="mr-1" />{pending ? "Saving..." : isNew ? "Send Invite" : "Save"}</Button>}
      </>}>
      <div role="tablist" className="mb-3 flex gap-1 border-b border-black/[.125]">
        {TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
          className={cn("-mb-px border-b-2 px-3 py-2 text-xs font-semibold", tab === k ? "border-gold text-primary" : "border-transparent text-[#7b8497] hover:text-primary")}>{l}</button>)}
      </div>
      {Object.keys(live).length > 0 && (f.name || f.email || f.roles.length) && editable && <p className="mb-3 rounded-md bg-[#fff8e8] px-3 py-2 text-[11px] text-[#8a5a00]">{Object.values(live).join(" ")}</p>}

      <form id="user-form" onSubmit={onSubmit} noValidate>
        <input type="hidden" name="payload" value={JSON.stringify(f)} />
        <div hidden={tab !== "profile"} className="grid gap-3 sm:grid-cols-2">
          <div><label htmlFor="u-name" className={label}>Full name</label><Input id="u-name" value={f.name} maxLength={120} disabled={!editable} aria-invalid={!!errors.name} onChange={(e) => set({ name: e.target.value })} />{err(errors.name)}</div>
          <div><label htmlFor="u-email" className={label}>Work email</label><Input id="u-email" type="email" value={f.email} maxLength={190} disabled={!editable} aria-invalid={!!errors.email} onChange={(e) => set({ email: e.target.value })} />{err(errors.email)}</div>
          <div><label htmlFor="u-dept" className={label}>Department</label><Select id="u-dept" value={f.department} disabled={!editable} onChange={(e) => set({ department: e.target.value })}>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</Select></div>
          <div><label htmlFor="u-team" className={label}>Team</label><Input id="u-team" value={f.team} maxLength={60} disabled={!editable} onChange={(e) => set({ team: e.target.value })} /></div>
          <div><label htmlFor="u-mgr" className={label}>Manager</label>
            <Select id="u-mgr" value={f.managerId ?? ""} disabled={!editable} onChange={(e) => set({ managerId: e.target.value ? Number(e.target.value) : null })}>
              <option value="">None</option>{users.filter((m) => m.id !== user?.id && m.status !== "inactive").map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </Select></div>
          <div><label htmlFor="u-auth" className={label}>Sign-in method</label>
            <Select id="u-auth" value={f.auth} disabled={!editable} aria-invalid={!!errors.auth} onChange={(e) => set({ auth: e.target.value as UserForm["auth"] })}>
              <option value="SSO">Single sign-on (Microsoft Entra ID)</option><option value="Password">Email and password</option>
            </Select>
            {err(errors.auth) || <p className="mt-1 text-[11px] text-muted">{f.auth === "SSO" ? "MFA is enforced by Microsoft Entra ID." : `For contractors and users without an HBG account. Locks after ${LOCK_AFTER} failed sign-ins.`}</p>}</div>
          {f.auth === "Password" && <label className="inline-flex items-center gap-2 text-xs sm:col-span-2"><input type="checkbox" className="accent-[var(--primary)]" checked={f.mfa} disabled={!editable} onChange={(e) => set({ mfa: e.target.checked })} />Require multi-factor authentication{err(errors.mfa)}</label>}
        </div>

        <div hidden={tab !== "roles"}>
          <p className="mb-2 text-[11px] text-muted">A user gets every permission of every role ticked here, for the dates given. Leave &quot;Until&quot; empty for no end date. Roles are set up in <Link href="/admin/roles" className="font-semibold text-primary">Roles &amp; Permissions</Link>.</p>
          <table className="w-full text-xs">
            <thead className="bg-[#f7f9fc]"><tr><th className={th}>Role</th><th className={th}>From</th><th className={th}>Until</th></tr></thead>
            <tbody>
              {roles.filter((r) => r.status === "Active" || f.roles.some((g) => g.roleId === r.id)).map((r) => {
                const g = f.roles.find((x) => x.roleId === r.id);
                return (
                  <tr key={r.id} className="border-t border-[#eef1f5]">
                    <td className="px-3 py-1.5"><label className="inline-flex items-center gap-2"><input type="checkbox" className="accent-[var(--primary)]" checked={!!g} disabled={!editable} onChange={(e) => toggleRole(r, e.target.checked)} />{r.name}{r.privileged && <Icon name="fas fa-shield-alt" className="text-[#9aa3b5]" />}{r.status !== "Active" && <span className="text-[11px] text-muted">(inactive)</span>}</label></td>
                    <td className="px-3 py-1.5">{g && <Input type="date" className="h-8 w-36" value={g.from} disabled={!editable} onChange={(e) => setGrant(r.id, { from: e.target.value })} />}</td>
                    <td className="px-3 py-1.5">{g && <Input type="date" className="h-8 w-36" value={g.until} min={g.from} disabled={!editable} onChange={(e) => setGrant(r.id, { until: e.target.value })} />}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {err(errors.roles)}
        </div>

        <div hidden={tab !== "data"} className="grid gap-4 md:grid-cols-2">
          <p className="text-[11px] text-muted md:col-span-2">Roles decide what a user can do. These settings decide which records they can do it on.</p>
          <ScopeBox title="Clients" all="All clients" value={f.clients} opts={clients} onChange={(clients) => set({ clients })} error={errors.clients} disabled={!editable} />
          <ScopeBox title="Suppliers" all="All suppliers" value={f.suppliers} opts={suppliers} onChange={(suppliers) => set({ suppliers })} disabled={!editable} />
          <ScopeBox title="Projects" all="All projects of their clients" value={f.projects} opts={projects} onChange={(projects) => set({ projects })} disabled={!editable} />
          <div><label htmlFor="u-fin" className={label}>Financial data</label>
            <Select id="u-fin" value={f.finance} disabled={!editable} aria-invalid={!!errors.finance} onChange={(e) => set({ finance: e.target.value })}>{USER_FINANCE.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>{err(errors.finance)}</div>
        </div>
      </form>

      {tab === "security" && user && (
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <dl className="grid grid-cols-[140px_1fr] gap-y-1.5 text-xs">{info.map(([k, v]) => <Fragment key={k}><dt className="text-[#7b8497]">{k}</dt><dd>{v}</dd></Fragment>)}</dl>
            {can.administer && <div className="mt-3 flex flex-wrap gap-2">
              {user.auth === "Password" && user.status !== "inactive" && <Button type="button" variant="light" size="sm" disabled={busy} onClick={() => act("reset")}><Icon name="fas fa-key" className="mr-1" />Send Password Reset</Button>}
              {user.status !== "inactive" && <Button type="button" variant="light" size="sm" disabled={busy} onClick={() => act("sessions")}><Icon name="fas fa-sign-out-alt" className="mr-1" />End All Sessions</Button>}
              {user.status === "locked" && <Button type="button" variant="light" size="sm" disabled={busy} onClick={() => act("unlock")}><Icon name="fas fa-lock-open" className="mr-1" />Unlock</Button>}
            </div>}
            {can.create && user.status === "invited" && <Button type="button" variant="light" size="sm" className="mt-2" disabled={busy} onClick={() => act("resend")}><Icon name="fas fa-envelope" className="mr-1" />Resend Invite</Button>}
          </div>
          <div>
            <div className="mb-2 text-[13px] font-semibold text-primary">Activity</div>
            <ul className="max-h-64 space-y-2 overflow-y-auto">
              {!logs.length && <li className="text-xs text-muted">No activity recorded yet.</li>}
              {logs.map((l, i) => <li key={i} className="text-xs"><div>{l.text}</div><div className="text-[11px] text-[#8d95a7]">{when(l.at)} · {l.by}</div></li>)}
            </ul>
          </div>
        </div>
      )}
    </Modal>
  );
}

function DeactivateModal({ list, alerts, onClose, onDone }: { list: U[]; alerts: { id: number; title: string; ownerId: number | null }[]; onClose: () => void; onDone: () => void }) {
  const [reason, setReason] = useState<string>(DEACTIVATE_REASONS[0]);
  const [note, setNote] = useState("");
  const [noteErr, setNoteErr] = useState("");
  const [busy, setBusy] = useState(false);
  const owned = alerts.filter((a) => list.some((u) => u.id === a.ownerId));
  const submit = async () => {
    if ((reason === "Security concern" || reason === "Other") && !note.trim()) { setNoteErr("Add a note for this reason."); return; }
    setBusy(true);
    const r = await deactivateUsers(list.map((u) => u.id), reason, note);
    setBusy(false);
    if (r.error) toast.error(r.error); else { toast.success(`${r.count} user${r.count === 1 ? "" : "s"} deactivated.`); onDone(); }
  };
  return (
    <Modal open centered onClose={onClose} title={<span>Deactivate {list.length === 1 ? list[0].name : `${list.length} users`}</span>}
      footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" variant="danger" disabled={busy} onClick={submit}>Deactivate</Button></>}>
      <p className="mb-3 text-xs">They are signed out straight away and can no longer sign in. Their records, approvals and history stay as they are. Open alerts they own are listed below so you can reassign them in Critical Alerts.</p>
      {owned.length > 0 && <ul className="mb-3 list-disc rounded-md bg-[#fff8e8] px-6 py-2 text-[11px] text-[#8a5a00]">{owned.map((a) => <li key={a.id}>ALT-{String(a.id).padStart(6, "0")} · {a.title}</li>)}</ul>}
      <label htmlFor="d-reason" className={label}>Reason</label>
      <Select id="d-reason" value={reason} onChange={(e) => setReason(e.target.value)}>{DEACTIVATE_REASONS.map((r) => <option key={r}>{r}</option>)}</Select>
      <label htmlFor="d-note" className={cn(label, "mt-3")}>Note</label>
      <Textarea id="d-note" rows={2} maxLength={200} value={note} aria-invalid={!!noteErr} onChange={(e) => setNote(e.target.value)} />{err(noteErr)}
    </Modal>
  );
}

function AddRoleModal({ ids, roles, today, onClose, onDone }: { ids: number[]; roles: Role[]; today: string; onClose: () => void; onDone: () => void }) {
  const [roleId, setRoleId] = useState(roles[0]?.id ?? 0);
  const [from, setFrom] = useState(today);
  const [until, setUntil] = useState("");
  const [busy, setBusy] = useState(false);
  const bad = !!until && until < from;
  const submit = async () => {
    if (bad) return;
    setBusy(true);
    const r = await addRoleBulk(ids, roleId, from, until);
    setBusy(false);
    if (r.error) { toast.error(r.error); return; }
    toast.success(`Role added to ${r.added} user${r.added === 1 ? "" : "s"}${r.skipped?.length ? `. Skipped: ${r.skipped.join(", ")}` : ""}.`);
    onDone();
  };
  return (
    <Modal open centered onClose={onClose} title={`Add Role to ${ids.length} user${ids.length === 1 ? "" : "s"}`}
      footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={busy || bad} onClick={submit}>Add Role</Button></>}>
      <label htmlFor="ar-role" className={label}>Role</label>
      <Select id="ar-role" value={roleId} onChange={(e) => setRoleId(Number(e.target.value))}>{roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</Select>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div><label htmlFor="ar-from" className={label}>From</label><Input id="ar-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
        <div><label htmlFor="ar-until" className={label}>Until</label><Input id="ar-until" type="date" value={until} min={from} aria-invalid={bad} onChange={(e) => setUntil(e.target.value)} />{bad && err("Must be after the start date.")}</div>
      </div>
    </Modal>
  );
}
