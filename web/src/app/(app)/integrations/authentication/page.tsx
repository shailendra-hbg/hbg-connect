import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { fmt } from "@/lib/utils";
import { loadAuthentication } from "@/lib/authentication";
import { AUTH_METHODS, AUTH_RANGES, CRED_STATUSES } from "@/config/authentication";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { LineChartBox } from "@/components/charts";
import { PagedTable } from "@/components/client-pagination";
import { CredentialButton, IpRuleButton, RotationButton } from "./auth-dialogs";

export const metadata: Metadata = { title: "Authentication" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2";
const head = (cols: string[]) => <thead><tr className="bg-[#f7f9fc]">{cols.map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>;
const day = (d: string | null) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }) : "—");
const CRED_TONE: Record<string, "success" | "warning" | "danger" | "neutral"> = { Active: "success", "Expiring Soon": "warning", Expired: "danger", Revoked: "neutral" };
const IP_TONE: Record<string, "success" | "warning" | "danger" | "neutral"> = { active: "success", pending: "warning", rejected: "danger", disabled: "neutral" };

/* authentication.php: API Authentication & Credential Management */
export default async function Authentication({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("integrations");
  const sp = flat(await searchParams);
  const d = await loadAuthentication(sp);
  const k = d.kpi;
  const can = (p: string) => canDo(user.permissions, p);
  const credEdit = can("API.Credential.Edit"), ipEdit = can("API.Integration.Edit");
  const qs = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]);

  return (
    <>
      <PageHeader title="Authentication" crumbs={[{ label: "API Integrations", href: "/integrations" }, { label: "Authentication" }]} />
      <Card className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <div className="flex items-center gap-2 text-[16px] font-semibold text-primary">API Authentication &amp; Credential Management <StatusBadge value="live" label="Secure References" /></div>
            <p className="text-[11px] text-[#969daf]">Authentication Methods • Credential Lifecycle • Rotation • IP Whitelisting • Audit</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={`/integrations/authentication?${qs}`} variant="light" size="sm"><Icon name="fas fa-sync-alt" className="mr-1" />Refresh</ButtonLink>
            <ButtonLink href={`/api/export/authentication?${qs}`} variant="light" size="sm" prefetch={false}><Icon name="fas fa-download" className="mr-1" />Export</ButtonLink>
            {credEdit && <CredentialButton integrations={d.integrations} owners={d.owners} />}
          </div>
        </div>
        <FilterBar search="Search credentials..." filters={[
          { name: "id", label: "All Integrations", options: d.integrations.map((i) => ({ value: String(i.id), label: i.name })) },
          { name: "auth", label: "All Types", options: AUTH_METHODS.map((m) => ({ value: m, label: m })) },
          { name: "env", label: "All Environments", options: [{ value: "production", label: "Production" }, { value: "sandbox", label: "Sandbox" }] },
          { name: "cstatus", label: "All Statuses", options: CRED_STATUSES.map((s) => ({ value: s, label: s })) },
          { name: "range", label: "Last 30 Days", placeholder: "Last 30 Days", options: AUTH_RANGES.filter((r) => r.value !== "30") },
        ]} />
      </Card>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Credential References" value={k.total} hint="Production & sandbox" hintTone="plain" icon={<Icon name="fas fa-key" />} />
        <StatCard label="Active Credentials" value={k.active} hint="Currently valid references" hintTone="green" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Expiring Soon" value={k.expiring} hint="Within next 30 days" hintTone={k.expiring ? "red" : "plain"} tone="warning" icon={<Icon name="far fa-calendar-times" />} />
        <StatCard label="Authentication Failures" value={fmt.num(k.failures)} hint="Selected reporting period" hintTone={k.failures ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-user-lock" />} />
      </div>

      <div className="mb-4 rounded-md border border-[#f1d9a5] bg-[#fff8e6] p-3 text-xs text-[#7a5d12]">
        <div className="mb-0.5 font-semibold"><Icon name="fas fa-shield-alt" className="mr-1" />Credential Security Policy</div>
        This interface manages credential references and lifecycle metadata only. Actual API keys, OAuth client secrets, passwords, bearer tokens, signing salts and private keys must remain in approved secret-management infrastructure. Production credential actions require appropriate role permissions and audit logging.
      </div>

      <Card className="mb-4">
        <CardHeader title="Credential Reference Directory" description="Credential metadata, validity and rotation schedule" icon={<Icon name="fas fa-id-card" />}
          actions={<span className="text-[11px] text-[#8d95a7]"><Icon name="fas fa-eye-slash" className="mr-1" />Secret values are never displayed</span>} />
        <PagedTable colSpan={11} entity="credentials" empty="No matching credential references found"
          head={head(["Credential Reference", "Integration", "Authentication", "Environment", "Created", "Expiry", "Last Rotation", "Next Rotation", "Status", "Owner", "Action"])}
          rows={d.credentials.map((r) => (
            <tr key={r.id} className="text-xs">
              <td className={td}><div className="font-mono text-[11px] font-semibold text-primary">{r.ref}</div><div>{r.label}</div><div className="max-w-60 truncate font-mono text-[10px] text-[#8d95a7]" title={r.secretRef}>{r.secretRef}</div></td>
              <td className={td}><div>{r.integration}</div><div className="text-[11px] text-[#8d95a7]">{r.code}</div></td>
              <td className={td}>{r.authType}</td><td className={`${td} capitalize`}>{r.environment}</td>
              <td className={`${td} whitespace-nowrap`}>{day(r.createdOn)}</td><td className={`${td} whitespace-nowrap`}>{day(r.expiresOn)}</td>
              <td className={`${td} whitespace-nowrap`}>{day(r.lastRotatedOn)}<div className="text-[10px] text-[#8d95a7]">Version {r.version}</div></td>
              <td className={`${td} whitespace-nowrap`}>{day(r.nextRotationOn)}{r.rotationRequestedAt && <div className="text-[10px] font-semibold text-[#b7791f]">Rotation requested</div>}</td>
              <td className={td}><StatusBadge value={r.status} label={r.status} tone={CRED_TONE[r.status]} /></td><td className={td}>{r.owner}</td>
              <td className={`${td} whitespace-nowrap text-right`}><span className="inline-flex gap-1">
                {credEdit && <CredentialButton row={r} integrations={d.integrations} owners={d.owners} />}
                {credEdit && <RotationButton id={r.id} refId={r.ref} pending={!!r.rotationRequestedAt} disabled={r.status === "Revoked"} />}
              </span></td>
            </tr>
          ))} />
      </Card>

      <div className="mb-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Authentication Failure Trend" description="Failed authentication attempts by day" icon={<Icon name="fas fa-chart-line" />} />
          <div className="p-4"><LineChartBox data={d.trend} x="label" height={240} series={[{ key: "failures", label: "Authentication Failures", color: "#e05260" }]} /></div>
        </Card>
        <Card>
          <CardHeader title="Credential Alerts" description="Expiry and authentication exceptions" icon={<Icon name="fas fa-bell" />} iconTone="red" />
          <ul className="max-h-[300px] divide-y divide-[#eef1f5] overflow-y-auto">
            {!d.alerts.length && <li className="px-4 py-3 text-xs text-[#17815b]"><Icon name="fas fa-check-circle" className="mr-1" />No credential alerts.</li>}
            {d.alerts.map((a) => (
              <li key={a.key} className="flex items-start justify-between gap-3 px-4 py-3">
                <div className="min-w-0 text-xs"><div className="font-semibold text-primary">{a.title}</div><div className="text-[#657087]">{a.message}</div><div className="text-[11px] text-[#8d95a7]">{a.ref}</div></div>
                <StatusBadge value={a.severity === "Critical" ? "critical" : "high"} label={a.severity} />
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="IP Whitelisting" description="Integration-level approved network sources" icon={<Icon name="fas fa-network-wired" />}
          actions={ipEdit ? <IpRuleButton integrations={d.integrations} /> : undefined} />
        <PagedTable colSpan={8} entity="rules" empty="No IP rules match the selected filters."
          head={head(["Rule ID", "Integration", "Environment", "IP / CIDR", "Purpose", "Status", "Last Modified", "Action"])}
          rows={d.ipRules.map((r) => (
            <tr key={r.id} className="text-xs">
              <td className={`${td} font-mono text-[11px] font-semibold text-primary`}>{r.ref}</td><td className={td}>{r.integration}</td><td className={`${td} capitalize`}>{r.environment}</td>
              <td className={`${td} font-mono text-[11px]`}>{r.cidr}</td><td className={td}>{r.purpose}</td>
              <td className={td}><StatusBadge value={r.status} label={r.statusLabel} tone={IP_TONE[r.status]} /></td>
              <td className={`${td} whitespace-nowrap`}>{r.modified.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })}</td>
              <td className={`${td} text-right`}>{ipEdit && <IpRuleButton row={r} integrations={d.integrations} />}</td>
            </tr>
          ))} />
      </Card>

      <Card>
        <CardHeader title="Authentication Audit History" description="Credential lifecycle and authentication configuration events" icon={<Icon name="fas fa-history" />} />
        <PagedTable colSpan={8} entity="events" empty="No authentication events in the selected period."
          head={head(["Date / Time", "Event", "Integration", "Reference", "Previous", "New", "Actor", "Correlation ID"])}
          rows={d.history.map((h) => (
            <tr key={h.id} className="text-xs" title={h.summary}>
              <td className={`${td} whitespace-nowrap`}>{fmt.dateTime(h.at)}</td><td className={`${td} font-semibold text-primary`}>{h.event}</td><td className={td}>{h.integration}</td>
              <td className={`${td} font-mono text-[11px]`}>{h.reference}</td><td className={`${td} max-w-48 truncate`} title={h.previous}>{h.previous}</td><td className={`${td} max-w-48 truncate`} title={h.next}>{h.next}</td>
              <td className={td}>{h.actor}</td><td className={`${td} font-mono text-[11px]`}>{h.correlation}</td>
            </tr>
          ))} />
      </Card>
    </>
  );
}
