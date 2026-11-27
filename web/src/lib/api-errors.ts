import "server-only";
import { and, eq, gte, inArray, isNotNull, lt } from "drizzle-orm";
import { db, apiErrors, apiLogs, integrations, users, webhooks } from "@/db";
import { healthWindow } from "@/lib/integration-health";

/* api-errors.php: error records (grouped by integration + error code) and their occurrences in the selected period */

type Sp = Record<string, string | undefined>;
export const ERROR_CATEGORIES = ["Authentication", "Timeout", "Mapping", "Webhook", "Routing", "Rate Limit", "Invalid Payload", "System"];
export const SEVERITIES = [{ value: "critical", label: "Critical" }, { value: "high", label: "High" }, { value: "medium", label: "Medium" }, { value: "low", label: "Low" }];
export const ERROR_STATUSES = [{ value: "open", label: "Open" }, { value: "investigating", label: "Investigating" }, { value: "resolved", label: "Resolved" }, { value: "monitoring", label: "Monitoring" }];
const SEV_COLOR: Record<string, string> = { critical: "#dc3545", high: "#f0ad4e", medium: "#3f4bb0", low: "#9aa3b5" };
const DAY = 86_400_000;

export async function loadApiErrors(sp: Sp) {
  const { start, end, hourly } = healthWindow(sp);
  const [ints, owners] = await Promise.all([
    db.select({ id: integrations.id, code: integrations.code, name: integrations.name }).from(integrations).orderBy(integrations.name),
    db.select({ id: users.id, name: users.name }).from(users).where(eq(users.status, "active")).orderBy(users.name),
  ]);
  const q = sp.q?.trim().toLowerCase();
  const names = new Map(ints.map((i) => [i.id, i]));
  const ownerName = new Map(owners.map((o) => [o.id, o.name]));
  const records = (await db.select().from(apiErrors).where(and(gte(apiErrors.lastAt, start), lt(apiErrors.lastAt, end)))).filter((e) =>
    (!sp.id || String(e.integrationId) === sp.id) && (!sp.category || e.category === sp.category) && (!sp.severity || e.severity === sp.severity) && (!sp.status || e.status === sp.status)
    && (!q || [`ERR-${String(e.id).padStart(6, "0")}`, e.message, e.errorCode, names.get(e.integrationId)?.name ?? ""].some((s) => s.toLowerCase().includes(q))));
  const ids = [...new Set(records.map((r) => r.integrationId))];

  /* occurrences in the period: failed api_logs / webhooks belonging to a listed record */
  const [logs, hooks] = await Promise.all([
    ids.length ? db.select({ integrationId: apiLogs.integrationId, type: apiLogs.errorType, at: apiLogs.createdAt }).from(apiLogs).where(and(inArray(apiLogs.integrationId, ids), isNotNull(apiLogs.errorType), gte(apiLogs.createdAt, start), lt(apiLogs.createdAt, end))) : [],
    ids.length ? db.select({ integrationId: webhooks.integrationId, at: webhooks.createdAt }).from(webhooks).where(and(inArray(webhooks.integrationId, ids), eq(webhooks.status, "failed"), gte(webhooks.createdAt, start), lt(webhooks.createdAt, end))) : [],
  ]);
  const byKey = new Map(records.map((r) => [`${r.integrationId}|${r.logErrorType ?? "webhook"}`, r]));
  const hits = [...logs.map((l) => ({ r: byKey.get(`${l.integrationId}|${l.type}`), at: l.at })), ...hooks.map((h) => ({ r: byKey.get(`${h.integrationId}|webhook`), at: h.at }))]
    .filter((h): h is { r: typeof records[number]; at: Date } => !!h.r);

  /* trend: occurrences by day (hour for 24h) and severity */
  const bucketMs = hourly ? 3_600_000 : DAY;
  const keyOf = (d: Date) => (hourly ? Math.floor(d.getTime() / bucketMs) * bucketMs : new Date(d).setHours(0, 0, 0, 0));
  const buckets = new Map<number, Record<string, number>>();
  for (const h of hits) { const b = buckets.get(keyOf(h.at)) ?? {}; b[h.r.severity] = (b[h.r.severity] ?? 0) + 1; buckets.set(keyOf(h.at), b); }
  const first = keyOf(start), last = Math.max(first, ...buckets.keys());
  const trend: Record<string, string | number>[] = [];
  for (let t = first; t <= last; t += bucketMs) {
    const b = buckets.get(t) ?? {};
    trend.push({ label: new Date(t).toLocaleString("en-GB", hourly ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short" }), ...Object.fromEntries(SEVERITIES.map((s) => [s.value, b[s.value] ?? 0])) });
  }
  while (trend.length > 1 && SEVERITIES.every((s) => !trend.at(-1)![s.value])) trend.pop();

  const catCount = ERROR_CATEGORIES.map((c) => ({ name: c, value: hits.filter((h) => h.r.category === c).length })).filter((c) => c.value).sort((a, b) => b.value - a.value);
  const top = catCount.slice(0, 4), other = catCount.slice(4).reduce((a, c) => a + c.value, 0);
  const palette = ["#dc3545", "#f0ad4e", "#3f4bb0", "#2a9d88", "#9aa3b5"];
  const distribution = [...top, ...(other ? [{ name: "Other", value: other }] : [])].map((c, i) => ({ ...c, color: palette[i] }));

  const perInt = new Map<number, number>();
  for (const h of hits) perInt.set(h.r.integrationId, (perInt.get(h.r.integrationId) ?? 0) + 1);
  const topIntegrations = [...perInt.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => ({ name: names.get(id)?.name ?? `#${id}`, errors: n }));

  const st = (s: string) => records.filter((r) => r.status === s).length;
  const resolved = records.filter((r) => r.status === "resolved" && r.resolvedAt);
  const resHours = resolved.map((r) => Math.max(0, (new Date(`${r.resolvedAt}T12:00:00`).getTime() - r.lastAt.getTime()) / 3_600_000));
  records.sort((a, b) => b.lastAt.getTime() - a.lastAt.getTime());

  return {
    integrations: ints.map((i) => ({ id: i.id, name: i.name })), owners,
    rows: records.map((r) => ({
      id: r.id, ref: `ERR-${String(r.id).padStart(6, "0")}`, integration: names.get(r.integrationId)?.name ?? `#${r.integrationId}`, code: names.get(r.integrationId)?.code ?? "",
      category: r.category, severity: r.severity, message: r.message, errorCode: r.errorCode, first: r.firstAt, last: r.lastAt, count: r.occurrences, status: r.status,
      ownerId: r.ownerId, owner: r.ownerId ? ownerName.get(r.ownerId) ?? "—" : "—", resolvedAt: r.resolvedAt, notes: r.notes ?? "",
    })),
    kpi: {
      total: hits.length, open: st("open"), critical: records.filter((r) => r.severity === "critical" && r.status !== "resolved").length, resolved: st("resolved"),
      resolutionRate: records.length ? (st("resolved") / records.length) * 100 : null,
    },
    summary: { open: st("open"), investigating: st("investigating"), monitoring: st("monitoring"), resolved: st("resolved"), avgHours: resHours.length ? resHours.reduce((a, b) => a + b, 0) / resHours.length : null },
    trend, distribution, topIntegrations, sevColors: SEV_COLOR,
  };
}
