import "server-only";
import { and, asc, eq, gte, inArray, lt } from "drizzle-orm";
import { db, apiLogs, integrations, webhookConfigs, webhooks } from "@/db";
import { healthWindow } from "@/lib/integration-health";
import { deliveryEventType } from "@/config/webhooks";

/* webhooks-postbacks.php: webhook configurations and delivery attempts for the selected filters and period */

type Sp = Record<string, string | undefined>;
const DAY = 86_400_000;
export const resultOf = (status: string) => (status === "delivered" ? "Success" : status === "pending" ? "Pending Retry" : "Failed");

export async function loadWebhooks(sp: Sp) {
  const { start, end, hourly } = healthWindow(sp);
  const [ints, configs] = await Promise.all([
    db.select({ id: integrations.id, code: integrations.code, name: integrations.name }).from(integrations).orderBy(integrations.name),
    db.select().from(webhookConfigs).orderBy(asc(webhookConfigs.id)),
  ]);
  const names = new Map(ints.map((i) => [i.id, i]));
  const ref = (id: number) => `WH-${String(id).padStart(6, "0")}`;
  const q = sp.q?.trim().toLowerCase();
  const list = configs.filter((c) => (!sp.id || String(c.integrationId) === sp.id) && (!sp.direction || c.direction === sp.direction) && (!sp.event || c.eventType === sp.event) && (!sp.cstatus || c.status === sp.cstatus));
  const cfgIds = list.map((c) => c.id);
  const [all, authFails] = await Promise.all([
    cfgIds.length ? db.select().from(webhooks).where(and(inArray(webhooks.configId, cfgIds), gte(webhooks.createdAt, start), lt(webhooks.createdAt, end))) : [],
    db.select({ integrationId: apiLogs.integrationId }).from(apiLogs).where(and(eq(apiLogs.statusCode, 401), gte(apiLogs.createdAt, start), lt(apiLogs.createdAt, end))),
  ]);
  const cfg = new Map(configs.map((c) => [c.id, c]));
  const deliveries = all.filter((d) => !sp.event || deliveryEventType(d.event) === sp.event).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
  const lastOf = new Map<number, (typeof deliveries)[number]>();
  for (const d of deliveries) if (d.configId && !lastOf.has(d.configId)) lastOf.set(d.configId, d);

  /* every attempt counts: a delivered row with attempts = 2 had one failed attempt before it */
  const attempts = deliveries.reduce((a, d) => a + d.attempts, 0);
  const okAttempts = deliveries.filter((d) => d.status === "delivered").length;
  const failedAttempts = attempts - okAttempts;
  const pending = deliveries.filter((d) => d.status === "pending").length;

  const bucketMs = hourly ? 3_600_000 : DAY;
  const keyOf = (d: Date) => (hourly ? Math.floor(d.getTime() / bucketMs) * bucketMs : new Date(d).setHours(0, 0, 0, 0));
  const buckets = new Map<number, { ok: number; failed: number }>();
  for (const d of deliveries) { const b = buckets.get(keyOf(d.createdAt)) ?? { ok: 0, failed: 0 }; const ok = d.status === "delivered" ? 1 : 0; b.ok += ok; b.failed += d.attempts - ok; buckets.set(keyOf(d.createdAt), b); }
  const first = keyOf(start), last = Math.max(first, ...buckets.keys());
  const trend: { label: string; success: number; failed: number }[] = [];
  for (let t = first; t <= last; t += bucketMs) {
    const b = buckets.get(t) ?? { ok: 0, failed: 0 };
    trend.push({ label: new Date(t).toLocaleString("en-GB", hourly ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short" }), success: b.ok, failed: b.failed });
  }
  while (trend.length > 1 && !trend.at(-1)!.success && !trend.at(-1)!.failed) trend.pop();

  const exhausted = deliveries.filter((d) => d.status === "failed" && d.configId && d.attempts >= (cfg.get(d.configId)?.retries ?? 0));
  const incomingIds = new Set(list.filter((c) => c.direction === "incoming").map((c) => c.integrationId));
  const verifyFails = authFails.filter((a) => incomingIds.has(a.integrationId));
  const exceptions = [
    ...exhausted.slice(0, 5).map((d) => {
      const c = cfg.get(d.configId!)!, i = names.get(c.integrationId);
      return { key: `x${d.id}`, title: `${i?.name ?? "Partner"} postback retry limit reached`, message: `HTTP ${d.responseCode ?? "—"} after ${d.attempts} attempts. Manual investigation required before replay.`, ref: `${ref(c.id)} • DLV-${String(d.id).padStart(6, "0")} • ${d.correlationId ?? "—"}`, severity: "High" };
    }),
    ...(pending ? [{ key: "pending", title: `${pending} postbacks awaiting retry`, message: "Scheduled retry queue has pending outgoing notifications.", ref: "Multiple integrations • Retry queue", severity: "Medium" }] : []),
    ...(verifyFails.length ? [{ key: "verify", title: "Incoming webhook verification warning", message: `${verifyFails.length} partner signature / token verification failures require investigation.`, ref: `${[...new Set(verifyFails.map((v) => names.get(v.integrationId)?.code))].join(", ")} • Authentication`, severity: "Medium" }] : []),
  ];

  const rows = list.filter((c) => !q || [c.name ?? "", ref(c.id), c.url, names.get(c.integrationId)?.name ?? ""].some((s) => s.toLowerCase().includes(q))).map((c) => {
    const l = lastOf.get(c.id);
    return {
      id: c.id, ref: ref(c.id), name: c.name ?? `${names.get(c.integrationId)?.name ?? ""} webhook`, integrationId: c.integrationId, code: names.get(c.integrationId)?.code ?? "", integration: names.get(c.integrationId)?.name ?? "",
      direction: c.direction, eventType: c.eventType, url: c.url, security: c.security, retries: c.retries, retryStrategy: c.retryStrategy, timeoutSec: Math.round(c.timeoutMs / 1000), status: c.status,
      credentialRef: c.credentialRef ?? "", effectiveDate: c.effectiveDate ?? "", changeReason: c.changeReason ?? "",
      last: l ? { at: l.createdAt, result: resultOf(l.status) } : null,
    };
  });

  const log = deliveries.filter((d) => !sp.result || resultOf(d.status) === sp.result).map((d) => {
    const c = cfg.get(d.configId!)!;
    return {
      id: d.id, ref: `DLV-${String(d.id).padStart(6, "0")}`, webhook: c.name ?? ref(c.id), whRef: ref(c.id), direction: c.direction, event: deliveryEventType(d.event), rawEvent: d.event, url: d.url,
      at: d.createdAt, code: d.responseCode, latency: d.latencyMs, retry: d.attempts - 1, maxRetry: c.retries, result: resultOf(d.status), correlation: d.correlationId ?? "—", attempt: d.attempts,
    };
  });

  const active = configs.filter((c) => c.status === "active");
  return {
    integrations: ints.map((i) => ({ id: i.id, name: i.name })), rows, log, trend, exceptions,
    status: [{ name: "Successful", value: okAttempts, color: "#49ae9c" }, { name: "Failed", value: failedAttempts, color: "#e05260" }],
    kpi: {
      active: active.length, outgoing: active.filter((c) => c.direction === "outgoing").length, incoming: active.filter((c) => c.direction === "incoming").length,
      attempts, okAttempts, successRate: attempts ? (okAttempts / attempts) * 100 : null, failed: failedAttempts, failRate: attempts ? (failedAttempts / attempts) * 100 : null, pending,
    },
  };
}
