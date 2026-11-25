import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, desc, eq, gte } from "drizzle-orm";
import { db, auditLogs, clients, integrations, projects, supplierPerformanceDaily as spd, surveyQualifications, surveyQuotas, surveySuppliers, surveys, suppliers, users } from "@/db";
import { requirePermission } from "@/lib/auth";
import { fmt, cn } from "@/lib/utils";
import { quotaState } from "@/lib/survey-readiness";
import { summarize } from "@/lib/supplier-performance";
import { PRIORITY_LABEL, devicesOf } from "@/config/options";
import { REDIRECT_OUTCOMES, SURVEY_COUNTRIES } from "@/config/survey-create";
import { Card, CardBody } from "@/components/ui/card";
import { StatCard, StatGrid } from "@/components/stat-card";
import { Table } from "@/components/ui/table";
import { Pill, StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { ActivityPanel, CopyField, DailyTrend, DetailTabs, type ActivityEntry } from "./details-view";

export const metadata: Metadata = { title: "Survey Details" };

const DAY = 86400000;
const pct = (n: number, d: number, digits = 1) => (d ? fmt.pct((n / d) * 100, digits) : "—");
const dmy = (d: Date | null) => (d ? d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—");
const POS = "font-medium !text-[#17815b]";

function Item({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("rounded-lg border border-[#edf0f4] bg-[#fafcfe] p-2.5", wide && "md:col-span-2")}>
      <div className="text-[10px] uppercase tracking-wide text-[#969eae]">{label}</div>
      <div className="mt-0.5 break-words text-xs font-medium text-heading">{children}</div>
    </div>
  );
}
function Section({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return <div className={className}><h3 className="mb-2 text-[13px] font-semibold text-primary">{title}</h3>{children}</div>;
}
function TabHead({ title, text, href, icon, label }: { title: string; text: string; href?: string; icon: string; label?: string }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <div><h3 className="text-[14px] font-semibold text-primary">{title}</h3><p className="text-[11px] text-[#969daf]">{text}</p></div>
      {href && <ButtonLink href={href} variant="light" size="sm"><Icon name={icon} className="mr-1" />{label}</ButtonLink>}
    </div>
  );
}

/* audit_logs → the Activity & Version History filters */
function categoryOf(a: { action: string; summary: string }): ActivityEntry["type"] {
  if (a.action === "status_changed") return "status";
  if (/\bcpi\b|pric/i.test(a.summary)) return "pricing";
  if (/\bapi\b|sync|ingest/i.test(a.summary)) return "api";
  return "config";
}

export default async function SurveyDetails({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("surveys");
  const id = Number((await params).id);
  const since = new Date(new Date().setHours(0, 0, 0, 0) - 13 * DAY);
  const [[row], quals, quotas, allocs, daily, history] = await Promise.all([
    db.select({ s: surveys, client: clients.name, project: projects.name, projectCode: projects.code, integration: integrations.name }).from(surveys)
      .innerJoin(clients, eq(surveys.clientId, clients.id)).innerJoin(projects, eq(surveys.projectId, projects.id)).leftJoin(integrations, eq(surveys.integrationId, integrations.id)).where(eq(surveys.id, id)),
    db.select().from(surveyQualifications).where(eq(surveyQualifications.surveyId, id)).orderBy(asc(surveyQualifications.id)),
    db.select().from(surveyQuotas).where(eq(surveyQuotas.surveyId, id)).orderBy(asc(surveyQuotas.id)),
    db.select({ a: surveySuppliers, name: suppliers.name, code: suppliers.code }).from(surveySuppliers).innerJoin(suppliers, eq(surveySuppliers.supplierId, suppliers.id))
      .where(eq(surveySuppliers.surveyId, id)).orderBy(asc(surveySuppliers.priority), desc(surveySuppliers.allocationPct)),
    db.select({ day: spd.day, traffic: spd.traffic, starts: spd.starts, qualified: spd.qualified, completes: spd.completes, terminates: spd.terminates, quotaFull: spd.quotaFull,
      securityTerms: spd.securityTerms, fraud: spd.fraud, duplicates: spd.duplicates, rejected: spd.rejected, loiMinutes: spd.loiMinutes, cost: spd.cost, revenue: spd.revenue })
      .from(spd).where(and(eq(spd.surveyId, id), gte(spd.day, since))),
    db.select({ a: auditLogs, by: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id))
      .where(and(eq(auditLogs.entityType, "survey"), eq(auditLogs.entityId, id))).orderBy(desc(auditLogs.createdAt), desc(auditLogs.id)),
  ]);
  const s = row.s;

  /* delivery: the allocations' starts (entrants) and completes; revenue at the client CPI */
  const starts = allocs.reduce((t, r) => t + r.a.entrants, 0);
  const cost = allocs.reduce((t, r) => t + r.a.completes * r.a.cpi, 0);
  const revenue = s.completes * s.cpi;
  const margin = revenue - cost;
  const delivered = s.requiredCompletes ? Math.min(100, Math.round((s.completes / s.requiredCompletes) * 100)) : 0;

  /* field window */
  const today = new Date(new Date().setHours(0, 0, 0, 0)).getTime();
  const toStart = s.startDate ? Math.ceil((s.startDate.getTime() - today) / DAY) : null;
  const left = s.endDate ? Math.ceil((s.endDate.getTime() - today) / DAY) : null;
  const fieldWindow = toStart != null && toStart > 0 ? { value: `${toStart} days`, hint: `until field start on ${dmy(s.startDate)}`, warn: false }
    : left != null && left >= 0 ? { value: `${left} days left`, hint: `ends ${dmy(s.endDate)}`, warn: left <= 5 }
    : left != null ? { value: "Ended", hint: `${dmy(s.startDate)} – ${dmy(s.endDate)}`, warn: false } : { value: "—", hint: "No field dates set", warn: false };

  /* performance: last 14 days of logged outcomes */
  const perf = summarize(daily.map((d) => ({ ...d, expectedIr: s.ir, expectedLoi: s.loi })));
  const trend = Array.from({ length: 14 }, (_, i) => {
    const day = new Date(since.getTime() + i * DAY);
    const rows = daily.filter((d) => new Date(d.day).toDateString() === day.toDateString());
    return { label: day.toLocaleDateString("en-GB", { day: "numeric", month: "short" }), starts: rows.reduce((t, r) => t + r.starts, 0), completes: rows.reduce((t, r) => t + r.completes, 0) };
  });
  const outcomes = [["Complete", perf.completes], ["Terminate", perf.terminates], ["Quota Full", perf.quotaFull], ["Quality Term", perf.securityTerms], ["Dropout", perf.dropouts]] as const;

  /* record */
  const created = history.findLast((h) => h.a.action === "created");
  const modified = history[0];
  const version = s.configVersion;
  const country = SURVEY_COUNTRIES.find((c) => c.code === s.country)?.name ?? s.country;
  const activity: ActivityEntry[] = history.filter((h) => h.a.action !== "viewed").map((h) => ({
    id: h.a.id, type: categoryOf(h.a), title: h.a.summary.charAt(0).toUpperCase() + h.a.summary.slice(1), by: h.by ?? "System", at: h.a.createdAt.toISOString(),
    previous: h.a.previousValue, next: h.a.newValue,
  }));

  return (
    <>
      <StatGrid>
        <StatCard label="Completes" value={fmt.num(s.completes)} icon={<Icon name="fas fa-check-double" />}
          hint={<>of {fmt.num(s.requiredCompletes)} required ({delivered}%)<div className="mt-1.5 h-1.5 rounded-full bg-[#eef1f5]"><div className={cn("h-full rounded-full", delivered >= 90 ? "bg-[#e3b10e]" : "bg-[#19b66a]")} style={{ width: `${delivered}%` }} /></div></>} hintTone="plain" />
        <StatCard label="Conversion" value={pct(s.completes, starts)} hint={`${fmt.num(starts)} starts · bid IR ${s.ir}%`} hintTone="plain" tone="success" icon={<Icon name="fas fa-random" />} />
        <StatCard label="Margin" value={fmt.money(margin)} hint={revenue ? `${pct(margin, revenue)} of ${fmt.money(revenue)} revenue` : "No completes yet"} hintTone={revenue && margin > 0 ? "green" : "plain"} tone="warning" icon={<Icon name="fas fa-dollar-sign" />} />
        <StatCard label="Field Window" value={fieldWindow.value} hint={fieldWindow.hint} hintTone={fieldWindow.warn ? "red" : "plain"} tone="danger" icon={<Icon name="far fa-calendar-alt" />} />
      </StatGrid>

      <Card className="mb-[15px]">
        <DetailTabs tabs={[
          { key: "overview", label: "Overview", content: (
            <CardBody className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <Section title="Survey Details">
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  <Item label="HBG Survey ID">{s.code}</Item>
                  <Item label="External Client Survey ID">{s.externalRef ?? "—"}</Item>
                  <Item label="Client"><Link href={`/clients/${s.clientId}`} className="text-primary hover:text-gold">{row.client}</Link></Item>
                  <Item label="Project"><Link href={`/projects/${s.projectId}`} className="text-primary hover:text-gold">{row.projectCode} · {row.project}</Link></Item>
                  <Item label="Country">{country} ({s.country})</Item>
                  <Item label="Language">{s.language}</Item>
                  <Item label="Start Date">{dmy(s.startDate)}</Item>
                  <Item label="End Date">{dmy(s.endDate)}</Item>
                  <Item label="Status"><StatusBadge value={s.status} /></Item>
                </div>
              </Section>
              <Section title="Specifications">
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  <Item label="Client CPI">{fmt.money(s.cpi, s.currency)} {s.currency}</Item>
                  <Item label="Expected LOI">{s.loi} min</Item>
                  <Item label="Expected IR">{s.ir}%</Item>
                  <Item label="Required Completes">{fmt.num(s.requiredCompletes)}</Item>
                  <Item label="Device Requirements">{devicesOf(s.device).join(", ") || "—"}</Item>
                  <Item label="Target Audience" wide>{s.targetAudience ?? "—"}</Item>
                </div>
              </Section>
              <Section title="Survey URLs">
                <div className="space-y-2">
                  <CopyField label="Live URL" value={s.surveyUrl ?? ""} />
                  <CopyField label="Test URL" value={s.testUrl ?? ""} />
                  <p className="text-[11px] text-[#8d95a7]">Entry parameters: <code className="rounded bg-[#f4f6f9] px-1">{s.entryParams ?? `${s.entryParam}=[RID]`}</code></p>
                </div>
              </Section>
              <Section title="HBG Redirect Endpoints">
                <div className="space-y-2">
                  {REDIRECT_OUTCOMES.map(([label, slug]) => <CopyField key={slug} label={label} path={`/r/${slug}?sid=${s.code}&rid=[RID]`} />)}
                </div>
              </Section>
              <Section title="Record" className="xl:col-span-2">
                <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
                  <Item label="Source">{s.source === "api" ? `API${row.integration ? ` · ${row.integration}` : ""}` : "Manual"}</Item>
                  <Item label="Last Synced">{s.source === "api" && s.lastSyncedAt ? fmt.dateTime(s.lastSyncedAt) : "—"}</Item>
                  <Item label="Created">{dmy(s.createdAt)}{created ? ` by ${created.by ?? "System"}` : ""}</Item>
                  <Item label="Last Modified">{modified ? `${fmt.dateTime(modified.a.createdAt)} by ${modified.by ?? "System"}` : fmt.dateTime(s.updatedAt)}</Item>
                  <Item label="Configuration Version">v{version}</Item>
                </div>
              </Section>
            </CardBody>
          ) },
          { key: "targeting", label: "Targeting & Qualifications", count: quals.length, content: (
            <CardBody>
              <TabHead title="Survey Qualifications" text="Screening conditions mapped to the HBG qualification master" href={`/surveys/${id}/targeting`} icon="fas fa-bullseye" label="Manage Targeting" />
              <Table>
                <thead><tr>{["Qualification", "Code", "Operator", "Allowed Values", "Required", "Source"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {quals.length === 0 ? <tr><td colSpan={6} className="text-center">No qualifications configured</td></tr> : quals.map((q) => (
                    <tr key={q.id}>
                      <td className="font-semibold text-primary">{q.question}</td>
                      <td className="font-mono text-[11px]">{q.code ?? "—"}</td>
                      <td>{{ Between: "Between", In: "Is any of", "Not In": "Is none of" }[q.conditionOp] ?? q.conditionOp}</td>
                      <td className="whitespace-normal">{q.answers}</td>
                      <td>{q.isRequired ? "Yes" : "No"}</td>
                      <td><Pill tone={q.source === "Client API" ? "purple" : "light"}>{q.source}</Pill></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </CardBody>
          ) },
          { key: "quotas", label: "Quotas", count: quotas.length, content: (
            <CardBody>
              <TabHead title="Quotas" text="Targets, current counts and remaining completes per segment" href={`/surveys/${id}/quotas`} icon="fas fa-chart-pie" label="Manage Quotas" />
              <Table>
                <thead><tr>{["Quota", "Type", "Target", "Current", "Remaining", "Fill", "Hard / Soft", "Status"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {quotas.length === 0 ? <tr><td colSpan={8} className="text-center">No quotas configured</td></tr> : quotas.map((q) => {
                    const st = quotaState(q);
                    const fill = q.target ? Math.min(100, (q.achieved / q.target) * 100) : 0;
                    return (
                      <tr key={q.id}>
                        <td><span className="font-semibold text-primary">{q.name}</span><div className="text-[10px] text-[#8d95a7]">{q.criteria}</div></td>
                        <td>{q.quotaType}</td>
                        <td>{fmt.num(q.target)}</td>
                        <td>{fmt.num(q.achieved)}</td>
                        <td>{fmt.num(Math.max(q.target - q.achieved, 0))}</td>
                        <td className="min-w-28"><div className="flex items-center gap-2"><div className="h-1.5 flex-1 rounded-full bg-[#eef1f5]"><div className={cn("h-full rounded-full", fill >= 90 ? "bg-[#e3b10e]" : "bg-[#19b66a]")} style={{ width: `${fill}%` }} /></div><span className="text-[11px]">{fill.toFixed(0)}%</span></div></td>
                        <td>{q.enforcement === "soft" ? "Soft" : "Hard"}</td>
                        <td><StatusBadge value={q.status} label={st.label} tone={st.tone} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </CardBody>
          ) },
          { key: "suppliers", label: "Suppliers", count: allocs.length, content: (
            <CardBody>
              <TabHead title="Supplier Allocation" text="Only these suppliers can see and send traffic to this survey" href={`/surveys/${id}/suppliers`} icon="fas fa-user-check" label="Manage Suppliers" />
              <Table>
                <thead><tr>{["Supplier", "Status", "Supplier CPI", "Allocation", "Traffic Cap", "Daily Cap", "Priority", "Starts", "Completes", "Conversion", "Cost", "Margin"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {allocs.length === 0 ? <tr><td colSpan={12} className="text-center">No suppliers allocated</td></tr> : allocs.map(({ a, name, code }) => {
                    const c = a.completes * a.cpi, r = a.completes * s.cpi;
                    return (
                      <tr key={a.id}>
                        <td><span className="font-semibold text-primary">{name}</span><div className="text-[10px] text-[#8d95a7]">{code}</div></td>
                        <td><StatusBadge value={a.status} /></td>
                        <td>{fmt.money(a.cpi)}</td>
                        <td>{a.allocationPct}%</td>
                        <td>{a.maxCompletes ? fmt.num(a.maxCompletes) : "No cap"}</td>
                        <td>{a.dailyCap ? fmt.num(a.dailyCap) : "No cap"}</td>
                        <td>{PRIORITY_LABEL[a.priority] ?? "Low"}</td>
                        <td>{fmt.num(a.entrants)}</td>
                        <td>{fmt.num(a.completes)}</td>
                        <td>{pct(a.completes, a.entrants)}</td>
                        <td>{fmt.money(c)}</td>
                        <td className={r - c > 0 ? POS : ""}>{r ? pct(r - c, r) : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </CardBody>
          ) },
          { key: "performance", label: "Performance", content: (
            <CardBody>
              <TabHead title="Survey Performance" text="Traffic, outcomes and commercials to date" href={`/surveys/${id}/performance`} icon="fas fa-chart-line" label="Full Performance Report" />
              <div className="mb-4 grid grid-cols-2 gap-2 md:grid-cols-4">
                {([
                  ["Starts", fmt.num(starts), "all supplier traffic"],
                  ["Completes", fmt.num(s.completes), `${pct(s.completes, s.requiredCompletes, 0)} of target`],
                  ["Conversion", pct(s.completes, starts), "completes / starts"],
                  ["Actual IR", perf.starts ? fmt.pct(perf.ir) : "—", `bid ${s.ir}%`],
                  ["Median LOI", perf.completes ? `${perf.loi.toFixed(1)} min` : "—", `bid ${s.loi} min`],
                  ["Revenue", fmt.money(revenue), `${fmt.money(s.cpi)} CPI`],
                  ["Supplier Cost", fmt.money(cost), s.completes ? `${fmt.money(cost / s.completes)} avg CPI` : "—"],
                  ["Margin", fmt.money(margin), revenue ? pct(margin, revenue) : "—"],
                ] as const).map(([l, val, sub]) => (
                  <div key={l} className="rounded-lg border border-[#edf0f4] bg-[#fafcfe] p-3">
                    <div className="text-[10px] uppercase tracking-wide text-[#969eae]">{l}</div>
                    <div className="text-[18px] font-bold text-primary">{val}</div>
                    <div className="text-[10px] text-[#8d95a7]">{sub}</div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                <div>
                  <h4 className="text-[13px] font-semibold text-primary">Daily Starts and Completes</h4>
                  <p className="mb-2 text-[11px] text-[#969daf]">Last 14 days in field</p>
                  <DailyTrend data={trend} />
                </div>
                <div>
                  <h4 className="text-[13px] font-semibold text-primary">Outcomes</h4>
                  <p className="mb-2 text-[11px] text-[#969daf]">Share of all starts, by HBG status</p>
                  <Table>
                    <thead><tr><th>Status</th><th className="text-right">Count</th><th>Share</th></tr></thead>
                    <tbody>
                      {outcomes.map(([label, n]) => {
                        const share = perf.starts ? (n / perf.starts) * 100 : 0;
                        return (
                          <tr key={label}>
                            <td>{label}</td>
                            <td className="text-right">{fmt.num(n)}</td>
                            <td className="min-w-32"><div className="flex items-center gap-2"><div className="h-1.5 flex-1 rounded-full bg-[#eef1f5]"><div className="h-full rounded-full bg-primary/70" style={{ width: `${share}%` }} /></div><span className="text-[11px]">{share.toFixed(1)}%</span></div></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                </div>
              </div>
            </CardBody>
          ) },
          { key: "activity", label: "Activity", content: (
            <CardBody>
              <TabHead title="Activity & Version History" text="Configuration, API, pricing and status changes" icon="" />
              <ActivityPanel items={activity} />
            </CardBody>
          ) },
        ]} />
      </Card>
    </>
  );
}

