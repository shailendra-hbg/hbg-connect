import { and, avg, count, desc, eq, gte } from "drizzle-orm";
import { db, feasibilityRequests, projects, suppliers, surveys, users } from "@/db";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { userOptions } from "@/lib/lookups";
import { fmt } from "@/lib/utils";
import { MARKET_OPTIONS } from "@/config/options";
import { StatCard, StatGrid } from "@/components/stat-card";
import { Icon } from "@/components/ui/icon";
import { FeasibilityForm, FeasibilityHistory, type HistoryRow, type ProjectOpt } from "./feasibility-view";

const DAY = 86400000;
const COUNTRY_NAME = new Map<string, string>(MARKET_OPTIONS);
const COUNTRIES = MARKET_OPTIONS.filter(([c]) => c !== "Global").map(([value, label]) => ({ value, label }));
const pad = (n: number) => String(n).padStart(6, "0");

export default async function SupplierFeasibility({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("suppliers");
  const id = Number((await params).id);
  const now = Date.now();
  const since30 = new Date(now - 30 * DAY);

  const [[s], projs, svys, people, history, [kpi], [week]] = await Promise.all([
    db.select({ name: suppliers.name, currency: suppliers.currency }).from(suppliers).where(eq(suppliers.id, id)),
    db.select({ id: projects.id, code: projects.code, name: projects.name }).from(projects).orderBy(desc(projects.updatedAt)),
    db.select({ id: surveys.id, code: surveys.code, name: surveys.name, projectId: surveys.projectId }).from(surveys).orderBy(desc(surveys.updatedAt)),
    userOptions(),
    db.select({ f: feasibilityRequests, p: { code: projects.code, name: projects.name }, sv: { code: surveys.code, name: surveys.name }, by: users.name })
      .from(feasibilityRequests).innerJoin(projects, eq(feasibilityRequests.projectId, projects.id))
      .leftJoin(surveys, eq(feasibilityRequests.surveyId, surveys.id)).leftJoin(users, eq(feasibilityRequests.requestedById, users.id))
      .where(eq(feasibilityRequests.supplierId, id)).orderBy(desc(feasibilityRequests.createdAt)).limit(500),
    db.select({ n: count(), ms: avg(feasibilityRequests.responseMs) }).from(feasibilityRequests)
      .where(and(eq(feasibilityRequests.supplierId, id), gte(feasibilityRequests.createdAt, since30))),
    db.select({ n: count() }).from(feasibilityRequests).where(and(eq(feasibilityRequests.supplierId, id), gte(feasibilityRequests.createdAt, new Date(now - 7 * DAY)))),
  ]);

  const recent = history.filter((h) => h.f.createdAt >= since30);
  const answered = recent.filter((h) => h.f.status !== "pending");
  const feasible = answered.filter((h) => h.f.status === "feasible");
  const feasibleRate = answered.length ? (feasible.length / answered.length) * 100 : 0;
  const avgMs = kpi.ms == null ? null : Math.round(Number(kpi.ms));
  const avgCpi = feasible.length ? feasible.reduce((a, h) => a + (h.f.supplierCpi ?? 0), 0) / feasible.length : null;

  const projectOpts: ProjectOpt[] = projs.map((p) => ({
    value: String(p.id), label: `${p.code} — ${p.name}`,
    surveys: svys.filter((v) => v.projectId === p.id).map((v) => ({ value: String(v.id), label: `${v.code} — ${v.name}` })),
  }));
  const rows: HistoryRow[] = history.map(({ f, p, sv }) => {
    const expired = f.expiresAt && f.expiresAt.getTime() < now;
    const left = f.expiresAt ? f.expiresAt.getTime() - now : 0;
    return {
      id: `FEA-${pad(f.id)}`, date: fmt.date(f.createdAt), time: f.createdAt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
      sort: f.createdAt.toISOString(), project: p.name, projectCode: p.code, survey: sv?.code ?? null, surveyName: sv?.name ?? null,
      country: f.country, countryName: COUNTRY_NAME.get(f.country) ?? f.country, requiredN: f.requiredN, ir: f.ir, loi: f.loi,
      availableN: f.availableN, supplierCpi: f.supplierCpi == null ? null : fmt.money(f.supplierCpi, s.currency), confidence: f.confidence,
      responseMs: f.responseMs, status: f.status, supplierId: id, validity: `${f.validityHours} ${f.validityHours === 1 ? "Hour" : "Hours"}`,
      expiry: !f.expiresAt ? "—" : expired ? "Expired" : left < 3600000 ? `${Math.max(1, Math.round(left / 60000))} min left` : `${Math.round(left / 3600000)} h left`,
    };
  });

  return (
    <>
      <StatGrid at="xl">
        <StatCard label="Requests (30d)" value={fmt.num(kpi.n)} hint={`${week.n} this week`} hintTone="plain" icon={<Icon name="fas fa-search" />} />
        <StatCard label="Feasible Rate" value={fmt.pct(feasibleRate)} hint={`${feasible.length} feasible responses`} tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Avg. Response Time" value={avgMs == null ? "—" : `${avgMs} ms`} hint={avgMs == null ? "No responses yet" : avgMs <= 1000 ? "Within 1 sec target" : "Above 1 sec target"}
          hintTone={avgMs != null && avgMs > 1000 ? "red" : "green"} tone="warning" icon={<Icon name="far fa-clock" />} />
        <StatCard label="Avg. Feasible CPI" value={avgCpi == null ? "—" : fmt.money(avgCpi, s.currency)} hint={`${s.currency} • last 30 days`} hintTone="plain" tone="purple" icon={<Icon name="fas fa-dollar-sign" />} />
      </StatGrid>
      <FeasibilityForm supplierId={id} supplierName={s.name} currency={s.currency} projects={projectOpts} countries={COUNTRIES}
        users={people} defaultUser={String(user.id)} canWrite={hasPermission(user.permissions, "suppliers", "write")} />
      <FeasibilityHistory rows={rows} countries={COUNTRIES} />
    </>
  );
}
