import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth";
import { activityPageData } from "@/lib/survey-activity";
import { ActivityView } from "../../activity/activity-view";

export const metadata: Metadata = { title: "Survey Activity" };

/* survey-activity.php opened from a survey: the same log, filtered to this survey */
export default async function SurveyActivity({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("surveys");
  const [{ id }, data] = await Promise.all([params, activityPageData()]);
  return <ActivityView {...data} initialSurvey={id} />;
}
