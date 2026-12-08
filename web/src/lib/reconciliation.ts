import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { closeFinishedMonths } from "@/lib/month-close";

/* reconciliation.php: one record per survey per month. The client file sets approved completes; rejections for supplier
   quality are not paid to the supplier, the rest HBG absorbs. Supplier claims are matched to HBG's counts. Adjustments
   count once someone other than the person who raised them approves them. */

type Sp = Record<string, string | undefined>;
type Row = Record<string, string | number | null>;
export const RECON_STATUSES = ["Open", "In Progress", "Discrepancy", "Reconciled"] as const;
export const FILE_REASONS = ["Speeding", "Straightlining", "Open-end quality", "Duplicate respondent", "Failed attention check", "Over quota", "Client link error"];
export const PAID_REASONS = ["Over quota", "Out of quota", "Client link error", "Duplicate in client data"];
const r2 = (v: number) => Math.round(v * 100) / 100;
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const dt = (v: string | number | null) => (v == null ? "" : String(v).replace(" ", "T").slice(0, 19));
const monthAdd = (m: string, n: number) => { const d = new Date(`${m}-01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };

export async function loadReconciliation(sp: Sp = {}) {
  await closeFinishedMonths();
  const today = ymd(new Date()), cur = today.slice(0, 7);
  const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];
  const [recs, lines, adjs, hist, cls] = await Promise.all([
    run(sql`SELECT r.*, s.code AS sv_code, s.name AS sv_name, c.name AS client, o.name AS owner, b.name AS closed_by FROM recon_records r LEFT JOIN surveys s ON s.id = r.survey_id
      LEFT JOIN clients c ON c.id = r.client_id LEFT JOIN users o ON o.id = r.owner_id LEFT JOIN users b ON b.id = r.reconciled_by ORDER BY r.month DESC, r.id DESC`),
    run(sql`SELECT l.*, s.name AS supplier FROM recon_lines l LEFT JOIN suppliers s ON s.id = l.supplier_id ORDER BY l.record_id, l.hbg_completes DESC`),
    run(sql`SELECT a.*, u.name AS by_name, d.name AS decided_by, s.name AS supplier FROM finance_adjustments a LEFT JOIN users u ON u.id = a.raised_by LEFT JOIN users d ON d.id = a.approved_by LEFT JOIN suppliers s ON s.id = a.supplier_id ORDER BY a.raised_at DESC, a.id DESC`),
    run(sql`SELECT h.entity_id, h.at, h.text, u.name AS by_name FROM finance_history h LEFT JOIN users u ON u.id = h.user_id WHERE h.entity = 'record' ORDER BY h.at, h.id`),
    run(sql`SELECT id, name FROM clients ORDER BY name`),
  ]);
  const owners = [...new Map(recs.filter((r) => r.owner_id).map((r) => [Number(r.owner_id), String(r.owner)])).entries()].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));

  const all = recs.map((r) => {
    const id = Number(r.id), ls = lines.filter((l) => Number(l.record_id) === id).map((l) => {
      const hbg = Number(l.hbg_completes), hasFile = l.client_approved != null, appr = hasFile ? Number(l.client_approved) : hbg;
      const fault = hasFile ? Number(l.rejected_supplier) : 0, other = hasFile ? Number(l.rejected_other) : 0, claimed = l.supplier_claimed == null ? hbg : Number(l.supplier_claimed);
      /* one supplier can have several lines when rates differ (partner studies): the rate tells them apart */
      const many = lines.filter((x) => x.record_id === l.record_id && x.supplier_id === l.supplier_id).length > 1;
      return { id: Number(l.id), supplierId: Number(l.supplier_id), supplier: `${l.supplier ?? ""}${many ? ` ($${Number(l.client_cpi).toFixed(2)})` : ""}`, hbg, hasFile, appr, fault, other, claimed, diff: claimed - hbg, payable: hbg - fault,
        cpi: Number(l.client_cpi), scpi: Number(l.supplier_cpi), reasons: l.reasons ? String(l.reasons).split(/\s*,\s*/) : [] };
    });
    const ad = adjs.filter((a) => Number(a.record_id) === id).map((a) => ({
      id: Number(a.id), code: String(a.code), side: a.target === "revenue" ? "rev" : "cost", supplierId: a.supplier_id == null ? null : Number(a.supplier_id), supplier: a.supplier ? String(a.supplier) : "",
      amount: Number(a.amount), reason: String(a.reason), byId: Number(a.raised_by ?? 0), by: String(a.by_name ?? "—"), on: dt(a.raised_at), status: a.status === "Pending" ? "Pending Approval" : String(a.status),
      decidedBy: a.decided_by ? String(a.decided_by) : "", decidedOn: dt(a.approved_at), decision: a.decision ? String(a.decision) : "", dispute: Number(a.dispute) === 1,
    }));
    const hasFile = ls.every((l) => l.hasFile), cpi = ls[0]?.cpi ?? 0;
    const appr = ls.reduce((t, l) => t + (l.hasFile ? l.appr : 0), 0), hbg = ls.reduce((t, l) => t + l.hbg, 0);
    const ok = ad.filter((a) => a.status === "Approved"), adjRev = ok.filter((a) => a.side === "rev").reduce((t, a) => t + a.amount, 0), adjCost = ok.filter((a) => a.side === "cost").reduce((t, a) => t + a.amount, 0);
    const t = {
      hbg, appr, rej: ls.reduce((s, l) => s + (l.hasFile ? l.hbg - l.appr : 0), 0), fault: ls.reduce((s, l) => s + l.fault, 0), other: ls.reduce((s, l) => s + l.other, 0),
      claimed: ls.reduce((s, l) => s + l.claimed, 0), payable: ls.reduce((s, l) => s + l.payable, 0), hasFile, adjRev: r2(adjRev), adjCost: r2(adjCost),
      rev: r2(ls.reduce((s, l) => s + (l.hasFile ? l.appr : l.hbg) * l.cpi, 0) + adjRev), cost: r2(ls.reduce((s, l) => s + l.payable * l.scpi, 0) + adjCost),
      unmatched: ls.filter((l) => l.diff !== 0).map((l) => ({ supplier: l.supplier, diff: l.diff, value: l.diff * l.scpi })),
    };
    const pend = ad.filter((a) => a.status === "Pending Approval");
    const differences = [...(!hasFile ? ["Awaiting File"] : []), ...(t.rej ? ["Rejected"] : []), ...(t.unmatched.length ? ["Unmatched"] : []), ...(pend.some((a) => a.dispute) ? ["Disputed"] : [])];
    const blockers = [...(!hasFile ? ["the client file has not arrived"] : []), ...(pend.length ? [`${pend.length} adjustment${pend.length === 1 ? " is" : "s are"} waiting for approval`] : [])];
    /* rejection reasons: each line's rejections spread over the reasons the client gave */
    const reasons = new Map<string, number>();
    for (const l of ls) if (l.hasFile && l.reasons.length) { const n = l.hbg - l.appr; l.reasons.forEach((k, i) => reasons.set(k, (reasons.get(k) ?? 0) + Math.floor(n / l.reasons.length) + (i < n % l.reasons.length ? 1 : 0))); }
    const opened = dt(r.opened_at), file = dt(r.file_at), closed = r.status === "Reconciled" ? dt(r.reconciled_at) : "", owner = r.owner ? String(r.owner) : "—";
    const history = [
      { at: opened, text: `Opened by ${owner} for ${hbg.toLocaleString("en-US")} HBG completes`, by: null as string | null },
      ...(file ? [{ at: file, text: `Client file received from ${r.client}`, by: null }] : []),
      ...t.unmatched.map((u) => ({ at: file || opened, text: `${u.supplier} claims ${u.diff > 0 ? "+" : ""}${u.diff} completes against HBG records`, by: null })),
      ...ad.flatMap((a) => [{ at: a.on, text: `${a.code} raised by ${a.by}: ${a.reason} ($${a.amount.toFixed(2)})`, by: null }, ...(a.decidedOn ? [{ at: a.decidedOn, text: `${a.code} ${a.status.toLowerCase()} by ${a.decidedBy}${a.decision ? `: ${a.decision}` : ""}`, by: null }] : [])]),
      ...hist.filter((h) => Number(h.entity_id) === id).map((h) => ({ at: dt(h.at), text: String(h.text), by: h.by_name ? String(h.by_name) : null })),
      ...(closed && !hist.some((h) => Number(h.entity_id) === id && /^Reconciled/.test(String(h.text))) ? [{ at: closed, text: `Reconciled by ${r.closed_by ?? owner}`, by: null }] : []),
    ].sort((a, b) => b.at.localeCompare(a.at));
    return {
      id, code: String(r.code), surveyId: Number(r.survey_id), survey: String(r.sv_code ?? (Number(r.survey_id) ? "" : "Partner studies")), name: String(r.sv_name ?? (Number(r.survey_id) ? "" : "Partner studies")), clientId: Number(r.client_id), client: String(r.client ?? ""),
      month: String(r.month), cpi, status: String(r.status), ownerId: Number(r.owner_id ?? 0), owner, opened, file, closed, note: r.note ? String(r.note) : "",
      lines: ls, adjustments: ad, t, differences, blockers, reasons: [...reasons.entries()].sort((a, b) => b[1] - a[1]), history,
    };
  });
  type Rec = (typeof all)[number];

  /* month close grid: the last three closed months and the current one */
  const months = [monthAdd(cur, -3), monthAdd(cur, -2), monthAdd(cur, -1), cur];
  const grid = cls.filter((c) => !sp.client || Number(c.id) === Number(sp.client)).map((c) => ({
    id: Number(c.id), name: String(c.name),
    cells: months.map((m) => {
      const rs = all.filter((r) => r.clientId === Number(c.id) && r.month === m), hbg = rs.reduce((t, r) => t + r.t.hbg, 0), appr = rs.reduce((t, r) => t + r.t.appr, 0);
      const s = !rs.length ? "" : m === cur ? "In Field" : rs.every((r) => r.status === "Reconciled") ? "Reconciled" : rs.some((r) => r.status === "Discrepancy") ? "Discrepancy" : rs.some((r) => r.status === "In Progress") ? "In Progress" : "Open";
      return { month: m, status: s, sub: !rs.length ? "" : m === cur ? `${hbg.toLocaleString("en-US")} so far` : s === "Reconciled" ? `${hbg ? ((appr / hbg) * 100).toFixed(1) : "0.0"}%` : `${hbg.toLocaleString("en-US")} to settle` };
    }),
  })).filter((g) => g.cells.some((c) => c.status));

  const scope = all.filter((r) => r.month < cur && (!sp.client || r.clientId === Number(sp.client)));
  const open = scope.filter((r) => r.status !== "Reconciled");
  const sups = [...new Set(open.flatMap((r) => r.t.unmatched.map((u) => u.supplier)))];
  const pendAdj = scope.flatMap((r) => r.adjustments.filter((a) => a.status === "Pending Approval"));
  const kpi = {
    open: open.length, atStake: open.reduce((t, r) => t + r.t.rev, 0), discrepancy: open.filter((r) => r.status === "Discrepancy").length,
    rej: open.reduce((t, r) => t + r.t.rej, 0), rejVal: open.reduce((t, r) => t + r.t.rej * r.cpi, 0), notPaid: open.reduce((t, r) => t + r.lines.reduce((s, l) => s + l.fault * l.scpi, 0), 0),
    unm: open.reduce((t, r) => t + r.t.unmatched.reduce((s, u) => s + u.diff, 0), 0), unmVal: open.reduce((t, r) => t + r.t.unmatched.reduce((s, u) => s + u.value, 0), 0), sups,
    pend: pendAdj.length, pendNet: pendAdj.reduce((t, a) => t + a.amount, 0), oldest: pendAdj.map((a) => a.on).sort()[0] ?? "",
  };

  const st = sp.status ?? "", q = sp.q?.trim().toLowerCase();
  const rows = all.filter((r) => r.month < cur && (!sp.client || r.clientId === Number(sp.client)) && (!sp.period || r.month === sp.period)
    && (st === "all" ? true : st ? r.status === st : r.status !== "Reconciled")
    && (!q || [r.code, r.survey, r.name].some((v) => v.toLowerCase().includes(q))));
  const adjustments = all.filter((r) => (!sp.client || r.clientId === Number(sp.client)) && (!sp.period || r.month === sp.period))
    .flatMap((r) => r.adjustments.map((a) => ({ ...a, recordId: r.id, record: r.code, survey: r.survey, client: r.client, month: r.month })))
    .sort((a, b) => (a.status === "Pending Approval" ? 0 : 1) - (b.status === "Pending Approval" ? 0 : 1) || b.on.localeCompare(a.on));
  return { rows, adjustments, all, grid, months, kpi, owners, today, cur, opts: { clients: cls.map((c) => ({ value: String(c.id), label: String(c.name) })), periods: [...new Set(all.map((r) => r.month))].filter((m) => m < cur).sort().reverse() } };
}
export type ReconRecord = Awaited<ReturnType<typeof loadReconciliation>>["rows"][number];
export type ReconAdjustment = Awaited<ReturnType<typeof loadReconciliation>>["adjustments"][number];
