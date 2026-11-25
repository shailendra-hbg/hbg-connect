import type { Metadata } from "next";
import { asc, eq } from "drizzle-orm";
import { db, clients, customQualifications, suppliers, surveys, surveyQualifications, surveySuppliers } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { CONFIG_READ_ONLY } from "@/config/survey-config";
import { DEFAULT_PROFILE, libraryOf, ruleOf } from "@/config/targeting";
import { TargetingView } from "./targeting-view";

export const metadata: Metadata = { title: "Targeting & Qualifications" };

export default async function SurveyTargeting({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("surveys");
  const id = Number((await params).id);
  const [[row], stored, custom, sups] = await Promise.all([
    db.select({ s: surveys, client: clients.name, qualMap: clients.qualMap }).from(surveys).innerJoin(clients, eq(surveys.clientId, clients.id)).where(eq(surveys.id, id)),
    db.select().from(surveyQualifications).where(eq(surveyQualifications.surveyId, id)).orderBy(asc(surveyQualifications.sortOrder), asc(surveyQualifications.id)),
    db.select().from(customQualifications).orderBy(asc(customQualifications.name)),
    db.select({ id: suppliers.id, name: suppliers.name, profile: suppliers.qualProfile }).from(surveySuppliers)
      .innerJoin(suppliers, eq(surveySuppliers.supplierId, suppliers.id)).where(eq(surveySuppliers.surveyId, id)).orderBy(asc(surveySuppliers.priority)),
  ]);
  const s = row.s;
  const library = libraryOf(custom);
  const canEdit = hasPermission(user.permissions, "surveys", "write") && !CONFIG_READ_ONLY.includes(s.status);
  return (
    <TargetingView
      survey={{ id, code: s.code, name: s.name, status: s.status, country: s.country, client: row.client, version: s.targetingVersion }}
      /* only API surveys have a client question mapping */
      clientMap={s.source === "api" ? row.qualMap ?? {} : null}
      suppliers={sups.map((x) => ({ id: x.id, name: x.name, profile: x.profile ?? DEFAULT_PROFILE }))}
      library={library} initial={stored.map((q) => ruleOf(q, library))} canEdit={canEdit}
    />
  );
}
