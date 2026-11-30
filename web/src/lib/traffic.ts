import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";

/* Traffic & Operations (PRD 11.13): incoming traffic from the routing sessions, and what happened to each survey
   attempt (traffic_transactions). The session log covers the last 7 days. */

type Sp = Record<string, string | undefined>;
type Row = Record<string, string | number | null>;
export const TRAFFIC_RANGES: [string, string][] = [["today", "Today"], ["24h", "Last 24 Hours"], ["7d", "Last 7 Days"]];
export const OUTCOMES = ["Complete", "Terminate", "Quota Full", "Security Terminate", "Dropout", "No Match", "In Survey", "Pending"] as const;
export const OUTCOME_COLOR: Record<string, string> = { Complete: "#2a9d88", Terminate: "#8d95a7", "Quota Full": "#d9a800", "Security Terminate": "#a33b3b", Dropout: "#e07b39", "No Match": "#c4c9d2", "In Survey": "#3f4bb0", Pending: "#7b5ea7" };
const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];

export function trafficWindow(range: string) {
  const now = new Date(), end = new Date(now.getTime() + 60_000);
  const start = range === "today" ? new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())) : new Date(now.getTime() - (range === "24h" ? 1 : 7) * 864e5);
  return { start, end, prevStart: new Date(start.getTime() - (end.getTime() - start.getTime())), hourly: range !== "7d" };
}

export async function loadTrafficOverview(sp: Sp = {}) {
  const range = TRAFFIC_RANGES.some(([r]) => r === sp.range) ? sp.range! : "7d";
  const { start, end, prevStart, hourly } = trafficWindow(range);
  const supId = sp.supplier ? Number(sp.supplier) : null, clientId = sp.client ? Number(sp.client) : null;
  const [sessions, txns, sups, cls, last] = await Promise.all([
    run(sql`SELECT d.id, d.session_ref, d.supplier_id, d.outcome, d.final_status, d.created_at FROM routing_decisions d WHERE d.created_at >= ${prevStart} AND d.created_at < ${end}`),
    run(sql`SELECT t.id, t.code, t.session_ref, t.supplier_id, t.client_id, t.survey_id, t.hbg_status, t.client_entry_at, t.entry_at, t.loi_sec, t.exception_type, t.resolved_at, s.code AS survey, s.name AS survey_name
      FROM traffic_transactions t LEFT JOIN surveys s ON s.id = t.survey_id WHERE t.entry_at >= ${prevStart} AND t.entry_at < ${end}`),
    run(sql`SELECT id, code, name FROM suppliers ORDER BY name`),
    run(sql`SELECT id, name FROM clients ORDER BY name`),
    run(sql`SELECT MAX(created_at) AS last FROM routing_decisions`),
  ]);
  const at = (v: unknown) => new Date(`${String(v).replace(" ", "T")}Z`);
  const inWin = (v: unknown, a: Date, b: Date) => { const d = at(v); return d >= a && d < b; };
  /* a session belongs to a client through the surveys it was sent to */
  const sessClient = new Map<string, Set<number>>();
  for (const t of txns) if (t.client_id) sessClient.set(String(t.session_ref), new Set([...(sessClient.get(String(t.session_ref)) ?? []), Number(t.client_id)]));
  const okSess = (s: Row) => (!supId || Number(s.supplier_id) === supId) && (!clientId || sessClient.get(String(s.session_ref))?.has(clientId));
  const okTx = (t: Row) => (!supId || Number(t.supplier_id) === supId) && (!clientId || Number(t.client_id) === clientId);
  const cur = { s: sessions.filter((s) => okSess(s) && inWin(s.created_at, start, end)), t: txns.filter((t) => okTx(t) && inWin(t.entry_at, start, end)) };
  const prev = { s: sessions.filter((s) => okSess(s) && inWin(s.created_at, prevStart, start)), t: txns.filter((t) => okTx(t) && inWin(t.entry_at, prevStart, start)) };

  const stats = (x: { s: Row[]; t: Row[] }) => {
    const st = (k: string) => x.t.filter((t) => t.hbg_status === k).length;
    const starts = x.t.filter((t) => t.client_entry_at).length, complete = st("Complete");
    return {
      incoming: x.s.length, blocked: x.s.filter((s) => s.outcome === "Blocked").length, noMatch: x.s.filter((s) => s.outcome === "No Match").length, matched: x.s.filter((s) => s.outcome === "Routed" || s.outcome === "Fallback").length,
      starts, complete, terminate: st("Terminate"), quotaFull: st("Quota Full"), security: st("Security Terminate"), dropout: st("Dropout"), inSurvey: st("In Survey"), pending: st("Pending"),
      conversion: starts ? (complete / starts) * 100 : 0, loi: (() => { const xs = x.t.filter((t) => t.hbg_status === "Complete" && t.loi_sec); return xs.length ? xs.reduce((a, t) => a + Number(t.loi_sec), 0) / xs.length / 60 : null; })(),
    };
  };
  const a = stats(cur), b = range === "7d" ? null : stats(prev);
  const openExc = txns.filter((t) => okTx(t) && t.exception_type && !t.resolved_at);

  /* by hour (today / 24 hours) or by day (7 days), one bar per outcome */
  const bucket = hourly ? 3600_000 : 864e5, first = hourly ? Math.floor(start.getTime() / bucket) * bucket : Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
  const trend: Record<string, string | number>[] = [];
  for (let t0 = first; t0 < end.getTime() - 60_000; t0 += bucket) {
    const w0 = new Date(t0), w1 = new Date(t0 + bucket), ts = cur.t.filter((t) => inWin(t.entry_at, w0, w1)), ss = cur.s.filter((s) => inWin(s.created_at, w0, w1));
    trend.push({ label: hourly ? `${String(w0.getUTCHours()).padStart(2, "0")}:00` : w0.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }),
      ...Object.fromEntries(OUTCOMES.map((o) => [o, o === "No Match" ? ss.filter((s) => s.outcome === "No Match").length : ts.filter((t) => t.hbg_status === o).length])) });
  }
  const funnel = [["Incoming traffic", a.incoming], ["Passed security", a.incoming - a.blocked], ["Matched a survey", a.matched], ["Entered the client survey", a.starts], ["Completed", a.complete]] as [string, number][];

  const bySupplier = sups.map((s) => {
    const id = Number(s.id), x = stats({ s: cur.s.filter((y) => Number(y.supplier_id) === id), t: cur.t.filter((y) => Number(y.supplier_id) === id) });
    return { id, code: String(s.code), name: String(s.name), ...x, exceptions: openExc.filter((t) => Number(t.supplier_id) === id).length };
  }).filter((s) => s.incoming > 0).sort((p, q) => q.incoming - p.incoming);
  const bySurvey = [...new Map(cur.t.filter((t) => t.survey_id).map((t) => [Number(t.survey_id), t])).values()].map((t0) => {
    const id = Number(t0.survey_id), ts = cur.t.filter((t) => Number(t.survey_id) === id), starts = ts.filter((t) => t.client_entry_at).length, done = ts.filter((t) => t.hbg_status === "Complete").length;
    return { id, code: String(t0.survey), name: String(t0.survey_name ?? ""), attempts: ts.length, starts, complete: done, conversion: starts ? (done / starts) * 100 : 0, live: ts.filter((t) => t.hbg_status === "In Survey").length };
  }).sort((p, q) => q.attempts - p.attempts).slice(0, 8);

  return {
    range, a, b, trend, funnel, bySupplier, bySurvey, openExc: openExc.length, lastAt: last[0]?.last ? at(last[0].last).toISOString() : "",
    opts: { suppliers: sups.map((s) => ({ value: String(s.id), label: String(s.name) })), clients: cls.map((c) => ({ value: String(c.id), label: String(c.name) })) },
  };
}

/* ---------- Respondent Sessions ---------- */
export const SESSION_PAGE = 25;
export const SESSION_STATUSES = ["Complete", "Terminate", "Quota Full", "Security Terminate", "Dropout", "No Match", "In Survey", "Pending"];
export type SessionStep = { stage: string; text: string; rule: string; res: string };

export async function loadSessions(sp: Sp = {}) {
  const range = TRAFFIC_RANGES.some(([r]) => r === sp.range) ? sp.range! : "7d";
  const { start, end } = trafficWindow(range);
  const page = Math.max(1, Number(sp.page) || 1);
  /* a session's status is its last transaction's HBG status; sessions without one are No Match */
  const STATUS = sql`COALESCE((SELECT t.hbg_status FROM traffic_transactions t WHERE t.session_ref = d.session_ref ORDER BY t.attempt_no DESC LIMIT 1), IF(d.outcome = 'Blocked', 'Security Terminate', 'No Match'))`;
  const where = [sql`d.created_at >= ${start} AND d.created_at < ${end}`];
  if (sp.supplier) where.push(sql`d.supplier_id = ${Number(sp.supplier)}`);
  if (sp.country) where.push(sql`d.country = ${sp.country}`);
  if (sp.device) where.push(sql`d.device = ${sp.device}`);
  if (sp.status && SESSION_STATUSES.includes(sp.status)) where.push(sql`${STATUS} = ${sp.status}`);
  const q = sp.q?.trim();
  if (q) where.push(sql`(d.session_ref LIKE ${`%${q}%`} OR d.respondent_ref LIKE ${`%${q}%`} OR d.txn_ref LIKE ${`%${q}%`} OR EXISTS (SELECT 1 FROM traffic_transactions t WHERE t.session_ref = d.session_ref AND t.code LIKE ${`%${q}%`}))`);
  const W = sql.join(where, sql` AND `);
  const [[cnt], rows, sups, facets] = await Promise.all([
    run(sql`SELECT COUNT(*) AS n FROM routing_decisions d WHERE ${W}`),
    run(sql`SELECT d.id, d.session_ref, d.txn_ref, d.respondent_ref, d.supplier_id, s.name AS supplier, s.code AS supplier_code, d.country, d.language, d.device, d.outcome, d.created_at, d.ms,
      ${STATUS} AS status, (SELECT COUNT(*) FROM traffic_transactions t WHERE t.session_ref = d.session_ref) AS attempts,
      (SELECT MAX(COALESCE(t.exit_at, t.client_entry_at, t.entry_at)) FROM traffic_transactions t WHERE t.session_ref = d.session_ref) AS last_at,
      (SELECT sv.code FROM traffic_transactions t JOIN surveys sv ON sv.id = t.survey_id WHERE t.session_ref = d.session_ref ORDER BY t.attempt_no DESC LIMIT 1) AS survey,
      (SELECT COUNT(*) FROM traffic_transactions t WHERE t.session_ref = d.session_ref AND t.exception_type IS NOT NULL AND t.resolved_at IS NULL) AS exceptions
      FROM routing_decisions d LEFT JOIN suppliers s ON s.id = d.supplier_id WHERE ${W} ORDER BY d.created_at DESC, d.id DESC LIMIT ${SESSION_PAGE} OFFSET ${(page - 1) * SESSION_PAGE}`),
    run(sql`SELECT id, name FROM suppliers ORDER BY name`),
    run(sql`SELECT DISTINCT country, device FROM routing_decisions`),
  ]);
  const at = (v: unknown) => (v == null ? "" : new Date(`${String(v).replace(" ", "T")}Z`).toISOString());
  return {
    range, page, total: Number(cnt.n),
    rows: rows.map((r) => ({
      id: Number(r.id), session: String(r.session_ref), txn: String(r.txn_ref), respondent: String(r.respondent_ref), supplierId: Number(r.supplier_id), supplier: String(r.supplier ?? ""), supplierCode: String(r.supplier_code ?? ""),
      country: String(r.country ?? ""), language: String(r.language ?? ""), device: String(r.device ?? ""), outcome: String(r.outcome), status: String(r.status), entry: at(r.created_at), last: at(r.last_at),
      attempts: Number(r.attempts), survey: r.survey ? String(r.survey) : "", exceptions: Number(r.exceptions), ms: Number(r.ms),
    })),
    opts: {
      suppliers: sups.map((s) => ({ value: String(s.id), label: String(s.name) })),
      countries: [...new Set(facets.map((f) => String(f.country)))].sort().map((c) => ({ value: c, label: c })),
      devices: [...new Set(facets.map((f) => String(f.device)))].sort().map((c) => ({ value: c, label: c })),
    },
  };
}
export type SessionRow = Awaited<ReturnType<typeof loadSessions>>["rows"][number];

/** one session: the routing steps and every survey attempt (transaction) in it */
export async function loadSession(ref: string) {
  const [[d]] = await Promise.all([run(sql`SELECT d.*, s.name AS supplier, s.code AS supplier_code FROM routing_decisions d LEFT JOIN suppliers s ON s.id = d.supplier_id WHERE d.session_ref = ${ref} LIMIT 1`)]);
  if (!d) return null;
  const txns = await run(sql`SELECT t.*, sv.code AS survey, sv.name AS survey_name, c.name AS client FROM traffic_transactions t LEFT JOIN surveys sv ON sv.id = t.survey_id LEFT JOIN clients c ON c.id = t.client_id
    WHERE t.session_ref = ${ref} ORDER BY t.attempt_no`);
  const at = (v: unknown) => (v == null ? "" : new Date(`${String(v).replace(" ", "T")}Z`).toISOString());
  let steps: SessionStep[] = [];
  try { steps = JSON.parse(String(d.steps ?? "[]")); } catch { /* none */ }
  /* the outcome of each survey attempt comes from its transaction, so the routing log's own outcome line is left out */
  if (txns.some((t) => t.survey_id)) steps = steps.filter((s) => s.stage !== "Outcome");
  return {
    session: String(d.session_ref), txn: String(d.txn_ref), respondent: String(d.respondent_ref), supplier: String(d.supplier ?? ""), supplierCode: String(d.supplier_code ?? ""),
    country: String(d.country ?? ""), language: String(d.language ?? ""), device: String(d.device ?? ""), outcome: String(d.outcome), entry: at(d.created_at), ms: Number(d.ms), steps,
    transactions: txns.map((t) => ({
      code: String(t.code), attempt: Number(t.attempt_no), survey: t.survey ? String(t.survey) : "", surveyName: t.survey_name ? String(t.survey_name) : "", client: t.client ? String(t.client) : "",
      hbg: String(t.hbg_status), clientStatus: t.client_status ? String(t.client_status) : "", supplierStatus: t.supplier_status ? String(t.supplier_status) : "", reason: t.termination_reason ? String(t.termination_reason) : "",
      detail: t.termination_detail ? String(t.termination_detail) : "", enteredClient: at(t.client_entry_at), exit: at(t.exit_at), loi: t.loi_sec == null ? null : Number(t.loi_sec),
      exception: t.exception_type && !t.resolved_at ? String(t.exception_type) : "",
      /* routed to a demand partner survey (API service) rather than an HBG survey */
      partner: !t.survey_id && t.integration ? { name: String(t.integration), detail: String(t.termination_detail ?? "") } : null,
    })),
  };
}
export type SessionDetail = NonNullable<Awaited<ReturnType<typeof loadSession>>>;

/* ---------- Transactions ---------- */
export const TXN_PAGE = 25;
export const TXN_STATUSES = ["Complete", "Terminate", "Quota Full", "Security Terminate", "Dropout", "In Survey", "Pending"];
export const REDIRECT_STATES = ["Sent", "Failed", "Not sent"];
export const POSTBACK_STATES = ["Delivered", "Failed", "Pending", "Not sent"];

export async function loadTransactionList(sp: Sp = {}) {
  const range = TRAFFIC_RANGES.some(([r]) => r === sp.range) ? sp.range! : "7d";
  const { start, end } = trafficWindow(range);
  const page = Math.max(1, Number(sp.page) || 1);
  const where = [sql`t.entry_at >= ${start} AND t.entry_at < ${end}`];
  if (sp.client) where.push(sql`t.client_id = ${Number(sp.client)}`);
  if (sp.supplier) where.push(sql`t.supplier_id = ${Number(sp.supplier)}`);
  if (sp.status && TXN_STATUSES.includes(sp.status)) where.push(sql`t.hbg_status = ${sp.status}`);
  if (sp.reason) where.push(sql`t.termination_reason = ${sp.reason}`);
  if (sp.redirect && REDIRECT_STATES.includes(sp.redirect)) where.push(sql`t.redirect_status = ${sp.redirect}`);
  if (sp.postback && POSTBACK_STATES.includes(sp.postback)) where.push(sql`t.postback_status = ${sp.postback}`);
  if (sp.exception === "open") where.push(sql`t.exception_type IS NOT NULL AND t.resolved_at IS NULL`);
  const q = sp.q?.trim();
  if (q) where.push(sql`(t.code LIKE ${`%${q}%`} OR t.session_ref LIKE ${`%${q}%`} OR t.respondent_ref LIKE ${`%${q}%`} OR sv.code LIKE ${`%${q}%`})`);
  const W = sql.join(where, sql` AND `);
  const FROM = sql`FROM traffic_transactions t LEFT JOIN surveys sv ON sv.id = t.survey_id LEFT JOIN projects p ON p.id = t.project_id LEFT JOIN clients c ON c.id = t.client_id LEFT JOIN suppliers s ON s.id = t.supplier_id LEFT JOIN integrations i ON i.id = t.integration_id`;
  const [[cnt], rows, sups, cls, reasons] = await Promise.all([
    run(sql`SELECT COUNT(*) AS n, SUM(t.hbg_status = 'Complete') AS completes, SUM(IF(t.hbg_status = 'Complete', t.client_cpi, 0)) AS revenue, SUM(IF(t.hbg_status = 'Complete', t.supplier_cpi, 0)) AS cost ${FROM} WHERE ${W}`),
    run(sql`SELECT t.*, sv.code AS survey, sv.name AS survey_name, p.code AS project, c.name AS client, s.name AS supplier, i.name AS integration ${FROM} WHERE ${W} ORDER BY t.entry_at DESC, t.id DESC LIMIT ${TXN_PAGE} OFFSET ${(page - 1) * TXN_PAGE}`),
    run(sql`SELECT id, name FROM suppliers ORDER BY name`), run(sql`SELECT id, name FROM clients ORDER BY name`),
    run(sql`SELECT DISTINCT termination_reason FROM traffic_transactions WHERE termination_reason IS NOT NULL ORDER BY 1`),
  ]);
  const at = (v: unknown) => (v == null ? "" : new Date(`${String(v).replace(" ", "T")}Z`).toISOString());
  return {
    range, page, total: Number(cnt.n), completes: Number(cnt.completes ?? 0), revenue: Number(cnt.revenue ?? 0), cost: Number(cnt.cost ?? 0),
    rows: rows.map((t) => ({
      id: Number(t.id), code: String(t.code), session: String(t.session_ref), attempt: Number(t.attempt_no), survey: t.survey ? String(t.survey) : "", surveyName: t.survey_name ? String(t.survey_name) : "",
      project: t.project ? String(t.project) : "", client: t.client ? String(t.client) : "", supplier: String(t.supplier ?? ""), respondent: String(t.respondent_ref),
      entry: at(t.entry_at), exit: at(t.exit_at), loi: t.loi_sec == null ? null : Number(t.loi_sec), clientStatus: t.client_status ? String(t.client_status) : "", hbg: String(t.hbg_status),
      supplierStatus: t.supplier_status ? String(t.supplier_status) : "", reason: t.termination_reason ? String(t.termination_reason) : "", redirect: String(t.redirect_status), postback: String(t.postback_status),
      exception: t.exception_type && !t.resolved_at ? String(t.exception_type) : "",
      /* routed to a demand partner survey (API service) rather than an HBG survey */
      partner: !t.survey_id && t.integration ? { name: String(t.integration), detail: String(t.termination_detail ?? "") } : null,
    })),
    opts: { suppliers: sups.map((s) => ({ value: String(s.id), label: String(s.name) })), clients: cls.map((c) => ({ value: String(c.id), label: String(c.name) })), reasons: reasons.map((r) => ({ value: String(r.termination_reason), label: String(r.termination_reason) })) },
  };
}
export type TxnRow = Awaited<ReturnType<typeof loadTransactionList>>["rows"][number];

/** the respondent journey for one transaction: routing steps, then every event after routing */
export async function loadJourney(code: string) {
  const [t] = await run(sql`SELECT t.*, sv.code AS survey, sv.name AS survey_name, sv.loi AS exp_loi, p.code AS project, p.name AS project_name, c.name AS client, s.name AS supplier, s.code AS supplier_code,
    i.name AS integration, i.code AS integration_code, u.name AS resolved_by_name FROM traffic_transactions t LEFT JOIN surveys sv ON sv.id = t.survey_id LEFT JOIN projects p ON p.id = t.project_id
    LEFT JOIN clients c ON c.id = t.client_id LEFT JOIN suppliers s ON s.id = t.supplier_id LEFT JOIN integrations i ON i.id = t.integration_id LEFT JOIN users u ON u.id = t.resolved_by WHERE t.code = ${code} LIMIT 1`);
  if (!t) return null;
  const [[d], events, siblings] = await Promise.all([
    run(sql`SELECT * FROM routing_decisions WHERE id = ${Number(t.decision_id)}`),
    run(sql`SELECT e.*, u.name AS by_name FROM traffic_events e LEFT JOIN users u ON u.id = e.user_id WHERE e.transaction_id = ${Number(t.id)} ORDER BY e.at, e.id`),
    run(sql`SELECT t2.code, t2.attempt_no, t2.hbg_status, sv.code AS survey FROM traffic_transactions t2 LEFT JOIN surveys sv ON sv.id = t2.survey_id WHERE t2.session_ref = ${String(t.session_ref)} ORDER BY t2.attempt_no`),
  ]);
  const at = (v: unknown) => (v == null ? "" : new Date(`${String(v).replace(" ", "T")}Z`).toISOString());
  let steps: SessionStep[] = [];
  try { steps = JSON.parse(String(d?.steps ?? "[]")); } catch { /* none */ }
  /* the routing steps happen at entry, a few milliseconds apart; the transaction's own events follow */
  const entry = at(t.entry_at), base = Date.parse(entry), ms = Number(d?.ms ?? 0);
  const routing = steps.filter((s) => s.stage !== "Outcome").map((s, i, all) => ({ at: new Date(base + Math.round((ms * (i + 1)) / Math.max(1, all.length))).toISOString(), stage: s.stage, text: s.text, rule: s.rule, res: s.res, by: null as string | null, phase: "Routing" }));
  const after = events.map((e) => ({ at: at(e.at), stage: String(e.stage), text: String(e.detail), rule: "", res: String(e.result), by: e.by_name ? String(e.by_name) : null, phase: "After routing" }));
  const cpi = t.client_cpi == null ? null : Number(t.client_cpi), scpi = t.supplier_cpi == null ? null : Number(t.supplier_cpi), billable = t.hbg_status === "Complete";
  return {
    id: Number(t.id), code: String(t.code), session: String(t.session_ref), attempt: Number(t.attempt_no), siblings: siblings.map((x) => ({ code: String(x.code), attempt: Number(x.attempt_no), status: String(x.hbg_status), survey: x.survey ? String(x.survey) : "" })),
    surveyId: t.survey_id == null ? null : Number(t.survey_id), survey: t.survey ? String(t.survey) : "", surveyName: t.survey_name ? String(t.survey_name) : "", expLoi: t.exp_loi == null ? null : Number(t.exp_loi),
    projectId: t.project_id == null ? null : Number(t.project_id), project: t.project ? String(t.project) : "", projectName: t.project_name ? String(t.project_name) : "",
    clientId: t.client_id == null ? null : Number(t.client_id), client: t.client ? String(t.client) : "", supplierId: Number(t.supplier_id), supplier: String(t.supplier ?? ""), supplierCode: String(t.supplier_code ?? ""),
    integrationId: t.integration_id == null ? null : Number(t.integration_id), integration: t.integration ? `${t.integration} (${t.integration_code})` : "",
    respondent: String(t.respondent_ref), country: String(t.country ?? ""), device: String(t.device ?? ""), language: String(d?.language ?? ""),
    entry, clientEntry: at(t.client_entry_at), exit: at(t.exit_at), loi: t.loi_sec == null ? null : Number(t.loi_sec),
    clientStatus: t.client_status ? String(t.client_status) : "", hbg: String(t.hbg_status), supplierStatus: t.supplier_status ? String(t.supplier_status) : "",
    reason: t.termination_reason ? String(t.termination_reason) : "", detail: t.termination_detail ? String(t.termination_detail) : "",
    redirectUrl: t.redirect_url ? String(t.redirect_url) : "", redirect: String(t.redirect_status), postback: String(t.postback_status),
    cpi, scpi, billable, payable: billable, revenue: billable && cpi != null ? cpi : 0, cost: billable && scpi != null ? scpi : 0,
    exception: t.exception_type ? { type: String(t.exception_type), at: at(t.exception_at), open: !t.resolved_at, resolvedAt: at(t.resolved_at), by: t.resolved_by_name ? String(t.resolved_by_name) : "", resolution: t.resolution ? String(t.resolution) : "" } : null,
    timeline: [...routing, ...after],
  };
}
export type Journey = NonNullable<Awaited<ReturnType<typeof loadJourney>>>;

/* ---------- Operational Exceptions ---------- */
export const EXCEPTION_TYPES = ["Stuck session", "Missing status", "Invalid redirect", "Unresolved transaction"] as const;
export const EXCEPTION_HELP: Record<string, string> = {
  "Stuck session": "The respondent entered the client survey and no status came back.",
  "Missing status": "The client sent a status with no mapping, or one that conflicts. The transaction is held as Pending.",
  "Invalid redirect": "The redirect back to the supplier failed.",
  "Unresolved transaction": "The status postback to the supplier failed after its retries.",
};
export const EXC_PAGE = 25;

export async function loadExceptions(sp: Sp = {}) {
  const state = sp.state === "resolved" || sp.state === "all" ? sp.state : "open";
  const page = Math.max(1, Number(sp.page) || 1);
  const where = [sql`t.exception_type IS NOT NULL`];
  if (state === "open") where.push(sql`t.resolved_at IS NULL`);
  if (state === "resolved") where.push(sql`t.resolved_at IS NOT NULL`);
  if (sp.type && (EXCEPTION_TYPES as readonly string[]).includes(sp.type)) where.push(sql`t.exception_type = ${sp.type}`);
  if (sp.supplier) where.push(sql`t.supplier_id = ${Number(sp.supplier)}`);
  if (sp.client) where.push(sql`t.client_id = ${Number(sp.client)}`);
  const q = sp.q?.trim();
  if (q) where.push(sql`(t.code LIKE ${`%${q}%`} OR t.session_ref LIKE ${`%${q}%`} OR t.respondent_ref LIKE ${`%${q}%`})`);
  const W = sql.join(where, sql` AND `);
  const [[cnt], rows, summary, sups, cls] = await Promise.all([
    run(sql`SELECT COUNT(*) AS n FROM traffic_transactions t WHERE ${W}`),
    run(sql`SELECT t.*, sv.code AS survey, c.name AS client, s.name AS supplier, i.name AS integration, u.name AS resolved_by_name,
      (SELECT e.detail FROM traffic_events e WHERE e.transaction_id = t.id AND e.result = 'fail' ORDER BY e.at DESC, e.id DESC LIMIT 1) AS last_fail
      FROM traffic_transactions t LEFT JOIN surveys sv ON sv.id = t.survey_id LEFT JOIN clients c ON c.id = t.client_id LEFT JOIN suppliers s ON s.id = t.supplier_id
      LEFT JOIN integrations i ON i.id = t.integration_id LEFT JOIN users u ON u.id = t.resolved_by WHERE ${W} ORDER BY t.resolved_at IS NULL DESC, t.exception_at DESC, t.id DESC LIMIT ${EXC_PAGE} OFFSET ${(page - 1) * EXC_PAGE}`),
    run(sql`SELECT exception_type, SUM(resolved_at IS NULL) AS open, MIN(IF(resolved_at IS NULL, exception_at, NULL)) AS oldest, SUM(resolved_at IS NOT NULL AND resolved_at >= UTC_TIMESTAMP() - INTERVAL 7 DAY) AS resolved7
      FROM traffic_transactions WHERE exception_type IS NOT NULL GROUP BY exception_type`),
    run(sql`SELECT id, name FROM suppliers ORDER BY name`), run(sql`SELECT id, name FROM clients ORDER BY name`),
  ]);
  const at = (v: unknown) => (v == null ? "" : new Date(`${String(v).replace(" ", "T")}Z`).toISOString());
  return {
    state, page, total: Number(cnt.n),
    summary: EXCEPTION_TYPES.map((t) => { const x = summary.find((s) => s.exception_type === t); return { type: t, open: Number(x?.open ?? 0), oldest: at(x?.oldest), resolved7: Number(x?.resolved7 ?? 0) }; }),
    rows: rows.map((t) => ({
      id: Number(t.id), code: String(t.code), session: String(t.session_ref), type: String(t.exception_type), at: at(t.exception_at), open: !t.resolved_at,
      survey: t.survey ? String(t.survey) : "", client: t.client ? String(t.client) : "", supplier: String(t.supplier ?? ""), integrationId: t.integration_id == null ? null : Number(t.integration_id), integration: t.integration ? String(t.integration) : "",
      hbg: String(t.hbg_status), clientStatus: t.client_status ? String(t.client_status) : "", redirect: String(t.redirect_status), postback: String(t.postback_status),
      problem: String(t.last_fail ?? t.termination_detail ?? ""), resolvedAt: at(t.resolved_at), resolvedBy: t.resolved_by_name ? String(t.resolved_by_name) : t.resolved_at ? "System" : "", resolution: t.resolution ? String(t.resolution) : "",
    })),
    opts: { suppliers: sups.map((s) => ({ value: String(s.id), label: String(s.name) })), clients: cls.map((c) => ({ value: String(c.id), label: String(c.name) })) },
  };
}
export type ExceptionRow = Awaited<ReturnType<typeof loadExceptions>>["rows"][number];
