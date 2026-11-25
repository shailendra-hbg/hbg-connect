import type { Metadata } from "next";
import { eq, inArray, sql } from "drizzle-orm";
import { qc } from "@/lib/query";
import { db, surveys, clients, surveySuppliers } from "@/db";
import { requirePermission } from "@/lib/auth";
import { fmt } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { StatCard, StatGrid } from "@/components/stat-card";
import { DataTable, Cell2, Progress } from "@/components/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { BarChartBox } from "@/components/charts";

export const metadata: Metadata = { title: "Survey Performance" };

export default async function SurveysPerformance() {
  await requirePermission("surveys");
  const rows = await db.select({
    s: surveys, client: clients.name,
    entrants: sql<number>`(select coalesce(sum(${qc(surveySuppliers.entrants)}),0) from ${surveySuppliers} where ${qc(surveySuppliers.surveyId)} = ${qc(surveys.id)})`,
    cost: sql<number>`(select coalesce(sum(${qc(surveySuppliers.completes)} * ${qc(surveySuppliers.cpi)}),0) from ${surveySuppliers} where ${qc(surveySuppliers.surveyId)} = ${qc(surveys.id)})`,
  }).from(surveys).innerJoin(clients, eq(surveys.clientId, clients.id)).where(inArray(surveys.status, ["live", "paused"]));
  const data = rows.map((r) => {
    const entrants = Number(r.entrants), cost = Number(r.cost), revenue = r.s.completes * r.s.cpi;
    const ir = entrants ? (r.s.completes / entrants) * 100 : 0;
    return { ...r, entrants, cost, revenue, ir, margin: revenue ? ((revenue - cost) / revenue) * 100 : 0, irGap: ir - r.s.ir };
  }).sort((a, b) => a.irGap - b.irGap);
  const sum = (k: "entrants" | "cost" | "revenue") => data.reduce((t, r) => t + r[k], 0);
  const completes = data.reduce((t, r) => t + r.s.completes, 0);
  return (
    <>
      <PageHeader title="Survey Performance" description="Live and paused surveys: delivery, actual vs target incidence, and margin." crumbs={[{ label: "Surveys", href: "/surveys" }, { label: "Performance" }]} />
      <StatGrid>
        <StatCard label="Surveys in field" value={data.length} />
        <StatCard label="Completes" value={fmt.num(completes)} hint={`${fmt.num(sum("entrants"))} entrants`} tone="info" />
        <StatCard label="Revenue" value={fmt.money(sum("revenue"))} tone="success" />
        <StatCard label="Gross margin" value={fmt.pct(sum("revenue") ? ((sum("revenue") - sum("cost")) / sum("revenue")) * 100 : 0)} tone="warning" />
      </StatGrid>
      <Card className="mb-4">
        <CardHeader title="Actual vs target incidence" description="Surveys well below target IR usually need re-targeting or a CPI change" />
        <CardBody><BarChartBox data={data.map((r) => ({ name: r.s.code, actual: +r.ir.toFixed(1), target: r.s.ir }))} x="name" series={[{ key: "actual", label: "Actual IR %" }, { key: "target", label: "Target IR %", color: "#d9dce5" }]} /></CardBody>
      </Card>
      <Card>
        <CardHeader title="Field detail" description="Sorted by largest IR shortfall first" />
        <DataTable rows={data} rowKey={(r) => r.s.id} empty="No surveys in field" columns={[
          { header: "Survey", cell: (r) => <Cell2 title={<span className="block max-w-60 truncate">{r.s.name}</span>} sub={`${r.s.code} · ${r.client}`} href={`/surveys/${r.s.id}/performance`} /> },
          { header: "Status", cell: (r) => <StatusBadge value={r.s.status} /> },
          { header: "Completes", cell: (r) => <div className="flex items-center gap-2"><Progress value={r.s.requiredCompletes ? (r.s.completes / r.s.requiredCompletes) * 100 : 0} /><span className="text-xs tabular-nums">{r.s.completes}/{r.s.requiredCompletes}</span></div> },
          { header: "Entrants", align: "right", cell: (r) => fmt.num(r.entrants) },
          { header: "IR actual / target", align: "right", cell: (r) => <span className={r.irGap < -r.s.ir * 0.3 ? "font-medium text-danger" : ""}>{fmt.pct(r.ir)} / {r.s.ir}%</span> },
          { header: "CPI", align: "right", cell: (r) => fmt.money(r.s.cpi) },
          { header: "Revenue", align: "right", cell: (r) => fmt.money(r.revenue) },
          { header: "Margin", align: "right", cell: (r) => fmt.pct(r.margin) },
          { header: "Ends", cell: (r) => fmt.date(r.s.endDate) },
        ]} />
      </Card>
    </>
  );
}
