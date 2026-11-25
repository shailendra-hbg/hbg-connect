import { and, desc, eq } from "drizzle-orm";
import { db, apiCredentials } from "@/db";
import { fmt } from "@/lib/utils";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { DataTable, Cell2 } from "@/components/data-table";
import { StatusBadge, Badge } from "@/components/ui/badge";
import { SubmitButton } from "@/components/submit-button";
import { GenerateKeyForm } from "@/components/generate-key-form";
import { revokeCredential } from "@/app/(app)/clients/actions";

/** Lists API keys for an owner (or all owners of a type) with revoke + generate. */
export async function CredentialsPanel({
  ownerType, ownerId, ownerNames, canWrite, ownerOptions,
}: {
  ownerType: "client" | "supplier";
  ownerId?: number;
  ownerNames?: Map<number, string>;
  canWrite: boolean;
  ownerOptions?: { value: string; label: string }[];
}) {
  const rows = await db.select().from(apiCredentials)
    .where(and(eq(apiCredentials.ownerType, ownerType), ownerId ? eq(apiCredentials.ownerId, ownerId) : undefined))
    .orderBy(desc(apiCredentials.createdAt));
  const soon = Date.now() + 14 * 86400000;
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <Card className="xl:col-span-2">
        <CardHeader title="API Keys" description="Only a key prefix is stored in plain text; secrets are hashed." />
        <DataTable
          rows={rows}
          empty="No API keys yet"
          columns={[
            ...(ownerNames ? [{ header: ownerType === "client" ? "Client" : "Supplier", cell: (r: (typeof rows)[number]) => ownerNames.get(r.ownerId) ?? "—" }] : []),
            { header: "Key", cell: (r) => <Cell2 title={r.label} sub={<code className="font-mono">{r.keyPrefix}.••••••</code>} /> },
            { header: "Environment", cell: (r) => <Badge tone={r.environment === "production" ? "primary" : "neutral"}>{r.environment}</Badge> },
            { header: "Status", cell: (r) => <StatusBadge value={r.status === "active" && r.expiresAt && r.expiresAt.getTime() < Date.now() ? "expired" : r.status} /> },
            { header: "Last used", cell: (r) => fmt.ago(r.lastUsedAt) },
            {
              header: "Expires", cell: (r) => (
                <span className={r.status === "active" && r.expiresAt && r.expiresAt.getTime() < soon ? "font-medium text-warning" : ""}>{r.expiresAt ? fmt.date(r.expiresAt) : "Never"}</span>
              ),
            },
            {
              header: "", align: "right", cell: (r) => canWrite && r.status === "active" ? (
                <form action={revokeCredential.bind(null, r.id)}>
                  <SubmitButton size="sm" variant="danger-outline">Revoke</SubmitButton>
                </form>
              ) : null,
            },
          ]}
        />
      </Card>
      {canWrite && (
        <Card>
          <CardHeader title="Generate API key" description="The full key is shown once — copy it before leaving the page." />
          <CardBody>
            <GenerateKeyForm ownerType={ownerType} ownerId={ownerId} ownerOptions={ownerOptions} />
          </CardBody>
        </Card>
      )}
    </div>
  );
}
