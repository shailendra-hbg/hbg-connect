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

/** rows per page of the three growing tables */
export const PAGE_SIZES = { surveys: 10, runs: 8, postbacks: 8 };

/** partner: one integration id, or all demand partners; pages: the page shown in each table */
export async function loadPartnerInventory(partner?: number, pages: { surveys?: string; runs?: string; postbacks?: string } = {}) {
  const only = (col: string) => (partner ? sql`WHERE ${sql.raw(col)} = ${partner}` : sql``);
  const [ready] = await run(sql`SELECT COUNT(*) AS c FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name IN ('partner_surveys', 'partner_sync_runs', 'partner_postbacks', 'partner_sessions')`);
  if (Number(ready.c) < 4) return null;

  const [[hasTests], [sum], [runSum], [pbSum]] = await Promise.all([
    run(sql`SELECT COUNT(*) AS c FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'partner_test_tickets'`),
    run(sql`SELECT COUNT(*) AS total, SUM(p.status = 'live') AS live, SUM(p.closed_at > UTC_TIMESTAMP() - INTERVAL 1 DAY) AS closed24h,
      SUM(IF(p.status = 'live', COALESCE(p.cpi, 0), 0)) AS cpi, SUM(IF(p.status = 'live', COALESCE(p.remaining_n, 0), 0)) AS remaining FROM partner_surveys p ${only("p.integration_id")}`),
    run(sql`SELECT COUNT(*) AS total, SUM(r.outcome IN ('queued', 'running')) AS busy, MAX(IF(r.outcome IN ('queued', 'running'), NULL, r.id)) AS last_id FROM partner_sync_runs r ${only("r.integration_id")}`),
    run(sql`SELECT COUNT(*) AS total, SUM(b.received_at > UTC_TIMESTAMP() - INTERVAL 1 DAY) AS day FROM partner_postbacks b ${only("b.integration_id")}`),
  ]);
  /* a page past the end (old link, other partner) shows the last one */
  const paged = (key: keyof typeof PAGE_SIZES, total: number) => {
    const size = PAGE_SIZES[key], page = Math.min(Math.max(1, Math.trunc(Number(pages[key])) || 1), Math.max(1, Math.ceil(total / size)));
    return { page, total, limit: sql`LIMIT ${size} OFFSET ${(page - 1) * size}` };
  };
  const sp = paged("surveys", Number(sum.total)), rp = paged("runs", Number(runSum.total)), bp = paged("postbacks", Number(pbSum.total));

  const [surveys, liveSurveys, runs, [lastRun], postbacks, ints, sups, tests] = await Promise.all([
    run(sql`SELECT p.*, i.name AS integration, i.code AS int_code FROM partner_surveys p JOIN integrations i ON i.id = p.integration_id ${only("p.integration_id")}
      ORDER BY p.status = 'live' DESC, p.last_synced_at DESC, p.cpi DESC, p.id DESC ${sp.limit}`),
    /* every live survey, names only, for the Test Entry list */
    run(sql`SELECT p.id, p.external_id, p.name, p.country_code FROM partner_surveys p WHERE p.status = 'live' ${partner ? sql`AND p.integration_id = ${partner}` : sql``}
      ORDER BY p.last_synced_at DESC, p.cpi DESC, p.id DESC LIMIT 1000`),
    run(sql`SELECT r.*, i.name AS integration FROM partner_sync_runs r JOIN integrations i ON i.id = r.integration_id ${only("r.integration_id")} ORDER BY r.id DESC ${rp.limit}`),
    run(sql`SELECT r.*, i.name AS integration FROM partner_sync_runs r JOIN integrations i ON i.id = r.integration_id WHERE r.id = ${runSum.last_id}`),
    run(sql`SELECT b.*, i.name AS integration FROM partner_postbacks b JOIN integrations i ON i.id = b.integration_id ${only("b.integration_id")} ORDER BY b.id DESC ${bp.limit}`),
    run(sql`SELECT DISTINCT i.id, i.code, i.name, i.environment, i.health FROM integrations i JOIN partner_sync_runs r ON r.integration_id = i.id ORDER BY i.name`),
    run(sql`SELECT id, code, name FROM suppliers WHERE status = 'active' AND traffic_status = 'enabled' ORDER BY name`),
    Number(hasTests.c) ? run(sql`SELECT k.*, s.name AS supplier, u.name AS by_name, d.final_status, d.outcome FROM partner_test_tickets k JOIN suppliers s ON s.id = k.supplier_id
      LEFT JOIN users u ON u.id = k.created_by LEFT JOIN routing_decisions d ON d.session_ref = k.session_ref ORDER BY k.id DESC LIMIT 20`) : Promise.resolve([] as Row[]),
  ]);
  /* who sent respondents to each study shown; admin test entries are left out */
  const traffic = surveys.length ? await run(sql`SELECT x.partner_survey_id AS survey, u.name, u.code, COUNT(*) AS sent, SUM(x.status = 'complete') AS complete, SUM(x.status = 'terminate') AS terminate_n, SUM(x.status = 'quota_full') AS quota_full
    FROM partner_sessions x JOIN suppliers u ON u.id = x.supplier_id WHERE x.is_test = 0 AND x.partner_survey_id IN (${sql.join(surveys.map((r) => sql`${r.id}`), sql`, `)}) GROUP BY x.partner_survey_id, u.id, u.name, u.code ORDER BY sent DESC`) : [];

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

  const runView = (r: Row) => ({
    id: Number(r.id), integration: String(r.integration), integrationId: Number(r.integration_id), kind: String(r.kind), mode: String(r.mode), outcome: String(r.outcome),
    startedAt: iso(r.started_at), finishedAt: iso(r.finished_at), fetched: Number(r.fetched), created: Number(r.created), updated: Number(r.updated),
    closed: Number(r.closed), calls: Number(r.calls), error: s(r.error),
    ms: r.finished_at && r.started_at ? utcOf(r.finished_at)!.getTime() - utcOf(r.started_at)!.getTime() : null,
  });

  const live = Number(sum.live);
  return {
    list, syncRuns: runs.map(runView),
    pages: { surveys: { page: sp.page, total: sp.total }, runs: { page: rp.page, total: rp.total }, postbacks: { page: bp.page, total: bp.total } },
    liveSurveys: liveSurveys.map((r) => ({ id: Number(r.id), name: `${s(r.name) ?? `Survey ${r.external_id}`} (#${r.external_id})`, country: s(r.country_code) })),
    postbacks: postbacks.map((b) => ({ id: Number(b.id), integration: String(b.integration), token: String(b.token), pid: s(b.pid), partnerStatus: s(b.partner_status), status: String(b.status),
      revenue: n(b.revenue), survey: s(b.external_survey_id), signature: String(b.signature), repeats: Number(b.repeats), receivedAt: iso(b.received_at) })),
    integrations: ints.map((i) => ({ id: Number(i.id), code: String(i.code), name: String(i.name), environment: String(i.environment), health: String(i.health) })),
    suppliers: sups.map((x) => ({ value: String(x.id), label: `${x.name} (${x.code})` })),
    countries: [...new Set(liveSurveys.map((r) => s(r.country_code)).filter((c): c is string => !!c))].sort(),
    tests: tests.map((k) => ({ id: Number(k.id), supplier: String(k.supplier), by: s(k.by_name), profile: s(k.profile), createdAt: iso(k.created_at), usedAt: iso(k.used_at),
      expired: !k.used_at && Date.parse(String(iso(k.expires_at))) < Date.now(), session: s(k.session_ref), txn: s(k.transaction_code), status: s(k.final_status), outcome: s(k.outcome) })),
    queued: Number(runSum.busy) > 0,
    kpi: {
      live, closed24h: Number(sum.closed24h), avgCpi: live ? Number(sum.cpi) / live : null,
      remaining: Number(sum.remaining), lastSync: lastRun ? runView(lastRun) : null, postbacks24h: Number(pbSum.day),
    },
  };
}

export type PartnerInventory = NonNullable<Awaited<ReturnType<typeof loadPartnerInventory>>>;
