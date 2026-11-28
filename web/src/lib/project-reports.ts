import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";

/* project-reports.php: every project rolled up from its surveys. Delivery is the surveys' completes against required;
   traffic, incidence, LOI, quality terms, revenue and cost come from Survey Performance since each survey started. */

type Sp = Record<string, string | undefined>;
type Row = Record<string, string | number | null>;
export const LIFE = ["Live", "Paused", "Setup", "Draft", "Reconciliation", "Closed", "Archived"];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const dstr = (v: string | number | null) => (v == null ? "" : String(v).slice(0, 10));
const monthAdd = (m: string, n: number) => { const d = new Date(`${m}-01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
const lastDay = (m: string) => ymd(new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)));
export const mLabel = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

export function fieldPeriods(today: string) {
  const cur = today.slice(0, 7), q = Math.floor((+cur.slice(5) - 1) / 3), qs = `${cur.slice(0, 4)}-${String(q * 3 + 1).padStart(2, "0")}`;
  return { cur, prev: monthAdd(cur, -1), q: `q${q + 1}`, qFrom: `${qs}-01`, qTo: lastDay(monthAdd(qs, 2)), qLabel: `Q${q + 1} ${cur.slice(0, 4)}` };
}

export async function loadProjectReports(sp: Sp = {}) {
  const today = ymd(new Date());
  const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];
  const [projs, svs, perf, sups] = await Promise.all([
    run(sql`SELECT p.id, p.code, p.name, p.external_ref, p.project_type, p.status, p.start_date, p.end_date, p.client_id, c.name AS client, p.manager_id, u.name AS pm FROM projects p
      LEFT JOIN clients c ON c.id = p.client_id LEFT JOIN users u ON u.id = p.manager_id ORDER BY p.code`),
    run(sql`SELECT id, code, name, project_id, country, language, status, cpi, required_completes, completes, start_date, end_date FROM surveys ORDER BY code`),
    run(sql`SELECT d.survey_id, d.supplier_id, SUM(d.traffic) AS traffic, SUM(d.starts) AS starts, SUM(d.completes) AS completes, SUM(d.terminates) AS terms, SUM(d.security_terms) AS qterms,
      SUM(d.loi_minutes) AS loi, SUM(d.revenue) AS revenue, SUM(d.cost) AS cost FROM supplier_performance_daily d JOIN surveys s ON s.id = d.survey_id
      WHERE d.day >= COALESCE(s.start_date, '1970-01-01') GROUP BY d.survey_id, d.supplier_id`),
    run(sql`SELECT id, code, name FROM suppliers`),
  ]);
  const supName = new Map(sups.map((s) => [Number(s.id), { code: String(s.code), name: String(s.name) }]));
  const num = (x: Row, k: string) => Number(x[k] ?? 0);

  const surveys = svs.map((s) => {
    const ps = perf.filter((p) => Number(p.survey_id) === Number(s.id));
    const sum = (k: string) => ps.reduce((t, p) => t + num(p, k), 0);
    const st = String(s.status);
    return {
      id: Number(s.id), code: String(s.code), name: String(s.name), projectId: Number(s.project_id), country: String(s.country ?? ""), language: String(s.language ?? ""),
      status: st === "testing" || st === "ready" ? "Setup" : cap(st), rawStatus: cap(st), cpi: Number(s.cpi), required: Number(s.required_completes), completes: Number(s.completes),
      traffic: sum("traffic"), starts: sum("starts"), fieldCompletes: sum("completes"), terms: sum("terms"), qterms: sum("qterms"), loiMin: sum("loi"), revenue: sum("revenue"), cost: sum("cost"),
      start: dstr(s.start_date), end: dstr(s.end_date),
      suppliers: ps.map((p) => ({ id: Number(p.supplier_id), code: supName.get(Number(p.supplier_id))?.code ?? "", name: supName.get(Number(p.supplier_id))?.name ?? "", starts: num(p, "starts"), completes: num(p, "completes"), qterms: num(p, "qterms"), cost: num(p, "cost") })),
    };
  });

  const all = projs.map((p) => {
    const list = surveys.filter((s) => s.projectId === Number(p.id));
    const sum = (k: "required" | "completes" | "traffic" | "starts" | "fieldCompletes" | "terms" | "qterms" | "loiMin" | "revenue" | "cost") => list.reduce((t, s) => t + s[k], 0);
    const start = dstr(p.start_date) || list.map((s) => s.start).filter(Boolean).sort()[0] || "", end = dstr(p.end_date) || list.map((s) => s.end).filter(Boolean).sort().pop() || "";
    const status = cap(String(p.status)), required = sum("required"), completes = sum("completes"), revenue = sum("revenue"), cost = sum("cost");
    const fc = sum("fieldCompletes"), terms = sum("terms");
    let pace = "";
    if ((status === "Live" || status === "Paused") && start && end && required) {
      const span = (Date.parse(end) - Date.parse(start)) / 864e5 + 1, used = (Date.parse(today) - Date.parse(start)) / 864e5 + 1;
      pace = completes / required + 0.1 < Math.min(1, Math.max(0, used / span)) ? "behind" : "on track";
    }
    const by = new Map<number, { id: number; code: string; name: string; starts: number; completes: number; qterms: number; cost: number }>();
    for (const s of list) for (const x of s.suppliers) { const o = by.get(x.id) ?? { ...x, starts: 0, completes: 0, qterms: 0, cost: 0 }; o.starts += x.starts; o.completes += x.completes; o.qterms += x.qterms; o.cost += x.cost; by.set(x.id, o); }
    return {
      id: Number(p.id), code: String(p.code), name: String(p.name), client: String(p.client ?? ""), clientId: Number(p.client_id), pm: String(p.pm ?? "—"), pmId: Number(p.manager_id ?? 0),
      type: String(p.project_type ?? ""), ext: String(p.external_ref ?? ""), status, pace, start, end, countries: [...new Set(list.map((s) => s.country).filter(Boolean))],
      surveys: list, required, completes, traffic: sum("traffic"), starts: sum("starts"), fieldCompletes: fc, terms, qterms: sum("qterms"),
      ir: fc + terms ? (fc / (fc + terms)) * 100 : null, loi: fc ? sum("loiMin") / fc : null, revenue, cost, margin: revenue ? ((revenue - cost) / revenue) * 100 : null,
      estimated: list.reduce((t, s) => t + s.required * s.cpi, 0), live: list.filter((s) => s.rawStatus === "Live").length,
      suppliers: [...by.values()].sort((a, b) => b.completes - a.completes),
    };
  });

  const P = fieldPeriods(today), per = sp.period ?? "";
  const overlaps = (r: (typeof all)[number], from: string, to: string) => r.start <= to && r.end >= from;
  const q = sp.q?.trim().toLowerCase();
  const rows = all.filter((r) => (!sp.client || r.clientId === Number(sp.client)) && (!sp.pm || r.pmId === Number(sp.pm)) && (!sp.status || r.status.toLowerCase() === sp.status.toLowerCase())
    && (per === "upcoming" ? r.start > today : per === P.q ? overlaps(r, P.qFrom, P.qTo) : /^\d{4}-\d{2}$/.test(per) ? overlaps(r, `${per}-01`, lastDay(per)) : true)
    && (!q || [r.code, r.name, r.client, r.ext, ...r.surveys.map((s) => s.code)].some((v) => v.toLowerCase().includes(q))));
  const opts = {
    periods: [{ value: P.cur, label: `In field ${mLabel(P.cur)}` }, { value: P.prev, label: `In field ${mLabel(P.prev)}` }, { value: P.q, label: `In field ${P.qLabel}` }, { value: "upcoming", label: "Not started yet" }],
    clients: [...new Map(all.map((r) => [r.clientId, r.client])).entries()].sort((a, b) => a[1].localeCompare(b[1])).map(([v, l]) => ({ value: String(v), label: l })),
    pms: [...new Map(all.filter((r) => r.pmId).map((r) => [r.pmId, r.pm])).entries()].sort((a, b) => a[1].localeCompare(b[1])).map(([v, l]) => ({ value: String(v), label: l })),
    statuses: LIFE.map((s) => ({ value: s.toLowerCase(), label: s })),
  };
  return { rows, today, opts };
}
export type ProjectReportRow = Awaited<ReturnType<typeof loadProjectReports>>["rows"][number];
