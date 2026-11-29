import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { flat, type SP } from "@/lib/query";
import { loadIntegrationTests } from "@/lib/integration-tests";
import { STANDARD_CASES, TEST_RESULTS } from "@/config/integration-tests";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { CaseToolbar, RecordButton } from "./testing-ui";

export const metadata: Metadata = { title: "Integration Testing" };

const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const day = (d: Date | null) => (d ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "—");
const when = (d: Date | null) => (d ? d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "");
const RESULT_TONE = { passed: "success", failed: "danger", blocked: "warning", not_run: "neutral" } as const;
const PRIO_TONE = { critical: "danger", high: "warning", medium: "info" } as const;
const STAGE: Record<string, string> = { sandbox: "Sandbox", integration_test: "Integration Test", uat: "UAT", certification: "Certification", production: "Production" };

/* PRD 11.8 Integration Testing: test cases, expected and actual response, result and evidence, UAT sign-off */
export default async function IntegrationTesting({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requirePermission("integrations");
  const sp = flat(await searchParams);
  const d = await loadIntegrationTests(sp);
  const canEdit = canDo(user.permissions, "API.Integration.Edit");
  const s = d.selected, a = d.all;
  const std = s ? STANDARD_CASES[s.type === "supply" ? "supply" : "demand"] : [];
  const gap = !!s && std.some(([c]) => !d.cases.some((x) => x.code === c));

  return (
    <>
      <PageHeader title="Integration Testing" crumbs={[{ label: "API Integrations", href: "/integrations" }, { label: "Integration Testing" }]}
        description="Test cases for each integration with the expected response, the actual result and evidence. UAT is signed off once every critical and high case passes." />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Test Cases" value={a.total} hint={`across ${d.list.length} integrations`} hintTone="plain" tone="info" icon={<Icon name="fas fa-vial" />} />
        <StatCard label="Pass Rate" value={`${a.total ? ((a.passed / a.total) * 100).toFixed(1) : "0"}%`} hint={`${a.passed} passed`} hintTone="green" tone="success" icon={<Icon name="fas fa-check-circle" />} />
        <StatCard label="Failed or Blocked" value={a.failed} hint={`${a.notRun} not run yet`} hintTone={a.failed ? "red" : "plain"} tone="danger" icon={<Icon name="fas fa-times-circle" />} />
        <StatCard label="Awaiting UAT Sign-off" value={d.awaiting} hint={`${d.list.filter((i) => !i.uat && i.ready).length} ready to sign off`} hintTone="plain" tone="warning" icon={<Icon name="fas fa-certificate" />} />
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <Card className="xl:col-span-4">
          <CardHeader title="Integrations" description="Not yet signed off first" icon={<Icon name="fas fa-plug" />} />
          <div className="max-h-[720px] overflow-y-auto">
            {d.list.map((i) => (
              <Link key={i.id} href={`/integrations/testing?id=${i.id}`} scroll={false}
                className={`block border-t border-[#eef1f5] px-4 py-2.5 text-xs hover:bg-[#f7f9fc] ${s?.id === i.id ? "bg-[#f1f4fa] shadow-[inset_3px_0_0_var(--color-primary)]" : ""}`}>
                <div className="flex items-start justify-between gap-2"><span className="font-semibold text-primary">{i.name}</span>
                  {i.uat ? <Badge tone="success">UAT {day(i.uat)}</Badge> : i.ready ? <Badge tone="info">Ready</Badge> : <Badge tone="warning">{STAGE[i.stage] ?? i.stage}</Badge>}</div>
                <div className={sub}>{i.code} • {i.partner} • {i.version}</div>
                <div className="mt-1.5 flex h-1.5 overflow-hidden rounded-full bg-[#eef1f5]">
                  <div className="bg-[#2a9d88]" style={{ width: `${i.total ? (i.passed / i.total) * 100 : 0}%` }} /><div className="bg-[#d9534f]" style={{ width: `${i.total ? (i.failed / i.total) * 100 : 0}%` }} /></div>
                <div className={`${sub} mt-1`}>{i.passed}/{i.total} passed{i.failed ? ` • ${i.failed} failed` : ""}{i.notRun ? ` • ${i.notRun} not run` : ""}</div>
              </Link>))}
          </div>
        </Card>

        {s && <Card className="xl:col-span-8">
          <CardHeader title={s.name} description={`${s.code} • ${s.type === "demand" ? "Demand" : "Supply"} • ${STAGE[s.stage] ?? s.stage} • ${s.uat ? `UAT signed off ${day(s.uat)}` : s.ready ? "ready for UAT sign-off" : "not ready for UAT sign-off"}`} icon={<Icon name="fas fa-vial" />}
            actions={canEdit && <CaseToolbar integrationId={s.id} integration={s.name} ready={s.ready} signedOff={!!s.uat} hasStandardGap={gap} />} />
          <div className="overflow-x-auto"><table className="w-full min-w-[860px] text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["Test Case", "Request", "Expected", "Actual", "Result", ""].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>
            <tbody>{d.cases.map((c) => (
              <tr key={c.id}>
                <td className={`${td} max-w-[220px]`}><div className="font-mono text-[11px] font-semibold text-primary">{c.code}</div><div className="font-semibold text-heading">{c.name}</div>
                  <div className="mt-0.5 flex gap-1"><Badge tone="neutral">{c.suite}</Badge><Badge tone={PRIO_TONE[c.priority as keyof typeof PRIO_TONE] ?? "neutral"}>{c.priority}</Badge></div></td>
                <td className={`${td} max-w-[180px] break-all font-mono text-[11px] text-[#606980]`}>{c.method} {c.endpoint}</td>
                <td className={`${td} max-w-[200px]`}><b>HTTP {c.expectedStatus}</b><div className="text-[#606980]">{c.expectedResponse}</div></td>
                <td className={`${td} max-w-[220px]`}>{c.result === "not_run" ? <span className="text-[#8d95a7]">—</span> : <>
                  <b className={c.actualStatus !== c.expectedStatus ? "text-[#d9534f]" : ""}>HTTP {c.actualStatus ?? "—"}</b><div className="text-[#606980]">{c.actualResponse}</div>
                  {c.evidence && <div className={`${sub} mt-1`}><Icon name="fas fa-paperclip" className="mr-1" />{c.evidence}</div>}</>}</td>
                <td className={`${td} whitespace-nowrap`}><StatusBadge value={c.result} tone={RESULT_TONE[c.result as keyof typeof RESULT_TONE]} label={TEST_RESULTS.find(([v]) => v === c.result)?.[1]} />
                  {c.runAt && <div className={`${sub} mt-1`}>{c.runBy ?? "—"}<br />{when(c.runAt)}</div>}</td>
                <td className={`${td} text-right`}>{canEdit && <RecordButton c={c} />}</td>
              </tr>))}
              {!d.cases.length && <tr><td colSpan={6} className="py-10 text-center text-muted">No test cases yet. Use Add Standard Cases to start.</td></tr>}</tbody>
          </table></div>
        </Card>}
      </div>
    </>
  );
}
