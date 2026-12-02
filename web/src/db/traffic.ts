/* Traffic & Operations (PRD 11.13): one transaction per survey attempt in each routing session, with the client,
   HBG and supplier statuses, the redirect and postback, and a timeline of events after routing. The client's raw
   status code goes through the integration's status mapping; a code with no mapping is held as Pending and raised
   as an operational exception. Built from routing_decisions, so it runs after them.
   Run standalone with: npx tsx src/db/traffic.ts */

import { sql } from "drizzle-orm";
import type { MySql2Database } from "drizzle-orm/mysql2";

type Exec = Pick<MySql2Database, "execute">;
type Row = Record<string, string | number | null>;
const CLIENT_CODE: Record<string, string> = { COMPLETE: "10", TERMINATE: "20", QUOTA_FULL: "30", SECURITY: "40" };
const HBG_STATUS: Record<string, string> = { COMPLETE: "Complete", TERMINATE: "Terminate", QUOTA_FULL: "Quota Full", SECURITY: "Security Terminate" };
const SUPPLIER_CODE: Record<string, string> = { Complete: "complete", Terminate: "terminate", "Quota Full": "overquota", "Security Terminate": "security", Dropout: "drop" };
const TERM_REASON: Record<string, string> = { Terminate: "Qualification Failure", "Quota Full": "Quota Full", "Security Terminate": "Security Failure", Dropout: "Client Termination" };

export async function seedTraffic(db: Exec) {
  const run = (s: string) => db.execute(sql.raw(s));
  const q = async <T = Row>(s: string) => ((await db.execute(sql.raw(s))) as unknown as [T[], unknown])[0];
  await run(`CREATE TABLE IF NOT EXISTS traffic_transactions (id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(24) NOT NULL UNIQUE, session_ref VARCHAR(24) NOT NULL, decision_id INT NOT NULL,
    attempt_no TINYINT NOT NULL, survey_id INT NULL, project_id INT NULL, client_id INT NULL, supplier_id INT NOT NULL, integration_id INT NULL, respondent_ref VARCHAR(40) NOT NULL,
    country CHAR(2) NULL, device VARCHAR(10) NULL, entry_at DATETIME NOT NULL, client_entry_at DATETIME NULL, exit_at DATETIME NULL, loi_sec INT NULL,
    client_status VARCHAR(20) NULL, hbg_status VARCHAR(24) NOT NULL, supplier_status VARCHAR(20) NULL, termination_reason VARCHAR(40) NULL, termination_detail VARCHAR(160) NULL,
    redirect_url VARCHAR(255) NULL, redirect_status VARCHAR(12) NOT NULL, postback_status VARCHAR(16) NOT NULL, client_cpi DECIMAL(8,2) NULL, supplier_cpi DECIMAL(8,2) NULL,
    exception_type VARCHAR(30) NULL, exception_at DATETIME NULL, resolved_at DATETIME NULL, resolved_by INT NULL, resolution VARCHAR(300) NULL,
    INDEX tt_session_idx (session_ref), INDEX tt_entry_idx (entry_at), INDEX tt_status_idx (hbg_status), INDEX tt_exc_idx (exception_type))`);
  await run(`CREATE TABLE IF NOT EXISTS traffic_events (id INT AUTO_INCREMENT PRIMARY KEY, transaction_id INT NOT NULL, at DATETIME NOT NULL, stage VARCHAR(24) NOT NULL, detail VARCHAR(300) NOT NULL,
    result VARCHAR(8) NOT NULL, user_id INT NULL, INDEX te_txn_idx (transaction_id))`);
  await run("DELETE FROM traffic_events"); await run("DELETE FROM traffic_transactions");

  const decisions = await q<{ id: number; session_ref: string; txn_ref: string; respondent_ref: string; supplier_id: number; country: string; device: string; outcome: string; final_status: string; survey_id: number | null; loi_min: number | null; ms: number; attempts: string; created_at: string }>(
    "SELECT id, session_ref, txn_ref, respondent_ref, supplier_id, country, device, outcome, final_status, survey_id, loi_min, ms, attempts, created_at FROM routing_decisions ORDER BY created_at, id");
  const svs = await q<{ id: number; code: string; project_id: number; client_id: number; cpi: number; loi: number; survey_url: string | null }>("SELECT id, code, project_id, client_id, cpi, loi, survey_url FROM surveys");
  const ss = await q<{ survey_id: number; supplier_id: number; cpi: number | null }>("SELECT survey_id, supplier_id, cpi FROM survey_suppliers");
  const ints = await q<{ id: number; name: string; client_id: number | null; status: string }>("SELECT id, name, client_id, status FROM integrations WHERE type = 'demand' ORDER BY status = 'active' DESC, id");
  const maps = await q<{ integration_id: number; external_value: string; hbg_value: string }>("SELECT integration_id, external_value, hbg_value FROM value_mappings WHERE map_type = 'Status' AND direction = 'inbound' AND status = 'active'");
  const sups = await q<{ id: number; name: string; code: string }>("SELECT id, name, code FROM suppliers");
  const sv = new Map(svs.map((s) => [s.id, s])), supName = new Map(sups.map((s) => [s.id, s]));

  let h = 20261128;
  const rnd = () => ((h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296);
  const now = Date.now(), fmt = (t: number) => new Date(t).toISOString().slice(0, 19).replace("T", " ");
  const esc = (v: unknown) => (v == null ? "NULL" : `'${String(v).replace(/\\/g, "\\\\").replace(/'/g, "''")}'`);
  const tx: string[] = [], ev: [number, string][] = [];
  let seq = 0;

  for (const d of decisions) {
    const start = Date.parse(`${String(d.created_at).replace(" ", "T")}Z`);
    const attempts = JSON.parse(d.attempts || "[]") as { surveyId: number; code: string; ok: boolean; text: string }[];
    const sup = supName.get(d.supplier_id);
    const add = (o: { attempt: number; surveyId: number | null; client: number | null; project: number | null; integ: number | null; clientEntry: number | null; exit: number | null; loi: number | null;
      clientStatus: string | null; hbg: string; supplierStatus: string | null; reason: string | null; detail: string | null; redirectUrl: string | null; redirect: string; postback: string;
      cpi: number | null; scpi: number | null; exc: string | null; excAt: number | null; resolvedAt: number | null; resolution: string | null; events: [number, string, string, string][] }) => {
      seq++;
      const code = o.attempt === attempts.length || !attempts.length ? d.txn_ref : `${d.txn_ref}-${o.attempt}`;
      tx.push(`(${seq}, ${esc(code)}, ${esc(d.session_ref)}, ${d.id}, ${o.attempt}, ${o.surveyId ?? "NULL"}, ${o.project ?? "NULL"}, ${o.client ?? "NULL"}, ${d.supplier_id}, ${o.integ ?? "NULL"}, ${esc(d.respondent_ref)},
        ${esc(d.country)}, ${esc(d.device)}, '${fmt(start)}', ${o.clientEntry ? `'${fmt(o.clientEntry)}'` : "NULL"}, ${o.exit ? `'${fmt(o.exit)}'` : "NULL"}, ${o.loi ?? "NULL"},
        ${esc(o.clientStatus)}, ${esc(o.hbg)}, ${esc(o.supplierStatus)}, ${esc(o.reason)}, ${esc(o.detail)}, ${esc(o.redirectUrl)}, ${esc(o.redirect)}, ${esc(o.postback)}, ${o.cpi ?? "NULL"}, ${o.scpi ?? "NULL"},
        ${esc(o.exc)}, ${o.excAt ? `'${fmt(o.excAt)}'` : "NULL"}, ${o.resolvedAt ? `'${fmt(o.resolvedAt)}'` : "NULL"}, ${o.resolvedAt ? "NULL" : "NULL"}, ${esc(o.resolution)})`);
      for (const [t, stage, detail, res] of o.events) ev.push([seq, `('${fmt(t)}', ${esc(stage)}, ${esc(detail.slice(0, 300))}, ${esc(res)})`]);
    };
    const supUrl = (st: string) => `https://${(sup?.name ?? "supplier").toLowerCase().replace(/[^a-z]+/g, "")}.example/return?status=${st}&pid=${d.respondent_ref}`;

    /* blocked at security: one transaction with no survey */
    if (d.outcome === "Blocked") {
      add({ attempt: 1, surveyId: null, client: null, project: null, integ: null, clientEntry: null, exit: start + d.ms, loi: null, clientStatus: null, hbg: "Security Terminate", supplierStatus: "security",
        reason: "Security Failure", detail: "Blocked at entry by HBG security checks", redirectUrl: supUrl("security"), redirect: "Sent", postback: "Delivered", cpi: null, scpi: null, exc: null, excAt: null, resolvedAt: null, resolution: null,
        events: [[start + d.ms, "Supplier Redirect", `Returned to ${sup?.name} with status security`, "ok"], [start + d.ms + 900, "Postback", "Security postback delivered (HTTP 200)", "ok"]] });
      continue;
    }
    if (d.outcome === "No Match") continue;

    let t = start + d.ms;
    attempts.forEach((a, i) => {
      const s = sv.get(a.surveyId);
      if (!s) return;
      const last = i === attempts.length - 1, scpi = ss.find((x) => x.survey_id === s.id && x.supplier_id === d.supplier_id)?.cpi ?? +(Number(s.cpi) * 0.7).toFixed(2);
      const base = { attempt: i + 1, surveyId: s.id, client: s.client_id, project: s.project_id, cpi: Number(s.cpi), scpi: Number(scpi) };
      /* attempts that failed at HBG never reach the client */
      if (!a.ok) {
        const quota = a.text.startsWith("Quota full");
        add({ ...base, integ: null, clientEntry: null, exit: t + 40, loi: null, clientStatus: null, hbg: quota ? "Quota Full" : "Terminate", supplierStatus: null, reason: quota ? "Quota Full" : "Qualification Failure",
          detail: a.text, redirectUrl: null, redirect: "Not sent", postback: "Not sent", exc: null, excAt: null, resolvedAt: null, resolution: null,
          events: [[t + 40, quota ? "Quota" : "Qualification", `${a.text} at HBG. Routing tried the next survey.`, "fail"]] });
        t += 60;
        return;
      }
      const integ = ints.find((x) => x.client_id === s.client_id) ?? null;
      const url = `${s.survey_url ?? `https://survey.example/${s.code}`}?hbg_id=${d.txn_ref}`;
      const enter = t + 300, events: [number, string, string, string][] = [[enter, "Client Redirect", `Redirected to the client survey (${s.code})`, "ok"]];
      const fin = last ? d.final_status : "Terminate";
      /* still in the survey, or dropped out */
      if (fin === "In Survey" || fin === "Dropout") {
        const open = fin === "In Survey", stuck = open ? false : rnd() < 0.18 && now - enter < 2 * 864e5;
        if (stuck) events.push([enter + Number(s.loi) * 2 * 60_000, "Monitoring", `No status from the client after ${Number(s.loi) * 2} minutes, twice the expected LOI`, "fail"]);
        else if (!open) events.push([enter + 3600_000, "Dropout", "No return from the client within 60 minutes. Closed as a dropout.", "fail"], [enter + 3600_000 + 900, "Supplier Redirect", `Status drop sent to ${sup?.name}`, "ok"]);
        add({ ...base, integ: integ?.id ?? null, clientEntry: enter, exit: open || stuck ? null : enter + 3600_000, loi: null, clientStatus: null, hbg: open ? "In Survey" : stuck ? "Pending" : "Dropout", supplierStatus: open || stuck ? null : "drop",
          reason: open || stuck ? null : "Client Termination", detail: open ? null : stuck ? "Respondent entered the client survey and never came back" : "Respondent did not return from the client survey", redirectUrl: open || stuck ? url : supUrl("drop"),
          redirect: open || stuck ? "Sent" : "Sent", postback: open || stuck ? "Pending" : "Delivered", exc: stuck ? "Stuck session" : null, excAt: stuck ? enter + Number(s.loi) * 2 * 60_000 : null, resolvedAt: null, resolution: null, events });
        t = enter + 3600_000;
        return;
      }
      const key = Object.keys(HBG_STATUS).find((k) => HBG_STATUS[k] === fin) ?? "TERMINATE";
      const loiSec = Math.round((d.loi_min ?? Math.max(2, Number(s.loi) * (fin === "Complete" ? 1 : 0.3))) * 60 * (0.85 + rnd() * 0.3));
      /* now and then a client sends a code nobody mapped (like Toluna's "Reconciling") */
      const unknown = rnd() < 0.025, back = enter + loiSec * 1000, raw = unknown ? "25" : CLIENT_CODE[key];
      events.push([back, "Client Return", `Client returned status=${raw}`, "ok"]);
      /* the integration's mapping turns the raw code into an HBG status; standard codes it does not list fall back to the HBG Status Dictionary */
      const own = integ ? maps.find((m) => m.integration_id === integ.id && m.external_value === raw)?.hbg_value : undefined;
      const mapped = unknown ? own : own ?? key;
      const recent = now - back < 3 * 864e5;
      if (!mapped || (integ && mapped !== key && recent)) {
        const why = !mapped ? `No status mapping for ${raw} on ${integ?.name}` : `${raw} maps to ${mapped} on ${integ?.name}, which conflicts with the client's outcome`;
        const resolved = !recent;
        events.push([back + 500, "Status Mapping", `${why}. Held as Pending.`, "fail"]);
        if (resolved) events.push([back + 6 * 3600_000, "Manual Status", `Set to ${fin} after the mapping was fixed`, "ok"], [back + 6 * 3600_000 + 900, "Supplier Redirect", `Status ${SUPPLIER_CODE[fin]} sent to ${sup?.name}`, "ok"]);
        add({ ...base, integ: integ?.id ?? null, clientEntry: enter, exit: back, loi: loiSec, clientStatus: raw, hbg: resolved ? fin : "Pending", supplierStatus: resolved ? SUPPLIER_CODE[fin] : null,
          reason: resolved ? TERM_REASON[fin] ?? null : null, detail: why, redirectUrl: resolved ? supUrl(SUPPLIER_CODE[fin]) : null, redirect: resolved ? "Sent" : "Not sent", postback: resolved ? "Delivered" : "Pending",
          exc: "Missing status", excAt: back + 500, resolvedAt: resolved ? back + 6 * 3600_000 : null, resolution: resolved ? `Mapping for ${raw} added; status set to ${fin}` : null, events });
        t = back;
        return;
      }
      events.push([back + 300, "Status Mapping", `${raw} mapped to ${HBG_STATUS[key]}${integ ? ` (${integ.name})` : ""}`, "ok"]);
      /* the redirect back to the supplier and the postback */
      const badRedirect = rnd() < 0.015, badPostback = !badRedirect && rnd() < 0.03, excAt = back + 1200, resolved = now - excAt > 2 * 864e5 && rnd() < 0.85;
      events.push([back + 900, "Supplier Redirect", badRedirect ? `Redirect to ${sup?.name} failed: the return URL answered 404` : `Status ${SUPPLIER_CODE[fin]} sent to ${sup?.name}`, badRedirect ? "fail" : "ok"]);
      if (!badRedirect) events.push([back + 1200, "Postback", badPostback ? `Postback to ${sup?.name} failed 3 times (HTTP 503)` : "Postback delivered (HTTP 200)", badPostback ? "fail" : "ok"]);
      const exc = badRedirect ? "Invalid redirect" : badPostback ? "Unresolved transaction" : null;
      if (exc && resolved) events.push([excAt + 5 * 3600_000, exc === "Invalid redirect" ? "Supplier Redirect" : "Postback", exc === "Invalid redirect" ? "Resent after the supplier fixed its return URL" : "Replayed and delivered (HTTP 200)", "ok"]);
      add({ ...base, integ: integ?.id ?? null, clientEntry: enter, exit: back, loi: loiSec, clientStatus: raw, hbg: fin, supplierStatus: SUPPLIER_CODE[fin], reason: TERM_REASON[fin] ?? null,
        detail: fin === "Complete" ? null : fin === "Quota Full" ? "Client quota closed" : fin === "Terminate" ? "Screened out in the client survey" : null, redirectUrl: supUrl(SUPPLIER_CODE[fin]),
        redirect: badRedirect && !resolved ? "Failed" : "Sent", postback: badRedirect ? (resolved ? "Delivered" : "Not sent") : badPostback ? (resolved ? "Delivered" : "Failed") : "Delivered",
        exc, excAt: exc ? excAt : null, resolvedAt: exc && resolved ? excAt + 5 * 3600_000 : null, resolution: exc && resolved ? (exc === "Invalid redirect" ? "Supplier fixed its return URL; redirect resent" : "Postback replayed") : null, events });
      t = back;
    });
  }
  for (let i = 0; i < tx.length; i += 300)
    await run(`INSERT INTO traffic_transactions (id, code, session_ref, decision_id, attempt_no, survey_id, project_id, client_id, supplier_id, integration_id, respondent_ref, country, device, entry_at, client_entry_at, exit_at, loi_sec,
      client_status, hbg_status, supplier_status, termination_reason, termination_detail, redirect_url, redirect_status, postback_status, client_cpi, supplier_cpi, exception_type, exception_at, resolved_at, resolved_by, resolution) VALUES ${tx.slice(i, i + 300).join(", ")}`);
  for (let i = 0; i < ev.length; i += 500)
    await run(`INSERT INTO traffic_events (transaction_id, at, stage, detail, result) VALUES ${ev.slice(i, i + 500).map(([id, v]) => `(${id}, ${v.slice(1)}`).join(", ")}`);
  /* events can only be in the past */
  await run("DELETE FROM traffic_events WHERE at > UTC_TIMESTAMP()");
  return { transactions: tx.length, events: ev.length };
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("db/traffic.ts")) {
  (async () => {
    (await import("./guard")).refuseInProduction("db/traffic.ts");
    const { config } = await import("dotenv");
    config({ path: ".env.local" }); config();
    const mysql = (await import("mysql2/promise")).default;
    const { drizzle } = await import("drizzle-orm/mysql2");
    const { utcSessions } = await import("./utc");
    const pool = utcSessions(mysql.createPool({ uri: process.env.DATABASE_URL! }));
    console.log(await seedTraffic(drizzle(pool)));
    await pool.end();
  })();
}
