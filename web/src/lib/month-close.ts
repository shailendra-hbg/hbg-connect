import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";

/* Turns the completes of finished months into what the finance screens work on: one reconciliation record per survey,
   client and month (survey 0 = that client's partner studies) and one payable per supplier and month.
   A record it made (code REC-A…) follows the transaction reviews while it is Open with no client file; after that the
   reconciliation screen owns it. Records made any other way are never touched.
   shortcut: runs when a finance screen loads and rebuilds open records each time; move to a nightly job once that is slow.
   shortcut: a complete that arrives after its record left Open is not added; raise an adjustment for it. */

type Row = Record<string, string | number | null>;
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
const rows = async (tx: Tx, q: ReturnType<typeof sql>) => ((await tx.execute(q)) as unknown as [Row[]])[0];

let running: Promise<void> | null = null;
/* one run at a time in this process (the admin app runs as one) */
export const closeFinishedMonths = () => (running ??= db.transaction(close).finally(() => { running = null; }));

async function close(tx: Tx) {
  const cur = new Date().toISOString().slice(0, 7);
  const groups = await rows(tx, sql`SELECT survey_id, client_id, month, supplier_id, client_cpi, supplier_cpi, COUNT(*) AS hbg, SUM(review = 'Approved') AS appr, SUM(review = 'Pending') AS pend,
    SUM(review = 'Rejected' AND fault = 'supplier') AS rej_sup, SUM(review = 'Rejected' AND COALESCE(fault, '') <> 'supplier') AS rej_other, GROUP_CONCAT(DISTINCT reason SEPARATOR ', ') AS reasons
    FROM finance_transactions WHERE month < ${cur} GROUP BY survey_id, client_id, month, supplier_id, client_cpi, supplier_cpi ORDER BY month, client_id, survey_id`);
  if (!groups.length) return;
  const key = (r: Row) => `${r.survey_id}|${r.client_id}|${r.month}`;
  const known = new Map((await rows(tx, sql`SELECT id, code, survey_id, client_id, month, status, file_at FROM recon_records`)).map((r) => [key(r), r]));
  let next = Number((await rows(tx, sql`SELECT COALESCE(MAX(CAST(SUBSTRING(code, 6) AS UNSIGNED)), 0) AS n FROM recon_records WHERE code LIKE 'REC-A%'`))[0].n);

  const byRecord = new Map<string, Row[]>();
  for (const g of groups) byRecord.set(key(g), [...(byRecord.get(key(g)) ?? []), g]);
  for (const [k, lines] of byRecord) {
    const old = known.get(k), g = lines[0];
    let id = Number(old?.id ?? 0);
    if (old && (!String(old.code).startsWith("REC-A") || old.status !== "Open" || old.file_at)) continue;
    if (!old) {
      const [res] = (await tx.execute(sql`INSERT INTO recon_records (code, survey_id, client_id, month, status, opened_at, owner_id)
        VALUES (${`REC-A${String(++next).padStart(5, "0")}`}, ${g.survey_id}, ${g.client_id}, ${g.month}, 'Open', UTC_TIMESTAMP(), (SELECT account_owner_id FROM clients WHERE id = ${g.client_id}))`)) as unknown as [{ insertId: number }];
      id = res.insertId;
    } else await tx.execute(sql`DELETE FROM recon_lines WHERE record_id = ${id}`);
    for (const l of lines) {
      /* the client's count is known only once every complete in the line has been reviewed */
      await tx.execute(sql`INSERT INTO recon_lines (record_id, supplier_id, hbg_completes, client_approved, rejected_supplier, rejected_other, client_cpi, supplier_cpi, reasons)
        VALUES (${id}, ${l.supplier_id}, ${l.hbg}, ${Number(l.pend) ? null : Number(l.appr)}, ${l.rej_sup}, ${l.rej_other}, ${l.client_cpi}, ${l.supplier_cpi}, ${l.reasons ? String(l.reasons).slice(0, 200) : null})`);
    }
  }

  /* payables follow the lines until money is scheduled or paid */
  const owed = await rows(tx, sql`SELECT l.supplier_id, r.month, SUM(l.hbg_completes) AS completes, SUM(l.rejected_supplier) AS rejected, SUM((l.hbg_completes - l.rejected_supplier) * l.supplier_cpi) AS amount, s.payment_terms
    FROM recon_lines l JOIN recon_records r ON r.id = l.record_id LEFT JOIN suppliers s ON s.id = l.supplier_id
    WHERE r.month < ${cur} GROUP BY l.supplier_id, r.month, s.payment_terms HAVING SUM(r.code LIKE 'REC-A%') > 0`);
  const payables = await rows(tx, sql`SELECT id, code, supplier_id, month, status, paid_amount FROM supplier_payables`);
  for (const o of owed) {
    const p = payables.find((x) => Number(x.supplier_id) === Number(o.supplier_id) && x.month === o.month);
    if (p) {
      if (p.status === "Pending" && !Number(p.paid_amount)) await tx.execute(sql`UPDATE supplier_payables SET completes = ${o.completes}, rejected = ${o.rejected}, amount = ${o.amount} WHERE id = ${p.id}`);
      continue;
    }
    const month = String(o.month), prefix = `PAY-${month.replace("-", "")}-`;
    const n = 1 + Math.max(0, ...payables.filter((x) => String(x.code).startsWith(prefix)).map((x) => Number(String(x.code).slice(prefix.length)) || 0));
    const code = `${prefix}${String(n).padStart(3, "0")}`, terms = Number((String(o.payment_terms ?? "").match(/\d+/) ?? ["30"])[0]);
    const due = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), terms)).toISOString().slice(0, 10); // month end + terms
    await tx.execute(sql`INSERT INTO supplier_payables (code, supplier_id, month, completes, rejected, amount, status, due_date) VALUES (${code}, ${o.supplier_id}, ${month}, ${o.completes}, ${o.rejected}, ${o.amount}, 'Pending', ${due})`);
    payables.push({ id: 0, code, supplier_id: o.supplier_id, month, status: "Pending", paid_amount: 0 });
  }
}
