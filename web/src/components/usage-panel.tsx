import { and, count, eq, gte, inArray, sql } from "drizzle-orm";
import { db, apiLogs, integrations } from "@/db";
import { percentile } from "@/lib/metrics";
import { fmt, routeOf } from "@/lib/utils";
import { StatCard, StatGrid } from "@/components/stat-card";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { AreaChartBox, LineChartBox } from "@/components/charts";
import { DataTable } from "@/components/data-table";

/** API traffic charts + breakdown for a set of integrations (14 days). */
export async function UsagePanel({ integrationIds, showBreakdown }: { integrationIds: number[]; showBreakdown?: boolean }) {
  if (!integrationIds.length) {
    return <Card><CardBody className="py-14 text-center text-muted">No integrations configured, so there is no API usage to show.</CardBody></Card>;
  }
  const days = 14;
  const since = new Date(Date.now() - days * 86400000);
  const where = and(inArray(apiLogs.integrationId, integrationIds), gte(apiLogs.createdAt, since));
  const [logs, byPath, byInt] = await Promise.all([
    db.select({ createdAt: apiLogs.createdAt, statusCode: apiLogs.statusCode, latencyMs: apiLogs.latencyMs }).from(apiLogs).where(where),
    db.select({ endpoint: apiLogs.endpoint, method: apiLogs.method, n: count(), errors: sql<number>`sum(${apiLogs.statusCode} >= 400)`, avg: sql<number>`avg(${apiLogs.latencyMs})` })
      .from(apiLogs).where(where).groupBy(apiLogs.endpoint, apiLogs.method),
    db.select({ name: integrations.name, n: count(), errors: sql<number>`sum(${apiLogs.statusCode} >= 400)`, avg: sql<number>`avg(${apiLogs.latencyMs})` })
      .from(apiLogs).innerJoin(integrations, eq(apiLogs.integrationId, integrations.id)).where(where).groupBy(integrations.name).orderBy(sql`count(*) desc`),
  ]);
  const routes = new Map<string, { endpoint: string; method: string; n: number; errors: number; ms: number }>();
  for (const p of byPath) {
    const endpoint = routeOf(p.endpoint), k = `${p.method} ${endpoint}`, r = routes.get(k) ?? { endpoint, method: p.method, n: 0, errors: 0, ms: 0 };
    r.n += p.n; r.errors += Number(p.errors); r.ms += Number(p.avg) * p.n;
    routes.set(k, r);
  }
  const byEndpoint = [...routes.values()].map((r) => ({ ...r, avg: r.ms / r.n })).sort((a, b) => b.n - a.n);
  const buckets = new Map<string, { ok: number; err: number; lat: number[] }>();
  for (let i = days - 1; i >= 0; i--) buckets.set(new Date(Date.now() - i * 86400000).toISOString().slice(5, 10), { ok: 0, err: 0, lat: [] });
  for (const l of logs) {
    const b = buckets.get(l.createdAt.toISOString().slice(5, 10));
    if (!b) continue;
    if (l.statusCode >= 400) b.err++; else b.ok++;
    b.lat.push(l.latencyMs);
  }
  const daily = [...buckets.entries()].map(([day, b]) => ({ day, success: b.ok, errors: b.err, p95: percentile(b.lat, 95) }));
  const errors = logs.filter((l) => l.statusCode >= 400).length;

  return (
    <>
      <StatGrid>
        <StatCard label="Requests (14d)" value={fmt.num(logs.length)} />
        <StatCard label="Daily average" value={fmt.num(Math.round(logs.length / days))} tone="info" />
        <StatCard label="Success rate" value={fmt.pct(logs.length ? ((logs.length - errors) / logs.length) * 100 : 0, 2)} tone="success" />
        <StatCard label="P95 latency" value={fmt.ms(percentile(logs.map((l) => l.latencyMs), 95))} tone="warning" />
      </StatGrid>
      <div className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Requests per day" />
          <CardBody><AreaChartBox data={daily} x="day" stacked series={[{ key: "success", label: "Successful", color: "#49ae9c" }, { key: "errors", label: "Errors", color: "#d9534f" }]} /></CardBody>
        </Card>
        <Card>
          <CardHeader title="P95 latency per day" />
          <CardBody><LineChartBox data={daily} x="day" unit="ms" series={[{ key: "p95", label: "P95", color: "#e3b10e" }]} /></CardBody>
        </Card>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {showBreakdown && (
          <Card>
            <CardHeader title="By integration" />
            <DataTable rows={byInt} columns={[
              { header: "Integration", cell: (r) => <span className="font-medium">{r.name}</span> },
              { header: "Requests", align: "right", cell: (r) => fmt.num(r.n) },
              { header: "Error rate", align: "right", cell: (r) => fmt.pct((Number(r.errors) / r.n) * 100, 2) },
              { header: "Avg latency", align: "right", cell: (r) => fmt.ms(Number(r.avg)) },
            ]} />
          </Card>
        )}
        <Card className={showBreakdown ? "" : "xl:col-span-2"}>
          <CardHeader title="By endpoint" />
          <DataTable rows={byEndpoint} columns={[
            { header: "Endpoint", cell: (r) => <code className="font-mono text-xs"><b>{r.method}</b> {r.endpoint}</code> },
            { header: "Requests", align: "right", cell: (r) => fmt.num(r.n) },
            { header: "Errors", align: "right", cell: (r) => fmt.num(Number(r.errors)) },
            { header: "Avg latency", align: "right", cell: (r) => fmt.ms(Number(r.avg)) },
          ]} />
        </Card>
      </div>
    </>
  );
}
