import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";

/* PRD 11.15 Survey Reports: traffic, starts, completes, terminates, quotas, IR and LOI for every survey, with the
   observed incidence and length against what was quoted. From Survey Performance. */

type Sp = Record<string, string | undefined>;
type Row = Record<string, string | number | null>;
export const SURVEY_RANGES: [string, string][] = [["7", "Last 7 Days"], ["30", "Last 30 Days"], ["90", "Last 90 Days"], ["all", "Since Start"]];
export const SURVEY_STATUSES = ["draft", "testing", "ready", "live", "paused", "closed", "reconciliation"];
const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];

export async function loadSurveyReports(sp: Sp = {}) {
  const range = SURVEY_RANGES.some(([r]) => r === sp.range) ? sp.range! : "30";
  const from = range === "all" ? "1970-01-01" : new Date(Date.now() - Number(range) * 864e5).toISOString().slice(0, 10);
  const [svs, perf, quotas, cls, projs] = await Promise.all([
    run(sql`SELECT s.id, s.code, s.name, s.status, s.country, s.language, s.cpi, s.loi, s.ir, s.required_completes, s.completes, s.project_id, s.client_id, c.name AS client, p.code AS project
      FROM surveys s LEFT JOIN clients c ON c.id = s.client_id LEFT JOIN projects p ON p.id = s.project_id ORDER BY s.code`),
    run(sql`SELECT survey_id, SUM(traffic) AS traffic, SUM(starts) AS starts, SUM(completes) AS rec, SUM(terminates) AS terms, SUM(quota_full) AS qf, SUM(security_terms) AS sec,
      SUM(loi_minutes) AS loi, SUM(revenue) AS rev, SUM(cost) AS cost, COUNT(DISTINCT supplier_id) AS suppliers FROM supplier_performance_daily WHERE day >= ${from} GROUP BY survey_id`),
    run(sql`SELECT survey_id, COUNT(*) AS n, SUM(status = 'full' OR achieved >= target) AS full, SUM(status = 'open' AND achieved < target AND achieved >= target * warn_pct / 100) AS near FROM survey_quotas GROUP BY survey_id`),
    run(sql`SELECT id, name FROM clients ORDER BY name`), run(sql`SELECT id, code, name FROM projects ORDER BY code`),
  ]);
  const all = svs.map((s) => {
    const p = perf.find((x) => Number(x.survey_id) === Number(s.id)), q = quotas.find((x) => Number(x.survey_id) === Number(s.id));
    const starts = Number(p?.starts ?? 0), rec = Number(p?.rec ?? 0), terms = Number(p?.terms ?? 0);
    return {
      id: Number(s.id), code: String(s.code), name: String(s.name), status: String(s.status), country: String(s.country ?? ""), language: String(s.language ?? ""), client: String(s.client ?? ""), clientId: Number(s.client_id),
      project: String(s.project ?? ""), projectId: Number(s.project_id), cpi: Number(s.cpi), expLoi: Number(s.loi), expIr: Number(s.ir), required: Number(s.required_completes), delivered: Number(s.completes),
      traffic: Number(p?.traffic ?? 0), starts, rec, terms, qf: Number(p?.qf ?? 0), sec: Number(p?.sec ?? 0), suppliers: Number(p?.suppliers ?? 0),
      ir: rec + terms ? (rec / (rec + terms)) * 100 : null, loi: rec ? Number(p?.loi ?? 0) / rec : null, conv: starts ? (rec / starts) * 100 : null,
      rev: Number(p?.rev ?? 0), cost: Number(p?.cost ?? 0), quotas: Number(q?.n ?? 0), quotasFull: Number(q?.full ?? 0), quotasNear: Number(q?.near ?? 0),
    };
  });
  const qx = sp.q?.trim().toLowerCase();
  const rows = all.filter((s) => (!sp.client || s.clientId === Number(sp.client)) && (!sp.project || s.projectId === Number(sp.project)) && (!sp.status || s.status === sp.status)
    && (!sp.country || s.country === sp.country) && (!qx || [s.code, s.name, s.project, s.client].some((v) => v.toLowerCase().includes(qx))))
    .sort((a, b) => b.starts - a.starts || a.code.localeCompare(b.code));
  const t = rows.reduce((a, s) => ({ traffic: a.traffic + s.traffic, starts: a.starts + s.starts, rec: a.rec + s.rec, terms: a.terms + s.terms, qf: a.qf + s.qf, sec: a.sec + s.sec, loi: a.loi + (s.loi ?? 0) * s.rec, rev: a.rev + s.rev, cost: a.cost + s.cost,
    expIrW: a.expIrW + s.expIr * (s.rec + s.terms), expLoiW: a.expLoiW + s.expLoi * s.rec, quotas: a.quotas + s.quotas, full: a.full + s.quotasFull, near: a.near + s.quotasNear }),
  { traffic: 0, starts: 0, rec: 0, terms: 0, qf: 0, sec: 0, loi: 0, rev: 0, cost: 0, expIrW: 0, expLoiW: 0, quotas: 0, full: 0, near: 0 });
  /* surveys whose incidence or length is well off the quote */
  const off = rows.filter((s) => s.rec >= 30 && ((s.ir != null && s.ir < s.expIr * 0.8) || (s.loi != null && s.loi > s.expLoi * 1.25)));
  return {
    range, rows, t, withTraffic: rows.filter((s) => s.starts > 0).length, off,
    opts: { clients: cls.map((c) => ({ value: String(c.id), label: String(c.name) })), projects: projs.map((p) => ({ value: String(p.id), label: `${p.code} ${p.name}` })),
      countries: [...new Set(all.map((s) => s.country).filter(Boolean))].sort().map((c) => ({ value: c, label: c })) },
  };
}
export type SurveyReportRow = Awaited<ReturnType<typeof loadSurveyReports>>["rows"][number];
