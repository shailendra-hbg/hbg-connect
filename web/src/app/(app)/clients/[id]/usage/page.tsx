import Link from "next/link";
import { and, count, desc, eq, gte, inArray, like, lt, or, sql, type SQL } from "drizzle-orm";
import { db, apiLogs, clients, integrations } from "@/db";
import { requirePermission } from "@/lib/auth";
import { percentile } from "@/lib/metrics";
import { flat, type SP } from "@/lib/query";
import { CUSTOM, customRange, rangeLabel } from "@/lib/date-range";
import { cn, fmt } from "@/lib/utils";
import { Card, CardHeader } from "@/components/ui/card";
import { StatCard, StatGrid } from "@/components/stat-card";
import { StatusBadge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { Table } from "@/components/ui/table";
import { FilterBar } from "@/components/filter-bar";
import { Pagination } from "@/components/pagination";
import { PagedTable } from "@/components/client-pagination";
import { LatencyChart, RequestDetails, ResponseChart, UsageFilters, VolumeChart, type RequestRow } from "./usage-widgets";

const HOUR = 3600000;
const RANGES = { "24h": ["Last 24 Hours", 24 * HOUR], "7d": ["Last 7 Days", 7 * 24 * HOUR], "30d": ["Last 30 Days", 30 * 24 * HOUR] } as const;
const P95_TARGET = 500;
const PAGE = 5; // pageLength: 5 in the original

const reqId = (n: number) => `req_${n.toString(16).padStart(8, "0")}`;
const statusOf = (code: number) => (code === 429 ? "Rate Limited" : code < 400 ? "Success" : "Failed");
const rateTone = (p: number) => (p >= 99 ? "text-[#28a745]" : p >= 95 ? "text-[#e3b10e]" : "text-[#d9534f]");

export default async function ClientUsage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SP> }) {
  await requirePermission("clients");
  const id = Number((await params).id);
  const sp = flat(await searchParams);
  const custom = sp.range === CUSTOM ? customRange(sp.from, sp.to) : null;
  const range = custom ? CUSTOM : ((sp.range && sp.range in RANGES ? sp.range : "24h") as keyof typeof RANGES);
  const end = custom ? custom.end.getTime() : Date.now();
  const start = custom ? custom.start.getTime() : end - RANGES[range as keyof typeof RANGES][1];
  const span = end - start;

  const [[c], allInts] = await Promise.all([
    db.select().from(clients).where(eq(clients.id, id)),
    db.select({ id: integrations.id, name: integrations.name, environment: integrations.environment, apiVersion: integrations.apiVersion }).from(integrations).where(eq(integrations.clientId, id)),
  ]);
  const ints = allInts.filter((i) => (!sp.env || i.environment === sp.env) && (!sp.version || i.apiVersion === sp.version));
  const ids = ints.length ? ints.map((i) => i.id) : [-1];
  const byId = new Map(ints.map((i) => [i.id, i]));

  /* recent requests table: search / method / status, 5 per page */
  const reqWhere: (SQL | undefined)[] = [inArray(apiLogs.integrationId, ids), gte(apiLogs.createdAt, new Date(start)), lt(apiLogs.createdAt, new Date(end))];
  if (sp.q) {
    const hex = /^req_([0-9a-f]+)$/i.exec(sp.q.trim());
    reqWhere.push(hex ? eq(apiLogs.id, parseInt(hex[1], 16)) : or(like(apiLogs.endpoint, `%${sp.q}%`), like(apiLogs.errorType, `%${sp.q}%`)));
  }
  if (sp.method) reqWhere.push(eq(apiLogs.method, sp.method));
  if (sp.status === "success") reqWhere.push(lt(apiLogs.statusCode, 400));
  if (sp.status === "failed") reqWhere.push(and(gte(apiLogs.statusCode, 400), sql`${apiLogs.statusCode} <> 429`));
  if (sp.status === "rate-limited") reqWhere.push(eq(apiLogs.statusCode, 429));
  const page = Math.max(1, Number(sp.page) || 1);

  const [logs, [{ prevTotal }], [{ monthTotal }], recent, [{ recentTotal }]] = await Promise.all([
    db.select({ statusCode: apiLogs.statusCode, latencyMs: apiLogs.latencyMs, endpoint: apiLogs.endpoint, method: apiLogs.method, createdAt: apiLogs.createdAt })
      .from(apiLogs).where(and(inArray(apiLogs.integrationId, ids), gte(apiLogs.createdAt, new Date(start)), lt(apiLogs.createdAt, new Date(end)))),
    db.select({ prevTotal: count() }).from(apiLogs).where(and(inArray(apiLogs.integrationId, ids), gte(apiLogs.createdAt, new Date(start - span)), lt(apiLogs.createdAt, new Date(start)))),
    db.select({ monthTotal: count() }).from(apiLogs).where(and(inArray(apiLogs.integrationId, allInts.length ? allInts.map((i) => i.id) : [-1]),
      gte(apiLogs.createdAt, new Date(new Date().getFullYear(), new Date().getMonth(), 1)))),
    db.select().from(apiLogs).where(and(...reqWhere)).orderBy(desc(apiLogs.createdAt)).limit(PAGE).offset((page - 1) * PAGE),
    db.select({ recentTotal: count() }).from(apiLogs).where(and(...reqWhere)),
  ]);

  /* KPIs */
  const total = logs.length;
  const failed = logs.filter((l) => l.statusCode >= 400).length;
  const successRate = total ? ((total - failed) / total) * 100 : null;
  const p95 = total ? percentile(logs.map((l) => l.latencyMs), 95) : null;
  const change = prevTotal ? ((total - prevTotal) / prevTotal) * 100 : 0;

  /* chart buckets: 2-hour slots for 24h, days otherwise */
  const hourly = range === "24h" || (custom != null && custom.days <= 2);
  const bucketMs = hourly ? 2 * HOUR : 24 * HOUR;
  const n = Math.max(1, Math.round(span / bucketMs));
  /* a custom range starts at local midnight, so its buckets start there too */
  const first = custom ? start : Math.floor(start / bucketMs) * bucketMs + bucketMs;
  const buckets = Array.from({ length: n }, (_, i) => ({ t: first + i * bucketMs, ok: 0, bad: 0, lat: [] as number[] }));
  for (const l of logs) {
    const b = buckets[Math.min(n - 1, Math.max(0, Math.floor((l.createdAt.getTime() - first) / bucketMs)))];
    if (l.statusCode >= 400) b.bad++; else b.ok++;
    b.lat.push(l.latencyMs);
  }
  const label = (t: number) => (hourly ? new Date(t).toTimeString().slice(0, 5) : new Date(t).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }));
  const labels = buckets.map((b) => label(b.t));

  /* response classes */
  const r2 = logs.filter((l) => l.statusCode < 400).length;
  const r4 = logs.filter((l) => l.statusCode >= 400 && l.statusCode < 500).length;
  const r5 = logs.filter((l) => l.statusCode >= 500).length;
  const limit = c.monthlyRequestLimit;
  const used = limit ? (monthTotal / limit) * 100 : 0;

  /* endpoints: ids in the path (/getSurveyTargeting/4665209, /surveys/SUR-000001) are grouped as one endpoint */
  const routeOf = (p: string) => p.split("?")[0].replace(/\/(\d+|[A-Z]{2,4}-\d{3,}|[0-9a-f]{16,}|[0-9a-f-]{36})(?=\/|$)/gi, "/{id}");
  const eps = new Map<string, { endpoint: string; method: string; n: number; bad: number; lat: number[] }>();
  for (const l of logs) {
    const route = routeOf(l.endpoint), k = `${l.method} ${route}`;
    const e = eps.get(k) ?? { endpoint: route, method: l.method, n: 0, bad: 0, lat: [] };
    e.n++; if (l.statusCode >= 400) e.bad++; e.lat.push(l.latencyMs);
    eps.set(k, e);
  }
  const endpoints = [...eps.values()].sort((a, b) => b.n - a.n).map((e) => {
    const rate = ((e.n - e.bad) / e.n) * 100;
    return { ...e, rate, share: (e.n / total) * 100, p95: percentile(e.lat, 95), health: rate >= 99 ? "Healthy" : rate >= 95 ? "Warning" : "Critical" };
  });

  const rows: RequestRow[] = recent.map((l) => ({
    id: reqId(l.id), time: l.createdAt.toTimeString().slice(0, 8), when: l.createdAt.toISOString(), method: l.method, endpoint: l.endpoint,
    status: statusOf(l.statusCode), http: l.statusCode, latency: fmt.ms(l.latencyMs),
    environment: byId.get(l.integrationId)?.environment === "sandbox" ? "Sandbox" : "Production",
    error: l.errorType, integration: byId.get(l.integrationId)?.name ?? "—",
  }));

  const exportRows = [
    ["Metric", "Value"], ["Client", c.name], ["Date range", custom ? rangeLabel(custom.from, custom.to) : RANGES[range as keyof typeof RANGES][0]], ["Environment", sp.env || "All"], ["API version", sp.version || "All"],
    ["Total API requests", String(total)], ["Success rate %", successRate?.toFixed(2) ?? ""], ["Failed requests", String(failed)], ["P95 latency ms", String(p95 ?? "")],
    [], ["Endpoint", "Method", "Requests", "Share %", "Success rate %", "P95 ms", "Health"],
    ...endpoints.map((e) => [e.endpoint, e.method, String(e.n), e.share.toFixed(1), e.rate.toFixed(2), String(e.p95), e.health]),
  ];

  return (
    <>
      <UsageFilters ranges={Object.entries(RANGES).map(([value, [l]]) => ({ value, label: l }))} versions={[...new Set(allInts.map((i) => i.apiVersion))].sort()} exportRows={exportRows} />

      <StatGrid at="xl">
        <StatCard label="Total API Requests" value={fmt.compact(total)} hint={`${Math.abs(change).toFixed(1)}% vs previous period`}
          hintTone={change >= 0 ? "green" : "red"} hintIcon={change >= 0 ? "fas fa-arrow-up" : "fas fa-arrow-down"} icon={<Icon name="fas fa-exchange-alt" />} />
        <StatCard label="Success Rate" value={fmt.pct(successRate, 2)} hint={successRate == null ? "No traffic" : successRate >= 99 ? "Healthy" : successRate >= 95 ? "Degraded" : "Unhealthy"}
          hintTone={successRate == null || successRate >= 99 ? "green" : successRate >= 95 ? "yellow" : "red"} icon={<Icon name="fas fa-check" />} />
        <StatCard label="Failed Requests" value={fmt.num(failed)} hint="4xx + 5xx responses" hintTone="red" icon={<Icon name="fas fa-exclamation-triangle" />} />
        <StatCard label="P95 Latency" value={fmt.ms(p95)} hint={`${p95 != null && p95 > P95_TARGET ? "Above" : "Within"} ${P95_TARGET} ms target`} hintTone={p95 != null && p95 > P95_TARGET ? "red" : "muted"} icon={<Icon name="fas fa-tachometer-alt" />} />
      </StatGrid>

      <div className="grid grid-cols-1 gap-x-[15px] lg:grid-cols-2">
        <Card className="mb-[10px]">
          <CardHeader icon={<Icon name="fas fa-chart-bar" />} title="API Request Volume" description="Successful and failed API requests" />
          <div className="p-5"><VolumeChart labels={labels} success={buckets.map((b) => b.ok)} failed={buckets.map((b) => b.bad)} /></div>
        </Card>
        <Card className="mb-[10px]">
          <CardHeader icon={<Icon name="fas fa-server" />} iconTone="green" title="API Latency" description="P50 and P95 latency per time bucket" />
          <div className="p-5"><LatencyChart labels={labels} p50={buckets.map((b) => percentile(b.lat, 50))} p95={buckets.map((b) => percentile(b.lat, 95))} /></div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-x-[15px] lg:grid-cols-12">
        <Card className="mb-[10px] lg:col-span-4">
          <CardHeader icon={<Icon name="fas fa-chart-pie" />} iconTone="purple" title="Response Codes" description="HTTP response distribution" />
          <div className="p-5">
            <ResponseChart values={[r2, r4, r5]} />
            <div className="mt-2">
              {([["2xx Success", "#19b66a", r2], ["4xx Client Error", "#f5a623", r4], ["5xx Server Error", "#ff4055", r5]] as const).map(([k, color, v]) => (
                <div key={k} className="flex items-center justify-between border-b border-[#f0f2f5] py-[7px] text-[11px] last:border-b-0">
                  <span><span className="mr-1.5 inline-block h-2 w-5 rounded-[7px] align-middle" style={{ background: color }} />{k}</span>
                  <strong>{fmt.num(v)}</strong>
                </div>
              ))}
            </div>
            <div className="mt-[15px] rounded-lg border border-[#e5ebf1] bg-[#f8fbfe] p-[13px]">
              <div className="flex justify-between">
                <span className="text-xs font-bold text-primary">Monthly API Limit</span>
                <span className="text-[16px] font-bold text-primary">{limit ? fmt.pct(used) : "Unlimited"}</span>
              </div>
              <div className="mb-[7px] mt-2.5 h-[7px] overflow-hidden rounded-[10px] bg-[#e8eef5]">
                <div className={cn("h-full", used >= 90 ? "bg-[#dc3545]" : used >= 75 ? "bg-[#ffc107]" : "bg-[#007bff]")} style={{ width: `${Math.min(100, used)}%` }} />
              </div>
              <div className="text-[11px] text-[#6c757d]">{fmt.num(monthTotal)} of {limit ? fmt.num(limit) : "unlimited"} requests this month</div>
            </div>
          </div>
        </Card>
        <Card className="mb-[10px] lg:col-span-8">
          <CardHeader icon={<Icon name="fas fa-list-ul" />} iconTone="orange" title="Endpoint Performance" description="Requests and success rate by endpoint"
            actions={<span className="text-[11px] text-[#6c757d]">{endpoints.length} endpoints</span>} />
          {/* 10 endpoints per page */}
          <PagedTable colSpan={6} pageSize={10} entity="endpoints" empty="No API requests for the selected filters."
            head={<thead><tr><th>Endpoint</th><th>Requests</th><th>Traffic</th><th>Success Rate</th><th>P95</th><th>Health</th></tr></thead>}
            rows={endpoints.map((e) => (
                <tr key={`${e.method} ${e.endpoint}`}>
                  <td>
                    <div className="text-[11px] font-bold text-primary">{e.endpoint}</div>
                    <span className={cn("text-[10px] font-bold", e.method === "GET" ? "text-[#1677ff]" : e.method === "POST" ? "text-[#19a963]" : "text-[#e09a13]")}>{e.method}</span>
                  </td>
                  <td>{fmt.num(e.n)}</td>
                  <td>{fmt.pct(e.share)} of requests</td>
                  <td><span className={cn("font-semibold", rateTone(e.rate))}>{fmt.pct(e.rate, 2)}</span></td>
                  <td>{fmt.ms(e.p95)}</td>
                  <td>
                    <span className={cn("font-semibold", e.health === "Healthy" ? "text-[#28a745]" : e.health === "Warning" ? "text-[#e3b10e]" : "text-[#d9534f]")}>
                      <Icon name={e.health === "Healthy" ? "fas fa-check-circle" : e.health === "Warning" ? "fas fa-exclamation-triangle" : "fas fa-times-circle"} className="mr-1" />{e.health}
                    </span>
                  </td>
                </tr>
              ))} />
          <div className="border-t border-[#edf0f4] px-4 py-2 text-[10px] text-[#6c757d]">Figures cover the selected date range, environment and API version.</div>
        </Card>
      </div>

      <Card className="mb-[10px]">
        <CardHeader icon={<Icon name="fas fa-history" />} title="Recent API Requests" description="Search and inspect individual requests"
          actions={<Link href={`/clients/${id}/activity`} className="inline-flex items-center rounded-[7px] border border-[#dce3eb] bg-white px-[13px] py-1.5 text-xs text-[#657087] hover:bg-[#f7f9fc] hover:text-primary">View Full Activity <Icon name="fas fa-arrow-right" className="ml-1" /></Link>} />
        <FilterBar search="Search endpoint, request ID, error..."
          filters={[
            { name: "method", label: "All Methods", options: ["GET", "POST", "PUT"].map((m) => ({ value: m, label: m })) },
            { name: "status", label: "All Status", options: [{ value: "success", label: "Success" }, { value: "failed", label: "Failed" }, { value: "rate-limited", label: "Rate Limited" }] },
          ]} />
        <Table>
          <thead><tr><th>Time</th><th>Method</th><th>Endpoint</th><th>Status</th><th>HTTP</th><th>Latency</th><th>Environment</th><th>Integration</th><th>Request ID</th><th>Action</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={10} className="dt-empty">No requests match these filters.</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.time}</td>
                <td><span className={cn("text-[10px] font-bold", r.method === "POST" ? "text-[#28a745]" : "text-primary")}>{r.method}</span></td>
                <td className="font-bold text-primary">{r.endpoint}</td>
                <td><StatusBadge value={r.status} tone={r.status === "Success" ? "success" : r.status === "Rate Limited" ? "warning" : "danger"} /></td>
                <td>{r.http}</td>
                <td>{r.latency}</td>
                <td>{r.environment}</td>
                <td>{r.integration}</td>
                <td>{r.id}</td>
                <td><RequestDetails row={r} client={c.name} /></td>
              </tr>
            ))}
          </tbody>
        </Table>
        <Pagination page={page} pageSize={PAGE} total={recentTotal} searchParams={sp} entity="requests" />
      </Card>
    </>
  );
}
