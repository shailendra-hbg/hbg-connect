import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { flat, type SP } from "@/lib/query";
import { activityPageData } from "@/lib/survey-activity";
import { PageHeader } from "@/components/page-header";
import { ActivityView } from "./activity-view";

export const metadata: Metadata = { title: "Survey Activity" };

/* survey-activity.php across all surveys; ?id= opens it filtered to one survey */
export default async function SurveysActivity({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("surveys");
  const [sp, data] = await Promise.all([searchParams.then(flat), activityPageData()]);
  return (
    <>
      <PageHeader title="Survey Activity" description="Audit trail of status, configuration, pricing, quota, supplier, targeting and API changes across all surveys."
        crumbs={[{ label: "Surveys", href: "/surveys" }, { label: "Survey Activity" }]} />
      <ActivityView key={sp.id ?? ""} {...data} initialSurvey={data.surveys.some((s) => String(s.id) === sp.id) ? sp.id : ""} />
    </>
  );
}
