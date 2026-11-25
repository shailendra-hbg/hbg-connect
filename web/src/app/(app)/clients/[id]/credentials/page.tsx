import { and, desc, eq, inArray, or, like } from "drizzle-orm";
import { db, apiCredentials, auditLogs, clients, settings, users } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { fmt } from "@/lib/utils";
import { Card, CardHeader } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Table } from "@/components/ui/table";
import { CopyField, CredentialCard, IpWhitelist, WebhookSecurity, type Credential } from "./credentials-view";

/* the original page's example URLs, used until the real ones are set in Settings */
const BASE_URL_DEFAULTS = { api_base_url_production: "https://api.example.com/v1", api_base_url_sandbox: "https://sandbox-api.example.com/v1" };

const EVENT: Record<string, [string, string]> = {
  created: ["fas fa-key", "Credential Created"],
  rotated_credential: ["fas fa-sync-alt", "Secret Rotated"],
  revoked: ["fas fa-ban", "Credential Revoked"],
  viewed_credentials: ["far fa-eye", "Credentials Viewed"],
  rotated_webhook_secret: ["fas fa-paper-plane", "Webhook Secret Rotated"],
  updated: ["fas fa-shield-alt", "IP Whitelist Updated"],
};

export default async function ClientCredentials({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("clients");
  const id = Number((await params).id);
  const canWrite = hasPermission(user.permissions, "clients", "write");

  const [[c], creds, urls, history] = await Promise.all([
    db.select().from(clients).where(eq(clients.id, id)),
    db.select().from(apiCredentials).where(and(eq(apiCredentials.ownerType, "client"), eq(apiCredentials.ownerId, id), eq(apiCredentials.status, "active"))).orderBy(desc(apiCredentials.createdAt)),
    db.select().from(settings).where(inArray(settings.key, Object.keys(BASE_URL_DEFAULTS))),
    db.select({ a: auditLogs, by: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id))
      .where(and(eq(auditLogs.entityType, "client"), eq(auditLogs.entityId, id), or(
        inArray(auditLogs.action, ["rotated_credential", "revoked", "viewed_credentials", "rotated_webhook_secret"]),
        like(auditLogs.summary, "%API key%"), like(auditLogs.summary, "%IP whitelist%"),
      ))).orderBy(desc(auditLogs.createdAt)).limit(20),
  ]);
  const url = (k: keyof typeof BASE_URL_DEFAULTS) => urls.find((s) => s.key === k)?.value || BASE_URL_DEFAULTS[k];

  // "Created by" comes from the audit entry written when the key was generated
  const generatedBy = await db.select({ summary: auditLogs.summary, by: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id))
    .where(and(eq(auditLogs.entityType, "client"), eq(auditLogs.entityId, id), like(auditLogs.summary, "%API key%")));
  const credentials: Credential[] = creds.map((k) => ({
    id: k.id, label: k.label, keyPrefix: k.keyPrefix, environment: k.environment, status: k.status,
    created: fmt.date(k.createdAt), createdAt: fmt.dateTime(k.createdAt),
    createdBy: generatedBy.find((g) => g.summary.includes(k.keyPrefix))?.by ?? "System",
    lastUsed: k.lastUsedAt ? fmt.ago(k.lastUsedAt) : null,
    expires: k.expiresAt ? fmt.date(k.expiresAt) : "Never",
  }));
  const notes: Record<string, string> = (() => { try { return c.ipNotes ? JSON.parse(c.ipNotes) : {}; } catch { return {}; } })();
  const ips = (c.ipWhitelist ?? "").split(/\s+/).filter(Boolean).map((ip) => ({ ip, description: notes[ip] ?? "" }));
  const keyOf = (s: string) => s.match(/hbg_(?:live|test)_[0-9a-z]+/)?.[0];

  return (
    <>
      <div className="mb-4 rounded-lg border border-[#f6dfaa] bg-[#fff9eb] p-2.5 text-[10px] leading-[15px] text-[#745f29] shadow-[0_0_10px_rgba(0,0,0,.1)]">
        <Icon name="fas fa-shield-alt" className="mr-1" /> <strong>Credential security:</strong> API secrets are displayed only when they are generated.
        Store secrets securely and never expose them in client-side code, logs, URLs, or source control.
      </div>

      <CredentialCard clientId={id} clientName={c.name} credentials={credentials} canWrite={canWrite} />

      <div className="grid grid-cols-1 gap-x-[15px] lg:grid-cols-12">
        <Card className="mb-4 lg:col-span-7">
          <CardHeader icon={<Icon name="fas fa-plug" />} title="API Configuration" description="Endpoint and access configuration" />
          <div className="p-5">
            <div className="mb-4"><CopyField label="Production Base URL" value={url("api_base_url_production")} /></div>
            <div className="mb-4"><CopyField label="Sandbox Base URL" value={url("api_base_url_sandbox")} /></div>
            <div className="grid grid-cols-1 gap-[15px] md:grid-cols-2">
              {[["Rate Limit", fmt.num(c.rateLimitPerMin), "requests / minute"], ["Monthly Limit", c.monthlyRequestLimit ? fmt.num(c.monthlyRequestLimit) : "Unlimited", "requests / month"]].map(([k, v, u]) => (
                <div key={k} className="rounded-lg border border-[#e3e8ee] bg-[#f8fafc] px-3.5 py-[13px]">
                  <div className="mb-[5px] text-[10px] font-bold uppercase text-[#9098aa]">{k}</div>
                  <div className="font-bold text-primary">{v}</div>
                  <small className="text-[#6c757d]">{u}</small>
                </div>
              ))}
            </div>
          </div>
        </Card>
        <div className="mb-4 lg:col-span-5">
          <IpWhitelist clientId={id} ips={ips} canWrite={canWrite} />
        </div>
      </div>

      <WebhookSecurity clientId={id} enabled={c.webhooksEnabled} url={c.callbackUrl} rotatedAt={c.webhookSecretRotatedAt ? fmt.dateTime(c.webhookSecretRotatedAt) : null} canWrite={canWrite} />

      <Card className="mb-[10px]">
        <CardHeader icon={<Icon name="fas fa-history" />} iconTone="orange" title="Credential History" description="Credential security and administrative events" />
        <Table>
          <thead><tr><th>Event</th><th>Environment</th><th>Credential</th><th>Performed By</th><th>Details</th><th>Date / Time</th></tr></thead>
          <tbody>
            {history.length === 0 && <tr><td colSpan={6} className="dt-empty">No credential events yet.</td></tr>}
            {history.map(({ a, by }) => {
              const [icon, label] = a.action === "created" || a.summary.startsWith("generated") ? EVENT.created : EVENT[a.action] ?? EVENT.updated;
              const key = keyOf(a.summary);
              return (
                <tr key={a.id}>
                  <td className="whitespace-nowrap">
                    <span className="mr-[11px] inline-flex size-[34px] items-center justify-center rounded-lg bg-[#edf5ff] align-middle text-[11px] text-[#1677ff]"><Icon name={icon} /></span>{label}
                  </td>
                  <td>{key ? (key.includes("_live_") ? "Production" : "Sandbox") : "—"}</td>
                  <td>{key ? `${key.slice(0, 9)}••••${key.slice(-4)}` : "—"}</td>
                  <td>{by ?? "System"}</td>
                  <td className="whitespace-normal">{a.summary}</td>
                  <td>{fmt.dateTime(a.createdAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
