import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { FRAUD_MAX, PERIODS, QUALITY_MIN, loadSupplierReports } from "@/lib/supplier-reports";

/* PRD 11.4 D Supply Dashboard: active suppliers, traffic, conversion, completes, quality, cost, margin and supplier
   alerts, plus the Supply Manager's questions (persona 6): which markets each covers, how many surveys it can reach,
   how much of its daily capacity it uses, and which suppliers should get more traffic or be restricted. */

type Sp = Record<string, string | undefined>;
type Row = Record<string, string | number | null>;
export { PERIODS, QUALITY_MIN, FRAUD_MAX };
const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];

export async function loadSupply(sp: Sp = {}) {
  const r = await loadSupplierReports({ period: sp.period });
  const [sups, allocs, alerts] = await Promise.all([
    run(sql`SELECT id, markets, daily_capacity, traffic_status, quality_status, risk_class, type FROM suppliers`),
    run(sql`SELECT ss.supplier_id, COUNT(*) AS n, SUM(ss.status = 'active' AND s.status = 'live') AS live FROM survey_suppliers ss JOIN surveys s ON s.id = ss.survey_id GROUP BY ss.supplier_id`),
    run(sql`SELECT a.id, a.title, a.message, a.severity, a.status, a.entity_id, a.created_at FROM alerts a WHERE a.entity_type = 'supplier' AND a.status IN ('open', 'acknowledged') ORDER BY FIELD(a.severity, 'critical', 'high', 'medium', 'low'), a.created_at DESC`),
  ]);
  /* days in the period so far, to turn traffic into a daily rate against capacity */
  const now = new Date(), cur = now.toISOString().slice(0, 7);
  const days = r.period === "month" ? now.getUTCDate() : r.period === "last" ? new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0)).getUTCDate()
    : r.period === "3m" ? Math.round((now.getTime() - Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 2, 1)) / 864e5) : Math.round((now.getTime() - Date.UTC(now.getUTCFullYear(), 0, 1)) / 864e5);
  const all = r.rows.map((s) => ({ ...s, conv: s.a.starts ? (s.a.rec / s.a.starts) * 100 : 0, rej: s.a.rec ? (s.a.rej / s.a.rec) * 100 : 0, margin: s.a.rev - s.a.cost, mPct: s.a.rev ? ((s.a.rev - s.a.cost) / s.a.rev) * 100 : 0 }));
  const live = all.filter((s) => s.a.starts > 0), avgConv = live.length ? live.reduce((t, s) => t + s.conv, 0) / live.length : 0;
  const rows = all.map((s) => {
    const x = sups.find((y) => Number(y.id) === s.id), al = allocs.find((y) => Number(y.supplier_id) === s.id), cap = Number(x?.daily_capacity ?? 0), perDay = days ? s.a.starts / days : 0;
    const util = cap ? (perDay / cap) * 100 : 0, traffic = String(x?.traffic_status ?? "enabled");
    /* the call the Supply Manager needs: more traffic, keep, watch or restrict */
    const reasons: string[] = [];
    let call: "More traffic" | "Keep" | "Watch" | "Restrict" = "Keep";
    if (s.status !== "Active" || traffic === "blocked") { call = "Restrict"; reasons.push(s.status !== "Active" ? `supplier is ${s.status.toLowerCase()}` : "traffic is blocked"); }
    else if (s.fraud > FRAUD_MAX || s.quality < QUALITY_MIN) { call = "Restrict"; if (s.fraud > FRAUD_MAX) reasons.push(`fraud ${s.fraud.toFixed(1)}% is over ${FRAUD_MAX}%`); if (s.quality < QUALITY_MIN) reasons.push(`quality under ${QUALITY_MIN}`); }
    else if (s.rej > 5 || s.mPct < 30 || s.quality < 88) { call = "Watch"; if (s.rej > 5) reasons.push(`${s.rej.toFixed(1)}% rejected by clients`); if (s.mPct < 30) reasons.push("margin under 30%"); if (s.quality < 88) reasons.push(`quality ${s.quality}`); }
    else if (s.conv >= avgConv && util < 70 && s.a.starts > 0) { call = "More traffic"; reasons.push(`converts at ${s.conv.toFixed(1)}% against ${avgConv.toFixed(1)}% on average`, `uses ${util.toFixed(0)}% of its daily capacity`); }
    else reasons.push(util >= 70 ? `uses ${util.toFixed(0)}% of its daily capacity` : "in line with the others");
    return { ...s, markets: String(x?.markets ?? ""), capacity: cap, perDay, util, traffic, qualityStatus: String(x?.quality_status ?? ""), risk: String(x?.risk_class ?? ""), type: String(x?.type ?? ""),
      surveys: Number(al?.n ?? 0), liveSurveys: Number(al?.live ?? 0), call, reasons };
  });
  const scope = sp.supplier ? rows.filter((s) => s.id === Number(sp.supplier)) : rows;
  const t = scope.reduce((a, s) => ({ starts: a.starts + s.a.starts, rec: a.rec + s.a.rec, rej: a.rej + s.a.rej, rev: a.rev + s.a.rev, cost: a.cost + s.a.cost, pStarts: a.pStarts + s.b.starts, pRec: a.pRec + s.b.rec }), { starts: 0, rec: 0, rej: 0, rev: 0, cost: 0, pStarts: 0, pRec: 0 });
  const qW = scope.reduce((a, s) => a + s.a.rec, 0);
  return {
    period: r.period, label: r.label, prevLabel: r.prevLabel, rows: scope.sort((a, b) => b.a.starts - a.a.starts),
    kpi: { active: rows.filter((s) => s.status === "Active").length, total: rows.length, restricted: rows.filter((s) => s.call === "Restrict").length, more: rows.filter((s) => s.call === "More traffic").length,
      ...t, conv: t.starts ? (t.rec / t.starts) * 100 : 0, prevConv: t.pStarts ? (t.pRec / t.pStarts) * 100 : 0, quality: qW ? scope.reduce((a, s) => a + s.quality * s.a.rec, 0) / qW : 0,
      rejPct: t.rec ? (t.rej / t.rec) * 100 : 0, margin: t.rev - t.cost, mPct: t.rev ? ((t.rev - t.cost) / t.rev) * 100 : 0 },
    alerts: alerts.filter((a) => !sp.supplier || Number(a.entity_id) === Number(sp.supplier)).map((a) => ({ id: Number(a.id), title: String(a.title), message: String(a.message ?? ""), severity: String(a.severity), status: String(a.status),
      supplier: rows.find((s) => s.id === Number(a.entity_id))?.name ?? "", supplierId: Number(a.entity_id), at: new Date(`${String(a.created_at).replace(" ", "T")}Z`).toISOString() })),
    opts: r.opts,
  };
}
export type SupplyRow = Awaited<ReturnType<typeof loadSupply>>["rows"][number];
