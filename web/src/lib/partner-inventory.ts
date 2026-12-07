import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { utcOf } from "@/lib/db-time";

/* Partner survey inventory, sync runs and status postbacks written by the API service (api-service/).
   Those tables are created by the service's migration, so until it has run the page shows a setup note instead. */

type Row = Record<string, string | number | null>;
const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];
const n = (v: unknown) => (v == null ? null : Number(v));
const s = (v: unknown) => (v == null ? null : String(v));
const iso = (v: unknown) => utcOf(v)?.toISOString() ?? null;
const json = <T,>(v: unknown): T | null => { if (v == null) return null; try { return JSON.parse(String(v)) as T; } catch { return null; } };

type Quota = { id: number; quotaName?: string; title?: string; quotaN: number; cmp: number; RemainingN: number; quotaStatus: string };
type Question = { QuestionKey: string; QuestionText: string; Options: { OptionText?: string; ageStart?: number; ageEnd?: number }[] };

/** partner: one integration id, or all demand partners */
export async function loadPartnerInventory(partner?: number) {
  const only = (col: string) => (partner ? sql`WHERE ${sql.raw(col)} = ${partner}` : sql``);
  const [ready] = await run(sql`SELECT COUNT(*) AS c FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name IN ('partner_surveys', 'partner_sync_runs', 'partner_postbacks', 'partner_sessions')`);
  if (Number(ready.c) < 4) return null;

  const [[hasTests]] = (await db.execute(sql`SELECT COUNT(*) AS c FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'partner_test_tickets'`)) as unknown as [Row[]];
  const [surveys, runs, postbacks, ints, sups, tests, traffic] = await Promise.all([
    run(sql`SELECT p.*, i.name AS integration, i.code AS int_code FROM partner_surveys p JOIN integrations i ON i.id = p.integration_id ${only("p.integration_id")}
      ORDER BY p.status = 'live' DESC, p.last_synced_at DESC, p.cpi DESC LIMIT 1000`),
    run(sql`SELECT r.*, i.name AS integration FROM partner_sync_runs r JOIN integrations i ON i.id = r.integration_id ${only("r.integration_id")} ORDER BY r.id DESC LIMIT 100`),
    run(sql`SELECT b.*, i.name AS integration FROM partner_postbacks b JOIN integrations i ON i.id = b.integration_id ${only("b.integration_id")} ORDER BY b.id DESC LIMIT 200`),
    run(sql`SELECT DISTINCT i.id, i.code, i.name, i.environment, i.health FROM integrations i JOIN partner_sync_runs r ON r.integration_id = i.id ORDER BY i.name`),
    run(sql`SELECT id, code, name FROM suppliers WHERE status = 'active' AND traffic_status = 'enabled' ORDER BY name`),
    Number(hasTests.c) ? run(sql`SELECT k.*, s.name AS supplier, u.name AS by_name, d.final_status, d.outcome FROM partner_test_tickets k JOIN suppliers s ON s.id = k.supplier_id
      LEFT JOIN users u ON u.id = k.created_by LEFT JOIN routing_decisions d ON d.session_ref = k.session_ref ORDER BY k.id DESC LIMIT 20`) : Promise.resolve([] as Row[]),
    /* who sent respondents to each study; admin test entries are left out */
    run(sql`SELECT x.partner_survey_id AS survey, u.name, u.code, COUNT(*) AS sent, SUM(x.status = 'complete') AS complete, SUM(x.status = 'terminate') AS terminate_n, SUM(x.status = 'quota_full') AS quota_full
      FROM partner_sessions x JOIN suppliers u ON u.id = x.supplier_id WHERE x.is_test = 0 AND x.partner_survey_id IS NOT NULL GROUP BY x.partner_survey_id, u.id, u.name, u.code ORDER BY sent DESC`),
  ]);

  const list = surveys.map((r) => {
    const quotas = json<Quota[]>(r.quotas) ?? [], targeting = json<Question[]>(r.targeting) ?? [];
    return {
      id: Number(r.id), integration: String(r.integration), externalId: String(r.external_id), name: s(r.name) ?? `Survey ${r.external_id}`,
      country: s(r.country), countryCode: s(r.country_code), language: s(r.language), device: s(r.device), cpi: n(r.cpi), loi: n(r.loi), ir: n(r.ir),
      target: n(r.target_n), remaining: n(r.remaining_n), completes: n(r.completes), status: String(r.status),
      quotas: quotas.map((q) => ({ name: q.quotaName ?? q.title ?? `Quota ${q.id}`, target: q.quotaN, completes: q.cmp, remaining: q.RemainingN, open: String(q.quotaStatus).toLowerCase() === "open" })),
      targeting: targeting.map((q) => ({ key: q.QuestionKey, text: q.QuestionText,
        answers: q.Options.map((o) => o.OptionText ?? (o.ageStart != null ? `${o.ageStart}–${o.ageEnd}` : "")).filter(Boolean).join(", ") })),
      suppliers: traffic.filter((t) => Number(t.survey) === Number(r.id)).map((t) => {
        const sent = Number(t.sent), complete = Number(t.complete), terminate = Number(t.terminate_n), quotaFull = Number(t.quota_full);
        return { code: String(t.code), name: String(t.name), sent, complete, terminate, quotaFull, other: sent - complete - terminate - quotaFull };
      }),
      firstSeen: iso(r.first_seen_at), lastSynced: iso(r.last_synced_at), closedAt: iso(r.closed_at),
    };
  });

  const syncRuns = runs.map((r) => ({
    id: Number(r.id), integration: String(r.integration), integrationId: Number(r.integration_id), kind: String(r.kind), mode: String(r.mode), outcome: String(r.outcome),
    startedAt: iso(r.started_at), finishedAt: iso(r.finished_at), fetched: Number(r.fetched), created: Number(r.created), updated: Number(r.updated),
    closed: Number(r.closed), calls: Number(r.calls), error: s(r.error),
    ms: r.finished_at && r.started_at ? utcOf(r.finished_at)!.getTime() - utcOf(r.started_at)!.getTime() : null,
  }));

  const live = list.filter((x) => x.status === "live");
  const lastDone = syncRuns.find((r) => r.outcome !== "queued" && r.outcome !== "running") ?? null;
  const dayAgo = Date.now() - 864e5;
  return {
    list, syncRuns,
    postbacks: postbacks.map((b) => ({ id: Number(b.id), integration: String(b.integration), token: String(b.token), pid: s(b.pid), partnerStatus: s(b.partner_status), status: String(b.status),
      revenue: n(b.revenue), survey: s(b.external_survey_id), signature: String(b.signature), repeats: Number(b.repeats), receivedAt: iso(b.received_at) })),
    integrations: ints.map((i) => ({ id: Number(i.id), code: String(i.code), name: String(i.name), environment: String(i.environment), health: String(i.health) })),
    suppliers: sups.map((x) => ({ value: String(x.id), label: `${x.name} (${x.code})` })),
    countries: [...new Set(list.filter((x) => x.status === "live").map((x) => x.countryCode).filter((c): c is string => !!c))].sort(),
    tests: tests.map((k) => ({ id: Number(k.id), supplier: String(k.supplier), by: s(k.by_name), profile: s(k.profile), createdAt: iso(k.created_at), usedAt: iso(k.used_at),
      expired: !k.used_at && Date.parse(String(iso(k.expires_at))) < Date.now(), session: s(k.session_ref), txn: s(k.transaction_code), status: s(k.final_status), outcome: s(k.outcome) })),
    queued: syncRuns.some((r) => r.outcome === "queued" || r.outcome === "running"),
    kpi: {
      live: live.length, closed24h: list.filter((x) => x.closedAt && Date.parse(x.closedAt) > dayAgo).length,
      avgCpi: live.length ? live.reduce((a, x) => a + (x.cpi ?? 0), 0) / live.length : null,
      remaining: live.reduce((a, x) => a + (x.remaining ?? 0), 0), lastSync: lastDone,
      postbacks24h: postbacks.filter((b) => Date.parse(String(iso(b.received_at))) > dayAgo).length,
    },
  };
}

export type PartnerInventory = NonNullable<Awaited<ReturnType<typeof loadPartnerInventory>>>;
