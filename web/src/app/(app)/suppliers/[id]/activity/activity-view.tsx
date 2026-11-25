"use client";

/* supplier-activity.php: filters, KPIs, timeline, summary / open items / audit information and the
   Detailed Audit Log. Everything is filtered and paged in the browser, like the original. */

import { useMemo, useState } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/form";
import { StatusBadge } from "@/components/ui/badge";
import { Table } from "@/components/ui/table";
import { Icon } from "@/components/ui/icon";
import { StatCard, StatGrid } from "@/components/stat-card";
import { ClientPagination, usePaged } from "@/components/client-pagination";
import { cn, fmt } from "@/lib/utils";
import { CUSTOM, customRange, rangeLabel } from "@/lib/date-range";
import { DateRangeSelect } from "@/components/date-range-select";

export type Category = "allocation" | "api" | "commercial" | "quality" | "status" | "reconciliation" | "note";
export type SupplierEvent = {
  key: string; category: Category; actorType: "user" | "system" | "api"; actor: string; severity: "normal" | "warning" | "critical";
  title: string; description: string; reference: string | null; referenceLabel: string | null; previous: string | null; next: string | null;
  source: string; correlation: string; itemStatus: string | null; priority: string | null; at: string;
};
export type AuditInfo = { code: string; status: string; created: string | null; createdBy: string };

const DAY = 86400000;
const CATEGORY: Record<Category, { label: string; badge: string; tone: "success" | "warning" | "info" | "user"; marker: string; icon: string; summary: string; summaryIcon: string; audit: string }> = {
  allocation: { label: "Allocation", badge: "Allocation", tone: "success", marker: "bg-[#19a963]", icon: "fas fa-random", summary: "Allocation & Routing", summaryIcon: "fas fa-random", audit: "Allocation" },
  api: { label: "API / Integration", badge: "API Integration", tone: "info", marker: "bg-[#3788c8]", icon: "fas fa-plug", summary: "API & Integration", summaryIcon: "fas fa-plug", audit: "API" },
  commercial: { label: "Commercial", badge: "Commercial", tone: "user", marker: "bg-[#7359d6]", icon: "fas fa-dollar-sign", summary: "Commercial", summaryIcon: "fas fa-dollar-sign", audit: "Commercial" },
  quality: { label: "Quality & Security", badge: "Quality", tone: "warning", marker: "bg-[#eaa33a]", icon: "fas fa-shield-alt", summary: "Quality & Security", summaryIcon: "fas fa-shield-alt", audit: "Quality" },
  status: { label: "Status Changes", badge: "Status", tone: "success", marker: "bg-[#19a963]", icon: "fas fa-toggle-on", summary: "Status Changes", summaryIcon: "fas fa-toggle-on", audit: "Status" },
  reconciliation: { label: "Reconciliation", badge: "Reconciliation", tone: "user", marker: "bg-[#7359d6]", icon: "fas fa-balance-scale", summary: "Reconciliation", summaryIcon: "fas fa-balance-scale", audit: "Reconciliation" },
  note: { label: "Notes / Escalations", badge: "Escalation", tone: "warning", marker: "bg-[#eaa33a]", icon: "fas fa-exclamation-triangle", summary: "Notes & Escalations", summaryIcon: "fas fa-comment-alt", audit: "Escalation" },
};
const ACTOR_ICON = { user: "fas fa-user", system: "fas fa-robot", api: "fas fa-code" };
const ACTOR_LABEL = { user: "User", system: "System", api: "API" };
const REF_ICON: Record<Category, string> = { allocation: "fas fa-poll", api: "fas fa-server", commercial: "fas fa-file-invoice-dollar", quality: "fas fa-globe-europe", status: "fas fa-globe", reconciliation: "fas fa-balance-scale", note: "fas fa-poll" };
const RANGE_HINT: Record<string, string> = { "7": "Last 7 days", "30": "Last 30 days", "90": "Last 90 days", all: "All time" };
const AUDIT_HEAD = ["Date / Time", "Category", "Action", "Entity / Reference", "Previous Value", "New Value", "Actor", "Source", "Correlation ID"];

const time = (d: Date, seconds = false) => d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", ...(seconds ? { second: "2-digit" } : {}) });
function dayLabel(d: Date) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const diff = Math.floor((today.getTime() - new Date(d).setHours(0, 0, 0, 0)) / DAY);
  return diff === 0 ? "Today" : diff === 1 ? "Yesterday" : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
const longDate = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const when = (iso: string) => { const d = new Date(iso); return dayLabel(d) === "Today" ? `Today, ${time(d)}` : longDate(d); };

function Change({ e }: { e: SupplierEvent }) {
  if (!e.previous && !e.next) return null;
  const box = "rounded border px-2 py-1 text-[10px]";
  return (
    <div className="mt-[7px] flex flex-wrap items-center">
      {e.previous && <span className={cn(box, "border-[#e4e7eb] bg-[#f7f8f9] text-[#626873]")}>{e.previous}</span>}
      {e.previous && e.next && <span className="mx-[7px] text-[9px] text-[#a1a6ae]"><Icon name="fas fa-arrow-right" /></span>}
      {e.next && <span className={cn(box, e.severity === "normal" ? "border-[#d8eee6] bg-[#eaf8f3] text-[#16815a]" : "border-[#f2e3b9] bg-[#fff7e3] text-[#a27300]")}>{e.next}</span>}
    </div>
  );
}

function SideCard({ icon, tone, title, description, children, actions }: { icon: string; tone?: "purple" | "orange" | "green"; title: string; description: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <Card className="mb-[15px]">
      <CardHeader icon={<Icon name={icon} />} iconTone={tone} title={title} description={description} actions={actions} />
      <div className="px-5 py-4">{children}</div>
    </Card>
  );
}
const Row = ({ label, children }: { label: React.ReactNode; children: React.ReactNode }) => (
  <div className="flex items-center justify-between border-b border-[#edf0f3] py-[9px] text-[11px] text-[#686f79] last:border-b-0">
    <span>{label}</span>{children}
  </div>
);
const Note = ({ children }: { children: React.ReactNode }) => (
  <div className="mt-3 rounded-[5px] border border-[#eaedf0] bg-[#fafbfc] p-2.5 text-[10px] leading-[1.6] text-[#777e87]">{children}</div>
);

export function SupplierActivityView({ events, info }: { events: SupplierEvent[]; info: AuditInfo }) {
  const [range, setRange] = useState("30");
  const [custom, setCustom] = useState<{ from: string; to: string } | null>(null);
  const [type, setType] = useState("");
  const [actor, setActor] = useState("");
  const [severity, setSeverity] = useState("");
  const [q, setQ] = useState("");
  const [aq, setAq] = useState("");
  const [aCat, setACat] = useState("");
  const [aSrc, setASrc] = useState("");
  const [now] = useState(() => Date.now());

  const inRange = useMemo(() => {
    if (range === "all") return events;
    if (range === CUSTOM) {
      const r = custom && customRange(custom.from, custom.to);
      return r ? events.filter((e) => { const t = new Date(e.at); return t >= r.start && t < r.end; }) : events;
    }
    return events.filter((e) => new Date(e.at).getTime() >= now - Number(range) * DAY);
  }, [events, range, custom, now]);
  const timeline = useMemo(() => {
    const s = q.trim().toLowerCase();
    return inRange.filter((e) => (!type || e.category === type) && (!actor || e.actorType === actor) && (!severity || e.severity === severity)
      && (!s || [e.title, e.description, e.actor, e.reference, e.referenceLabel, e.correlation, CATEGORY[e.category].badge].join(" ").toLowerCase().includes(s)));
  }, [inRange, type, actor, severity, q]);
  const audit = useMemo(() => {
    const s = aq.trim().toLowerCase();
    return inRange.filter((e) => (!aCat || CATEGORY[e.category].audit === aCat) && (!aSrc || e.source === aSrc)
      && (!s || [e.title, CATEGORY[e.category].audit, e.reference, e.referenceLabel, e.previous, e.next, e.actor, e.source, e.correlation].join(" ").toLowerCase().includes(s)));
  }, [inRange, aq, aCat, aSrc]);
  const tPage = usePaged(timeline, 10);
  const aPage = usePaged(audit, 5);

  const count = (c: Category) => inRange.filter((e) => e.category === c).length;
  const config = inRange.filter((e) => e.category === "allocation" || e.category === "commercial" || (e.category === "api" && e.actorType !== "api")).length;
  const quality = inRange.filter((e) => e.category === "quality");
  const monitoring = quality.filter((e) => e.itemStatus === "monitoring").length;
  const openItems = events.filter((e) => e.itemStatus === "open" || e.itemStatus === "monitoring");
  const escalations = events.filter((e) => e.category === "note" && e.itemStatus === "open");
  const RANK = { High: 3, Medium: 2, Low: 1 } as Record<string, number>;
  const topPriority = escalations.map((e) => e.priority ?? "Medium").sort((a, b) => (RANK[b] ?? 0) - (RANK[a] ?? 0))[0];
  const lastModified = events[0];
  const lastStatus = events.find((e) => e.category === "status");

  const exportCsv = () => {
    const rows = audit.map((e) => {
      const d = new Date(e.at);
      return [`${longDate(d)} ${time(d, true)}`, CATEGORY[e.category].audit, e.title, [e.reference, e.referenceLabel].filter(Boolean).join(" "), e.previous ?? "—", e.next ?? "—", e.actor, e.source, e.correlation];
    });
    const csv = [AUDIT_HEAD, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${info.code}-supplier-activity.csv` });
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const select = (id: string, label: string, value: string, set: (v: string) => void, options: [string, string][]) => (
    <div className="xl:col-span-2">
      <Label htmlFor={id}>{label}</Label>
      <Select id={id} value={value} onChange={(e) => { set(e.target.value); tPage.setPage(1); aPage.setPage(1); }} className="custom-select">
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </Select>
    </div>
  );

  return (
    <>
      {/* FILTERS */}
      <div className="mb-[15px] rounded-md bg-surface p-4 shadow-card">
        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-3 xl:grid-cols-12">
          <div className="xl:col-span-2">
            <Label htmlFor="dateRange">Date Range</Label>
            <DateRangeSelect id="dateRange" value={range} from={custom?.from} to={custom?.to}
              options={[{ value: "7", label: "Last 7 Days" }, { value: "30", label: "Last 30 Days" }, { value: "90", label: "Last 90 Days" }, { value: "all", label: "All Time" }]}
              onChange={(r) => { setRange(r.range); setCustom(r.from && r.to ? { from: r.from, to: r.to } : null); tPage.setPage(1); aPage.setPage(1); }} />
          </div>
          {select("typeFilter", "Activity Type", type, setType, [["", "All Activity"], ...(Object.keys(CATEGORY) as Category[]).map((c): [string, string] => [c, CATEGORY[c].label])])}
          {select("actorFilter", "Actor / Source", actor, setActor, [["", "All Actors"], ["user", "HBG User"], ["system", "System"], ["api", "API"]])}
          {select("severityFilter", "Severity", severity, setSeverity, [["", "All Severities"], ["normal", "Normal"], ["warning", "Warning"], ["critical", "Critical"]])}
          <div className="md:col-span-2 xl:col-span-4">
            <Label htmlFor="activitySearch">Search Activity</Label>
            <div className="flex">
              <Input id="activitySearch" value={q} onChange={(e) => { setQ(e.target.value); tPage.setPage(1); }} placeholder="Search action, survey, user, correlation ID..." className="min-w-0 rounded-r-none" />
              <span className="-ml-px flex h-9 w-[44.6px] flex-none items-center justify-center rounded-r-[6px] border border-[#d9dce5] bg-white text-xs text-primary"><Icon name="fas fa-search" /></span>
            </div>
          </div>
        </div>
        <div className="mt-3 flex justify-end">
          <Button size="sm" onClick={exportCsv}><Icon name="fas fa-download" /> Export Activity</Button>
        </div>
      </div>

      {/* SUMMARY */}
      <StatGrid at="xl">
        <StatCard label="Activities" value={fmt.num(inRange.length)} hint={range === CUSTOM && custom ? rangeLabel(custom.from, custom.to) : RANGE_HINT[range]} hintTone="plain" icon={<Icon name="fas fa-history" />} />
        <StatCard label="Configuration Changes" value={fmt.num(config)} hint="Allocation, pricing & API" hintTone="plain" tone="purple" icon={<Icon name="fas fa-sliders-h" />} />
        <StatCard label="Quality Events" value={fmt.num(quality.length)} hint={`${quality.length - monitoring} resolved • ${monitoring} monitoring`} hintTone="green" tone="success" icon={<Icon name="fas fa-shield-alt" />} />
        <StatCard label="Open Escalations" value={fmt.num(escalations.length)} hint={topPriority ? `${topPriority} priority` : "None open"} hintTone="plain" tone="warning" icon={<Icon name="fas fa-exclamation-triangle" />} />
      </StatGrid>

      <div className="grid grid-cols-1 gap-x-[15px] xl:grid-cols-3">
        {/* TIMELINE */}
        <Card className="mb-[15px] xl:col-span-2">
          <CardHeader icon={<Icon name="fas fa-stream" />} title="Activity Timeline" description="Operational, technical, quality and commercial activity"
            actions={<span className="text-[10px] text-[#6c757d]">Newest first</span>} />
          <div className="px-5 py-1">
            {timeline.length === 0 && (
              <div className="py-8 text-center text-xs text-[#8f97a9]"><Icon name="fas fa-search" className="mb-2 block text-lg" /> No activity matches the selected filters.</div>
            )}
            {tPage.shown.map((e) => {
              const c = CATEGORY[e.category];
              const d = new Date(e.at);
              return (
                <div key={e.key} className="flex border-b border-[#edf0f3] py-3.5 last:border-b-0">
                  <span className={cn("mr-3 flex size-9 min-w-9 items-center justify-center rounded-full text-[11px] text-white", c.marker)}><Icon name={c.icon} /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap gap-1">
                      <StatusBadge value={e.category} label={e.category === "api" && /credential/i.test(e.title) ? "Credential" : c.badge} tone={c.tone} />
                      <StatusBadge value={e.actorType} label={ACTOR_LABEL[e.actorType]} tone={e.actorType === "user" ? "user" : "system"} />
                      {e.severity === "critical" && <StatusBadge value="critical" label="Critical" tone="danger" />}
                    </div>
                    <div className="mt-2 text-xs font-semibold text-primary">{e.title}</div>
                    <div className="mt-0.5 text-[11px] leading-[1.6] text-[#747a84]">{e.description}</div>
                    <Change e={e} />
                    <div className="mt-[7px] flex flex-wrap gap-x-3.5 gap-y-1 text-[10px] text-[#969ca5]">
                      <span><Icon name={ACTOR_ICON[e.actorType]} className="mr-1" />{e.actor}</span>
                      {e.reference && <span><Icon name={REF_ICON[e.category]} className="mr-1" />{e.reference}</span>}
                      <span><Icon name="fas fa-link" className="mr-1" />{e.correlation}</span>
                    </div>
                  </div>
                  <div className="ml-3 flex-none text-right text-[10px] text-[#adb3bf]">
                    <div className="font-semibold text-[#626975]">{dayLabel(d)}</div>{time(d)}
                  </div>
                </div>
              );
            })}
          </div>
          {timeline.length > 0 && <ClientPagination {...tPage} entity="activities" />}
        </Card>

        <div>
          <SideCard icon="fas fa-layer-group" tone="purple" title="Activity Summary" description="Activity by category">
            {(Object.keys(CATEGORY) as Category[]).map((c) => (
              <Row key={c} label={<><Icon name={CATEGORY[c].summaryIcon} className="mr-2 w-[14px] text-[#8e949d]" />{CATEGORY[c].summary}</>}><strong className="font-semibold text-primary">{count(c)}</strong></Row>
            ))}
          </SideCard>

          <SideCard icon="fas fa-exclamation-triangle" tone="orange" title="Open Items" description="Requiring monitoring or action">
            {openItems.length === 0 && <div className="text-[11px] text-[#8f97a9]">No open items.</div>}
            {openItems.map((e, i) => (
              <div key={e.key} className={cn(i > 0 && "mt-4 border-t border-[#edf0f3] pt-4")}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-primary">{e.category === "note" ? `${e.referenceLabel} conversion monitoring` : `${e.referenceLabel} quality monitoring`}</div>
                    <div className="text-[10px] text-[#8d95a7]">{e.reference} • {e.category === "note" ? e.referenceLabel : e.title}</div>
                  </div>
                  <StatusBadge value={e.priority ?? e.severity} label={e.priority ?? (e.severity === "critical" ? "High" : "Medium")} tone="warning" />
                </div>
                <Note>{e.description}</Note>
              </div>
            ))}
          </SideCard>

          <SideCard icon="fas fa-clipboard-check" tone="green" title="Audit Information" description="Supplier-level traceability">
            <Row label="Supplier Created"><div className="text-right"><strong className="font-semibold text-primary">{info.created ? longDate(new Date(info.created)) : "—"}</strong><div className="text-[10px] text-[#8d95a7]">{info.createdBy}</div></div></Row>
            <Row label="Last Modified"><div className="text-right"><strong className="font-semibold text-primary">{lastModified ? when(lastModified.at) : "—"}</strong><div className="text-[10px] text-[#8d95a7]">{lastModified?.actor}</div></div></Row>
            <Row label="Last Status Change"><div className="text-right"><strong className="font-semibold text-primary">{lastStatus ? longDate(new Date(lastStatus.at)) : "—"}</strong><div className="text-[10px] text-[#8d95a7]">{lastStatus?.actor}</div></div></Row>
            <Row label="Current Status"><StatusBadge value={info.status} /></Row>
            <Note>Audit records should not be editable or deletable through normal supplier-management functions. API credential secrets are never shown in activity history.</Note>
          </SideCard>
        </div>
      </div>

      {/* DETAILED AUDIT LOG */}
      <Card className="mb-[15px]">
        <CardHeader icon={<Icon name="fas fa-list-alt" />} title="Detailed Audit Log" description="Immutable supplier entity and configuration change history"
          actions={<span className="text-[10px] text-[#6c757d]">{info.code}</span>} />
        <div className="border-b border-[#eceef2] px-4 py-3.5">
          <div className="grid grid-cols-1 gap-x-[15px] gap-y-2 md:grid-cols-2 lg:grid-cols-12">
            <div className="flex md:col-span-2 lg:col-span-4">
              <Input value={aq} onChange={(e) => { setAq(e.target.value); aPage.setPage(1); }} placeholder="Search audit log..." aria-label="Search audit log" className="min-w-0 rounded-r-none" />
              <span className="-ml-px flex h-9 w-[44.6px] flex-none items-center justify-center rounded-r-[6px] border border-[#d9dce5] bg-white text-xs text-primary"><Icon name="fas fa-search" /></span>
            </div>
            <div className="lg:col-span-2">
              <Select value={aCat} onChange={(e) => { setACat(e.target.value); aPage.setPage(1); }} aria-label="Audit category" className="custom-select">
                <option value="">All Categories</option>
                {["Allocation", "Quality", "Commercial", "Status", "API", "Reconciliation"].map((c) => <option key={c}>{c}</option>)}
              </Select>
            </div>
            <div className="lg:col-span-2">
              <Select value={aSrc} onChange={(e) => { setASrc(e.target.value); aPage.setPage(1); }} aria-label="Audit source" className="custom-select">
                <option value="">All Sources</option>
                <option>Web UI</option>
                <option>System</option>
                <option>API</option>
                <option value="Secure Credential Service">Credential Service</option>
              </Select>
            </div>
          </div>
        </div>
        <Table>
          <thead><tr>{AUDIT_HEAD.map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {audit.length === 0 && <tr><td colSpan={9} className="text-center">{inRange.length ? "No matching audit records found" : "No supplier audit activity available"}</td></tr>}
            {aPage.shown.map((e) => {
              const d = new Date(e.at);
              const c = CATEGORY[e.category];
              return (
                <tr key={e.key}>
                  <td className="whitespace-nowrap"><div className="font-semibold text-primary">{longDate(d)}</div><div className="text-[10px] text-[#8d95a7]">{time(d, true)}</div></td>
                  <td><StatusBadge value={e.category} label={c.audit} tone={c.tone} /></td>
                  <td>{e.title}</td>
                  <td><div className="font-semibold text-primary">{e.reference ?? "—"}</div>{e.referenceLabel && <div className="text-[10px] text-[#8d95a7]">{e.referenceLabel}</div>}</td>
                  <td>{e.previous ?? "—"}</td>
                  <td className={e.next ? (e.severity === "normal" ? "font-medium !text-[#17815b]" : "!text-[#a1760a]") : ""}>{e.next ?? "—"}</td>
                  <td>{e.actor}</td>
                  <td>{e.source}</td>
                  <td className="whitespace-nowrap">{e.correlation}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
        <ClientPagination {...aPage} entity="audit records" labels="text" />
      </Card>
    </>
  );
}
