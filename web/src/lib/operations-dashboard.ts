import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { loadProjectReports } from "@/lib/project-reports";
import { TRAFFIC_RANGES, loadTrafficOverview } from "@/lib/traffic";

/* PRD 11.4 B Operations Dashboard: live projects and delivery risk, survey inventory, quotas, traffic (starts,
   completes, terminates, quota fulls) and supplier activity. Traffic comes from the Traffic & Operations session log. */

type Sp = Record<string, string | undefined>;
type Row = Record<string, string | number | null>;
export { TRAFFIC_RANGES };
export const SURVEY_STATES = ["draft", "testing", "ready", "live", "paused", "closed", "reconciliation"];
const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];

export async function loadOperations(sp: Sp = {}) {
  const range = TRAFFIC_RANGES.some(([r]) => r === sp.range) ? sp.range! : "24h";
  const [traffic, projects, inventory, quotas, lastSeen] = await Promise.all([
    loadTrafficOverview({ range }), loadProjectReports({}),
    run(sql`SELECT status, COUNT(*) AS n, SUM(required_completes) AS req, SUM(completes) AS done FROM surveys GROUP BY status`),
    run(sql`SELECT q.id, q.survey_id, q.name, q.quota_type, q.target, q.achieved, q.status, q.warn_pct, q.synced_at, s.code AS survey, s.status AS survey_status
      FROM survey_quotas q JOIN surveys s ON s.id = q.survey_id WHERE s.status IN ('live', 'paused')`),
    run(sql`SELECT d.supplier_id, s.name, s.code, s.status, MAX(d.created_at) AS last, SUM(d.created_at >= UTC_TIMESTAMP() - INTERVAL 1 DAY) AS today FROM routing_decisions d JOIN suppliers s ON s.id = d.supplier_id GROUP BY d.supplier_id, s.name, s.code, s.status`),
  ]);
  const at = (v: unknown) => (v == null ? "" : new Date(`${String(v).replace(" ", "T")}Z`).toISOString());
  const live = projects.rows.filter((p) => p.status === "Live" || p.status === "Paused");
  const risk = live.map((p) => {
    const daysLeft = p.end ? Math.ceil((Date.parse(p.end) - Date.now()) / 864e5) : null, togo = Math.max(0, p.required - p.completes);
    return { id: p.id, code: p.code, name: p.name, client: p.client, pm: p.pm, status: p.status, pace: p.pace, required: p.required, completes: p.completes, togo, end: p.end, daysLeft,
      perDay: daysLeft && daysLeft > 0 ? Math.ceil(togo / daysLeft) : togo, delivery: p.required ? (p.completes / p.required) * 100 : 0 };
  }).sort((a, b) => (a.pace === "behind" ? 0 : 1) - (b.pace === "behind" ? 0 : 1) || (a.daysLeft ?? 999) - (b.daysLeft ?? 999));

  const q = quotas.map((x) => { const target = Number(x.target), done = Number(x.achieved); return { id: Number(x.id), surveyId: Number(x.survey_id), survey: String(x.survey), name: String(x.name), type: String(x.quota_type), target, done, pct: target ? (done / target) * 100 : 0, status: String(x.status), warn: Number(x.warn_pct ?? 90) }; });
  const full = q.filter((x) => x.status === "full" || x.done >= x.target), near = q.filter((x) => x.status === "open" && x.done < x.target && x.pct >= x.warn), closed = q.filter((x) => x.status === "closed");
  const supplierActivity = lastSeen.map((s) => ({ incoming: 0, starts: 0, complete: 0, conversion: 0, exceptions: 0, ...traffic.bySupplier.find((b) => b.id === Number(s.supplier_id)), id: Number(s.supplier_id), name: String(s.name), code: String(s.code), status: String(s.status), last: at(s.last), today: Number(s.today ?? 0),
  }))
    .sort((a, b) => b.today - a.today || b.last.localeCompare(a.last));

  return {
    range, traffic,
    projects: { live: live.filter((p) => p.status === "Live").length, paused: live.filter((p) => p.status === "Paused").length, behind: risk.filter((r) => r.pace === "behind").length,
      endingSoon: risk.filter((r) => r.daysLeft != null && r.daysLeft >= 0 && r.daysLeft <= 7).length, risk },
    inventory: SURVEY_STATES.map((s) => { const x = inventory.find((i) => i.status === s); return { status: s, n: Number(x?.n ?? 0), req: Number(x?.req ?? 0), done: Number(x?.done ?? 0) }; }),
    quotas: { total: q.length, open: q.filter((x) => x.status === "open").length, full: full.length, near: near.length, closed: closed.length,
      watch: [...near, ...full.filter((x) => x.status !== "full")].sort((a, b) => b.pct - a.pct).slice(0, 8) },
    supplierActivity,
  };
}
