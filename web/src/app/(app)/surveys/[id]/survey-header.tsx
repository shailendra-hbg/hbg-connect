"use client";

/* Survey page chrome: the title follows the sub-page; Details gets Clone / Change Status / Edit Configuration,
   the sub-pages (opened from the sidebar and the row menu) get Back to Details. */

import { usePathname } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { ProfileHero } from "@/components/profile-hero";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { ChangeStatusMenu } from "../survey-row-actions";

const PAGES: Record<string, string> = {
  edit: "Survey Configuration", targeting: "Targeting & Qualifications", quotas: "Quota Management",
  suppliers: "Supplier Eligibility", performance: "Survey Performance", activity: "Survey Activity",
};

export function SurveyHeader({ id, code, name, status, meta, moves, canWrite }: {
  id: number; code: string; name: string; status: React.ReactNode; meta: React.ReactNode[]; moves: string[]; canWrite: boolean;
}) {
  const sub = usePathname().split("/")[3] ?? "";
  const title = PAGES[sub];
  const base = `/surveys/${id}`;
  return (
    <>
      <PageHeader title={title ?? "Survey Details"} card={false}
        crumbs={[{ label: "Surveys", href: "/surveys" }, ...(title ? [{ label: code, href: base }, { label: title }] : [{ label: code }])]} />
      <ProfileHero name={name} status={status} meta={meta} actions={title ? (
        <ButtonLink href={base} variant="light" size="sm"><Icon name="fas fa-arrow-left" className="mr-1" />Back to Details</ButtonLink>
      ) : <>
        <ButtonLink href="/surveys" variant="light" size="sm"><Icon name="fas fa-arrow-left" className="mr-1" />Back to Surveys</ButtonLink>
        {canWrite && <>
          <ButtonLink href={`/surveys/new?mode=clone&from=${id}`} variant="light" size="sm"><Icon name="far fa-copy" className="mr-1" />Clone</ButtonLink>
          <ChangeStatusMenu id={id} code={code} name={name} moves={moves} />
          <ButtonLink href={`${base}/edit`} size="sm"><Icon name="fas fa-cog" className="mr-1" />Edit Configuration</ButtonLink>
        </>}
      </>} />
    </>
  );
}
