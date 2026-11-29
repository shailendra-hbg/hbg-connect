import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { ymd } from "@/lib/db-time";

/* PRD 11.7 API version management: per integration, the partner API version in use, earlier versions with their
   deprecation and sunset dates, and newer versions being migrated to. */

type Row = Record<string, string | number | null>;
const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];
const d10 = ymd;
export type Version = { id: number; version: string; stage: string; releasedOn: string | null; deprecatedOn: string | null; sunsetOn: string | null; migrationDue: string | null; migrationStatus: string | null; ownerId: number | null; owner: string | null; changelog: string | null };

export async function loadApiVersions() {
  const today = new Date().toISOString().slice(0, 10);
  const [ints, vers, users] = await Promise.all([
    run(sql`SELECT i.id, i.code, i.name, i.type, i.environment, i.status, i.api_version, COALESCE(c.name, s.name) AS partner FROM integrations i
      LEFT JOIN clients c ON c.id = i.client_id LEFT JOIN suppliers s ON s.id = i.supplier_id ORDER BY i.name`),
    run(sql`SELECT v.*, u.name AS owner FROM integration_versions v LEFT JOIN users u ON u.id = v.owner_id ORDER BY v.integration_id, v.released_on`),
    run(sql`SELECT id, name FROM users WHERE status = 'active' ORDER BY name`),
  ]);
  const days = (d: string | null) => (d ? Math.round((Date.parse(`${d}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 864e5) : null);
  const list = ints.map((i) => {
    const vs: Version[] = vers.filter((v) => Number(v.integration_id) === Number(i.id)).map((v) => ({ id: Number(v.id), version: String(v.version), stage: String(v.stage), releasedOn: d10(v.released_on),
      deprecatedOn: d10(v.deprecated_on), sunsetOn: d10(v.sunset_on), migrationDue: d10(v.migration_due), migrationStatus: v.migration_status == null ? null : String(v.migration_status),
      ownerId: v.owner_id == null ? null : Number(v.owner_id), owner: v.owner == null ? null : String(v.owner), changelog: v.changelog == null ? null : String(v.changelog) }));
    const current = vs.find((v) => v.stage === "current") ?? null, upcoming = vs.filter((v) => v.stage === "upcoming");
    return { id: Number(i.id), code: String(i.code), name: String(i.name), type: String(i.type), environment: String(i.environment), status: String(i.status), partner: String(i.partner ?? "—"),
      apiVersion: String(i.api_version), current, upcoming, previous: vs.filter((v) => v.stage === "previous").reverse(), sunsetIn: days(current?.sunsetOn ?? null) };
  });
  const migrations = list.flatMap((i) => i.upcoming.map((u) => ({ ...u, integrationId: i.id, integration: i.name, code: i.code, partner: i.partner, from: i.apiVersion, currentSunset: i.current?.sunsetOn ?? null, dueIn: days(u.migrationDue) })))
    .sort((a, b) => (a.migrationDue ?? "9").localeCompare(b.migrationDue ?? "9"));
  const deprecated = list.filter((i) => i.current?.deprecatedOn);
  const nextSunset = [...deprecated].sort((a, b) => (a.sunsetIn ?? 1e9) - (b.sunsetIn ?? 1e9))[0] ?? null;
  return {
    today, list, migrations, users: users.map((u) => ({ value: String(u.id), label: String(u.name) })),
    kpi: { total: list.length, latest: list.filter((i) => !i.upcoming.length).length, deprecated: deprecated.length, planned: migrations.length,
      overdue: migrations.filter((m) => (m.dueIn ?? 0) < 0).length, nextSunset: nextSunset && { name: nextSunset.name, version: nextSunset.apiVersion, on: nextSunset.current!.sunsetOn!, in: nextSunset.sunsetIn! } },
  };
}
