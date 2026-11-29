import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { utcOf, ymd } from "@/lib/db-time";

/* PRD 11.8 Integration Testing: test cases per integration, their latest result and evidence, and whether the
   integration is ready for UAT sign-off (every critical and high case passed, nothing failed). */

type Row = Record<string, string | number | null | Date>;
const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];
export type TestCase = { id: number; code: string; suite: string; name: string; method: string; endpoint: string; expectedStatus: number; expectedResponse: string; priority: string;
  environment: string; result: string; actualStatus: number | null; actualResponse: string | null; evidence: string | null; runBy: string | null; runAt: Date | null };

export async function loadIntegrationTests(sp: Record<string, string | undefined>) {
  const [ints, agg] = await Promise.all([
    run(sql`SELECT i.id, i.code, i.name, i.type, i.status, i.lifecycle_stage, i.uat_certified_at, i.api_version, COALESCE(c.name, s.name) AS partner FROM integrations i
      LEFT JOIN clients c ON c.id = i.client_id LEFT JOIN suppliers s ON s.id = i.supplier_id ORDER BY i.name`),
    run(sql`SELECT integration_id, COUNT(*) AS total, SUM(result = 'passed') AS passed, SUM(result = 'failed') AS failed, SUM(result = 'blocked') AS blocked, SUM(result = 'not_run') AS not_run,
      SUM(priority IN ('critical', 'high') AND result <> 'passed') AS must, MAX(run_at) AS last_run FROM integration_test_cases GROUP BY integration_id`),
  ]);
  const list = ints.map((i) => {
    const a = agg.find((x) => Number(x.integration_id) === Number(i.id));
    const n = (k: string) => Number(a?.[k] ?? 0);
    const total = n("total"), failed = n("failed") + n("blocked");
    return { id: Number(i.id), code: String(i.code), name: String(i.name), type: String(i.type), status: String(i.status), stage: String(i.lifecycle_stage), version: String(i.api_version), partner: String(i.partner ?? "—"),
      uat: utcOf(ymd(i.uat_certified_at)), total, passed: n("passed"), failed, notRun: n("not_run"), lastRun: utcOf(a?.last_run),
      ready: total > 0 && failed === 0 && n("must") === 0 };
  }).sort((a, b) => Number(!!a.uat) - Number(!!b.uat) || b.failed - a.failed || a.name.localeCompare(b.name));
  const selected = list.find((i) => String(i.id) === sp.id) ?? list[0];
  const cases = selected ? await run(sql`SELECT t.*, u.name AS run_by_name FROM integration_test_cases t LEFT JOIN users u ON u.id = t.run_by WHERE t.integration_id = ${selected.id}
    ORDER BY FIELD(t.result, 'failed', 'blocked', 'not_run', 'passed'), FIELD(t.priority, 'critical', 'high', 'medium'), t.code`) : [];
  const all = list.reduce((t, i) => ({ total: t.total + i.total, passed: t.passed + i.passed, failed: t.failed + i.failed, notRun: t.notRun + i.notRun }), { total: 0, passed: 0, failed: 0, notRun: 0 });
  return {
    list, selected, all, awaiting: list.filter((i) => !i.uat).length,
    cases: cases.map((t): TestCase => ({ id: Number(t.id), code: String(t.code), suite: String(t.suite), name: String(t.name), method: String(t.method), endpoint: String(t.endpoint), expectedStatus: Number(t.expected_status),
      expectedResponse: String(t.expected_response), priority: String(t.priority), environment: String(t.environment), result: String(t.result), actualStatus: t.actual_status == null ? null : Number(t.actual_status),
      actualResponse: t.actual_response == null ? null : String(t.actual_response), evidence: t.evidence == null ? null : String(t.evidence), runBy: t.run_by_name == null ? null : String(t.run_by_name), runAt: utcOf(t.run_at) })),
  };
}
