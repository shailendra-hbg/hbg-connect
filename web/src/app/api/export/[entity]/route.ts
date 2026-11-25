import { desc, eq, sql } from "drizzle-orm";
import { db, clients, suppliers, users } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { flat, whereOf } from "@/lib/query";
import { fmt } from "@/lib/utils";
import { loadProjectReport } from "@/lib/project-report";

/* CSV export for the list pages' Export button. Uses the same filters as the list (?q, ?type, …). */

const csv = (rows: (string | number | null | undefined)[][]) =>
  rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");

const EXPORTS = {
  clients: {
    module: "clients" as const,
    async rows(sp: Record<string, string | undefined>) {
      const where = whereOf(sp.q, [clients.name, clients.code, clients.country, users.name], [
        [clients.type, sp.type], [clients.status, sp.status],
        [clients.apiEnabled, sp.api === "yes" ? true : sp.api === "no" ? false : undefined],
      ]);
      const list = await db.select({ c: clients, owner: users.name }).from(clients).leftJoin(users, eq(clients.accountOwnerId, users.id)).where(where).orderBy(desc(clients.updatedAt));
      return [
        ["Client", "HBG ID", "Type", "Status", "Country", "Region", "API Enabled", "Integration", "API Health", "Account Owner", "Created"],
        ...list.map(({ c, owner }) => [c.name, c.code, c.type, c.status, c.country, c.region, c.apiEnabled ? "Yes" : "No", c.integrationType, c.apiHealth, owner, fmt.date(c.createdAt)]),
      ];
    },
  },
  suppliers: {
    module: "suppliers" as const,
    async rows(sp: Record<string, string | undefined>) {
      const quality = sp.quality === "good" ? sql`${suppliers.qualityScore} >= 92` : sp.quality === "watch" ? sql`${suppliers.qualityScore} >= 85 and ${suppliers.qualityScore} < 92` : sp.quality === "risk" ? sql`${suppliers.qualityScore} < 85` : undefined;
      const where = whereOf(sp.q, [suppliers.name, suppliers.code, suppliers.markets, suppliers.country, users.name], [[suppliers.type, sp.type], [suppliers.status, sp.status]], [quality]);
      const list = await db.select({ s: suppliers, manager: users.name }).from(suppliers).leftJoin(users, eq(suppliers.supplyManagerId, users.id)).where(where).orderBy(desc(suppliers.updatedAt));
      return [
        ["Supplier", "Supplier ID", "Type", "Status", "Markets", "Integration", "Environment", "API Health", "Quality Score", "Default CPI", "Currency", "Margin %", "Supply Manager", "Created"],
        ...list.map(({ s, manager }) => [s.name, s.code, s.type, s.status, s.markets, s.integrationType, s.environment, s.apiHealth, s.qualityScore, s.defaultCpi, s.currency, s.marginPct, manager, fmt.date(s.createdAt)]),
      ];
    },
  },
  /* project-reports.php → Export: ?id=…&type=summary|survey|supplier|transaction|finance plus the page filters */
  "project-report": {
    module: "projects" as const,
    async rows(sp: Record<string, string | undefined>) {
      const r = await loadProjectReport(Number(sp.id), sp);
      if (!r) return [["Project not found"]];
      const t = r.total;
      const money = (n: number | null) => (n == null ? "N/A" : n.toFixed(2));
      const pct = (n: number) => n.toFixed(1);
      const head = [["Project", r.project.code, r.project.name], ["Period", fmt.date(r.start), fmt.date(new Date(r.end.getTime() - 86400000))], []];
      switch (sp.type) {
        case "survey":
          return [...head, ["Survey", "Survey ID", "Status", "Traffic", "Starts", "Completes", "Required", "Delivery %", "Conversion %", "IR %", "LOI (min)", "Revenue", "Cost", "Margin %"],
            ...r.surveyRows.map((s) => [s.name, s.code, s.status, s.traffic, s.starts, s.completes, s.required, pct(s.delivery), pct(s.conversion), pct(s.ir), s.loi.toFixed(1), money(s.revenue), money(s.cost), pct(s.margin)])];
        case "supplier":
          return [...head, ["Supplier", "Supplier ID", "Traffic", "Completes", "Share %", "Conversion %", "IR %", "Quality", "Rejections %", "Supplier CPI", "Cost", "Margin %"],
            ...r.supplierRows.map((s) => [s.name, s.code, s.traffic, s.completes, pct(s.share), pct(s.conversion), pct(s.ir), s.quality.toFixed(1), pct(s.rejectionRate), money(s.avgCpi), money(s.cost), pct(s.margin)])];
        case "transaction":
          return [...head, ["Transaction ID", "Date / Time", "Survey", "Supplier", "HBG Status", "Termination Reason", "LOI (min)", "Client CPI", "Supplier CPI", "Margin", "Reconciliation"],
            ...r.transactions.map((x) => [x.code, fmt.dateTime(x.at), x.survey, x.supplier, x.status, x.reason ?? "", x.loi?.toFixed(1) ?? "", money(x.clientCpi), money(x.supplierCpi), money(x.margin), x.reconciliation ?? "N/A"])];
        case "finance":
          return [...head, ["Survey", "Survey ID", "Completes", "Revenue", "Cost", "Gross Margin", "Margin %"],
            ...r.surveyRows.map((s) => [s.name, s.code, s.completes, money(s.revenue), money(s.cost), money(s.contribution), pct(s.margin)]),
            ["Total", "", t.completes, money(t.revenue), money(t.cost), money(t.contribution), pct(t.margin)]];
        default:
          return [...head, ["Metric", "Value"], ["Traffic", t.traffic], ["Completes", t.completes], ["Required Completes", r.required], ["Conversion %", pct(t.conversion)],
            ["Gross Margin %", pct(t.margin)], ["Observed IR %", pct(t.ir)], ["Expected IR %", pct(t.expectedIr)], ["Observed LOI (min)", t.loi.toFixed(1)], ["Expected LOI (min)", t.expectedLoi.toFixed(1)],
            ["Quality Rate", t.quality.toFixed(1)], ["Client Rejection %", pct(t.rejectionRate)], ["Revenue", money(t.revenue)], ["Cost", money(t.cost)],
            [], ["Outcome", "Count"], ["Complete", t.completes], ["Terminate", t.terminates], ["Quota Full", t.quotaFull], ["Security Terminate", t.securityTerms], ["Dropout / Other", t.dropouts]];
      }
    },
  },
};

export async function GET(req: Request, { params }: { params: Promise<{ entity: string }> }) {
  const { entity } = await params;
  const def = EXPORTS[entity as keyof typeof EXPORTS];
  if (!def) return new Response("Unknown export", { status: 404 });
  const user = await getCurrentUser();
  if (!user) return new Response("Sign in required", { status: 401 });
  if (!hasPermission(user.permissions, def.module, "read")) return new Response("Forbidden", { status: 403 });

  const sp = flat(Object.fromEntries(new URL(req.url).searchParams));
  const body = csv(await def.rows(sp));
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${entity}${sp.type ? `-${sp.type}` : ""}-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
