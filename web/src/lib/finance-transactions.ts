import "server-only";
import { eq, inArray, sql, type SQL } from "drizzle-orm";
import { db, clients, suppliers, surveys, transactionAdjustments, users } from "@/db";

/* transactions.php: the financial side of every complete. Revenue counts once the client approves (pending completes
   show their expected value); a complete is payable to the supplier unless the client rejected it for supplier quality.
   Reconciliation, invoice and payment state come from recon_records, client invoices and supplier payables. Paged on
   the server: there is one row per complete. */

type Sp = Record<string, string | undefined>;
export const TX_PAGE = 25;
const monthAdd = (m: string, n: number) => { const d = new Date(`${m}-01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };

const BASE = sql`FROM finance_transactions t
  LEFT JOIN recon_records r ON r.survey_id = t.survey_id AND r.client_id = t.client_id AND r.month = t.month
  LEFT JOIN (SELECT transaction_id, SUM(IF(side = 'rev', amount, 0)) AS adj_rev, SUM(IF(side = 'cost', amount, 0)) AS adj_cost, COUNT(*) AS adj_n FROM transaction_adjustments GROUP BY transaction_id) a ON a.transaction_id = t.id`;
const REV = sql`(IF(t.review = 'Approved', t.client_cpi, 0) + COALESCE(a.adj_rev, 0))`;
const COST = sql`(IF(t.review = 'Rejected' AND t.fault = 'supplier', 0, t.supplier_cpi) + COALESCE(a.adj_cost, 0))`;

export async function loadTransactions(sp: Sp, all = false) {
  const cur = new Date().toISOString().slice(0, 7);
  const months = [cur, monthAdd(cur, -1), monthAdd(cur, -2)];
  const month = months.includes(sp.month ?? "") ? sp.month! : months[1];
  const page = Math.max(1, Number(sp.page) || 1);
  const where: SQL[] = [sql`t.month = ${month}`];
  if (sp.client) where.push(sql`t.client_id = ${Number(sp.client)}`);
  if (sp.supplier) where.push(sql`t.supplier_id = ${Number(sp.supplier)}`);
  if (["Approved", "Pending", "Rejected"].includes(sp.review ?? "")) where.push(sql`t.review = ${sp.review}`);
  if (sp.view === "notrecon") where.push(sql`COALESCE(r.status, 'In Field') <> 'Reconciled'`);
  if (sp.view === "adjusted") where.push(sql`a.adj_n > 0`);
  const q = sp.q?.trim();
  if (q) where.push(sql`(t.code LIKE ${`%${q}%`} OR t.respondent_ref LIKE ${`%${q}%`} OR t.survey_id IN (SELECT id FROM surveys WHERE code LIKE ${`%${q}%`} OR name LIKE ${`%${q}%`}))`);
  const W = sql.join(where, sql` AND `);

  const [[kRows], [list], cls, sups, svs] = await Promise.all([
    db.execute(sql`SELECT COUNT(*) AS n, SUM(t.review = 'Approved') AS appr, SUM(t.review = 'Pending') AS pend, SUM(t.review = 'Rejected') AS rej,
      SUM(${REV}) AS rev, SUM(${COST}) AS cost, SUM(IF(t.review = 'Pending', t.client_cpi, 0)) AS expected, SUM(a.adj_n > 0) AS adjusted,
      SUM(NOT (t.review = 'Rejected' AND t.fault = 'supplier')) AS payable ${BASE} WHERE ${W}`) as unknown as Promise<[Record<string, string | number | null>[]]>,
    db.execute(sql`SELECT t.*, r.code AS recon_code, COALESCE(r.status, 'In Field') AS recon, COALESCE(a.adj_rev, 0) AS adj_rev, COALESCE(a.adj_cost, 0) AS adj_cost, COALESCE(a.adj_n, 0) AS adj_n,
      ${REV} AS revenue, ${COST} AS cost,
      (SELECT CONCAT(i.number, '|', i.status) FROM invoices i WHERE i.kind = 'client' AND i.client_id = t.client_id AND i.period = t.month LIMIT 1) AS invoice,
      (SELECT CONCAT(p.code, '|', p.status, '|', COALESCE(DATE_FORMAT(p.paid_at, '%Y-%m-%d'), '')) FROM supplier_payables p WHERE p.supplier_id = t.supplier_id AND p.month = t.month LIMIT 1) AS payable
      ${BASE} WHERE ${W} ORDER BY t.completed_at DESC, t.id DESC LIMIT ${all ? 200000 : TX_PAGE} OFFSET ${all ? 0 : (page - 1) * TX_PAGE}`) as unknown as Promise<[Record<string, string | number | null>[]]>,
    db.select({ id: clients.id, name: clients.name }).from(clients).orderBy(clients.name),
    db.select({ id: suppliers.id, name: suppliers.name }).from(suppliers).orderBy(suppliers.id),
    db.select({ id: surveys.id, code: surveys.code, name: surveys.name }).from(surveys),
  ]);
  const k = kRows[0] ?? {};
  const clName = new Map(cls.map((c) => [c.id, c.name])), supName = new Map(sups.map((s) => [s.id, s.name])), sv = new Map(svs.map((s) => [s.id, s]));
  const rows = list.map((x) => {
    const [invNo, invStatus] = String(x.invoice ?? "").split("|"), [payCode, payStatus, paidOn] = String(x.payable ?? "").split("|");
    const review = String(x.review), recon = String(x.recon), rejectedSupplier = review === "Rejected" && x.fault === "supplier";
    const invoice = review === "Rejected" ? "Not Billable" : invNo ? invStatus[0].toUpperCase() + invStatus.slice(1) : "Not Invoiced";
    const pay = rejectedSupplier ? "Not Payable" : recon === "In Field" ? "Not Due" : payStatus || "Pending";
    return {
      id: Number(x.id), code: String(x.code), at: new Date(String(x.completed_at).replace(" ", "T") + (String(x.completed_at).includes("Z") ? "" : "Z")), month: String(x.month),
      surveyId: Number(x.survey_id), survey: sv.get(Number(x.survey_id))?.code ?? "", surveyName: sv.get(Number(x.survey_id))?.name ?? "", supplierId: Number(x.supplier_id), supplier: supName.get(Number(x.supplier_id)) ?? "",
      client: clName.get(Number(x.client_id)) ?? "", respondent: String(x.respondent_ref), cpi: Number(x.client_cpi), scpi: Number(x.supplier_cpi), review, fault: x.fault ? String(x.fault) : null, reason: x.reason ? String(x.reason) : null,
      revenue: Number(x.revenue), cost: Number(x.cost), adjRev: Number(x.adj_rev), adjCost: Number(x.adj_cost), adjusted: Number(x.adj_n) > 0,
      recon, reconCode: x.recon_code ? String(x.recon_code) : null, invoice, invoiceNo: invNo || null, pay, payCode: payCode || null, paidOn: paidOn || null,
    };
  });
  const ids = rows.map((r) => r.id);
  const adj = ids.length && !all ? await db.select({ transactionId: transactionAdjustments.transactionId, side: transactionAdjustments.side, amount: transactionAdjustments.amount, reason: transactionAdjustments.reason, at: transactionAdjustments.createdAt, by: users.name })
    .from(transactionAdjustments).leftJoin(users, eq(users.id, transactionAdjustments.userId)).where(inArray(transactionAdjustments.transactionId, ids)).orderBy(transactionAdjustments.createdAt) : [];
  const withAdj = rows.map((r) => ({ ...r, adjustments: adj.filter((a) => a.transactionId === r.id).map((a) => ({ side: a.side, amount: a.amount, reason: a.reason, at: a.at, by: a.by ?? "—" })) }));
  const n = Number(k.n ?? 0), rev = Number(k.rev ?? 0), cost = Number(k.cost ?? 0);
  const kpi = { n, appr: Number(k.appr ?? 0), pend: Number(k.pend ?? 0), rej: Number(k.rej ?? 0), rev, cost, margin: rev - cost, expected: Number(k.expected ?? 0), adjusted: Number(k.adjusted ?? 0), payable: Number(k.payable ?? 0) };
  return {
    month, months, page, rows: withAdj, kpi,
    opts: { clients: cls.map((c) => ({ value: String(c.id), label: c.name })), suppliers: sups.map((s) => ({ value: String(s.id), label: s.name })) },
  };
}

