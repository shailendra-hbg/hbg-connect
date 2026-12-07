/* A respondent's trip through HBG: written to the same tables the admin's Traffic screens read
   (routing_decisions = Respondent Sessions, traffic_transactions + traffic_events = Transactions), plus
   partner_sessions, which ties the trip to the partner survey and the token the partner sends back. */

import { randomBytes } from "node:crypto";
import { exec, now, q } from "../db/pool.js";
import type { Check, Entry } from "./security.js";
import type { Candidate, RoutingResult } from "./routing.js";
import type { HbgSurvey } from "./hbg-survey.js";
import { countQuotas } from "./quotas.js";

/* what HBG keeps of each complete; the supplier is paid the rest */
export const MARGIN = 0.3;

export type Outcome = "complete" | "terminate" | "quota_full" | "security" | "drop";
const HBG_STATUS: Record<Outcome, string> = { complete: "Complete", terminate: "Terminate", quota_full: "Quota Full", security: "Security Terminate", drop: "Dropout" };
const REASON: Record<Outcome, string | null> = { complete: null, terminate: "Client Termination", quota_full: "Quota Full", security: "Security Failure", drop: null };
const REDIRECT_KEY: Record<Outcome, string> = { complete: "complete", terminate: "terminate", quota_full: "quotaFull", security: "security", drop: "terminate" };

const hex = (n: number) => randomBytes(n).toString("hex").toUpperCase();
const sessionRef = () => `RS-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${hex(3)}`;
const txnCode = () => `TXN-${String(parseInt(hex(4), 16) % 1e9).padStart(9, "0")}`;

type Step = { stage: string; text: string; rule?: string; res: string };
const event = (txnId: number, stage: string, detail: string, ok = true) =>
  exec("INSERT INTO traffic_events (transaction_id, at, stage, detail, result) VALUES (?, ?, ?, ?, ?)", [txnId, now(), stage, detail.slice(0, 300), ok ? "ok" : "fail"]);

async function decision(e: Entry, ref: string, txn: string, outcome: string, final: string, steps: Step[], attempts: unknown[], reasons: string[], started: number, surveyLoi: number | null) {
  const r = await exec(
    `INSERT INTO routing_decisions (session_ref, txn_ref, respondent_ref, supplier_id, country, language, device, outcome, final_status, survey_id, loi_min, ms, steps, attempts, reasons, created_at)
     VALUES (?, ?, ?, ?, ?, 'English', ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?)`,
    [ref, txn, e.pid, e.supplierId, e.country || "--", e.device, outcome, final, surveyLoi, Date.now() - started, JSON.stringify(steps), JSON.stringify(attempts), JSON.stringify(reasons), now()]);
  return r.insertId;
}

const entryStep = (e: Entry): Step => ({ stage: "Entry", text: `${e.test ? "ADMIN TEST • " : ""}Entry link from ${e.supplierCode} • ${e.country || "no country"} • ${e.device} • rid ${e.rid}`, res: "ok" });
const securityStep = (checks: Check[]): Step => {
  const bad = checks.filter((c) => !c.ok);
  return { stage: "Security", text: bad.length ? bad.map((c) => c.text).join(" ") : checks.map((c) => c.text).join(" "), res: bad.length ? "fail" : "ok" };
};

/** blocked by a security check or nothing fits: recorded as a session with no transaction */
export async function recordRejected(e: Entry, checks: Check[], routing: Pick<RoutingResult, "steps" | "attempts"> | null, started: number, quotaFull = false, reason?: string | null) {
  const blocked = checks.some((c) => !c.ok);
  const steps: Step[] = [entryStep(e), securityStep(checks), ...(routing?.steps ?? []), { stage: "Outcome", text: blocked ? "Sent back to the supplier as a security terminate." : "No partner survey fits; sent back to the supplier.", res: "fail" }];
  const ref = sessionRef();
  await decision(e, ref, "", blocked ? "Blocked" : "No Match", blocked ? "Security term" : "Returned", steps, routing?.attempts ?? [],
    checks.filter((c) => !c.ok).map((c) => c.reason ?? c.name).concat(blocked ? [] : [reason ?? "No eligible survey"]), started, null);
  return { outcome: blocked ? "security" as const : quotaFull ? "quota_full" as const : "terminate" as const, ref };
}

/** routed: creates the session, the transaction and the partner session; returns the token to send as trackId */
export async function recordRouted(e: Entry, checks: Check[], routing: RoutingResult, pick: Candidate, started: number) {
  /* admin test sessions earn and cost nothing, so Finance and supplier payments are untouched */
  const ref = sessionRef(), code = txnCode(), token = `T${hex(10)}`, supplierCpi = e.test ? 0 : Math.round(pick.cpi * (1 - MARGIN) * 100) / 100;
  const steps: Step[] = [entryStep(e), securityStep(checks), ...routing.steps,
    { stage: "Redirect", text: `Sent to partner survey #${pick.externalId} ${pick.name}.`, res: "ok" }, { stage: "Outcome", text: "Respondent is in the partner survey.", res: "ok" }];
  const decisionId = await decision(e, ref, code, "Routed", "In Survey", steps, routing.attempts, [], started, pick.loi);
  const t = await exec(
    `INSERT INTO traffic_transactions (code, session_ref, decision_id, attempt_no, survey_id, client_id, supplier_id, integration_id, respondent_ref, country, device, entry_at, client_entry_at,
       hbg_status, redirect_status, postback_status, client_cpi, supplier_cpi, termination_detail)
     VALUES (?, ?, ?, 1, NULL, ?, ?, ?, ?, ?, ?, ?, ?, 'In Survey', 'Pending', 'Not sent', ?, ?, ?)`,
    [code, ref, decisionId, pick.clientId, e.supplierId, pick.integrationId, e.pid, e.country, e.device.slice(0, 10), now(), now(), e.test ? 0 : pick.cpi, supplierCpi, `${e.test ? "TEST • " : ""}Partner survey #${pick.externalId}`]);
  await exec(`INSERT INTO partner_sessions (token, integration_id, partner_survey_id, transaction_id, decision_id, supplier_id, rid, pid, ip, supplier_cpi, is_test, age, gender, country, device, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [token, pick.integrationId, pick.id, t.insertId, decisionId, e.supplierId, e.rid, e.pid, e.ip, supplierCpi, e.test ? 1 : 0, e.age, e.gender, e.country || null, e.device.slice(0, 10), now()]);
  await event(t.insertId, "Client Redirect", `Redirected to partner survey #${pick.externalId} (${pick.name})`);
  return { token, ref, code };
}

/** routed straight to one of HBG's own surveys (Supply API entry link) */
export async function recordRoutedHbg(e: Entry, checks: Check[], steps: Step[], s: HbgSurvey, started: number) {
  const ref = sessionRef(), code = txnCode(), token = `T${hex(10)}`;
  const clientCpi = e.test ? 0 : Number(s.cpi), supplierCpi = e.test ? 0 : Number(s.sup_cpi ?? 0);
  const all: Step[] = [entryStep(e), securityStep(checks), ...steps,
    { stage: "Redirect", text: `Sent to the client survey for ${s.code} ${s.name}.`, res: "ok" }, { stage: "Outcome", text: "Respondent is in the client survey.", res: "ok" }];
  const attempts = [{ surveyId: s.id, code: s.code, name: s.name, score: 100, ok: true, text: "Qualified, redirected to client" }];
  const r = await exec(
    `INSERT INTO routing_decisions (session_ref, txn_ref, respondent_ref, supplier_id, country, language, device, outcome, final_status, survey_id, loi_min, ms, steps, attempts, reasons, created_at)
     VALUES (?, ?, ?, ?, ?, 'English', ?, 'Routed', 'In Survey', ?, ?, ?, ?, ?, '[]', ?)`,
    [ref, code, e.pid, e.supplierId, e.country || "--", e.device, s.id, s.loi, Date.now() - started, JSON.stringify(all), JSON.stringify(attempts), now()]);
  const t = await exec(
    `INSERT INTO traffic_transactions (code, session_ref, decision_id, attempt_no, survey_id, project_id, client_id, supplier_id, integration_id, respondent_ref, country, device, entry_at, client_entry_at,
       hbg_status, redirect_status, postback_status, client_cpi, supplier_cpi, termination_detail)
     VALUES (?, ?, ?, 1, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, 'In Survey', 'Pending', 'Not sent', ?, ?, ?)`,
    [code, ref, r.insertId, s.id, s.project_id, s.client_id, e.supplierId, e.pid, e.country, e.device.slice(0, 10), now(), now(), clientCpi, supplierCpi, e.test ? "TEST • Supplier test link" : null]);
  await exec(`INSERT INTO partner_sessions (token, integration_id, partner_survey_id, survey_id, transaction_id, decision_id, supplier_id, rid, pid, ip, supplier_cpi, is_test, age, gender, country, device, created_at)
     VALUES (?, NULL, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [token, s.id, t.insertId, r.insertId, e.supplierId, e.rid, e.pid, e.ip, supplierCpi, e.test ? 1 : 0, e.age, e.gender, e.country || null, e.device.slice(0, 10), now()]);
  await event(t.insertId, "Client Redirect", `Redirected to the client survey (${s.code})`);
  return { token, ref, code };
}

export type SessionRow = { id: number; token: string; transaction_id: number; decision_id: number; supplier_id: number; rid: string; pid: string; status: string; partner_status: string | null; supplier_cpi: number | null; is_test: number; integration_id: number | null; survey_id: number | null; age: number | null; gender: string | null };

export const findSession = async (token: string) => (await q<SessionRow>("SELECT * FROM partner_sessions WHERE token = ?", [token]))[0] ?? null;

/** the partner told us how it ended, by redirecting the respondent ("redirect") or server to server ("postback").
    The first answer settles it; a signed postback may correct an earlier redirect. */
export async function recordOutcome(s: SessionRow, outcome: Outcome, partnerStatus: string, revenue: number | null, source: "redirect" | "postback") {
  const final = s.status !== "in_survey";
  if (final && (source === "redirect" || s.status === outcome)) return { changed: false };
  const ts = now(), status = HBG_STATUS[outcome];
  /* the outcome (new or corrected) is due to the supplier: queue its postback afresh */
  await exec("UPDATE partner_sessions SET status = ?, partner_status = ?, revenue = ?, finished_at = COALESCE(finished_at, ?), postback_attempts = 0, postback_next_at = NULL WHERE id = ?",
    [outcome, partnerStatus, outcome === "complete" ? revenue : null, ts, s.id]);
  await exec(`UPDATE traffic_transactions SET hbg_status = ?, client_status = ?, supplier_status = ?, termination_reason = ?, exit_at = COALESCE(exit_at, ?),
      loi_sec = COALESCE(loi_sec, TIMESTAMPDIFF(SECOND, client_entry_at, ?)), client_cpi = IF(? = 'complete' AND ? IS NOT NULL, ?, client_cpi), postback_status = ? WHERE id = ?`,
    [status, partnerStatus, outcome.replace("_", " "), REASON[outcome], ts, ts, outcome, s.is_test ? null : revenue, revenue, s.is_test ? "Not sent" : "Pending", s.transaction_id]);
  await exec("UPDATE routing_decisions SET final_status = ? WHERE id = ?", [status, s.decision_id]);
  /* timeline first (return, mapping), then what the outcome changed (quotas) */
  const who = s.survey_id ? "Client" : "Partner";
  if (final) await event(s.transaction_id, "Status Mapping", `Corrected by the ${who.toLowerCase()}'s postback: ${s.status} → ${outcome}`);
  else {
    await event(s.transaction_id, "Client Return", `${who} ${source === "postback" ? "postback" : "redirect"} with status ${partnerStatus}`);
    await event(s.transaction_id, "Status Mapping", `${who} status ${partnerStatus} → ${status}`);
  }
  const toggled = !s.is_test && (outcome === "complete") !== (s.status === "complete");
  if (toggled && !s.survey_id) {
    const [t] = await q<{ code: string; client_id: number | null; client_cpi: number; supplier_cpi: number }>("SELECT code, client_id, client_cpi, supplier_cpi FROM traffic_transactions WHERE id = ?", [s.transaction_id]);
    if (t?.client_id && outcome === "complete") await exec(`INSERT INTO finance_transactions (code, completed_at, month, survey_id, supplier_id, client_id, respondent_ref, client_cpi, supplier_cpi, review)
      VALUES (?, ?, ?, 0, ?, ?, ?, ?, ?, 'Pending')`, [t.code, ts, ts.slice(0, 7), s.supplier_id, t.client_id, s.pid.slice(0, 20), revenue ?? t.client_cpi, t.supplier_cpi]);
    else if (t) await exec("DELETE FROM finance_transactions WHERE code = ? AND survey_id = 0", [t.code]);
  }
  if (toggled && s.survey_id) {
    const d = outcome === "complete" ? 1 : -1;
    await exec("UPDATE surveys SET completes = GREATEST(0, completes + ?) WHERE id = ?", [d, s.survey_id]);
    await exec("UPDATE survey_suppliers SET completes = GREATEST(0, completes + ?) WHERE survey_id = ? AND supplier_id = ?", [d, s.survey_id, s.supplier_id]);
    const quotas = await countQuotas(s.survey_id, { age: s.age, gender: s.gender }, d);
    if (quotas.length) await event(s.transaction_id, "Quota", `${d > 0 ? "Counted toward" : "Taken back from"} ${quotas.join(", ")}`);
    /* the complete becomes a billable line in Finance (pending client review), or leaves it when reversed */
    const [t] = await q<{ code: string; client_id: number; client_cpi: number; supplier_cpi: number }>("SELECT code, client_id, client_cpi, supplier_cpi FROM traffic_transactions WHERE id = ?", [s.transaction_id]);
    if (t && d > 0) await exec(`INSERT INTO finance_transactions (code, completed_at, month, survey_id, supplier_id, client_id, respondent_ref, client_cpi, supplier_cpi, review)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`, [t.code, ts, ts.slice(0, 7), s.survey_id, s.supplier_id, t.client_id, s.pid.slice(0, 20), t.client_cpi, t.supplier_cpi]);
    else if (t) await exec("DELETE FROM finance_transactions WHERE code = ? AND survey_id = ?", [t.code, s.survey_id]);
  }
  return { changed: true };
}

/** where to send the respondent back to the supplier */
export async function supplierRedirect(supplierId: number, outcome: Outcome, rid: string, baseUrl: string) {
  const [row] = await q<{ redirect_urls: string | null }>("SELECT redirect_urls FROM suppliers WHERE id = ?", [supplierId]);
  let urls: Record<string, string> = {};
  try { urls = row?.redirect_urls ? JSON.parse(row.redirect_urls) : {}; } catch { /* bad JSON: use the HBG end page */ }
  const url = urls[REDIRECT_KEY[outcome]];
  return url ? url.replace(/\{rid\}/g, encodeURIComponent(rid)) : `${baseUrl}/end?status=${outcome}&rid=${encodeURIComponent(rid)}`;
}

export async function markSupplierRedirect(s: SessionRow, url: string) {
  /* a refresh of the return page sends the respondent again but is not logged twice */
  const r = await exec("UPDATE traffic_transactions SET redirect_url = ?, redirect_status = 'Sent' WHERE id = ? AND redirect_url IS NULL", [url.slice(0, 255), s.transaction_id]);
  if (r.affectedRows) await event(s.transaction_id, "Supplier Redirect", `Sent back to the supplier: ${url.slice(0, 200)}`);
}
