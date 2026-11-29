import type { Metadata } from "next";
import { inArray } from "drizzle-orm";
import { db, surveys } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { PageHeader } from "@/components/page-header";
import { QuotaTable } from "@/components/quota-table";
import { QuotaSyncPanel } from "./sync-panel";

export const metadata: Metadata = { title: "Quota Management" };

export default async function QuotaManagement({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("surveys");
  const sp = flat(await searchParams);
  const svs = await db.select({ id: surveys.id }).from(surveys).where(inArray(surveys.status, ["live", "paused", "ready", "testing"]));
  const canWrite = hasPermission(user.permissions, "surveys", "write");
  return (
    <>
      <PageHeader title="Quota Management" description="Quota cells for every survey that is in field or about to launch." crumbs={[{ label: "Surveys", href: "/surveys" }, { label: "Quota Management" }]} />
      <QuotaSyncPanel sp={sp} canWrite={canWrite} />
      <QuotaTable surveyIds={svs.map((s) => s.id)} canWrite={canWrite} searchParams={sp} />
    </>
  );
}
