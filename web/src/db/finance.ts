/* Finance module data, built from supplier_performance_daily so every page agrees:
   - recon_records / recon_lines: one record per survey per month, one line per supplier (HBG completes, client approved,
     rejections split by fault, supplier claimed, client and supplier CPI)
   - finance_adjustments: revenue or cost changes agreed during reconciliation
   - invoices: client invoices, supplier invoices and credit notes with match and accounting state
   - supplier_payables: one payable per supplier per month
   - finance_history: timeline for records, invoices and payables
   Month states follow today's date: closed months are reconciled and invoiced, last month is being reconciled,
   the current month is in field. Run on its own: npx tsx src/db/finance.ts */
import { sql, type SQL } from "drizzle-orm";

type Exec = { execute: (q: SQL) => Promise<unknown> };
const REJECT_REASONS = ["Speeding", "Straightlining", "Failed attention check", "Poor open-ends", "Duplicate in client data", "Out of quota"];

export async function seedFinance(db: Exec) {
  const run = (s: string) => db.execute(sql.raw(s));
  const q = async <T>(s: string) => ((await db.execute(sql.raw(s))) as [T[], unknown])[0];
  await run(`CREATE TABLE IF NOT EXISTS recon_records (id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(12) NOT NULL UNIQUE, survey_id INT NOT NULL, client_id INT NOT NULL, month CHAR(7) NOT NULL,
    status VARCHAR(20) NOT NULL, opened_at DATETIME NULL, reconciled_at DATETIME NULL, reconciled_by INT NULL, note VARCHAR(300) NULL, owner_id INT NULL, file_at DATETIME NULL, INDEX rr_month_idx (month), INDEX rr_client_idx (client_id))`);
  await run(`CREATE TABLE IF NOT EXISTS recon_lines (id INT AUTO_INCREMENT PRIMARY KEY, record_id INT NOT NULL, supplier_id INT NOT NULL, hbg_completes INT NOT NULL, client_approved INT NULL,
    rejected_supplier INT NOT NULL DEFAULT 0, rejected_other INT NOT NULL DEFAULT 0, supplier_claimed INT NULL, client_cpi DECIMAL(8,2) NOT NULL, supplier_cpi DECIMAL(8,2) NOT NULL, reasons VARCHAR(200) NULL, INDEX rl_record_idx (record_id))`);
  await run(`CREATE TABLE IF NOT EXISTS finance_adjustments (id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(12) NOT NULL UNIQUE, record_id INT NOT NULL, target VARCHAR(10) NOT NULL, supplier_id INT NULL,
    amount DECIMAL(12,2) NOT NULL, reason VARCHAR(300) NOT NULL, raised_by INT NULL, raised_at DATETIME NOT NULL, status VARCHAR(20) NOT NULL DEFAULT 'Pending', dispute TINYINT(1) NOT NULL DEFAULT 0, decision VARCHAR(300) NULL, approved_by INT NULL, approved_at DATETIME NULL)`);
  await run(`CREATE TABLE IF NOT EXISTS supplier_payables (id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(20) NOT NULL UNIQUE, supplier_id INT NOT NULL, month CHAR(7) NOT NULL, completes INT NOT NULL, rejected INT NOT NULL,
    amount DECIMAL(12,2) NOT NULL, status VARCHAR(20) NOT NULL, due_date DATE NULL, supplier_invoice_id INT NULL, scheduled_for DATE NULL, paid_at DATETIME NULL, method VARCHAR(30) NULL, reference VARCHAR(60) NULL, hold_reason VARCHAR(300) NULL, paid_amount DECIMAL(12,2) NOT NULL DEFAULT 0, scheduled_amount DECIMAL(12,2) NULL,
    INDEX sp_month_idx (month))`);
  await run(`CREATE TABLE IF NOT EXISTS finance_history (id INT AUTO_INCREMENT PRIMARY KEY, entity VARCHAR(10) NOT NULL, entity_id INT NOT NULL, at DATETIME NOT NULL, user_id INT NULL, text VARCHAR(300) NOT NULL, INDEX fh_entity_idx (entity, entity_id))`);
  const icols = (await q<{ Field: string }>("SHOW COLUMNS FROM invoices")).map((c) => c.Field);
  const add = [["kind", "VARCHAR(10) NOT NULL DEFAULT 'client'"], ["supplier_id", "INT NULL"], ["period", "CHAR(7) NULL"], ["po_number", "VARCHAR(40) NULL"], ["paid_amount", "DECIMAL(12,2) NOT NULL DEFAULT 0"],
    ["match_status", "VARCHAR(20) NULL"], ["accounting", "VARCHAR(20) NOT NULL DEFAULT 'Waiting'"], ["accounting_at", "DATETIME NULL"], ["related_invoice_id", "INT NULL"], ["payable_id", "INT NULL"], ["completes", "INT NULL"]].filter(([c]) => !icols.includes(c));
  if (add.length) await run(`ALTER TABLE invoices ${add.map(([c, d]) => `ADD COLUMN ${c} ${d}`).join(", ")}`);
  await run("ALTER TABLE invoices MODIFY client_id INT NULL");
  await run(`CREATE TABLE IF NOT EXISTS invoice_payments (id INT AUTO_INCREMENT PRIMARY KEY, invoice_id INT NOT NULL, amount DECIMAL(12,2) NOT NULL, paid_on DATE NOT NULL, reference VARCHAR(60) NOT NULL, note VARCHAR(300) NULL, user_id INT NULL, created_at DATETIME NOT NULL, INDEX ip_invoice_idx (invoice_id))`);
  /* client-billing.php: Ipsos needs a client PO on every invoice */
  if (!(await q<{ Field: string }>("SHOW COLUMNS FROM clients LIKE 'po_required'")).length) await run("ALTER TABLE clients ADD COLUMN po_required TINYINT(1) NOT NULL DEFAULT 0");
  await run("UPDATE clients SET po_required = (name = 'Ipsos')");
  /* reconciliation.php: record owner and client-file date; adjustments raised as a client dispute and the approver's note */
  for (const [t, c, def] of [["recon_records", "owner_id", "INT NULL"], ["recon_records", "file_at", "DATETIME NULL"], ["finance_adjustments", "dispute", "TINYINT(1) NOT NULL DEFAULT 0"], ["finance_adjustments", "decision", "VARCHAR(300) NULL"]])
    if (!(await q<{ Field: string }>(`SHOW COLUMNS FROM ${t} LIKE '${c}'`)).length) await run(`ALTER TABLE ${t} ADD COLUMN ${c} ${def}`);
  for (const t of ["recon_lines", "recon_records", "finance_adjustments", "supplier_payables", "finance_history", "invoice_payments", "invoices"]) await run(`DELETE FROM ${t}`);

  let h = 20261101;
  const rnd = () => ((h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296);
  const now = new Date(), curMonth = now.toISOString().slice(0, 7);
  const monthAdd = (m: string, n: number) => { const d = new Date(`${m}-01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
  const lastDay = (m: string) => { const d = new Date(`${monthAdd(m, 1)}-01T00:00:00Z`); d.setUTCDate(0); return d.toISOString().slice(0, 10); };
  const plus = (date: string, days: number) => new Date(new Date(`${date}T00:00:00Z`).getTime() + days * 86_400_000).toISOString().slice(0, 10);
  const today = now.toISOString().slice(0, 10);
  const lastMonth = monthAdd(curMonth, -1), prevMonth = monthAdd(curMonth, -2);
  const esc = (v: string) => v.replace(/'/g, "''");

  const perf = await q<{ survey_id: number; supplier_id: number; month: string; completes: number; rejected: number; revenue: string; cost: string }>(
    "SELECT survey_id, supplier_id, DATE_FORMAT(day, '%Y-%m') AS month, SUM(completes) AS completes, SUM(rejected) AS rejected, SUM(revenue) AS revenue, SUM(cost) AS cost FROM supplier_performance_daily GROUP BY 1, 2, 3 HAVING SUM(completes) > 0");
  const svs = await q<{ id: number; client_id: number; code: string }>("SELECT id, client_id, code FROM surveys");
  const cls = await q<{ id: number; payment_terms: string; code: string }>("SELECT id, payment_terms, code FROM clients");
  const sups = await q<{ id: number; status: string; code: string }>("SELECT id, status, code FROM suppliers");
  const clientOf = new Map(svs.map((s) => [s.id, s.client_id])), termsOf = new Map(cls.map((c) => [c.id, Number((c.payment_terms.match(/\d+/) ?? ["30"])[0])]));
  const REVIEWERS = [3, 4, 5, 8];

  /* reconciliation records and lines */
  const groups = new Map<string, typeof perf>();
  for (const p of perf) { const k = `${p.survey_id}|${p.month}`; groups.set(k, [...(groups.get(k) ?? []), p]); }
  let rec = 0;
  const recRows: { id?: number; code: string; survey: number; client: number; month: string; status: string }[] = [];
  const lineSql: string[] = [];
  const keys = [...groups.keys()].sort((a, b) => a.split("|")[1].localeCompare(b.split("|")[1]) || Number(a.split("|")[0]) - Number(b.split("|")[0]));
  for (const k of keys) {
    const [sid, month] = k.split("|"), client = clientOf.get(Number(sid)) ?? 0;
    const r = rnd();
    const status = month >= curMonth ? "In Field" : month === lastMonth ? (r < 0.3 ? "Open" : r < 0.6 ? "In Progress" : r < 0.75 ? "Discrepancy" : "Reconciled") : month === prevMonth && r < 0.08 ? "Discrepancy" : "Reconciled";
    const code = `REC-${String(200 + ++rec).padStart(6, "0")}`;
    recRows.push({ code, survey: Number(sid), client, month, status });
    for (const p of groups.get(k)!) {
      const c = Number(p.completes), rej = Number(p.rejected), rs = Math.round(rej * (0.55 + rnd() * 0.3));
      const approved = status === "In Field" || status === "Open" ? null : status === "Discrepancy" ? c - rej - Math.round(c * (0.01 + rnd() * 0.03)) : c - rej;
      const claimed = status === "In Field" ? null : c + (rnd() < 0.15 ? 1 + Math.floor(rnd() * 12) : 0);
      const ccpi = c ? Number(p.revenue) / c : 0, scpi = c ? Number(p.cost) / c : 0;
      const reasons = rej ? [...new Set(Array.from({ length: 2 }, () => REJECT_REASONS[Math.floor(rnd() * REJECT_REASONS.length)]))].join(", ") : "";
      lineSql.push(`(@R:${code}, ${p.supplier_id}, ${c}, ${approved ?? "NULL"}, ${status === "In Field" ? 0 : rs}, ${status === "In Field" ? 0 : rej - rs}, ${claimed ?? "NULL"}, ${ccpi.toFixed(2)}, ${scpi.toFixed(2)}, ${reasons ? `'${reasons}'` : "NULL"})`);
    }
  }
  for (let i = 0; i < recRows.length; i += 300) {
    await run(`INSERT INTO recon_records (code, survey_id, client_id, month, status, opened_at, reconciled_at, reconciled_by, note) VALUES ${recRows.slice(i, i + 300).map((r) => {
      const opened = `'${plus(lastDay(r.month), 1)} 09:00:00'`, done = r.status === "Reconciled" ? `'${plus(lastDay(r.month), 5 + Math.floor(rnd() * 12))} 15:00:00'` : "NULL";
      return `('${r.code}', ${r.survey}, ${r.client}, '${r.month}', '${r.status}', ${r.status === "In Field" ? "NULL" : opened}, ${done}, ${r.status === "Reconciled" ? REVIEWERS[Math.floor(rnd() * 4)] : "NULL"}, ${r.status === "Discrepancy" ? "'Client count is lower than HBG; waiting for the client rejection file'" : "NULL"})`;
    }).join(",")}`);
  }
  const ids = new Map((await q<{ id: number; code: string }>("SELECT id, code FROM recon_records")).map((r) => [r.code, r.id]));
  for (let i = 0; i < lineSql.length; i += 400) await run(`INSERT INTO recon_lines (record_id, supplier_id, hbg_completes, client_approved, rejected_supplier, rejected_other, supplier_claimed, client_cpi, supplier_cpi, reasons) VALUES ${lineSql.slice(i, i + 400).map((l) => l.replace(/@R:(REC-\d+)/, (_, c) => String(ids.get(c)))).join(",")}`);

  /* adjustments on last month's and the month before's records */
  const adjCands = await q<{ id: number; code: string; month: string }>(`SELECT id, code, month FROM recon_records WHERE month IN ('${lastMonth}', '${prevMonth}') AND status <> 'Open' ORDER BY month DESC, id LIMIT 40`);
  const ADJ = [["revenue", -1, "Client reconciliation credit for late rejections"], ["cost", -1, "Supplier credit for completes found duplicated"], ["revenue", 1, "Client approved extra completes after a quota raise"], ["cost", 1, "Supplier bonus agreed for hard-to-reach B2B completes"]] as const;
  const adjSql: string[] = [];
  for (let i = 0; i < 9 && i < adjCands.length; i++) {
    const c = adjCands[Math.floor(rnd() * adjCands.length)], a = ADJ[i % 4], amt = (a[1] * (40 + Math.floor(rnd() * 900))).toFixed(2), pending = c.month === lastMonth && rnd() < 0.6;
    adjSql.push(`('ADJ-${String(3100 + i).padStart(6, "0")}', ${c.id}, '${a[0]}', NULL, ${amt}, '${a[2]}', ${REVIEWERS[i % 4]}, '${plus(lastDay(c.month), 3 + i)} 11:00:00', '${pending ? "Pending" : "Approved"}', ${pending ? "NULL" : REVIEWERS[(i + 1) % 4]}, ${pending ? "NULL" : `'${plus(lastDay(c.month), 6 + i)} 10:00:00'`})`);
  }
  if (adjSql.length) await run(`INSERT INTO finance_adjustments (code, record_id, target, supplier_id, amount, reason, raised_by, raised_at, status, approved_by, approved_at) VALUES ${adjSql.join(",")}`);

  /* client invoices: one per client per fully reconciled month */
  const cm = await q<{ client_id: number; month: string; open: number; approved: number; revenue: string }>(
    `SELECT r.client_id, r.month, SUM(r.status <> 'Reconciled') AS open, SUM(COALESCE(l.client_approved, 0)) AS approved, SUM(COALESCE(l.client_approved, 0) * l.client_cpi) AS revenue
     FROM recon_records r JOIN recon_lines l ON l.record_id = r.id GROUP BY r.client_id, r.month`);
  const hist: string[] = [];
  let inv = 0;
  for (const x of cm.filter((y) => Number(y.open) === 0 && y.month < curMonth && Number(y.revenue) > 0).sort((a, b) => a.month.localeCompare(b.month))) {
    const terms = termsOf.get(x.client_id) ?? 30, issue = plus(lastDay(x.month), 8 + Math.floor(rnd() * 6)), due = plus(issue, terms);
    if (issue > today) continue;
    const amount = Math.round(Number(x.revenue) * 100) / 100, r = rnd();
    const status = due < today ? (r < 0.82 ? "paid" : "overdue") : r < 0.8 ? "sent" : "draft";
    const paidAt = status === "paid" ? plus(due, -5 + Math.floor(rnd() * 12)) : null;
    const paid = status === "paid" ? amount : status === "overdue" && rnd() < 0.3 ? Math.round(amount * 0.5) : 0;
    const acct = status === "draft" ? "Waiting" : x.month < prevMonth || rnd() < 0.7 ? "Sent" : rnd() < 0.5 ? "Waiting" : "Held";
    const num = `INV-${x.month.replace("-", "")}-${String(++inv).padStart(3, "0")}`;
    await run(`INSERT INTO invoices (number, client_id, amount, currency, status, issue_date, due_date, paid_at, kind, period, po_number, paid_amount, match_status, accounting, accounting_at, completes)
      VALUES ('${num}', ${x.client_id}, ${amount}, 'USD', '${status}', '${issue}', '${due}', ${paidAt && paidAt <= today ? `'${paidAt} 12:00:00'` : "NULL"}, 'client', '${x.month}', ${rnd() < 0.4 ? `'PO-${Math.floor(10000 + rnd() * 89999)}'` : "NULL"}, ${paid}, NULL, '${acct}', ${acct === "Sent" ? `'${plus(issue, 1)} 09:00:00'` : "NULL"}, ${x.approved})`);
    const [{ id }] = await q<{ id: number }>(`SELECT id FROM invoices WHERE number = '${num}'`);
    hist.push(`('invoice', ${id}, '${issue} 10:00:00', 8, 'Invoice issued for ${x.month}')`);
    if (status !== "draft") hist.push(`('invoice', ${id}, '${issue} 10:05:00', 8, 'Sent to the client billing contact')`);
    if (paid) hist.push(`('invoice', ${id}, '${paidAt ?? today} 12:00:00', 8, 'Payment received: $${paid.toLocaleString("en-US")}')`);
    if (status === "overdue") hist.push(`('invoice', ${id}, '${plus(due, 7) <= today ? plus(due, 7) : today} 09:00:00', 8, 'Payment reminder sent')`);
  }
  /* credit notes for approved revenue adjustments */
  const credits = await q<{ id: number; amount: string; client_id: number; month: string; code: string; approved_at: Date | string }>(
    "SELECT a.id, a.amount, r.client_id, r.month, a.code, a.approved_at FROM finance_adjustments a JOIN recon_records r ON r.id = a.record_id WHERE a.target = 'revenue' AND a.amount < 0 AND a.status = 'Approved'");
  for (const c of credits) {
    const ap = typeof c.approved_at === "string" ? c.approved_at.slice(0, 10) : c.approved_at.toISOString().slice(0, 10);
    const [orig] = await q<{ id: number; number: string }>(`SELECT id, number FROM invoices WHERE kind = 'client' AND client_id = ${c.client_id} AND period = '${c.month}' LIMIT 1`);
    await run(`INSERT INTO invoices (number, client_id, amount, currency, status, issue_date, due_date, kind, period, paid_amount, accounting, related_invoice_id) VALUES ('CN-${c.month.replace("-", "")}-${c.id}', ${c.client_id}, ${c.amount}, 'USD', 'sent', '${ap}', '${ap}', 'credit', '${c.month}', 0, 'Waiting', ${orig?.id ?? "NULL"})`);
  }

  /* supplier payables and supplier invoices */
  const sm = await q<{ supplier_id: number; month: string; open: number; completes: number; rejected: number; amount: string }>(
    `SELECT l.supplier_id, r.month, SUM(r.status <> 'Reconciled') AS open, SUM(l.hbg_completes) AS completes, SUM(l.rejected_supplier) AS rejected, SUM((l.hbg_completes - l.rejected_supplier) * l.supplier_cpi) AS amount
     FROM recon_lines l JOIN recon_records r ON r.id = l.record_id WHERE r.month < '${curMonth}' GROUP BY l.supplier_id, r.month`);
  let pay = 0, sinv = 0;
  for (const x of sm.sort((a, b) => a.month.localeCompare(b.month) || a.supplier_id - b.supplier_id)) {
    const supStatus = sups.find((s) => s.id === x.supplier_id)?.status ?? "active", amount = Math.round(Number(x.amount) * 100) / 100;
    const due = plus(lastDay(x.month), 30), reconciled = Number(x.open) === 0;
    let status = !reconciled ? "Pending" : x.month < prevMonth && due < plus(today, -10) ? "Paid" : rnd() < 0.3 ? "Scheduled" : "Approved";
    if (supStatus === "suspended" && x.month >= prevMonth) status = "On Hold";
    const code = `PAY-${x.month.replace("-", "")}-${String(++pay).padStart(3, "0")}`;
    const paidAt = status === "Paid" ? plus(due, -Math.floor(rnd() * 4)) : null;
    await run(`INSERT INTO supplier_payables (code, supplier_id, month, completes, rejected, amount, status, due_date, scheduled_for, paid_at, method, reference, hold_reason) VALUES ('${code}', ${x.supplier_id}, '${x.month}', ${x.completes}, ${x.rejected}, ${amount}, '${status}', '${due}',
      ${status === "Scheduled" ? `'${due > today ? due : plus(today, 3)}'` : "NULL"}, ${paidAt ? `'${paidAt} 14:00:00'` : "NULL"}, ${paidAt ? "'Wire (USD)'" : "NULL"}, ${paidAt ? `'WT${Math.floor(1e7 + rnd() * 9e7)}'` : "NULL"}, ${status === "On Hold" ? `'${esc("Supplier suspended for fraud; payment held until the review closes")}'` : "NULL"})`);
    const [{ id }] = await q<{ id: number }>(`SELECT id FROM supplier_payables WHERE code = '${code}'`);
    hist.push(`('payable', ${id}, '${plus(lastDay(x.month), 1)} 08:00:00', NULL, 'Payable opened for ${x.month}')`);
    if (reconciled) hist.push(`('payable', ${id}, '${plus(lastDay(x.month), 12)} 16:00:00', 8, 'Approved after client reconciliation')`);
    /* the supplier's invoice: most match HBG's payable; some are off */
    if (reconciled && (status !== "Approved" || rnd() < 0.6)) {
      const off = rnd() < 0.12, invAmt = off ? Math.round(amount * (1 + (0.01 + rnd() * 0.04)) * 100) / 100 : amount;
      const num = `SUP-${sups.find((s) => s.id === x.supplier_id)?.code.slice(-3)}-${x.month.replace("-", "")}-${String(++sinv).padStart(2, "0")}`;
      const issue = plus(lastDay(x.month), 14);
      await run(`INSERT INTO invoices (number, client_id, supplier_id, amount, currency, status, issue_date, due_date, paid_at, kind, period, paid_amount, match_status, accounting, accounting_at, payable_id, completes)
        VALUES ('${num}', NULL, ${x.supplier_id}, ${invAmt}, 'USD', '${status === "Paid" ? "paid" : "sent"}', '${issue}', '${due}', ${paidAt ? `'${paidAt} 14:00:00'` : "NULL"}, 'supplier', '${x.month}', ${status === "Paid" ? amount : 0}, '${off ? "Mismatch" : "Matched"}', '${status === "Paid" ? "Sent" : "Waiting"}', ${status === "Paid" ? `'${paidAt} 15:00:00'` : "NULL"}, ${id}, ${x.completes - x.rejected})`);
      const [{ id: iid }] = await q<{ id: number }>(`SELECT id FROM invoices WHERE number = '${num}'`);
      await run(`UPDATE supplier_payables SET supplier_invoice_id = ${iid} WHERE id = ${id}`);
      hist.push(`('payable', ${id}, '${issue} 10:00:00', NULL, 'Supplier invoice ${num} received${off ? " (amount does not match)" : ""}')`);
    }
    if (status === "Scheduled") hist.push(`('payable', ${id}, '${today} 07:00:00', 8, 'Payment scheduled')`);
    if (paidAt) hist.push(`('payable', ${id}, '${paidAt} 14:00:00', 8, 'Paid by wire')`);
    if (status === "On Hold") hist.push(`('payable', ${id}, '${plus(lastDay(x.month), 2)} 09:00:00', 4, 'Put on hold: supplier suspended')`);
  }
  for (let i = 0; i < hist.length; i += 400) await run(`INSERT INTO finance_history (entity, entity_id, at, user_id, text) VALUES ${hist.slice(i, i + 400).join(",")}`);
  await run("UPDATE supplier_payables SET paid_amount = amount WHERE status = 'Paid'");
  await run("UPDATE supplier_payables SET scheduled_amount = amount WHERE status = 'Scheduled'");
  await run("INSERT INTO invoice_payments (invoice_id, amount, paid_on, reference, created_at) SELECT id, paid_amount, DATE(paid_at), CONCAT('BNK-', DATE_FORMAT(paid_at, '%y%m%d'), '-', LPAD(client_id, 3, '0')), paid_at FROM invoices WHERE kind = 'client' AND paid_amount > 0");
  /* invoices.php: a supplier that billed more than HBG's payable sent a credit note for the difference before it was paid */
  await run("INSERT INTO invoices (number, client_id, supplier_id, amount, currency, status, issue_date, due_date, kind, period, paid_amount, accounting, accounting_at, related_invoice_id, payable_id, created_at) SELECT CONCAT('SCN-', SUBSTRING(i.number, 5)), NULL, i.supplier_id, ROUND(p.amount - i.amount, 2), 'USD', 'received', DATE_ADD(i.issue_date, INTERVAL 6 DAY), NULL, 'credit', i.period, 0, 'Sent', i.accounting_at, i.id, p.id, i.created_at FROM invoices i JOIN supplier_payables p ON p.id = i.payable_id WHERE i.kind = 'supplier' AND i.match_status = 'Mismatch' AND i.status = 'paid'");
  /* reconciliation.php: owners, client-file dates, cost adjustments tied to a supplier, pending adjustments only on open records, one client dispute */
  await run("UPDATE finance_adjustments a JOIN recon_records r ON r.id = a.record_id SET a.status = 'Approved', a.approved_by = IF(a.raised_by = 8, 3, 8), a.approved_at = DATE_ADD(a.raised_at, INTERVAL 2 DAY) WHERE a.status = 'Pending' AND r.status = 'Reconciled'");
  await run("UPDATE finance_adjustments a SET a.supplier_id = (SELECT l.supplier_id FROM recon_lines l WHERE l.record_id = a.record_id ORDER BY l.hbg_completes DESC LIMIT 1) WHERE a.target = 'cost' AND a.supplier_id IS NULL");
  await run("UPDATE recon_records SET owner_id = ELT(1 + id % 4, 3, 4, 5, 8)");
  await run("UPDATE recon_records r SET r.file_at = DATE_ADD(r.opened_at, INTERVAL 1 + r.id % 3 DAY) WHERE EXISTS (SELECT 1 FROM recon_lines l WHERE l.record_id = r.id AND l.client_approved IS NOT NULL)");
  await run("UPDATE recon_records r SET r.reconciled_at = DATE_ADD(r.file_at, INTERVAL 2 DAY) WHERE r.status = 'Reconciled' AND r.reconciled_at < r.file_at ");
  await run("INSERT INTO finance_adjustments (code, record_id, target, supplier_id, amount, reason, raised_by, raised_at, status, dispute) SELECT CONCAT('ADJ-', LPAD((SELECT MAX(CAST(SUBSTRING(code, 5) AS UNSIGNED)) + 1 FROM finance_adjustments), 6, '0')), r.id, 'revenue', NULL, ROUND(12 * (SELECT MAX(l.client_cpi) FROM recon_lines l WHERE l.record_id = r.id), 2), 'Dispute: reinstate 12 completes rejected for speeding whose LOI was above a third of the median', r.owner_id, DATE_ADD(r.file_at, INTERVAL 3 DAY), 'Pending', 1 FROM recon_records r WHERE r.status = 'Discrepancy' AND r.month = DATE_FORMAT(CURDATE() - INTERVAL 1 MONTH, '%Y-%m') ORDER BY r.id LIMIT 1 ");
  /* invoices.php: supplier invoices for the last two closed months; two not received yet and one billing completes HBG does not have */
  await run("INSERT INTO invoices (number, client_id, supplier_id, amount, currency, status, issue_date, due_date, kind, period, paid_amount, match_status, accounting, payable_id, completes, created_at) SELECT CONCAT('SUP-', LPAD(p.supplier_id, 3, '0'), '-', REPLACE(p.month, '-', ''), '-', p.id), NULL, p.supplier_id, IF(p.supplier_id = 2 AND p.month = DATE_FORMAT(CURDATE() - INTERVAL 1 MONTH, '%Y-%m'), ROUND(p.amount * (p.completes - p.rejected + 12) / (p.completes - p.rejected), 2), p.amount), 'USD', 'sent', DATE_ADD(LAST_DAY(CONCAT(p.month, '-01')), INTERVAL 7 DAY), p.due_date, 'supplier', p.month, 0, IF(p.supplier_id = 2 AND p.month = DATE_FORMAT(CURDATE() - INTERVAL 1 MONTH, '%Y-%m'), 'Mismatch', 'Matched'), 'Waiting', p.id, p.completes - p.rejected, NOW() FROM supplier_payables p WHERE p.supplier_invoice_id IS NULL AND p.month >= DATE_FORMAT(CURDATE() - INTERVAL 2 MONTH, '%Y-%m') AND p.month < DATE_FORMAT(CURDATE(), '%Y-%m') AND p.supplier_id <> 8 AND p.status <> 'On Hold' AND NOT (p.month = DATE_FORMAT(CURDATE() - INTERVAL 1 MONTH, '%Y-%m') AND p.supplier_id IN (7, 10))");
  await run("UPDATE supplier_payables p JOIN invoices i ON i.payable_id = p.id AND i.kind = 'supplier' SET p.supplier_invoice_id = i.id WHERE p.supplier_invoice_id IS NULL");
  await run("INSERT INTO finance_history (entity, entity_id, at, user_id, text) SELECT 'payable', p.id, TIMESTAMP(i.issue_date, '10:00:00'), NULL, CONCAT('Supplier invoice ', i.number, ' received') FROM invoices i JOIN supplier_payables p ON p.id = i.payable_id WHERE i.kind = 'supplier' AND i.status = 'sent' AND NOT EXISTS (SELECT 1 FROM finance_history h WHERE h.entity = 'payable' AND h.entity_id = p.id AND h.text LIKE 'Supplier invoice%')");
  /* transactions.php: one row per complete for the last three months (current month included). The first rejected
     completes of each day and supplier are the rejected ones; completes in months the client has not reconciled are pending. */
  await run(`CREATE TABLE IF NOT EXISTS finance_transactions (id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(14) NOT NULL, completed_at DATETIME NOT NULL, month CHAR(7) NOT NULL,
    survey_id INT NOT NULL, supplier_id INT NOT NULL, client_id INT NOT NULL, respondent_ref VARCHAR(20) NOT NULL, client_cpi DECIMAL(8,2) NOT NULL, supplier_cpi DECIMAL(8,2) NOT NULL,
    review VARCHAR(10) NOT NULL, fault VARCHAR(10) NULL, reason VARCHAR(60) NULL, INDEX ft_month_idx (month), INDEX ft_sc_idx (survey_id, month), INDEX ft_sup_idx (supplier_id, month), INDEX ft_client_idx (client_id, month))`);
  await run(`CREATE TABLE IF NOT EXISTS transaction_adjustments (id INT AUTO_INCREMENT PRIMARY KEY, transaction_id INT NOT NULL, side VARCHAR(10) NOT NULL, amount DECIMAL(10,2) NOT NULL,
    reason VARCHAR(300) NOT NULL, user_id INT NULL, created_at DATETIME NOT NULL, INDEX ta_txn_idx (transaction_id))`);
  await run("DELETE FROM transaction_adjustments");
  await run("TRUNCATE TABLE finance_transactions");
  const txFrom = `${monthAdd(curMonth, -2)}-01`;
  await run(`INSERT INTO finance_transactions (code, completed_at, month, survey_id, supplier_id, client_id, respondent_ref, client_cpi, supplier_cpi, review, fault, reason)
    WITH RECURSIVE n AS (SELECT 0 AS k UNION ALL SELECT k + 1 FROM n WHERE k < 260)
    SELECT CONCAT('TXN-', LPAD(5214400 + ROW_NUMBER() OVER (ORDER BY p.day, p.survey_id, p.supplier_id, n.k), 8, '0')),
      p.day + INTERVAL FLOOR(RAND(p.id * 1000 + n.k) * 86399) SECOND, DATE_FORMAT(p.day, '%Y-%m'), p.survey_id, p.supplier_id, s.client_id,
      CONCAT('RSP-0', 204118 + MOD(p.id * 37 + n.k * 101, 12000)), ROUND(p.revenue / p.completes, 2), ROUND(p.cost / p.completes, 2),
      CASE WHEN r.status IN ('In Field', 'Open') OR r.status IS NULL THEN 'Pending' WHEN n.k < p.rejected THEN 'Rejected' ELSE 'Approved' END,
      CASE WHEN r.status NOT IN ('In Field', 'Open') AND n.k < p.rejected THEN IF(n.k < CEIL(p.rejected * 0.7), 'supplier', 'other') END,
      CASE WHEN r.status NOT IN ('In Field', 'Open') AND n.k < p.rejected THEN IF(n.k < CEIL(p.rejected * 0.7),
        ELT(1 + MOD(p.id + n.k, 5), 'Speeding', 'Straightlining', 'Open-end quality', 'Duplicate respondent', 'Failed attention check'), ELT(1 + MOD(p.id + n.k, 2), 'Over quota', 'Client link error')) END
    FROM supplier_performance_daily p JOIN surveys s ON s.id = p.survey_id JOIN n ON n.k < p.completes
    LEFT JOIN recon_records r ON r.survey_id = p.survey_id AND r.month = DATE_FORMAT(p.day, '%Y-%m')
    WHERE p.day >= '${txFrom}' AND p.completes > 0`);
  /* a few adjustments agreed during reconciliation */
  const adjTx = await q<{ id: number }>(`SELECT id FROM finance_transactions WHERE month = '${lastMonth}' AND review = 'Approved' ORDER BY MOD(id * 7919, 1000), id LIMIT 12`);
  const TADJ = [["rev", -0.55, "Client paid the reduced CPI for a short interview"], ["cost", 0.4, "Supplier bonus for a hard-to-reach B2B complete"], ["rev", 1.1, "Client agreed a CPI uplift for the low-incidence cell"], ["cost", -0.3, "Supplier credit for a duplicate PID"]] as const;
  if (adjTx.length) await run(`INSERT INTO transaction_adjustments (transaction_id, side, amount, reason, user_id, created_at) VALUES ${adjTx.map((t, i) => `(${t.id}, '${TADJ[i % 4][0]}', ${TADJ[i % 4][1]}, '${TADJ[i % 4][2]}', ${REVIEWERS[i % 4]}, '${plus(lastDay(lastMonth), 4 + i)} 11:00:00')`).join(",")}`);
  const [counts] = await q<{ r: number; l: number; i: number; p: number; t: number }>("SELECT (SELECT COUNT(*) FROM recon_records) r, (SELECT COUNT(*) FROM recon_lines) l, (SELECT COUNT(*) FROM invoices) i, (SELECT COUNT(*) FROM supplier_payables) p, (SELECT COUNT(*) FROM finance_transactions) t");
  return counts;
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("db/finance.ts")) {
  (async () => {
    (await import("./guard")).refuseInProduction("db/finance.ts");
    const { config } = await import("dotenv");
    config({ path: ".env.local" }); config();
    const mysql = (await import("mysql2/promise")).default;
    const { drizzle } = await import("drizzle-orm/mysql2");
    const { utcSessions } = await import("./utc");
    const pool = utcSessions(mysql.createPool({ uri: process.env.DATABASE_URL! }));
    console.log(await seedFinance(drizzle(pool)));
    await pool.end();
  })();
}
