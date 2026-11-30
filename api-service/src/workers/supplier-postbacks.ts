/* Sends each finished respondent's outcome to the supplier's postback URL (server to server).
   mock mode records the delivery without calling the supplier; live mode calls it, retrying 3 times with backoff.
   Deliveries also land in the webhooks table, which feeds the supplier's Postback Delivery figure in the admin. */

import { correlationId } from "../lib/api-log.js";
import { config } from "../config.js";
import { exec, now, q } from "../db/pool.js";

const MAX_ATTEMPTS = 3;

type Pending = { id: number; transaction_id: number; supplier_id: number; rid: string; status: string; supplier_cpi: number | null; code: string; postback_attempts: number; redirect_urls: string | null; integration_id: number | null };

const event = (txnId: number, detail: string, ok: boolean) =>
  exec("INSERT INTO traffic_events (transaction_id, at, stage, detail, result) VALUES (?, ?, 'Postback', ?, ?)", [txnId, now(), detail.slice(0, 300), ok ? "ok" : "fail"]);

export async function sendSupplierPostbacks() {
  const rows = await q<Pending>(
    `SELECT p.id, p.transaction_id, p.supplier_id, p.rid, p.status, p.supplier_cpi, p.postback_attempts, t.code, s.redirect_urls,
        (SELECT i.id FROM integrations i WHERE i.supplier_id = p.supplier_id AND i.type = 'supply' ORDER BY i.environment = 'production' DESC, i.id LIMIT 1) AS integration_id
       FROM partner_sessions p JOIN traffic_transactions t ON t.id = p.transaction_id JOIN suppliers s ON s.id = p.supplier_id
      WHERE p.status <> 'in_survey' AND p.is_test = 0 AND t.postback_status = 'Pending' AND (p.postback_next_at IS NULL OR p.postback_next_at <= UTC_TIMESTAMP())
      ORDER BY p.id LIMIT 100`);
  let delivered = 0, failed = 0;
  for (const r of rows) {
    let template = "";
    try { template = r.redirect_urls ? String(JSON.parse(r.redirect_urls).postback ?? "") : ""; } catch { /* unreadable: no postback */ }
    if (!template) {
      await exec("UPDATE traffic_transactions SET postback_status = 'Not sent' WHERE id = ?", [r.transaction_id]);
      await event(r.transaction_id, "No postback URL is set for this supplier.", true);
      continue;
    }
    const url = template.replace(/\{rid\}/g, encodeURIComponent(r.rid)).replace(/\{status\}/g, r.status).replace(/\{txn\}/g, r.code)
      .replace(/\{cpi\}/g, r.status === "complete" && r.supplier_cpi != null ? Number(r.supplier_cpi).toFixed(2) : "0");
    const attempt = r.postback_attempts + 1, started = Date.now();
    let ok = false, code: number | null = null;
    if (config.supplierPostbackMode === "mock") { ok = true; code = 200; }
    else {
      try { const res = await fetch(url, { signal: AbortSignal.timeout(10_000) }); code = res.status; ok = res.ok; }
      catch { code = null; }
    }
    const ms = Date.now() - started;
    if (r.integration_id) await exec(
      "INSERT INTO webhooks (integration_id, event, url, status, attempts, response_code, latency_ms, correlation_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [r.integration_id, `respondent.${r.status}`, url.slice(0, 300), ok ? "delivered" : attempt >= MAX_ATTEMPTS ? "failed" : "pending", attempt, code, ms, correlationId(), now()]);
    if (ok) {
      delivered++;
      await exec("UPDATE partner_sessions SET postback_attempts = ? WHERE id = ?", [attempt, r.id]);
      await exec("UPDATE traffic_transactions SET postback_status = 'Delivered' WHERE id = ?", [r.transaction_id]);
      await event(r.transaction_id, `${config.supplierPostbackMode === "mock" ? "Recorded (mock, supplier not called)" : `Delivered (HTTP ${code})`}: ${url}`, true);
    } else if (attempt >= MAX_ATTEMPTS) {
      failed++;
      await exec("UPDATE partner_sessions SET postback_attempts = ? WHERE id = ?", [attempt, r.id]);
      await exec("UPDATE traffic_transactions SET postback_status = 'Failed', exception_type = COALESCE(exception_type, 'Postback Failed'), exception_at = COALESCE(exception_at, ?) WHERE id = ?", [now(), r.transaction_id]);
      await event(r.transaction_id, `Failed after ${attempt} attempts (${code ?? "no answer"}): ${url}`, false);
    } else {
      /* back off 1, 2, 4… minutes */
      await exec("UPDATE partner_sessions SET postback_attempts = ?, postback_next_at = UTC_TIMESTAMP() + INTERVAL ? MINUTE WHERE id = ?", [attempt, 2 ** (attempt - 1), r.id]);
      await event(r.transaction_id, `Attempt ${attempt} failed (${code ?? "no answer"}); will retry.`, false);
    }
  }
  return { checked: rows.length, delivered, failed };
}
