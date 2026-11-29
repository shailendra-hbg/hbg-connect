import { asc, eq, inArray, sql } from "drizzle-orm";
import { Icon } from "@/components/ui/icon";
import { db, surveyQuotas, surveys } from "@/db";
import { Card, CardHeader } from "@/components/ui/card";
import { DataTable, Cell2, Progress } from "@/components/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { SubmitButton } from "@/components/submit-button";
import { Pagination } from "@/components/pagination";
import { pageOf } from "@/lib/query";
import { openSyncErrors } from "@/lib/quota-sync";
import { setQuotaStatus, deleteQuota } from "@/app/(app)/surveys/actions";

/** Quotas across a list of surveys (cross-survey view), paged 10 per page via ?page= */
export async function QuotaTable({ surveyIds, canWrite, searchParams }: { surveyIds: number[]; canWrite: boolean; searchParams: Record<string, string | undefined> }) {
  const { page, limit, offset } = pageOf(searchParams);
  const where = inArray(surveyQuotas.surveyId, surveyIds.length ? surveyIds : [0]);
  const [rows, [{ total }], syncErr] = await Promise.all([
    db.select({ q: surveyQuotas, code: surveys.code, name: surveys.name }).from(surveyQuotas).innerJoin(surveys, eq(surveyQuotas.surveyId, surveys.id))
      .where(where).orderBy(asc(surveys.code), asc(surveyQuotas.id)).limit(limit).offset(offset),
    db.select({ total: sql<number>`count(*)` }).from(surveyQuotas).where(where),
    openSyncErrors(),
  ]);
  const statusOf = (q: (typeof rows)[number]["q"]) => (q.achieved >= q.target ? "full" : q.status);
  return (
    <Card>
      <CardHeader title={`Quotas (${Number(total)})`} description="Completes per quota cell against target" />
      <DataTable rows={rows} rowKey={(r) => r.q.id} empty="No quotas defined" columns={[
        { header: "Survey", cell: (r) => <Cell2 title={r.code} sub={<span className="block max-w-56 truncate">{r.name}</span>} href={`/surveys/${r.q.surveyId}/quotas`} /> },
        { header: "Quota", cell: ({ q }) => <Cell2 title={q.name} sub={q.criteria} /> },
        { header: "Progress", cell: ({ q }) => <div className="flex items-center gap-2"><Progress value={q.target ? (q.achieved / q.target) * 100 : 0} tone={q.achieved >= q.target ? "success" : "primary"} /><span className="text-xs tabular-nums">{q.achieved}/{q.target}</span></div> },
        { header: "Remaining", align: "right", cell: ({ q }) => Math.max(0, q.target - q.achieved) },
        { header: "Status", cell: ({ q }) => <StatusBadge value={statusOf(q)} /> },
        { header: "Sync", cell: ({ q }) => q.source !== "API" ? <span className="text-xs text-muted">Manual</span> : <span className="text-xs">
          {syncErr.has(q.surveyId) ? <span className="font-semibold text-danger"><Icon name="fas fa-exclamation-triangle" className="mr-1" />Sync failing</span> : "API"}
          <span className="block text-[11px] text-muted">{q.syncedAt ? q.syncedAt.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "never"}</span></span> },
        { header: "", align: "right", cell: ({ q }) => canWrite && (
          <div className="flex items-center justify-end gap-1">
            {statusOf(q) !== "full" && (
              <form action={setQuotaStatus.bind(null, q.id, q.surveyId, q.status === "closed" ? "open" : "closed")}>
                <SubmitButton size="sm" variant="secondary">{q.status === "closed" ? "Reopen" : "Close"}</SubmitButton>
              </form>
            )}
            {q.achieved === 0 && (
              <form action={deleteQuota.bind(null, q.id, q.surveyId)}>
                <button type="submit" aria-label={`Delete ${q.name}`} className="rounded-md p-1.5 text-muted hover:bg-danger-soft hover:text-danger"><Icon name="fas fa-trash-alt" /></button>
              </form>
            )}
          </div>
        ) },
      ]} />
      <Pagination page={page} pageSize={limit} total={Number(total)} searchParams={searchParams} entity="quotas" />
    </Card>
  );
}
