import "server-only";
import { and, eq, gte, inArray, ne, sql } from "drizzle-orm";
import { db, clients, invoices, reconLines, reconRecords, supplierPayables, supplierPerformanceDaily, suppliers, surveys } from "@/db";

/* finance-dashboard.php: revenue, supplier cost and margin (supplier_performance_daily), approved completes,
   reconciliation status (recon_records) and open invoices and payables. Months are calendar months; the current month is
   to date. The minimum margin is 30%. */

type Sp = Record<string, string | undefined>;
export const MIN_MARGIN = 30;
export const PERIODS: [string, string][] = [["month", "This Month"], ["last", "Last Month"], ["3m", "3 Months"], ["ytd", "Year to Date"]];
const monthAdd = (m: string, n: number) => { const d = new Date(`${m}-01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
export const monthLabel = (m: string, long = false) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: long ? "long" : "short", year: "numeric", timeZone: "UTC" });
type Agg = { rev: number; cost: number; rec: number; rej: number };
const zero = (): Agg => ({ rev: 0, cost: 0, rec: 0, rej: 0 });

export async function loadFinanceDashboard(sp: Sp) {
  const period = PERIODS.some(([p]) => p === sp.period) ? sp.period! : "month";
  const cur = new Date().toISOString().slice(0, 7);
  const span = (p: string): [string, string] => p === "month" ? [cur, cur] : p === "last" ? [monthAdd(cur, -1), monthAdd(cur, -1)] : p === "3m" ? [monthAdd(cur, -2), cur] : [`${cur.slice(0, 4)}-01`, cur];
  const [from, to] = span(period);
  const n = period === "ytd" ? 0 : period === "3m" ? 3 : 1;
  const prev: [string, string] | null = n ? [monthAdd(from, -n), monthAdd(to, -n)] : null;
  const clientId = sp.client ? Number(sp.client) : null;
  const first = monthAdd(cur, -11);

  const [rows, cls, sups] = await Promise.all([
    db.select({ month: sql<string>`DATE_FORMAT(${supplierPerformanceDaily.day}, '%Y-%m')`, clientId: surveys.clientId, supplierId: supplierPerformanceDaily.supplierId,
      rev: sql<number>`SUM(${supplierPerformanceDaily.revenue})`, cost: sql<number>`SUM(${supplierPerformanceDaily.cost})`, rec: sql<number>`SUM(${supplierPerformanceDaily.completes})`, rej: sql<number>`SUM(${supplierPerformanceDaily.rejected})` })
      .from(supplierPerformanceDaily).innerJoin(surveys, eq(surveys.id, supplierPerformanceDaily.surveyId))
      .where(gte(supplierPerformanceDaily.day, new Date(`${first < (prev?.[0] ?? first) ? first : prev?.[0] ?? first}-01T00:00:00Z`))).groupBy(sql`1`, surveys.clientId, supplierPerformanceDaily.supplierId),
    db.select({ id: clients.id, name: clients.name, terms: clients.paymentTerms }).from(clients).orderBy(clients.name),
    db.select({ id: suppliers.id, name: suppliers.name, status: suppliers.status }).from(suppliers).orderBy(suppliers.id),
  ]);
  const agg = (f: string, t: string, filt: (r: (typeof rows)[number]) => boolean = () => true) => rows.filter((r) => r.month >= f && r.month <= t && (!clientId || r.clientId === clientId) && filt(r))
    .reduce((a, r) => ({ rev: a.rev + Number(r.rev), cost: a.cost + Number(r.cost), rec: a.rec + Number(r.rec), rej: a.rej + Number(r.rej) }), zero());
  const a = agg(from, to), b = prev ? agg(prev[0], prev[1]) : null;

  /* reconciliation */
  const recs = await db.select({ id: reconRecords.id, code: reconRecords.code, surveyId: reconRecords.surveyId, clientId: reconRecords.clientId, month: reconRecords.month, status: reconRecords.status,
    hbg: sql<number>`SUM(${reconLines.hbgCompletes})`, appr: sql<number>`SUM(COALESCE(${reconLines.clientApproved}, ${reconLines.hbgCompletes} - ${reconLines.rejectedSupplier} - ${reconLines.rejectedOther}))`,
    claimed: sql<number>`SUM(COALESCE(${reconLines.supplierClaimed}, ${reconLines.hbgCompletes}))`, stake: sql<number>`SUM((${reconLines.hbgCompletes} - COALESCE(${reconLines.clientApproved}, ${reconLines.hbgCompletes})) * ${reconLines.clientCpi})`,
    rev: sql<number>`SUM(${reconLines.hbgCompletes} * ${reconLines.clientCpi})` })
    .from(reconRecords).innerJoin(reconLines, eq(reconLines.recordId, reconRecords.id)).where(and(ne(reconRecords.status, "Reconciled"), ne(reconRecords.status, "In Field"))).groupBy(reconRecords.id);
  const svCode = new Map((await db.select({ id: surveys.id, code: surveys.code, name: surveys.name }).from(surveys)).map((s) => [s.id, s]));
  const clName = new Map(cls.map((c) => [c.id, c.name])), supName = new Map(sups.map((s) => [s.id, s.name]));
  const visRecs = recs.filter((r) => !clientId || r.clientId === clientId);
  const disc = visRecs.filter((r) => r.status === "Discrepancy");
  const outGroups = [...new Map(visRecs.map((r) => [`${r.clientId}|${r.month}`, r])).values()];
  const oldestOut = visRecs.reduce<string | null>((m, r) => (!m || r.month < m ? r.month : m), null);
  const kpi = {
    rev: a.rev, cost: a.cost, margin: a.rev - a.cost, marginPct: a.rev ? ((a.rev - a.cost) / a.rev) * 100 : 0,
    prevRev: b?.rev ?? null, prevCost: b?.cost ?? null, prevMarginPct: b && b.rev ? ((b.rev - b.cost) / b.rev) * 100 : null,
    approved: a.rec - a.rej, rec: a.rec, rej: a.rej, disc: disc.length, stake: disc.reduce((t, r) => t + Number(r.stake), 0),
    out: outGroups.length, outList: outGroups.slice(0, 4).map((r) => `${clName.get(r.clientId) ?? ""} ${monthLabel(r.month)}`), oldestOut,
  };

  /* last 12 months */
  const months = Array.from({ length: 12 }, (_, i) => monthAdd(first, i));
  const trend = months.map((m) => { const x = agg(m, m); return { label: monthLabel(m), month: m, rev: Math.round(x.rev), cost: Math.round(x.cost), margin: x.rev ? +(((x.rev - x.cost) / x.rev) * 100).toFixed(1) : null }; });

  /* by client and by supplier, for the period */
  const byClient = cls.map((c) => { const x = agg(from, to, (r) => r.clientId === c.id); return { id: c.id, name: c.name, terms: c.terms, ...x, appr: x.rec - x.rej }; }).filter((x) => x.rec > 0 && (!clientId || x.id === clientId)).sort((p, q) => q.rev - p.rev);
  const bySupplier = sups.map((s) => { const x = agg(from, to, (r) => r.supplierId === s.id); return { id: s.id, name: s.name, ...x }; }).filter((x) => x.rec > 0).sort((p, q) => q.cost - p.cost);

  /* last closed month: reconciliation, invoices and payables state per client / supplier */
  const closed = monthAdd(cur, -1);
  const [recState, invs, pays] = await Promise.all([
    db.select({ clientId: reconRecords.clientId, status: reconRecords.status, n: sql<number>`COUNT(*)` }).from(reconRecords).where(eq(reconRecords.month, closed)).groupBy(reconRecords.clientId, reconRecords.status),
    db.select().from(invoices).where(inArray(invoices.kind, ["client", "supplier"])),
    db.select().from(supplierPayables),
  ]);
  const clientRecon = (id: number) => { const l = recState.filter((r) => r.clientId === id); const open = l.filter((r) => r.status !== "Reconciled").reduce((t, r) => t + Number(r.n), 0); return l.length ? (open ? `${open} open` : "Reconciled") : "—"; };
  const clientInv = (id: number) => { const i = invs.find((x) => x.kind === "client" && x.clientId === id && x.period === closed); return i ? i.status[0].toUpperCase() + i.status.slice(1) : "Not invoiced"; };
  const supPay = (id: number) => { const p = pays.find((x) => x.supplierId === id && x.month === closed); return p?.status ?? "—"; };
  const unpaid = (id: number) => pays.filter((p) => p.supplierId === id && p.status !== "Paid").reduce((t, p) => t + p.amount, 0);

  /* open amounts today */
  const today = new Date(), d30 = new Date(today.getTime() - 30 * 86_400_000);
  const ci = invs.filter((i) => i.kind === "client" && (!clientId || i.clientId === clientId));
  const billing = [
    { label: "Draft", note: "waiting for reconciliation", n: ci.filter((i) => i.status === "draft").length, amount: ci.filter((i) => i.status === "draft").reduce((t, i) => t + i.amount, 0), tone: "neutral" },
    { label: "Sent", note: "sent, not yet due", n: ci.filter((i) => i.status === "sent").length, amount: ci.filter((i) => i.status === "sent").reduce((t, i) => t + i.amount - i.paidAmount, 0), tone: "info" },
    { label: "Overdue", note: "past the payment terms", n: ci.filter((i) => i.status === "overdue").length, amount: ci.filter((i) => i.status === "overdue").reduce((t, i) => t + i.amount - i.paidAmount, 0), tone: "danger" },
    { label: "Paid", note: "paid in the last 30 days", n: ci.filter((i) => i.status === "paid" && i.paidAt && i.paidAt >= d30).length, amount: ci.filter((i) => i.status === "paid" && i.paidAt && i.paidAt >= d30).reduce((t, i) => t + i.amount, 0), tone: "success" },
  ];
  const payStates = ["Pending", "Approved", "Scheduled", "On Hold", "Paid"].map((st) => {
    const l = pays.filter((p) => p.status === st && (st !== "Paid" || (p.paidAt && p.paidAt >= d30)));
    return { label: st, n: l.length, amount: l.reduce((t, p) => t + p.amount, 0), note: { Pending: "waiting for client reconciliation", Approved: "approved, due at Net 45", Scheduled: "payment run booked", "On Hold": "supplier suspended", Paid: "paid in the last 30 days" }[st]! };
  });
  return {
    period, from, to, cur, closed, kpi, trend, byClient: byClient.map((c) => ({ ...c, recon: clientRecon(c.id), invoice: clientInv(c.id) })),
    bySupplier: bySupplier.map((s) => ({ ...s, payable: supPay(s.id), unpaid: unpaid(s.id) })),
    queue: [...visRecs].sort((x, y) => (x.status === "Discrepancy" ? 0 : 1) - (y.status === "Discrepancy" ? 0 : 1) || Number(y.stake) - Number(x.stake) || x.month.localeCompare(y.month)).slice(0, 8)
      .map((r) => ({ ...r, survey: svCode.get(r.surveyId)?.code ?? (r.surveyId ? "" : "Partner studies"), surveyName: svCode.get(r.surveyId)?.name ?? "", client: clName.get(r.clientId) ?? "" })),
    billing, payStates, opts: { clients: cls.map((c) => ({ value: String(c.id), label: c.name })) },
  };
}
