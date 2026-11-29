import "server-only";
import { sql, type SQL } from "drizzle-orm";
import { db } from "@/db";

/* PRD 11.6 Project Clone and Template: a snapshot is the project row plus each survey with its qualifications,
   quotas, supplier allocation and exclusions, without ids, codes, counts or sync state. Cloning and creating from
   a template both write a snapshot back as a new draft project. */

type Row = Record<string, unknown>;
export type Snapshot = { project: Row; surveys: { survey: Row; children: Record<string, Row[]> }[] };
const run = async (q: SQL) => ((await db.execute(q)) as unknown as [Row[]])[0];
const CHILDREN = ["survey_qualifications", "survey_quotas", "survey_suppliers", "survey_supplier_exclusions"] as const;
const DROP = new Set(["id", "code", "created_at", "updated_at", "project_id", "survey_id"]);
/* counts and sync state start again on the copy */
const RESET: Record<string, Row> = {
  projects: { external_ref: null, source: "manual", status: "draft" },
  surveys: { external_ref: null, status: "draft", source: "manual", integration_id: null, completes: 0, last_tested_at: null, last_synced_at: null },
  survey_quotas: { achieved: 0, external_id: null, synced_at: null, source: "manual" },
  survey_suppliers: { completes: 0, entrants: 0 },
};
const pad = (n: number) => String(n).padStart(2, "0");
const val = (v: unknown) => v instanceof Date ? `${v.getUTCFullYear()}-${pad(v.getUTCMonth() + 1)}-${pad(v.getUTCDate())} ${pad(v.getUTCHours())}:${pad(v.getUTCMinutes())}:${pad(v.getUTCSeconds())}` : v;
const clean = (table: string, r: Row, dates: boolean) => {
  const o: Row = {};
  for (const [k, v] of Object.entries(r)) if (!DROP.has(k) && !(!dates && /(^|_)(start|end)_date$/.test(k))) o[k] = val(v);
  return { ...o, ...(RESET[table] ?? {}) };
};

export async function snapshotProject(projectId: number, opts: { surveys: boolean; supply: boolean; dates: boolean }): Promise<Snapshot | null> {
  const [p] = await run(sql`SELECT * FROM projects WHERE id = ${projectId}`);
  if (!p) return null;
  const surveys = opts.surveys ? await run(sql`SELECT * FROM surveys WHERE project_id = ${projectId} ORDER BY id`) : [];
  const out: Snapshot = { project: clean("projects", p, opts.dates), surveys: [] };
  for (const s of surveys) {
    const children: Record<string, Row[]> = {};
    for (const t of CHILDREN) {
      if (!opts.supply && (t === "survey_suppliers" || t === "survey_supplier_exclusions")) continue;
      children[t] = (await run(sql`SELECT * FROM ${sql.identifier(t)} WHERE survey_id = ${Number(s.id)} ORDER BY id`)).map((r) => clean(t, r, opts.dates));
    }
    out.surveys.push({ survey: clean("surveys", s, opts.dates), children });
  }
  return out;
}

async function insert(table: string, r: Row) {
  const cols = Object.keys(r);
  const [res] = (await db.execute(sql`INSERT INTO ${sql.identifier(table)} (${sql.join(cols.map((c) => sql.identifier(c)), sql`, `)}) VALUES (${sql.join(cols.map((c) => sql`${r[c] ?? null}`), sql`, `)})`)) as unknown as [{ insertId: number }];
  return res.insertId;
}

/** writes the snapshot as a new draft project; `over` replaces project columns (name, client_id, dates...) */
export async function materialize(snap: Snapshot, over: Row) {
  const year = new Date().getFullYear();
  const [{ m }] = await run(sql`SELECT COALESCE(MAX(id), 0) AS m FROM projects`);
  const project: Row = { ...snap.project, ...over, code: `PRJ-${year}-${String(Number(m) + 1).padStart(6, "0")}` };
  const projectId = await insert("projects", project);
  for (const { survey, children } of snap.surveys) {
    const [{ s }] = await run(sql`SELECT COALESCE(MAX(id), 0) AS s FROM surveys`);
    const surveyId = await insert("surveys", { ...survey, code: `SUR-${String(Number(s) + 1).padStart(6, "0")}`, project_id: projectId, client_id: project.client_id,
      ...(over.start_date !== undefined ? { start_date: over.start_date, end_date: over.end_date } : {}) });
    for (const [t, rows] of Object.entries(children)) for (const r of rows) await insert(t, { ...r, survey_id: surveyId });
  }
  return { projectId, code: String(project.code), surveys: snap.surveys.length };
}
