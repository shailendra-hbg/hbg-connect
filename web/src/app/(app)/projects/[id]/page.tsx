import Link from "next/link";
import { aliasedTable, and, count, desc, eq, inArray, or, sql, sum } from "drizzle-orm";
import { db, auditLogs, clients, projects, supplierPerformanceDaily as spd, surveySuppliers, surveys, users } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { cn, fmt } from "@/lib/utils";
import { deliveryOf } from "@/lib/delivery";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { StatusBadge, TypeBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { StatCard, StatGrid } from "@/components/stat-card";
import { DetailList } from "@/components/detail-list";
import { Progress } from "@/components/data-table";
import { RowMenu } from "@/components/row-menu";
import { PagedTable } from "@/components/client-pagination";
import { ActivityList, type ActivityItem } from "@/components/activity-list";

const DAY = 86400000;
const list = (s: string | null | undefined) => (s ?? "").split(/\s*,\s*/).filter(Boolean);
const pct = (n: number, d: number) => (d ? (n / d) * 100 : null);
const OWNER_TONE = ["bg-purple-soft text-purple", "bg-[#edf5ff] text-[#1677ff]", "bg-[#e9f8f1] text-[#18a660]", "bg-[#fff4df] text-[#e09a13]", "bg-purple-soft text-purple"];
const ACTION_ICON: Record<string, [string, ActivityItem["tone"]]> = {
  created: ["fas fa-plus", "green"], status_changed: ["fas fa-toggle-on", "orange"], updated: ["fas fa-pen", "blue"], viewed_credentials: ["fas fa-key", "purple"],
};

function Section({ icon, tone, title, description, actions, className, children }: {
  icon: string; tone?: "green" | "purple" | "orange"; title: string; description: string; actions?: React.ReactNode; className?: string; children: React.ReactNode;
}) {
  return (
    <Card className={cn("mb-[15px]", className)}>
      <CardHeader icon={<Icon name={icon} />} iconTone={tone} title={title} description={description} actions={actions} />
      {children}
    </Card>
  );
}

export default async function ProjectOverview({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("projects");
  const id = Number((await params).id);
  const acct = aliasedTable(users, "acct"), sup = aliasedTable(users, "sup"), api = aliasedTable(users, "api"), qual = aliasedTable(users, "qual");
  const [[row], svs] = await Promise.all([
    db.select({ p: projects, client: clients.name, clientCode: clients.code, manager: users.name, account: acct.name, supply: sup.name, api: api.name, quality: qual.name })
      .from(projects).innerJoin(clients, eq(projects.clientId, clients.id)).leftJoin(users, eq(projects.managerId, users.id))
      .leftJoin(acct, eq(projects.accountOwnerId, acct.id)).leftJoin(sup, eq(projects.supplyOwnerId, sup.id))
      .leftJoin(api, eq(projects.apiOwnerId, api.id)).leftJoin(qual, eq(projects.qualityOwnerId, qual.id)).where(eq(projects.id, id)),
    db.select().from(surveys).where(eq(surveys.projectId, id)).orderBy(desc(surveys.createdAt)),
  ]);
  const p = row.p;
  const ids = svs.length ? svs.map((s) => s.id) : [-1];
  const [alloc, perf, audits] = await Promise.all([
    db.select({ surveyId: surveySuppliers.surveyId, n: count(), cost: sql<number>`sum(${surveySuppliers.completes} * ${surveySuppliers.cpi})`.mapWith(Number) })
      .from(surveySuppliers).where(inArray(surveySuppliers.surveyId, ids)).groupBy(surveySuppliers.surveyId),
    db.select({ surveyId: spd.surveyId, completes: sum(spd.completes).mapWith(Number), terminates: sum(spd.terminates).mapWith(Number) })
      .from(spd).where(inArray(spd.surveyId, ids)).groupBy(spd.surveyId),
    db.select({ a: auditLogs, by: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id))
      .where(or(and(eq(auditLogs.entityType, "project"), eq(auditLogs.entityId, id)), and(eq(auditLogs.entityType, "survey"), inArray(auditLogs.entityId, ids))))
      .orderBy(desc(auditLogs.createdAt)).limit(50),
  ]);

  /* delivery and commercials */
  const completes = svs.reduce((s, x) => s + x.completes, 0);
  const d = deliveryOf(completes, p.requiredCompletes, p.endDate);
  const deliveredPct = pct(completes, p.requiredCompletes) ?? 0;
  const daysLeft = p.endDate ? Math.max(0, Math.ceil((p.endDate.getTime() - Date.now()) / DAY)) : null;
  const revenue = svs.reduce((s, x) => s + x.completes * x.cpi, 0);
  const cost = alloc.reduce((s, a) => s + a.cost, 0);
  const margin = pct(revenue - cost, revenue);
  const money = (v: number) => fmt.moneyCompact(v, p.currency);
  const obs = new Map(perf.map((x) => [x.surveyId, pct(x.completes, x.completes + x.terminates)]));
  const obsAll = perf.reduce((a, x) => ({ c: a.c + x.completes, t: a.t + x.terminates }), { c: 0, t: 0 });
  const live = svs.filter((s) => s.status === "live").length;
  const created = audits.find(({ a }) => a.entityType === "project" && a.action === "created");
  const last = audits[0];
  const canWrite = hasPermission(user.permissions, "projects", "write");

  const activity: ActivityItem[] = audits.slice(0, 4).map(({ a, by }) => {
    const [icon, tone] = ACTION_ICON[a.action] ?? ["fas fa-history", "blue"];
    return { icon, tone, title: `${a.summary.charAt(0).toUpperCase()}${a.summary.slice(1)}`, time: `${by ?? "System"} • ${fmt.dateTime(a.createdAt)}` };
  });

  return (
    <>
      <StatGrid at="xl">
        <StatCard label="Required Completes" value={fmt.num(p.requiredCompletes)} hint={`Across ${svs.length} ${svs.length === 1 ? "survey" : "surveys"}`} hintTone="plain" icon={<Icon name="fas fa-bullseye" />} />
        <StatCard label="Completes" value={fmt.num(completes)} hint={`${fmt.pct(deliveredPct)} delivered`} tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Active Surveys" value={live} hint={`${svs.length} surveys total`} hintTone="plain" tone="purple" icon={<Icon name="fas fa-poll" />} />
        <StatCard label="Gross Margin" value={fmt.pct(margin)} hint={`${money(revenue - cost)} contribution`} hintTone="yellow" tone="warning" icon={<Icon name="fas fa-chart-line" />} />
      </StatGrid>

      <div className="grid grid-cols-1 gap-x-[15px] xl:grid-cols-12">
        <div className="xl:col-span-7">
          <Section icon="fas fa-briefcase" title="Project Information" description="Core project identity and lifecycle details">
            <CardBody>
              <DetailList items={[
                ["HBG Project ID", p.code], ["External Project ID", p.externalRef ?? "—"],
                ["Client", <Link key="c" href={`/clients/${p.clientId}`} className="text-primary hover:text-gold">{row.client}</Link>], ["Project Type", p.projectType ?? "—"],
                ["Status", <StatusBadge key="s" value={p.status} />], ["Created Source", p.source === "api" ? "API" : "Manual"],
                ["Start Date", fmt.date(p.startDate)], ["End Date", fmt.date(p.endDate)],
              ]} />
              <div className="mt-4 text-xs font-semibold text-[#8d95a7]">Description</div>
              <p className="mt-1 text-[13px] leading-[1.6] text-[#495057]">{p.description || "—"}</p>
            </CardBody>
          </Section>
          <Section icon="fas fa-globe-americas" tone="green" title="Markets & Requirements" description="Geography and high-level research specifications">
            <CardBody className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div><div className="mb-1.5 text-xs font-semibold text-[#8d95a7]">Countries</div><div className="flex flex-wrap gap-1">{list(p.country).map((c) => <TypeBadge key={c}>{c}</TypeBadge>)}</div></div>
              <div><div className="mb-1.5 text-xs font-semibold text-[#8d95a7]">Languages</div><div className="flex flex-wrap gap-1">{list(p.language).map((l) => <TypeBadge key={l}>{l}</TypeBadge>)}</div></div>
              <div className="grid grid-cols-3 gap-3 sm:col-span-2">
                {([["Expected IR", p.expectedIr == null ? "—" : fmt.pct(p.expectedIr)], ["Observed IR", fmt.pct(pct(obsAll.c, obsAll.c + obsAll.t))], ["Expected LOI", p.expectedLoi == null ? "—" : `${p.expectedLoi.toFixed(1)} min`]] as const).map(([l, v]) => (
                  <div key={l} className="rounded-[7px] border border-[#edf0f4] bg-[#fafcfe] p-2.5 text-center">
                    <div className="text-[9px] text-[#969eae]">{l}</div><div className="text-[15px] font-bold text-primary">{v}</div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Section>
        </div>

        <div className="xl:col-span-5">
          <Section icon="fas fa-tasks" tone="green" title="Delivery Status" description="Current project progress">
            <CardBody>
              <div className="flex items-center gap-4">
                <div className="relative grid size-[105px] flex-none place-items-center rounded-full" style={{ background: `conic-gradient(#19a963 ${Math.min(100, deliveredPct) * 3.6}deg, #eef1f5 0)` }}>
                  <div className="grid size-[85px] place-items-center rounded-full bg-white text-center">
                    <div><div className="text-[18px] font-bold text-primary">{fmt.pct(deliveredPct)}</div><div className="text-[9px] text-[#8d95a7]">Project delivery</div></div>
                  </div>
                </div>
                <div className="flex-1">
                  <StatusBadge value={d.label} tone={d.tone === "danger" ? "danger" : d.tone === "success" ? "success" : "neutral"} />
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    {([[fmt.num(completes), "Completed"], [fmt.num(Math.max(0, p.requiredCompletes - completes)), "Remaining"], [daysLeft == null ? "—" : String(daysLeft), "Days Left"]] as const).map(([v, l]) => (
                      <div key={l}><div className="text-[15px] font-bold text-primary">{v}</div><div className="text-[10px] text-[#8d95a7]">{l}</div></div>
                    ))}
                  </div>
                </div>
              </div>
            </CardBody>
          </Section>
          <Section icon="fas fa-users" tone="purple" title="Team & Ownership" description="Assigned project stakeholders">
            <CardBody className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {([[row.manager, "Project Manager"], [row.account, "Account Owner"], [row.supply, "Supply Owner"], [row.api, "API Owner"], [row.quality, "Quality Owner"]] as const).map(([name, role], i) => (
                <div key={role} className="flex items-center gap-2.5">
                  <span className={cn("flex size-[34px] flex-none items-center justify-center rounded-lg text-xs", OWNER_TONE[i])}><Icon name="fas fa-user" /></span>
                  <div><div className="text-xs font-semibold text-primary">{name ?? "Not assigned"}</div><div className="text-[10px] text-[#8d95a7]">{role}</div></div>
                </div>
              ))}
            </CardBody>
          </Section>
        </div>
      </div>

      <Section icon="fas fa-poll" title="Project Surveys" description="Surveys contained within this project"
        actions={canWrite && <ButtonLink href={`/projects/${id}/surveys?add=1`} variant="light" size="sm"><Icon name="fas fa-plus" /> Add Survey</ButtonLink>}>
        <PagedTable colSpan={11} entity="surveys" empty="No surveys have been added to this project yet."
          head={<thead><tr>{["Survey", "Country", "CPI", "Expected IR", "Observed IR", "LOI", "Required", "Completes", "Delivery", "Suppliers", "Action"].map((h) => <th key={h}>{h}</th>)}</tr></thead>}
          rows={svs.map((s) => {
            const del = pct(s.completes, s.requiredCompletes) ?? 0;
            const o = obs.get(s.id);
            return (
              <tr key={s.id}>
                <td>
                  <Link href={`/surveys/${s.id}`} className="font-semibold text-primary hover:text-gold">{s.name}</Link>
                  <div className="text-[10px] text-[#8d95a7]">{s.code}{s.status !== "live" && <> <StatusBadge value={s.status} /></>}</div>
                </td>
                <td>{s.country}</td>
                <td>{fmt.money(s.cpi, p.currency)}</td>
                <td>{fmt.pct(s.ir)}</td>
                <td className={o != null && o >= s.ir ? "font-medium !text-[#17815b]" : ""}>{o == null ? "—" : fmt.pct(o)}</td>
                <td>{s.loi.toFixed(1)} min</td>
                <td>{fmt.num(s.requiredCompletes)}</td>
                <td>{fmt.num(s.completes)}</td>
                <td className="min-w-[110px]"><div className="mb-1 text-xs">{fmt.pct(del)}</div><Progress value={del} tone="success" /></td>
                <td>{alloc.find((a) => a.surveyId === s.id)?.n ?? 0}</td>
                <td><RowMenu items={[
                  { label: "View Survey", icon: "far fa-eye", href: `/surveys/${s.id}` },
                  { label: "Survey Configuration", icon: "fas fa-cog", href: `/surveys/${s.id}/edit` },
                  { label: "Supplier Allocation", icon: "fas fa-random", href: `/projects/${id}/allocation` },
                ]} /></td>
              </tr>
            );
          })} />
      </Section>

      <div className="grid grid-cols-1 gap-x-[15px] lg:grid-cols-2">
        <Section icon="fas fa-dollar-sign" tone="orange" title="Commercial Overview" description="Current project financial performance">
          <CardBody>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {([["Revenue", money(revenue), "Estimated / accrued", ""], ["Supplier Cost", money(cost), "Current payable estimate", ""], ["Gross Margin", money(revenue - cost), fmt.pct(margin), "!text-[#17815b]"]] as const).map(([l, v, sub, tone]) => (
                <div key={l} className="rounded-lg border border-[#e3e8ee] bg-[#f8fafc] px-3.5 py-[13px]">
                  <div className="text-[10px] font-semibold text-[#8d95a7]">{l}</div>
                  <div className={cn("text-[17px] font-bold text-primary", tone)}>{v}</div>
                  <div className="text-[10px] text-[#8d95a7]">{sub}</div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-[1.6] text-[#777e87]"><Icon name="fas fa-info-circle" className="mr-1.5 text-[#18a660]" />Project financial values summarize underlying survey and transaction-level commercial records. Final values remain subject to reconciliation.</p>
          </CardBody>
        </Section>
        <Section icon="fas fa-history" tone="purple" title="Recent Activity" description="Latest project-level changes"
          actions={<Link href={`/surveys/activity`} className="text-xs text-primary hover:text-gold">View All</Link>}>
          <CardBody className="py-1"><ActivityList items={activity} empty="No project activity yet." /></CardBody>
        </Section>
      </div>

      <Section icon="fas fa-info" tone="green" title="System Information" description="Project record metadata and synchronization">
        <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {([
            ["Created", `${fmt.date(p.createdAt)} • ${p.createdAt.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}`],
            ["Created By", p.source === "api" ? "Client API" : created?.by ?? "—"],
            ["Last Modified", fmt.dateTime(last && last.a.createdAt > p.updatedAt ? last.a.createdAt : p.updatedAt)],
            ["Last Synced", p.source === "api" ? fmt.ago(p.updatedAt) : "Not synchronized (manual project)"],
          ] as const).map(([l, v]) => (
            <div key={l}><div className="text-[10px] font-semibold uppercase tracking-[.4px] text-[#8d95a7]">{l}</div><div className="mt-1 text-[13px] font-semibold text-primary">{v}</div></div>
          ))}
        </CardBody>
      </Section>
    </>
  );
}
