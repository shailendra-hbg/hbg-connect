import "server-only";
import { and, eq, gte, sql, isNotNull, inArray } from "drizzle-orm";
import { db, apiLogs, integrations, clients, suppliers, webhooks, respondentChecks } from "@/db";

export function percentile(values: number[], p: number) {
  if (!values.length) return 0;
  const s = [...values].sort((a, b) => a - b);
  const idx = Math.min(s.length - 1, Math.max(0, Math.ceil((p / 100) * s.length) - 1));
  return s[idx];
}

const dayKey = (d: Date) => d.toISOString().slice(5, 10); // MM-DD

/** Per-day API volume, errors and latency percentiles for the last N days. */
export async function apiDaily(days = 14, integrationId?: number) {
  const since = new Date(Date.now() - days * 86400000);
  const rows = await db
    .select({ createdAt: apiLogs.createdAt, statusCode: apiLogs.statusCode, latencyMs: apiLogs.latencyMs, type: integrations.type })
    .from(apiLogs)
    .innerJoin(integrations, eq(apiLogs.integrationId, integrations.id))
    .where(and(gte(apiLogs.createdAt, since), integrationId ? eq(apiLogs.integrationId, integrationId) : undefined));

  const buckets = new Map<string, { demand: number; supply: number; errors: number; lat: number[] }>();
  for (let i = days - 1; i >= 0; i--) buckets.set(dayKey(new Date(Date.now() - i * 86400000)), { demand: 0, supply: 0, errors: 0, lat: [] });
  for (const r of rows) {
    const b = buckets.get(dayKey(r.createdAt));
    if (!b) continue;
    if (r.type === "supply") b.supply++;
    else b.demand++;
    if (r.statusCode >= 400) b.errors++;
    b.lat.push(r.latencyMs);
  }
  return [...buckets.entries()].map(([day, b]) => {
    const total = b.demand + b.supply;
    return {
      day, demand: b.demand, supply: b.supply, total, errors: b.errors,
      errorRate: total ? +((b.errors / total) * 100).toFixed(2) : 0,
      p50: percentile(b.lat, 50), p95: percentile(b.lat, 95),
    };
  });
}

/** Summary over a window (hours) with comparison to the previous window. */
export async function apiSummary(hours = 24) {
  const now = Date.now();
  const since = new Date(now - 2 * hours * 3600000);
  const rows = await db
    .select({ createdAt: apiLogs.createdAt, statusCode: apiLogs.statusCode, latencyMs: apiLogs.latencyMs, errorType: apiLogs.errorType })
    .from(apiLogs)
    .where(gte(apiLogs.createdAt, since));
  const cut = now - hours * 3600000;
  const cur = rows.filter((r) => r.createdAt.getTime() >= cut);
  const prev = rows.filter((r) => r.createdAt.getTime() < cut);
  const calc = (rs: typeof rows) => ({
    total: rs.length,
    errors: rs.filter((r) => r.statusCode >= 400).length,
    authFailures: rs.filter((r) => r.statusCode === 401).length,
    mappingErrors: rs.filter((r) => r.errorType === "Mapping Error").length,
    p95: percentile(rs.map((r) => r.latencyMs), 95),
  });
  const c = calc(cur);
  const p = calc(prev);
  const delta = (a: number, b: number) => (b ? ((a - b) / b) * 100 : 0);
  return {
    ...c,
    errorRate: c.total ? (c.errors / c.total) * 100 : 0,
    deltaTotal: delta(c.total, p.total),
    deltaP95: delta(c.p95, p.p95),
    deltaErrors: delta(c.errors, p.errors),
  };
}

/** Per-integration health stats over the window (hours). */
export async function integrationStats(hours = 24) {
  const since = new Date(Date.now() - hours * 3600000);
  const list = await db
    .select({
      id: integrations.id, code: integrations.code, name: integrations.name, type: integrations.type,
      environment: integrations.environment, status: integrations.status, health: integrations.health,
      authType: integrations.authType, apiVersion: integrations.apiVersion, tokenExpiresAt: integrations.tokenExpiresAt, ownerId: integrations.ownerId,
      partner: sql<string>`coalesce(${clients.name}, ${suppliers.name})`,
      partnerCode: sql<string>`coalesce(${clients.code}, ${suppliers.code})`,
    })
    .from(integrations)
    .leftJoin(clients, eq(integrations.clientId, clients.id))
    .leftJoin(suppliers, eq(integrations.supplierId, suppliers.id))
    .orderBy(integrations.name);

  const logs = await db
    .select({ integrationId: apiLogs.integrationId, statusCode: apiLogs.statusCode, latencyMs: apiLogs.latencyMs, errorType: apiLogs.errorType, createdAt: apiLogs.createdAt })
    .from(apiLogs)
    .where(gte(apiLogs.createdAt, since));

  const lastOk = await db
    .select({ integrationId: apiLogs.integrationId, at: sql<Date>`max(${apiLogs.createdAt})` })
    .from(apiLogs)
    .where(sql`${apiLogs.statusCode} < 400`)
    .groupBy(apiLogs.integrationId);
  const lastOkMap = new Map(lastOk.map((r) => [r.integrationId, r.at ? new Date(r.at) : null]));

  return list.map((i) => {
    const mine = logs.filter((l) => l.integrationId === i.id);
    const errs = mine.filter((l) => l.statusCode >= 400);
    const lastErr = errs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
    return {
      ...i,
      requests: mine.length,
      errors: errs.length,
      successRate: mine.length ? ((mine.length - errs.length) / mine.length) * 100 : null,
      errorRate: mine.length ? (errs.length / mine.length) * 100 : null,
      avgLatency: mine.length ? mine.reduce((s, l) => s + l.latencyMs, 0) / mine.length : null,
      p50: mine.length ? percentile(mine.map((l) => l.latencyMs), 50) : null,
      p95: mine.length ? percentile(mine.map((l) => l.latencyMs), 95) : null,
      lastSuccessAt: lastOkMap.get(i.id) ?? null,
      lastError: lastErr?.errorType ?? null,
      lastErrorAt: lastErr?.createdAt ?? null,
    };
  });
}

export async function topErrors(hours = 24 * 7, limit = 6) {
  const since = new Date(Date.now() - hours * 3600000);
  const rows = await db
    .select({ errorType: apiLogs.errorType, integrationId: apiLogs.integrationId, n: sql<number>`count(*)` })
    .from(apiLogs)
    .where(and(gte(apiLogs.createdAt, since), isNotNull(apiLogs.errorType)))
    .groupBy(apiLogs.errorType, apiLogs.integrationId);
  const names = new Map((await db.select({ id: integrations.id, name: integrations.name }).from(integrations)).map((r) => [r.id, r.name]));
  const byType = new Map<string, { count: number; top: { id: number; n: number } }>();
  for (const r of rows) {
    const n = Number(r.n);
    const e = byType.get(r.errorType!) ?? { count: 0, top: { id: r.integrationId, n: 0 } };
    e.count += n;
    if (n > e.top.n) e.top = { id: r.integrationId, n };
    byType.set(r.errorType!, e);
  }
  const total = [...byType.values()].reduce((s, e) => s + e.count, 0);
  return [...byType.entries()]
    .map(([type, e]) => ({ type, count: e.count, share: total ? (e.count / total) * 100 : 0, topIntegration: names.get(e.top.id) ?? "—" }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export async function webhookSummary(days = 7) {
  const since = new Date(Date.now() - days * 86400000);
  const rows = await db.select({ status: webhooks.status, n: sql<number>`count(*)` }).from(webhooks).where(gte(webhooks.createdAt, since)).groupBy(webhooks.status);
  const get = (s: string) => Number(rows.find((r) => r.status === s)?.n ?? 0);
  const total = rows.reduce((s, r) => s + Number(r.n), 0);
  return { total, delivered: get("delivered"), failed: get("failed"), pending: get("pending") };
}

export async function qualityDaily(days = 14, types?: string[]) {
  const since = new Date(Date.now() - days * 86400000);
  const rows = await db
    .select({ createdAt: respondentChecks.createdAt, result: respondentChecks.result })
    .from(respondentChecks)
    .where(and(gte(respondentChecks.createdAt, since), types ? inArray(respondentChecks.checkType, types) : undefined));
  const b = new Map<string, { pass: number; flag: number; block: number }>();
  for (let i = days - 1; i >= 0; i--) b.set(dayKey(new Date(Date.now() - i * 86400000)), { pass: 0, flag: 0, block: 0 });
  for (const r of rows) {
    const x = b.get(dayKey(r.createdAt));
    if (x && (r.result === "pass" || r.result === "flag" || r.result === "block")) x[r.result]++;
  }
  return [...b.entries()].map(([day, v]) => ({ day, ...v }));
}
