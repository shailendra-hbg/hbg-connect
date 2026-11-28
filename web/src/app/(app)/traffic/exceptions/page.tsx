import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { EXCEPTION_HELP, EXCEPTION_TYPES, EXC_PAGE, loadExceptions } from "@/lib/traffic";
import { PageHeader } from "@/components/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { Pagination } from "@/components/pagination";
import { Icon } from "@/components/ui/icon";
import { ExceptionTable } from "./exception-table";

export const metadata: Metadata = { title: "Operational Exceptions" };
const qs = (sp: Record<string, string | undefined>, over: Record<string, string | undefined> = {}) =>
  new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1])).toString();
const ICON: Record<string, string> = { "Stuck session": "fas fa-hourglass-half", "Missing status": "fas fa-question-circle", "Invalid redirect": "fas fa-unlink", "Unresolved transaction": "fas fa-paper-plane" };
const age = (d: string) => { const h = (Date.now() - Date.parse(d)) / 3600_000; return h < 1 ? `${Math.max(1, Math.round(h * 60))} min` : h < 48 ? `${Math.round(h)} h` : `${Math.round(h / 24)} days`; };

/* PRD 11.13 Operational Exceptions: stuck sessions, missing statuses, invalid redirects and unresolved transactions */
export default async function OperationalExceptions({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("routing");
  const sp = flat(await searchParams);
  const d = await loadExceptions(sp);
  const filtered = !!(sp.q || sp.type || sp.supplier || sp.client);

  return (
    <>
      <PageHeader title="Operational Exceptions" crumbs={[{ label: "Traffic & Operations" }, { label: "Operational Exceptions" }]}
        description="Transactions that need someone to act: respondents stuck in a survey, statuses HBG could not map, and redirects or postbacks that did not reach the supplier. Times are UTC." />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {d.summary.map((s) => (
          <Link key={s.type} href={`/traffic/exceptions?${qs(sp, { type: sp.type === s.type ? undefined : s.type, page: undefined })}`} scroll={false}
            className={`rounded-xl border bg-white p-4 transition-colors hover:border-primary ${sp.type === s.type ? "border-primary" : "border-[#e6ebf2]"}`}>
            <div className="flex items-start justify-between"><span className="text-xs font-semibold text-[#7b8497]">{s.type}</span><Icon name={`${ICON[s.type]} ${s.open ? "text-[#d9534f]" : "text-[#adb5bd]"}`} /></div>
            <div className={`mt-1 text-2xl font-semibold ${s.open ? "text-[#d9534f]" : "text-primary"}`}>{s.open}<span className="ml-1 text-xs font-normal text-[#8d95a7]">open</span></div>
            <div className="mt-1 text-[11px] text-[#8d95a7]">{s.open ? `oldest ${age(s.oldest)} • ` : ""}{s.resolved7} resolved in 7 days</div>
            <div className="mt-1 text-[11px] text-[#4b5468]">{EXCEPTION_HELP[s.type]}</div>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader title="Exceptions" description={`${d.total} ${d.state === "all" ? "" : d.state} exception${d.total === 1 ? "" : "s"}${sp.type ? `: ${sp.type}` : ""}`} icon={<Icon name="fas fa-exclamation-triangle" />}
          actions={<div className="inline-flex overflow-hidden rounded-[7px] border border-[#dce3eb]">
            {([["open", "Open"], ["resolved", "Resolved"], ["all", "All"]] as const).map(([v, l]) => <Link key={v} href={`/traffic/exceptions?${qs(sp, { state: v === "open" ? undefined : v, page: undefined })}`} scroll={false}
              className={`px-3 py-1.5 text-xs font-semibold ${d.state === v ? "bg-primary text-white" : "text-[#657087] hover:text-primary"}`}>{l}</Link>)}
          </div>} />
        <FilterBar search="Transaction, session or respondent ID..." filters={[
          { name: "type", label: "Type", placeholder: "All Types", options: EXCEPTION_TYPES.map((t) => ({ value: t, label: t })) },
          { name: "supplier", label: "Supplier", placeholder: "All Suppliers", options: d.opts.suppliers },
          { name: "client", label: "Client", placeholder: "All Clients", options: d.opts.clients },
        ]} />
        <ExceptionTable key={qs(sp)} rows={d.rows} canAct={canDo(user.permissions, "Routing.Edit")}
          empty={filtered ? "No exceptions match the selected filters." : d.state === "open" ? "Nothing needs attention. Every transaction reached a final status and the supplier." : "No exceptions."} />
        <Pagination page={d.page} pageSize={EXC_PAGE} total={d.total} searchParams={sp} entity="exceptions" />
      </Card>
    </>
  );
}
