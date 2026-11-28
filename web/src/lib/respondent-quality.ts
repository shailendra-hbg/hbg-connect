import "server-only";
import { gte } from "drizzle-orm";
import { db, clients, respondentSessions, respondents, suppliers, surveys, users } from "@/db";
import { SIGNALS, WINDOW_DAYS, band } from "@/config/respondent-quality";

/* respondent-quality.php: each respondent's score is 100 minus the points for every quality signal in their sessions
   in the last 60 days (floor 0). */

type Sp = Record<string, string | undefined>;

export async function loadRespondentQuality(sp: Sp) {
  const since = new Date(Date.now() - WINDOW_DAYS * 86_400_000).toISOString().slice(0, 10);
  const [list, sess, sups, svs, cls, people] = await Promise.all([
    db.select().from(respondents).orderBy(respondents.id),
    db.select().from(respondentSessions).where(gte(respondentSessions.day, since)),
    db.select({ id: suppliers.id, name: suppliers.name }).from(suppliers),
    db.select({ id: surveys.id, code: surveys.code, name: surveys.name, clientId: surveys.clientId }).from(surveys),
    db.select({ id: clients.id, name: clients.name }).from(clients),
    db.select({ id: users.id, name: users.name }).from(users),
  ]);
  const supName = new Map(sups.map((s) => [s.id, s.name])), sv = new Map(svs.map((s) => [s.id, s])), cl = new Map(cls.map((c) => [c.id, c.name])), person = new Map(people.map((p) => [p.id, p.name]));
  const bySess = new Map<number, typeof sess>();
  for (const s of sess) bySess.set(s.respondentId, [...(bySess.get(s.respondentId) ?? []), s]);
  const fmt = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const all = list.map((r) => {
    const h = (bySess.get(r.id) ?? []).sort((a, b) => b.day.localeCompare(a.day));
    const sig = Object.fromEntries(Object.keys(SIGNALS).map((k) => [k, 0])) as Record<string, number>;
    for (const s of h) for (const f of s.flags.split(",").filter(Boolean)) sig[f] = (sig[f] ?? 0) + 1;
    const score = Math.max(0, 100 - Object.entries(sig).reduce((t, [k, c]) => t + c * (SIGNALS[k]?.pts ?? 0), 0));
    const note = r.status === "Excluded" ? `${r.statusScope ?? "All clients"} • ${r.excludedUntil ? `until ${fmt(r.excludedUntil)}` : "permanent"} • by ${r.statusBy ? person.get(r.statusBy) ?? "—" : "—"}`
      : r.status === "Watch" && r.statusAt ? `Added ${r.statusAt.toLocaleDateString("en-GB", { day: "numeric", month: "short" })} by ${r.statusBy ? person.get(r.statusBy) ?? "—" : "—"}` : "";
    return {
      id: r.id, code: r.code, pid: r.pid, supplierId: r.supplierId, supplier: supName.get(r.supplierId) ?? "", country: r.country, device: r.device, firstSeen: r.firstSeen,
      lastSeen: h[0]?.day ?? null, sessions: h.length, completes: h.filter((s) => s.outcome === "Complete" || s.outcome === "Rejected").length, sig, score, status: r.status, note,
      clients: [...new Set(h.map((s) => cl.get(sv.get(s.surveyId)?.clientId ?? 0)).filter((x): x is string => !!x))],
      hist: h.slice(0, 8).map((s) => ({ day: s.day, code: sv.get(s.surveyId)?.code ?? "", client: cl.get(sv.get(s.surveyId)?.clientId ?? 0) ?? "—", outcome: s.outcome, loi: s.loiMin, median: s.medianLoi, flags: s.flags.split(",").filter(Boolean) })),
      older: Math.max(0, h.length - 8),
    };
  });
  const q = sp.q?.trim().toLowerCase(), on = (sp.sig ?? "").split(",").filter((k) => SIGNALS[k]);
  const base = all.filter((r) => (!sp.supplier || String(r.supplierId) === sp.supplier) && (!sp.country || r.country === sp.country) && (!sp.band || band(r.score) === sp.band) && (!sp.status || r.status === sp.status) && (!q || [r.code, r.pid].some((v) => v.toLowerCase().includes(q))));
  const rows = base.filter((r) => on.every((k) => r.sig[k] > 0)).sort((a, b) => a.score - b.score || a.code.localeCompare(b.code));
  const n = rows.length, low = rows.filter((r) => r.score < 50).length;
  const kpi = {
    total: n, sessions: rows.reduce((t, r) => t + r.sessions, 0), avg: n ? rows.reduce((t, r) => t + r.score, 0) / n : null, high: rows.filter((r) => r.score >= 80).length,
    low, lowPct: n ? (low / n) * 100 : 0, watch: rows.filter((r) => r.status === "Watch").length, excluded: rows.filter((r) => r.status === "Excluded").length,
  };
  const sigCounts = Object.fromEntries(Object.keys(SIGNALS).map((k) => [k, base.filter((r) => r.sig[k] > 0).length]));
  return {
    rows, kpi, sigCounts, on,
    opts: { suppliers: sups.sort((a, b) => a.id - b.id).map((s) => ({ value: String(s.id), label: s.name })), countries: [...new Set(all.map((r) => r.country))].sort().map((c) => ({ value: c, label: c })) },
  };
}
