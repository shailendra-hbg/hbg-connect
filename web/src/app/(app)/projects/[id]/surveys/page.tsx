import type { Metadata } from "next";
import { and, asc, count, eq, inArray } from "drizzle-orm";
import { db, projects, surveys, surveyQualifications, surveyQuotas, surveySuppliers } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { Icon } from "@/components/ui/icon";
import { StatCard, StatGrid } from "@/components/stat-card";
import { fmt, toDateInput } from "@/lib/utils";
import { devicesOf } from "@/config/options";
import { quotaState, surveyReadiness } from "@/lib/survey-readiness";
import { SurveySetupTable, SurveyEditor, type SetupRow, type EditorSurvey } from "./survey-setup-view";

export const metadata: Metadata = { title: "Survey Setup" };

const countBy = async (table: typeof surveyQualifications | typeof surveyQuotas | typeof surveySuppliers, ids: number[], extra?: ReturnType<typeof eq>) => {
  if (!ids.length) return new Map<number, number>();
  const rows = await db.select({ id: table.surveyId, n: count() }).from(table).where(and(inArray(table.surveyId, ids), extra)).groupBy(table.surveyId);
  return new Map(rows.map((r) => [r.id, r.n]));
};

export default async function SurveySetup({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ survey?: string; add?: string }> }) {
  const user = await requirePermission("projects");
  const id = Number((await params).id);
  const sp = await searchParams;
  const [[p], svs] = await Promise.all([
    db.select().from(projects).where(eq(projects.id, id)),
    db.select().from(surveys).where(eq(surveys.projectId, id)).orderBy(asc(surveys.name)),
  ]);
  const ids = svs.map((s) => s.id);
  const [quals, quotas, sups] = await Promise.all([
    countBy(surveyQualifications, ids),
    countBy(surveyQuotas, ids, eq(surveyQuotas.status, "open")),
    countBy(surveySuppliers, ids, eq(surveySuppliers.status, "active")),
  ]);
  const rows: SetupRow[] = svs.map((s) => {
    const n = { qualifications: quals.get(s.id) ?? 0, quotas: quotas.get(s.id) ?? 0, suppliers: sups.get(s.id) ?? 0 };
    return {
      id: s.id, code: s.code, externalRef: s.externalRef, name: s.name, country: s.country, language: s.language, cpi: s.cpi, loi: s.loi, ir: s.ir,
      requiredCompletes: s.requiredCompletes, ...n, source: s.source, status: s.status, ready: surveyReadiness(s, n).ready,
    };
  });
  const canWrite = hasPermission(user.permissions, "surveys", "write");

  /* the survey open in the editor: ?survey=… or the first one */
  const sel = svs.find((s) => s.id === Number(sp.survey)) ?? svs[0];
  let editor: EditorSurvey | null = null;
  if (sel) {
    const [qRows, tRows] = await Promise.all([
      db.select().from(surveyQualifications).where(eq(surveyQualifications.surveyId, sel.id)).orderBy(asc(surveyQualifications.id)),
      db.select().from(surveyQuotas).where(eq(surveyQuotas.surveyId, sel.id)).orderBy(asc(surveyQuotas.id)),
    ]);
    const row = rows.find((r) => r.id === sel.id)!;
    const r = surveyReadiness(sel, row);
    editor = {
      id: sel.id, code: sel.code, externalRef: sel.externalRef ?? "", source: sel.source, name: sel.name, country: sel.country, language: sel.language,
      cpi: sel.cpi.toFixed(2), loi: String(sel.loi), ir: String(sel.ir), requiredCompletes: String(sel.requiredCompletes),
      startDate: toDateInput(sel.startDate), endDate: toDateInput(sel.endDate), status: sel.status, devices: devicesOf(sel.device),
      targetAudience: sel.targetAudience ?? "", surveyUrl: sel.surveyUrl ?? "", entryParam: sel.entryParam, testUrl: sel.testUrl ?? "",
      version: sel.updatedAt.getTime(), checks: r.checks, score: r.score, ready: r.ready,
      qualifications: qRows.map((q) => ({ id: q.id, code: q.code ?? "", question: q.question, category: q.category, conditionOp: q.conditionOp, answers: q.answers, isRequired: q.isRequired, source: q.source })),
      quotas: tRows.map((q) => ({
        id: q.id, code: `QTA-${String(q.id).padStart(5, "0")}`, name: q.name, quotaType: q.quotaType, criteria: q.criteria, target: q.target, achieved: q.achieved,
        enforcement: q.enforcement, status: q.status, state: quotaState(q), lastSync: q.syncedAt ? fmt.ago(q.syncedAt) : "Manual",
      })),
    };
  }

  const live = rows.filter((r) => r.status === "live").length;
  const attention = rows.filter((r) => !r.ready).length;
  return (
    <>
      <StatGrid>
        <StatCard label="Total Surveys" value={fmt.num(rows.length)} hint="Within this project" hintTone="plain" icon={<Icon name="fas fa-clipboard-list" />} />
        <StatCard label="Live Surveys" value={fmt.num(live)} hint="Receiving supplier traffic" tone="success" icon={<Icon name="fas fa-play-circle" />} />
        <StatCard label="Required Completes" value={fmt.num(p.requiredCompletes)} hint="Project requirement" hintTone="plain" icon={<Icon name="fas fa-bullseye" />} />
        <StatCard label="Setup Attention" value={fmt.num(attention)} hint={attention === 1 ? "Survey not production-ready" : "Surveys not production-ready"} tone={attention ? "warning" : "success"} icon={<Icon name="fas fa-exclamation-triangle" />} />
      </StatGrid>
      <SurveySetupTable projectId={id} projectCode={p.code} rows={rows} selectedId={sel?.id ?? null} canWrite={canWrite} openAdd={sp.add === "1"} />
      {editor && <SurveyEditor key={`${editor.id}-${editor.version}`} projectId={id} survey={editor} canWrite={canWrite} />}
    </>
  );
}
