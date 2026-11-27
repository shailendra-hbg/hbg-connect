import "server-only";
import { and, desc, eq, gte, inArray, or } from "drizzle-orm";
import { db, apiErrors, apiLogs, auditLogs, credentialRefs, integrations, ipAllowlist, users } from "@/db";
import { AUTH_METHODS, credStatus, ipStatusLabel } from "@/config/authentication";

/* authentication.php: credential references, IP whitelisting, authentication failures and audit history */

type Sp = Record<string, string | undefined>;
const DAY = 86_400_000;
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const credRef = (id: number) => `CRED-${String(id).padStart(6, "0")}`;
export const ipRef = (id: number) => `IPR-${String(id).padStart(6, "0")}`;
const EVENT: Record<string, string> = { created: "Credential Reference Created", updated: "Credential Metadata Updated", rotation_requested: "Credential Rotation Requested", rotated_credential: "Credential Rotated", revoked_credential: "Credential Revoked", ip_created: "IP Rule Created", ip_updated: "IP Rule Updated" };

export async function loadAuthentication(sp: Sp) {
  const today = ymd(new Date());
  const days = sp.range === "all" ? null : Number(sp.range) || 30;
  const since = days ? new Date(Date.now() - days * DAY) : new Date(0);
  const [ints, people, refs, ips] = await Promise.all([
    db.select({ id: integrations.id, code: integrations.code, name: integrations.name, environment: integrations.environment }).from(integrations).orderBy(integrations.name),
    db.select({ id: users.id, name: users.name, status: users.status }).from(users).orderBy(users.name),
    db.select().from(credentialRefs).orderBy(credentialRefs.id),
    db.select().from(ipAllowlist).orderBy(ipAllowlist.id),
  ]);
  const names = new Map(ints.map((i) => [i.id, i]));
  const person = new Map(people.map((p) => [p.id, p.name]));
  const q = sp.q?.trim().toLowerCase();
  const all = refs.map((r) => ({
    id: r.id, ref: credRef(r.id), label: r.label, integrationId: r.integrationId, integration: names.get(r.integrationId)?.name ?? "", code: names.get(r.integrationId)?.code ?? "",
    authType: r.authType, secretRef: r.secretRef, environment: r.environment, createdOn: r.createdOn, expiresOn: r.expiresOn, lastRotatedOn: r.lastRotatedOn, nextRotationOn: r.nextRotationOn,
    version: r.version, status: credStatus(r, today), ownerId: r.ownerId, owner: r.ownerId ? person.get(r.ownerId) ?? "—" : "—", rotationRequestedAt: r.rotationRequestedAt,
  }));
  const credentials = all.filter((r) => (!sp.id || String(r.integrationId) === sp.id) && (!sp.auth || r.authType === sp.auth) && (!sp.env || r.environment === sp.env) && (!sp.cstatus || r.status === sp.cstatus)
    && (!q || [r.ref, r.label, r.integration, r.code, r.authType, r.secretRef].some((s) => s.toLowerCase().includes(q))));

  const intIds = sp.id ? [Number(sp.id)] : ints.filter((i) => !sp.env || i.environment === sp.env).map((i) => i.id);
  const [fails, authErrors, audits] = await Promise.all([
    intIds.length ? db.select({ integrationId: apiLogs.integrationId, at: apiLogs.createdAt }).from(apiLogs).where(and(eq(apiLogs.statusCode, 401), gte(apiLogs.createdAt, since), inArray(apiLogs.integrationId, intIds))) : [],
    db.select({ id: apiErrors.id, integrationId: apiErrors.integrationId }).from(apiErrors).where(and(eq(apiErrors.errorCode, "AUTH_FAILED"), inArray(apiErrors.status, ["open", "investigating", "monitoring"]))),
    db.select().from(auditLogs).where(and(gte(auditLogs.createdAt, since), or(inArray(auditLogs.entityType, ["credential_ref", "ip_rule"]), inArray(auditLogs.action, ["rotated_credential", "revoked_credential"])))).orderBy(desc(auditLogs.createdAt)).limit(500),
  ]);

  /* failure trend by day (trailing empty days after the last failure are dropped) */
  const first = days ? new Date(since).setHours(0, 0, 0, 0) : Math.min(Date.now(), ...fails.map((f) => new Date(f.at).setHours(0, 0, 0, 0)));
  const byDay = new Map<number, number>();
  for (const f of fails) { const k = new Date(f.at).setHours(0, 0, 0, 0); byDay.set(k, (byDay.get(k) ?? 0) + 1); }
  const trend: { label: string; failures: number }[] = [];
  for (let t = first; t <= Date.now(); t += DAY) trend.push({ label: new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" }), failures: byDay.get(new Date(t).setHours(0, 0, 0, 0)) ?? 0 });
  while (trend.length > 1 && !trend.at(-1)!.failures) trend.pop();

  const perInt = new Map<number, number>();
  for (const f of fails) perInt.set(f.integrationId, (perInt.get(f.integrationId) ?? 0) + 1);
  const fmtDate = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
  const alerts = [
    ...all.filter((r) => r.status === "Expired").map((r) => ({ key: `e${r.id}`, title: "Expired credential reference", message: `${r.integration} credential expired and requires rotation.`, ref: `${r.ref} • ${r.code}`, severity: "Critical" })),
    ...all.filter((r) => r.status === "Expiring Soon").map((r) => ({ key: `s${r.id}`, title: `Upcoming ${r.authType} credential expiry`, message: `${r.integration} credential expires on ${fmtDate(r.expiresOn!)}.`, ref: `${r.ref} • ${r.code}`, severity: "Warning" })),
    ...[...perInt.entries()].filter(([, n]) => n >= 10).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, n]) => {
      const err = authErrors.find((e) => e.integrationId === id);
      return { key: `f${id}`, title: "Elevated authentication failures", message: `${n} HTTP 401 responses detected on ${names.get(id)?.name ?? "an integration"}.`, ref: `${names.get(id)?.code ?? ""}${err ? ` • ERR-${String(err.id).padStart(6, "0")}` : ""}`, severity: "Warning" };
    }),
  ];

  const ipRules = ips.filter((r) => (!sp.id || String(r.integrationId) === sp.id) && (!sp.env || r.environment === sp.env)).map((r) => ({
    id: r.id, ref: ipRef(r.id), integrationId: r.integrationId, integration: names.get(r.integrationId)?.name ?? "", environment: r.environment, cidr: r.cidr, purpose: r.label, status: r.status,
    statusLabel: ipStatusLabel(r.status), modified: r.updatedAt ?? r.approvedAt ?? r.createdAt,
  }));

  const history = audits.map((a) => {
    const ipTxt = a.entityType === "integration" ? a.summary.match(/ending (\w+)/) : null;
    const intId = a.entityType === "credential_ref" ? refs.find((r) => r.id === a.entityId)?.integrationId : a.entityType === "ip_rule" ? ips.find((r) => r.id === a.entityId)?.integrationId : a.entityId;
    return {
      id: a.id, at: a.createdAt, event: EVENT[a.action] ?? a.action.replace(/_/g, " "), integration: intId ? names.get(intId)?.name ?? "—" : "—",
      reference: a.entityType === "credential_ref" && a.entityId ? credRef(a.entityId) : a.entityType === "ip_rule" && a.entityId ? ipRef(a.entityId) : ipTxt ? `•••• ${ipTxt[1]}` : "—",
      previous: a.previousValue ?? "—", next: a.newValue ?? "—", actor: a.userId ? person.get(a.userId) ?? "System" : "System", correlation: `COR-${(a.hash ?? a.id.toString(16)).slice(0, 6).toUpperCase().padStart(6, "0")}`, summary: a.summary,
    };
  });

  return {
    integrations: ints.map((i) => ({ id: i.id, name: i.name })), owners: people.filter((p) => p.status === "active").map((p) => ({ id: p.id, name: p.name })), methods: AUTH_METHODS,
    credentials, ipRules, history, trend, alerts,
    kpi: { total: credentials.length, active: credentials.filter((r) => r.status === "Active").length, expiring: credentials.filter((r) => r.status === "Expiring Soon").length, failures: fails.length },
  };
}
