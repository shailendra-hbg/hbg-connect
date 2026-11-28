import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { ARTICLES } from "@/config/help";

/* help-support.php: support tickets, article feedback and platform status. Status comes from the same sources as
   Critical Alerts: integration health, suspended suppliers and open alerts. */

type Row = Record<string, string | number | null>;
const run = async (q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as [Row[]])[0];
const dt = (v: unknown) => (v == null ? "" : String(v).replace(" ", "T").slice(0, 16));
export const HELP_ROOT = "storage/help-attachments";

export async function loadHelp(userId: number) {
  const [tickets, msgs, votes, ints, sups, alerts] = await Promise.all([
    run(sql`SELECT * FROM support_tickets ORDER BY updated_at DESC, id DESC`),
    run(sql`SELECT id, ticket_id, author_id, author_name, body, file_name, file_size, created_at FROM support_ticket_messages ORDER BY created_at, id`),
    run(sql`SELECT article, user_id, helpful FROM help_article_votes`),
    run(sql`SELECT id, code, name, type, health, status FROM integrations ORDER BY name`),
    run(sql`SELECT id, code, name, status, updated_at FROM suppliers WHERE status = 'suspended'`),
    run(sql`SELECT id, title, message, severity, status, category, entity_type, entity_id, created_at, resolved_at FROM alerts WHERE created_at >= NOW() - INTERVAL 30 DAY ORDER BY created_at DESC`),
  ]);
  const list = tickets.map((t) => ({
    id: Number(t.id), code: String(t.code), subject: String(t.subject), cat: String(t.category), pri: String(t.priority), mine: Number(t.raised_by) === userId,
    by: String(t.raised_by_name), to: String(t.assignee), ref: t.ref ? String(t.ref) : "", impact: t.impact ? String(t.impact) : "", status: String(t.status), created: dt(t.created_at), updated: dt(t.updated_at),
    thread: msgs.filter((m) => Number(m.ticket_id) === Number(t.id)).map((m) => ({ id: Number(m.id), at: dt(m.created_at), who: Number(m.author_id) === userId ? "You" : String(m.author_name), text: String(m.body), file: m.file_name ? { name: String(m.file_name), size: Number(m.file_size ?? 0) } : null })),
  }));
  const feedback = Object.fromEntries(ARTICLES.map((a) => {
    const vs = votes.filter((v) => v.article === a.id), my = vs.find((v) => Number(v.user_id) === userId);
    return [a.id, { yes: vs.filter((v) => Number(v.helpful) === 1).length, no: vs.filter((v) => Number(v.helpful) === 0).length, mine: my ? Number(my.helpful) === 1 : null }];
  }));

  /* platform status: core components, then every integration that is not healthy and every suspended supplier */
  const latestAlert = (type: string, id: number) => alerts.find((a) => a.entity_type === type && Number(a.entity_id) === id && a.status !== "resolved");
  const typeHealth = (t: string) => { const xs = ints.filter((i) => i.type === t && i.status !== "disabled" && i.health !== "not monitored"); return xs.length && !xs.some((i) => i.health === "healthy") ? "Outage" : "Operational"; };
  const issues = ints.filter((i) => i.health === "degraded" || i.health === "down").map((i) => {
    const a = latestAlert("integration", Number(i.id));
    return { name: `${i.name} (${i.code})`, state: i.health === "down" ? "Outage" : "Degraded", note: a ? `${a.title}. See ALT-${String(a.id).padStart(6, "0")}.` : i.health === "down" ? "Calls are failing. See Integration Health." : "Error rate or latency above the warning level.", href: `/integrations/health?id=${i.id}` };
  });
  const suspended = sups.map((s) => ({ name: `${s.name} (${s.code})`, state: "Disabled", note: "Suspended by HBG after a quality review. Not a fault.", href: `/suppliers/${s.id}` }));
  const components = [
    ...issues, ...suspended,
    { name: "Admin portal and sign-in", state: "Operational", note: "", href: "" }, { name: "Survey routing", state: "Operational", note: "", href: "" },
    { name: "Demand API", state: typeHealth("demand"), note: "", href: "" }, { name: "Supply API", state: typeHealth("supply"), note: "", href: "" },
    { name: "Reports and exports", state: "Operational", note: "", href: "" }, { name: "Finance and billing", state: "Operational", note: "", href: "" }, { name: "Email and in-app notifications", state: "Operational", note: "", href: "" },
  ];
  const href = (a: Row) => (a.entity_type === "integration" ? `/integrations/health?id=${a.entity_id}` : a.entity_type === "survey" ? `/surveys/${a.entity_id}` : a.entity_type === "supplier" ? `/suppliers/${a.entity_id}` : "/alerts/history");
  const incidents = alerts.filter((a) => a.severity === "critical" || a.severity === "high").slice(0, 6).map((a) => ({
    at: dt(a.created_at), title: String(a.title), severity: String(a.severity).charAt(0).toUpperCase() + String(a.severity).slice(1),
    status: a.status === "resolved" ? "Resolved" : a.status === "acknowledged" ? "Monitoring" : "Open", href: href(a),
  }));
  return { tickets: list, feedback, components, incidents };
}
export type HelpData = Awaited<ReturnType<typeof loadHelp>>;
