import "server-only";
import { and, desc, eq, gte, inArray, lt, ne, sql, type SQL } from "drizzle-orm";
import { db, alerts, apiLogs, clients, fieldMappings, integrations, suppliers, users, webhooks } from "@/db";
import { CUSTOM, customRange } from "@/lib/date-range";
import { binPercentile, binTotal, groupBy } from "@/lib/histogram";

/* Everything dashboard.php shows, computed from the live tables for the filter row. */

export const PERIODS = [
  ["today", "Today"], ["yesterday", "Yesterday"], ["7d", "Last 7 Days"], ["month", "This Month"], ["lastmonth", "Last Month"],
] as const;
export type Period = (typeof PERIODS)[number][0] | typeof CUSTOM;

export type DashboardFilters = { period: Period; partner?: string; type?: string; env?: string; status?: string; endpoint?: string; from?: string; to?: string };

export function readFilters(sp: Record<string, string | undefined>): DashboardFilters {
  const custom = sp.period === CUSTOM ? customRange(sp.from, sp.to) : null;
  const period = (custom ? CUSTOM : PERIODS.some(([k]) => k === sp.period) ? sp.period : "today") as Period;
  return { period, from: custom?.from, to: custom?.to, partner: sp.partner || undefined, type: sp.type || undefined, env: sp.env || undefined, status: sp.status || undefined, endpoint: sp.endpoint || undefined };
}

/** [start, end) of the selected period and of the equally long window just before it */
function windowOf({ period, from, to }: DashboardFilters, now = new Date()) {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const DAY = 86400000;
  let start: Date, end: Date;
  switch (period) {
    case "yesterday": start = new Date(day.getTime() - DAY); end = day; break;
    case "7d": start = new Date(now.getTime() - 7 * DAY); end = now; break;
    case "month": start = new Date(now.getFullYear(), now.getMonth(), 1); end = now; break;
    case "lastmonth": start = new Date(now.getFullYear(), now.getMonth() - 1, 1); end = new Date(now.getFullYear(), now.getMonth(), 1); break;
    case CUSTOM: { const r = customRange(from, to)!; start = r.start; end = r.end < now ? r.end : now; break; }
    default: start = day; end = now;
  }
  const len = Math.max(end.getTime() - start.getTime(), 3600000);
  return { start, end, prevStart: new Date(start.getTime() - len) };
}

const partnerHref = (i: { clientId: number | null; supplierId: number | null }) => (i.clientId ? `/clients/${i.clientId}` : i.supplierId ? `/suppliers/${i.supplierId}` : null);
const change = (cur: number, prev: number) => (prev ? ((cur - prev) / prev) * 100 : 0);
const hhmm = (d: Date) => d.toTimeString().slice(0, 5);
/** same key as MySQL yearweek(date, 1): ISO year + week number */
function isoWeek(d: Date) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear();
  const w = Math.ceil(((t.getTime() - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7);
  return `${y}${String(w).padStart(2, "0")}`;
}

export async function dashboardData(f: DashboardFilters) {
  const { start, end, prevStart } = windowOf(f);

  /* integrations in scope (partner / type / environment / health filters) */
  const partner = sql<string>`coalesce(${clients.name}, ${suppliers.name})`;
  const intWhere: SQL[] = [];
  if (f.type) intWhere.push(eq(integrations.type, f.type));
  if (f.env) intWhere.push(eq(integrations.environment, f.env));
  if (f.status) intWhere.push(eq(integrations.health, f.status));
  if (f.partner) intWhere.push(sql`${partner} = ${f.partner}`);
  const ints = await db
    .select({ id: integrations.id, name: integrations.name, type: integrations.type, environment: integrations.environment, status: integrations.status, health: integrations.health, tokenExpiresAt: integrations.tokenExpiresAt, clientId: integrations.clientId, supplierId: integrations.supplierId, partner })
    .from(integrations).leftJoin(clients, eq(integrations.clientId, clients.id)).leftJoin(suppliers, eq(integrations.supplierId, suppliers.id))
    .where(intWhere.length ? and(...intWhere) : undefined);
  const ids = ints.length ? ints.map((i) => i.id) : [-1];
  const byId = new Map(ints.map((i) => [i.id, i]));

  const logWhere = (from: Date, to: Date) => and(gte(apiLogs.createdAt, from), lt(apiLogs.createdAt, to), inArray(apiLogs.integrationId, ids), f.endpoint ? eq(apiLogs.endpoint, f.endpoint) : undefined);

  const cut = start.getTime();
  /* counted in SQL so a busy log table never has to be loaded row by row */
  const scope = logWhere(start, end), before = logWhere(prevStart, start);
  const total = sql<number>`count(*)`, errored = sql<number>`sum(${apiLogs.statusCode} >= 400)`;
  const counts = { n: total, errors: errored, auth: sql<number>`sum(${apiLogs.statusCode} = 401)`, mapping: sql<number>`sum(${apiLogs.errorType} = 'Mapping Error')` };
  /* created_at is stored as UTC; hours and days on the charts are server-local. shortcut: one fixed offset, revisit if the server's zone has DST */
  const local = sql`${apiLogs.createdAt} + interval ${sql.raw(String(-new Date().getTimezoneOffset()))} minute`;
  const hour = sql<number>`hour(${local})`, localDay = sql<string>`date_format(${local}, '%Y-%m-%d')`;
  const cutUtc = start.toISOString().slice(0, 19).replace("T", " ");
  const slot = sql<number>`least(5, floor(timestampdiff(second, ${cutUtc}, ${apiLogs.createdAt}) / ${Math.max(end.getTime() - cut, 1) / 6000}))`;

  const [curStats, prevStats, curBins, prevBins, lastOkRows, errRows, recentLogs, dailyRows, weeklyRows, hooks, maps, alertRows, recentHooks, partners, endpoints, longLat] = await Promise.all([
    db.select(counts).from(apiLogs).where(scope),
    db.select(counts).from(apiLogs).where(before),
    db.select({ integrationId: apiLogs.integrationId, h: hour, ms: apiLogs.latencyMs, n: total, errors: errored }).from(apiLogs).where(scope).groupBy(apiLogs.integrationId, sql`2`, apiLogs.latencyMs),
    db.select({ ms: apiLogs.latencyMs, n: total }).from(apiLogs).where(before).groupBy(apiLogs.latencyMs),
    db.select({ integrationId: apiLogs.integrationId, at: sql<Date>`max(${apiLogs.createdAt})`.mapWith(apiLogs.createdAt) }).from(apiLogs).where(and(scope, lt(apiLogs.statusCode, 400))).groupBy(apiLogs.integrationId),
    db.select({ errorType: apiLogs.errorType, integrationId: apiLogs.integrationId, slot, n: total }).from(apiLogs).where(and(scope, ne(apiLogs.errorType, ""))).groupBy(apiLogs.errorType, apiLogs.integrationId, sql`3`),
    db.select({ integrationId: apiLogs.integrationId, endpoint: apiLogs.endpoint, statusCode: apiLogs.statusCode, latencyMs: apiLogs.latencyMs, createdAt: apiLogs.createdAt }).from(apiLogs).where(scope).orderBy(desc(apiLogs.createdAt)).limit(6),
    db.select({ k: sql<string>`date(${apiLogs.createdAt})`, type: integrations.type, n: sql<number>`count(*)`, errors: sql<number>`sum(${apiLogs.statusCode} >= 400)` })
      .from(apiLogs).innerJoin(integrations, eq(apiLogs.integrationId, integrations.id))
      .where(logWhere(new Date(end.getTime() - 14 * 86400000), end)).groupBy(sql`1`, integrations.type),
    db.select({ k: sql<string>`yearweek(${apiLogs.createdAt}, 1)`, type: integrations.type, n: sql<number>`count(*)`, errors: sql<number>`sum(${apiLogs.statusCode} >= 400)` })
      .from(apiLogs).innerJoin(integrations, eq(apiLogs.integrationId, integrations.id))
      .where(logWhere(new Date(end.getTime() - 12 * 7 * 86400000), end)).groupBy(sql`1`, integrations.type),
    db.select({ status: webhooks.status, createdAt: webhooks.createdAt }).from(webhooks)
      .where(and(gte(webhooks.createdAt, prevStart), lt(webhooks.createdAt, end), inArray(webhooks.integrationId, ids))),
    db.select({ status: fieldMappings.status, createdAt: fieldMappings.createdAt }).from(fieldMappings).where(inArray(fieldMappings.integrationId, ids)),
    db.select({ id: alerts.id, severity: alerts.severity, category: alerts.category, title: alerts.title, message: alerts.message, status: alerts.status, entityType: alerts.entityType, entityId: alerts.entityId, createdAt: alerts.createdAt, owner: users.name })
      .from(alerts).leftJoin(users, eq(alerts.ownerId, users.id)).where(ne(alerts.status, "resolved")).orderBy(desc(alerts.createdAt)),
    db.select({ integrationId: webhooks.integrationId, event: webhooks.event, status: webhooks.status, createdAt: webhooks.createdAt }).from(webhooks)
      .where(and(lt(webhooks.createdAt, end), inArray(webhooks.integrationId, ids))).orderBy(desc(webhooks.createdAt)).limit(6),
    db.selectDistinct({ name: partner }).from(integrations).leftJoin(clients, eq(integrations.clientId, clients.id)).leftJoin(suppliers, eq(integrations.supplierId, suppliers.id)).orderBy(partner),
    db.selectDistinct({ endpoint: apiLogs.endpoint }).from(apiLogs).orderBy(apiLogs.endpoint),
    db.select({ day: localDay, ms: apiLogs.latencyMs, n: total }).from(apiLogs).where(logWhere(new Date(end.getTime() - 12 * 7 * 86400000), end)).groupBy(sql`1`, apiLogs.latencyMs),
  ]);

  const byIntegration = groupBy(curBins, (b) => String(b.integrationId));
  const stats = (s: (typeof curStats)[number], bins: { ms: number; n: number }[]) => ({
    total: Number(s.n), errors: Number(s.errors ?? 0), auth: Number(s.auth ?? 0), mapping: Number(s.mapping ?? 0), p95: binPercentile(bins, 95),
  });
  const c = stats(curStats[0], curBins), p = stats(prevStats[0], prevBins);
  const rate = (s: typeof c) => (s.total ? (s.errors / s.total) * 100 : 0);

  /* integration counts (live health) */
  const active = ints.filter((i) => i.status === "active");
  const count = (h: string) => active.filter((i) => i.health === h).length;

  /* hook counts */
  const hooksCur = hooks.filter((h) => h.createdAt.getTime() >= cut);
  const hooksPrev = hooks.filter((h) => h.createdAt.getTime() < cut);
  const hookCount = (rs: typeof hooks, s?: string) => (s ? rs.filter((h) => h.status === s).length : rs.length);

  const kpis = {
    active: active.length, healthy: count("healthy"), degraded: count("degraded"), failed: count("down"),
    requests: c.total, requestsChange: change(c.total, p.total),
    errorRate: rate(c), errorRateChange: change(rate(c), rate(p)),
    p95: c.p95, p95Change: change(c.p95, p.p95),
    authFailures: c.auth, authChange: change(c.auth, p.auth),
    mappingErrors: c.mapping, mappingChange: change(c.mapping, p.mapping),
    failedHooks: hookCount(hooksCur, "failed"), failedHooksChange: change(hookCount(hooksCur, "failed"), hookCount(hooksPrev, "failed")),
  };

  /* charts: hourly (hour of day over the period), daily (14 days), weekly (12 weeks) */
  const byHour = groupBy(curBins, (b) => String(b.h));
  const hourly = Array.from({ length: 24 }, (_, h) => {
    const bins = byHour.get(String(h)) ?? [];
    const supply = binTotal(bins.filter((b) => byId.get(b.integrationId)?.type === "supply")), all = binTotal(bins);
    const errors = bins.reduce((s, b) => s + Number(b.errors), 0);
    return { label: `${String(h).padStart(2, "0")}:00`, demand: all - supply, supply, errorRate: all ? (errors / all) * 100 : 0, p50: binPercentile(bins, 50), p95: binPercentile(bins, 95) };
  });

  const grouped = (rows: { k: string; type: string; n: number; errors: number }[], keys: string[], label: (k: string) => string) =>
    keys.map((k) => {
      const rs = rows.filter((r) => String(r.k) === k);
      const demand = Number(rs.find((r) => r.type === "demand")?.n ?? 0);
      const supply = Number(rs.find((r) => r.type === "supply")?.n ?? 0);
      const errors = rs.reduce((s, r) => s + Number(r.errors), 0);
      return { label: label(k), demand, supply, errorRate: demand + supply ? (errors / (demand + supply)) * 100 : 0 };
    });
  const dayKeys = Array.from({ length: 14 }, (_, i) => new Date(end.getTime() - 1 - (13 - i) * 86400000).toLocaleDateString("en-CA"));
  const daily = grouped(dailyRows.map((r) => ({ ...r, k: String(r.k).slice(0, 10) })), dayKeys, (k) => k.slice(5).replace("-", "/"));
  const weekKeys = [...new Set(weeklyRows.map((r) => String(r.k)))].sort();
  const weekly = grouped(weeklyRows, weekKeys, (k) => `W${k.slice(4)}`);

  /* latency percentiles per day / ISO week from the raw latencies */
  const latencyBy = (bucket: (day: string) => string, keys: string[], label: (k: string) => string) => {
    const m = groupBy(longLat, (l) => bucket(l.day));
    return keys.map((k) => ({ label: label(k), p50: binPercentile(m.get(k) ?? [], 50), p95: binPercentile(m.get(k) ?? [], 95) }));
  };
  const latency = {
    hourly: hourly.map(({ label, p50, p95 }) => ({ label, p50, p95 })),
    daily: latencyBy((d) => d, dayKeys, (k) => k.slice(5).replace("-", "/")),
    weekly: latencyBy((d) => isoWeek(new Date(`${d}T12:00:00`)), weekKeys, (k) => `W${k.slice(4)}`),
  };

  /* integration health table: worst first */
  const lastOkAt = new Map(lastOkRows.map((r) => [r.integrationId, r.at]));
  const worst = active.map((i) => {
    const bins = byIntegration.get(String(i.id)) ?? [], n = binTotal(bins), errors = bins.reduce((s, b) => s + Number(b.errors), 0);
    const lastOk = lastOkAt.get(i.id);
    return {
      id: i.id, partner: i.partner ?? i.name, href: partnerHref(i), type: i.type, environment: i.environment, health: i.health,
      successRate: n ? ((n - errors) / n) * 100 : null,
      p95: n ? binPercentile(bins, 95) : null,
      lastSuccess: lastOk ? hhmm(lastOk) : "-",
    };
  }).sort((a, b) => (a.successRate ?? 101) - (b.successRate ?? 101)).slice(0, 5);
  const health = await Promise.all(worst.map(async (h) => {
    const [err] = await db.select({ errorType: apiLogs.errorType }).from(apiLogs).where(and(scope, eq(apiLogs.integrationId, h.id), gte(apiLogs.statusCode, 400))).orderBy(desc(apiLogs.createdAt)).limit(1);
    return { ...h, lastError: err?.errorType ?? "-" };
  }));

  /* top errors with a 6-step trend across the period */
  const errTotal = binTotal(errRows);
  const topErrors = [...groupBy(errRows, (r) => r.errorType!)].map(([type, rows]) => {
    const trend = [0, 0, 0, 0, 0, 0];
    for (const r of rows) trend[Number(r.slot)] += Number(r.n);
    const top = [...groupBy(rows, (r) => String(r.integrationId))].map(([id, x]) => [Number(id), binTotal(x)]).sort((a, b) => b[1] - a[1])[0];
    const count = binTotal(rows);
    return { type, count, share: errTotal ? (count / errTotal) * 100 : 0, trend, topPartner: byId.get(top[0])?.partner ?? "-" };
  }).sort((a, b) => b.count - a.count).slice(0, 5);

  /* webhook / auth / mapping cards */
  const hookTotal = hookCount(hooksCur);
  const now = Date.now();
  const webhook = {
    total: hookTotal, totalChange: change(hookTotal, hookCount(hooksPrev)),
    delivered: hookCount(hooksCur, "delivered"), failed: hookCount(hooksCur, "failed"), pending: hookCount(hooksCur, "pending"),
  };
  const auth = {
    ok: c.total - c.auth, failed: c.auth, total: c.total,
    expired: ints.filter((i) => i.tokenExpiresAt && i.tokenExpiresAt.getTime() < now).length,
    expiring: ints.filter((i) => i.tokenExpiresAt && i.tokenExpiresAt.getTime() >= now && i.tokenExpiresAt.getTime() < now + 7 * 86400000).length,
  };
  const mapping = {
    mapped: maps.filter((m) => m.status === "mapped").length, unmapped: maps.filter((m) => m.status !== "mapped").length, total: maps.length,
    newValues: maps.filter((m) => m.createdAt.getTime() > now - 86400000).length,
    errors: c.mapping, errorsChange: change(c.mapping, p.mapping),
  };

  /* alerts: integration alerts follow the filters, others always show */
  const critical = alertRows
    .filter((a) => a.entityType !== "integration" || byId.has(a.entityId!))
    .map((a) => {
      const i = a.entityType === "integration" ? byId.get(a.entityId!) : undefined;
      return { ...a, integration: i?.partner ?? null, href: i ? partnerHref(i) : null };
    });

  /* recent activity: latest requests and webhook deliveries */
  const recent = [
    ...recentLogs.map((l) => ({ at: l.createdAt, event: "Request", integrationId: l.integrationId, endpoint: l.endpoint, ok: l.statusCode < 400, ms: l.latencyMs as number | null })),
    ...recentHooks.map((h) => ({ at: h.createdAt, event: "Webhook", integrationId: h.integrationId, endpoint: `/${h.event}`, ok: h.status === "delivered", ms: null })),
  ].sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, 6)
    .map((r) => {
      const i = byId.get(r.integrationId);
      return { ...r, time: hhmm(r.at), partner: i?.partner ?? "-", href: i ? partnerHref(i) : null };
    });

  return {
    kpis, charts: { hourly, daily, weekly, latency }, health, topErrors, webhook, auth, mapping, critical, recent,
    options: { partners: partners.map((p) => p.name).filter(Boolean) as string[], endpoints: endpoints.map((e) => e.endpoint) },
  };
}

export type DashboardData = Awaited<ReturnType<typeof dashboardData>>;
