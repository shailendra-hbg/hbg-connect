import { and, count, desc, eq, inArray } from "drizzle-orm";
import { db, auditLogs, users } from "@/db";
import { fmt, titleCase } from "@/lib/utils";
import { Card, CardHeader } from "@/components/ui/card";
import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/pagination";
import { pageOf } from "@/lib/query";

/** Paginated audit trail for one or more entity types (optionally one entity). */
export async function ActivityFeed({
  entityTypes, entityId, title = "Activity", sp = {},
}: { entityTypes: string[]; entityId?: number; title?: string; sp?: Record<string, string | undefined> }) {
  const { page, limit, offset } = pageOf(sp);
  const where = and(inArray(auditLogs.entityType, entityTypes), entityId ? eq(auditLogs.entityId, entityId) : undefined);
  const [rows, [{ total }]] = await Promise.all([
    db.select({ id: auditLogs.id, action: auditLogs.action, entityType: auditLogs.entityType, summary: auditLogs.summary, createdAt: auditLogs.createdAt, user: users.name })
      .from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id)).where(where).orderBy(desc(auditLogs.createdAt)).limit(limit).offset(offset),
    db.select({ total: count() }).from(auditLogs).where(where),
  ]);
  return (
    <Card>
      <CardHeader title={title} description="Who changed what, newest first" />
      <DataTable
        rows={rows}
        empty="No activity recorded yet"
        columns={[
          { header: "When", cell: (r) => <span title={fmt.dateTime(r.createdAt)}>{fmt.ago(r.createdAt)}</span> },
          { header: "User", cell: (r) => r.user ?? "System" },
          { header: "Action", cell: (r) => <Badge tone="primary">{titleCase(r.action)}</Badge> },
          { header: "Entity", cell: (r) => titleCase(r.entityType) },
          { header: "Details", className: "whitespace-normal", cell: (r) => r.summary },
        ]}
      />
      <Pagination page={page} pageSize={limit} total={total} searchParams={sp} />
    </Card>
  );
}
