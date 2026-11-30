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

export async function loadPartnerInventory() {
  const [ready] = await run(sql`SELECT COUNT(*) AS c FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name IN ('partner_surveys', 'partner_sync_runs', 'partner_postbacks')`);
  if (Number(ready.c) < 3) return null;

  const [surveys, runs, postbacks, ints] = await Promise.all([
    run(sql`SELECT p.*, i.name AS integration, i.code AS int_code FROM partner_surveys p JOIN integrations i ON i.id = p.integration_id
      ORDER BY p.status = 'live' DESC, p.last_synced_at DESC, p.cpi DESC LIMIT 1000`),
    run(sql`SELECT r.*, i.name AS integration FROM partner_sync_runs r JOIN integrations i ON i.id = r.integration_id ORDER BY r.id DESC LIMIT 100`),
    run(sql`SELECT b.*, i.name AS integration FROM partner_postbacks b JOIN integrations i ON i.id = b.integration_id ORDER BY b.id DESC LIMIT 200`),
    run(sql`SELECT DISTINCT i.id, i.code, i.name, i.environment, i.health FROM integrations i JOIN partner_sync_runs r ON r.integration_id = i.id ORDER BY i.name`),
  ]);

  const list = surveys.map((r) => {
    const quotas = json<Quota[]>(r.quotas) ?? [], targeting = json<Question[]>(r.targeting) ?? [];
    return {
      id: Number(r.id), integration: String(r.integration), externalId: String(r.external_id), name: s(r.name) ?? `Survey ${r.external_id}`,
      country: s(r.country), language: s(r.language), device: s(r.device), cpi: n(r.cpi), loi: n(r.loi), ir: n(r.ir),
      target: n(r.target_n), remaining: n(r.remaining_n), completes: n(r.completes), status: String(r.status),
      quotas: quotas.map((q) => ({ name: q.quotaName ?? q.title ?? `Quota ${q.id}`, target: q.quotaN, completes: q.cmp, remaining: q.RemainingN, open: String(q.quotaStatus).toLowerCase() === "open" })),
      targeting: targeting.map((q) => ({ key: q.QuestionKey, text: q.QuestionText,
        answers: q.Options.map((o) => o.OptionText ?? (o.ageStart != null ? `${o.ageStart}–${o.ageEnd}` : "")).filter(Boolean).join(", ") })),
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
