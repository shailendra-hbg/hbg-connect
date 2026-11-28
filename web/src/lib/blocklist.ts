import "server-only";
import { desc, gte } from "drizzle-orm";
import { db, blocklist, blocklistHistory, blocklistHits, clients, suppliers, users } from "@/db";
import { BL_SOURCES, BL_TYPES, blStatus } from "@/config/blocklist";

/* blocklist.php: block and allow entries with their scope, source, expiry and blocked attempts in the range
   (against the period before), attempts by entry type per day and the most hit entries. */

type Sp = Record<string, string | undefined>;
const DAY = 86_400_000;
const iso = (d: Date) => d.toISOString().slice(0, 10);

export async function loadBlocklist(sp: Sp) {
  const range = ["1", "30"].includes(sp.range ?? "") ? Number(sp.range) : 7;
  const list = sp.list === "allow" ? "allow" : "block";
  const now = new Date(), today = new Date(iso(now) + "T00:00:00Z");
  const from = new Date(today.getTime() - (range - 1) * DAY), prevFrom = new Date(from.getTime() - range * DAY);
  const [entries, hits, history, sups, cls, people] = await Promise.all([
    db.select().from(blocklist).orderBy(desc(blocklist.createdAt), desc(blocklist.id)),
    db.select().from(blocklistHits).where(gte(blocklistHits.day, iso(prevFrom))),
    db.select().from(blocklistHistory).orderBy(desc(blocklistHistory.at), desc(blocklistHistory.id)),
    db.select({ id: suppliers.id, name: suppliers.name }).from(suppliers).orderBy(suppliers.id),
    db.select({ id: clients.id, name: clients.name }).from(clients).orderBy(clients.name),
    db.select({ id: users.id, name: users.name }).from(users),
  ]);
  const supName = new Map(sups.map((s) => [s.id, s.name])), clName = new Map(cls.map((c) => [c.id, c.name])), person = new Map(people.map((p) => [p.id, p.name]));
  const cut = iso(from), soon = new Date(now.getTime() + 7 * DAY);
  const hitsOf = new Map<number, { now: number; prev: number; last: string | null; byDay: Map<string, number> }>();
  for (const h of hits) {
    const x = hitsOf.get(h.entryId) ?? { now: 0, prev: 0, last: null, byDay: new Map() };
    if (h.day >= cut) x.now += h.hits; else x.prev += h.hits;
    if (!x.last || h.day > x.last) x.last = h.day;
    x.byDay.set(h.day, (x.byDay.get(h.day) ?? 0) + h.hits);
    hitsOf.set(h.entryId, x);
  }
  const all = entries.map((e) => {
    const st = blStatus(e, now), hx = hitsOf.get(e.id);
    return {
      id: e.id, list: e.list, type: e.type, typeName: BL_TYPES[e.type]?.name ?? e.type, value: e.value, label: e.label, reason: e.reason, source: e.source, sourceName: BL_SOURCES[e.source]?.name ?? e.source,
      scope: e.scope, supplierId: e.supplierId, clientId: e.clientId, scopeText: e.scope === "supplier" ? `Supplier: ${supName.get(e.supplierId ?? 0) ?? "—"}` : e.scope === "client" ? `Client: ${clName.get(e.clientId ?? 0) ?? "—"}` : "Global",
      skips: e.skips, added: e.createdAt, addedBy: e.createdById ? person.get(e.createdById) ?? "—" : "System", expiresAt: e.expiresAt, status: st,
      expiringSoon: st === "Active" && !!e.expiresAt && e.expiresAt <= soon, removedAt: e.removedAt, removedBy: e.removedBy ? person.get(e.removedBy) ?? "—" : null, removalReason: e.removalReason,
      hits: hx?.now ?? 0, prevHits: hx?.prev ?? 0, lastHit: hx?.last ?? null,
      recent: Array.from({ length: 14 }, (_, i) => { const d = iso(new Date(today.getTime() - i * DAY)); return { day: d, hits: hx?.byDay.get(d) ?? 0 }; }),
      history: history.filter((h) => h.entryId === e.id).map((h) => ({ at: h.at, by: h.userId ? person.get(h.userId) ?? "—" : "System", text: h.text })),
    };
  });
  const st = sp.status ?? "Active", q = sp.q?.trim().toLowerCase();
  const rows = all.filter((e) => e.list === list && (!sp.type || e.type === sp.type) && (!sp.scope || e.scope === sp.scope) && (!sp.source || e.source === sp.source)
    && (st === "all" || (st === "Expiring" ? e.expiringSoon : e.status === st))
    && (!q || [e.value, e.label ?? "", e.reason].some((v) => v.toLowerCase().includes(q))));
  const blocks = all.filter((e) => e.list === "block");
  const active = blocks.filter((e) => e.status === "Active");
  const attempts = blocks.reduce((t, e) => t + e.hits, 0), prevAttempts = blocks.reduce((t, e) => t + e.prevHits, 0);
  const allowActive = all.filter((e) => e.list === "allow" && e.status === "Active");
  const kpi = {
    active: active.length, types: new Set(active.map((e) => e.type)).size, attempts, prevAttempts, expiring: active.filter((e) => e.expiringSoon).length,
    allow: allowActive.length, allowHits: all.filter((e) => e.list === "allow").reduce((t, e) => t + e.hits, 0),
  };
  /* attempts by entry type per day in the range */
  const days = Array.from({ length: range }, (_, i) => iso(new Date(from.getTime() + i * DAY)));
  const typeOf = new Map(blocks.map((e) => [e.id, e.type]));
  const chart = days.map((d) => {
    const row: Record<string, string | number> = { label: new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }) };
    for (const h of hits) if (h.day === d && typeOf.has(h.entryId)) row[typeOf.get(h.entryId)!] = Number(row[typeOf.get(h.entryId)!] ?? 0) + h.hits;
    return row;
  });
  const series = Object.keys(BL_TYPES).filter((k) => chart.some((r) => Number(r[k] ?? 0) > 0)).map((k) => ({ key: k, label: BL_TYPES[k].name, color: BL_TYPES[k].color }));
  const top = [...blocks].filter((e) => e.hits > 0).sort((a, b) => b.hits - a.hits).slice(0, 6);
  return {
    range, list, rangeText: range === 1 ? "today" : `last ${range} days`, rows, kpi, chart, series, top,
    opts: {
      types: Object.entries(BL_TYPES).map(([value, t]) => ({ value, label: t.name })), sources: Object.entries(BL_SOURCES).filter(([k]) => k !== "rule").map(([value, s]) => ({ value, label: s.name })),
      suppliers: sups.map((s) => ({ value: String(s.id), label: s.name })), clients: cls.map((c) => ({ value: String(c.id), label: c.name })),
    },
  };
}
