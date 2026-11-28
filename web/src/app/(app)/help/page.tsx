import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { flat, type SP } from "@/lib/query";
import { loadHelp } from "@/lib/help";
import { ARTICLES, CATEGORIES, RELEASES } from "@/config/help";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { ContactsCard, FaqCard, HelpProvider, KnowledgeHub, RaiseButton, ReleasesCard, StatusCard, TicketsCard } from "./help-ui";

export const metadata: Metadata = { title: "Help & Support" };
const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/* help-support.php: Help & Support */
export default async function HelpSupport({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requireUser();
  const sp = flat(await searchParams);
  const d = await loadHelp(user.id);
  const open = d.tickets.filter((t) => t.mine && t.status !== "Resolved"), waiting = open.filter((t) => t.status === "Waiting on you").length;
  const issues = d.components.filter((c) => c.state === "Degraded" || c.state === "Outage").length, disabled = d.components.filter((c) => c.state === "Disabled").length;
  const d14 = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10);
  const checked = new Date(Date.now() + 330 * 60_000).toISOString().slice(11, 16);

  return (
    <HelpProvider data={d} initial={{ article: sp.article, ticket: sp.ticket, raise: sp.new === "1" }}>
      <PageHeader title="Help & Support" crumbs={[{ label: "Help & Support" }]}
        description="Guides, runbooks and dictionaries, the platform status, who to contact, and your support tickets."
        actions={<div className="flex gap-2"><ButtonLink href="#status" variant="light" size="sm"><Icon name="fas fa-heartbeat" className="mr-1" />Platform Status</ButtonLink><RaiseButton /></div>} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Open Tickets" value={open.length} hint={waiting ? `${waiting} ticket${waiting === 1 ? "" : "s"} waiting on you` : "Nothing waiting on you"} hintTone={waiting ? "red" : "plain"} tone="info" icon={<Icon name="fas fa-ticket-alt" />} />
        <StatCard label="Platform Status" value={issues ? `${issues} issue${issues === 1 ? "" : "s"}` : "All good"} hint={`${d.components.length - issues - disabled} of ${d.components.length} components operational`} hintTone={issues ? "red" : "plain"} tone={issues ? "warning" : "success"} icon={<Icon name="fas fa-heartbeat" />} />
        <StatCard label="Help Articles" value={ARTICLES.length} hint={`${CATEGORIES.length} categories • ${ARTICLES.filter((a) => a.updated >= d14).length} updated in the last 14 days`} hintTone="plain" tone="success" icon={<Icon name="fas fa-book-open" />} />
        <StatCard label="Latest Release" value={RELEASES[0][0]} hint={`Released ${day(RELEASES[0][1])}`} hintTone="plain" tone="warning" icon={<Icon name="fas fa-rocket" />} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <div><KnowledgeHub q0={sp.q ?? ""} /><FaqCard /></div>
        <div><StatusCard components={d.components} incidents={d.incidents} checked={checked} /><ContactsCard /><ReleasesCard /></div>
      </div>
      <TicketsCard tickets={d.tickets} />
    </HelpProvider>
  );
}
