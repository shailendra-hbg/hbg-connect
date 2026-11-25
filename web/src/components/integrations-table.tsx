import { integrationStats } from "@/lib/metrics";
import { fmt } from "@/lib/utils";
import { DataTable, Cell2 } from "@/components/data-table";
import { StatusBadge, Badge } from "@/components/ui/badge";
import { RowMenu } from "@/components/row-menu";

type Stat = Awaited<ReturnType<typeof integrationStats>>[number];

export function IntegrationsTable({ rows }: { rows: Stat[] }) {
  return (
    <DataTable rows={rows} rowKey={(r) => r.id} columns={[
      { header: "Integration", cell: (r) => <Cell2 title={r.name} sub={r.code} href={`/integrations/${r.id}`} /> },
      { header: "Partner", cell: (r) => <Cell2 title={r.partner} sub={r.partnerCode} /> },
      { header: "Type", cell: (r) => <Badge tone={r.type === "demand" ? "primary" : "info"}>{r.type}</Badge> },
      { header: "Env", cell: (r) => <span className="capitalize">{r.environment}</span> },
      { header: "Version", cell: (r) => r.apiVersion },
      { header: "Auth", cell: (r) => r.authType },
      { header: "Status", cell: (r) => <StatusBadge value={r.status} /> },
      { header: "Health", cell: (r) => <StatusBadge value={r.health} /> },
      { header: "Success (24h)", align: "right", cell: (r) => fmt.pct(r.successRate, 2) },
      { header: "Avg latency", align: "right", cell: (r) => fmt.ms(r.avgLatency) },
      { header: "Last success", cell: (r) => fmt.ago(r.lastSuccessAt) },
      {
        header: "", align: "right", cell: (r) => (
          <RowMenu items={[
            { label: "Overview", href: `/integrations/${r.id}` },
            { label: "Mapping", href: `/integrations/${r.id}/mapping` },
            { label: "Webhooks", href: `/integrations/${r.id}/webhooks` },
            { label: "API logs", href: `/integrations/${r.id}/logs` },
            { label: "Edit", href: `/integrations/${r.id}/edit` },
          ]} />
        ),
      },
    ]} />
  );
}
