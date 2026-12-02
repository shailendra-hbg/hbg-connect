/* help-support.php: support tickets with their threads, and article feedback. The original tickets are moved so the
   newest falls on today. "You" in the original is the admin user. Run standalone with: npx tsx src/db/help.ts */

import { sql } from "drizzle-orm";
import type { MySql2Database } from "drizzle-orm/mysql2";

type Exec = Pick<MySql2Database, "execute">;
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
const ME = "You";

/* [id, subject, category, priority, raisedBy, assignee, created, updated, status, ref, thread [[when, who, text]]] */
const TICKETS: [string, string, string, string, string, string, string, string, string, string, [string, string, string][]][] = [
  ["TKT-1042", "Toluna \"Reconciling\" status needs a mapping", "API and integrations", "P2", ME, "Neha Rao", "2026-10-19 09:30", "2026-10-19 12:45", "In progress", "ALT-000342",
    [["2026-10-19 09:30", ME, "Toluna started sending \"Reconciling\" this morning. 37 respondents are Pending on SUR-000004."], ["2026-10-19 10:05", "Neha Rao", "Confirmed. Toluna added the code without notice. Adding it as Pending for now and asking them what it means."], ["2026-10-19 12:45", "Neha Rao", "Toluna say it maps to Complete after their own check. Testing the mapping in sandbox before I change live."]]],
  ["TKT-1039", "September finance export times out", "Finance and billing", "P3", ME, "Arjun Mehta", "2026-10-14 16:10", "2026-10-17 11:20", "Waiting on you", "REC-2609",
    [["2026-10-14 16:10", ME, "Exporting all September transactions stops after a minute with no file."], ["2026-10-15 09:40", "Arjun Mehta", "Large exports now run in the background since 4.8. Can you try again and check Export Center?"], ["2026-10-17 11:20", "Arjun Mehta", "Checking in. Did the file arrive in Export Center?"]]],
  ["TKT-1037", "Mobile Pulse postbacks returning 401", "API and integrations", "P2", "Priya Sharma", "Neha Rao", "2026-10-18 22:55", "2026-10-19 08:15", "In progress", "INT-011",
    [["2026-10-18 22:55", "Priya Sharma", "About 9% of postbacks to Mobile Pulse fail with 401 since 22:40."], ["2026-10-19 08:15", "Neha Rao", "Their secret was rotated on one server only. They are fixing it under MP-2231. Failed postbacks are kept for replay."]]],
  ["TKT-1036", "Survey SUR-000017 stuck in Testing", "Surveys and projects", "P3", "Rahul Verma", "Kavya Iyer", "2026-10-16 10:00", "2026-10-16 14:30", "Resolved", "SUR-000017",
    [["2026-10-16 10:00", "Rahul Verma", "All checks look green but it will not move to Ready."], ["2026-10-16 14:30", "Kavya Iyer", "The household income qualification used an old code. Updated it and the survey is now Ready."]]],
  ["TKT-1035", "Add Japanese to the survey language list", "Feature request", "P4", ME, "Product Team", "2026-10-03 11:00", "2026-10-10 17:00", "Resolved", "",
    [["2026-10-03 11:00", ME, "Two clients want Japan studies. Can Japanese be added to the language master list?"], ["2026-10-10 17:00", "Product Team", "Added in System Settings > Master Data > Languages."]]],
  ["TKT-1033", "Supplier allocation does not add up after edit", "Supply and routing", "P3", "Sanjay Kulkarni", "Supply Team", "2026-10-15 13:20", "2026-10-15 13:20", "Open", "SUR-000009",
    [["2026-10-15 13:20", "Sanjay Kulkarni", "After lowering Cint to 20% the total shows 95%. I expected the rest to rebalance."]]],
  ["TKT-1031", "Invite email not received", "Account and access", "P3", "Meera Pillai", "Platform Support", "2026-10-13 09:05", "2026-10-13 10:10", "Resolved", "USR-0021",
    [["2026-10-13 09:05", "Meera Pillai", "New starter did not get their invite."], ["2026-10-13 10:10", "Platform Support", "Their mail server blocked it. Resent after they allowed hbgconnect.com."]]],
  ["TKT-1028", "Duplicate completes from Rewards Republic", "Supply and routing", "P1", "Priya Sharma", "Supply Team", "2026-10-16 10:40", "2026-10-16 12:00", "Resolved", "SUP-0214",
    [["2026-10-16 10:40", "Priya Sharma", "41% of completes from Rewards Republic in the last hour are duplicates. Impact: client data on 3 live surveys."], ["2026-10-16 11:05", "Supply Team", "Supplier suspended and traffic stopped. Reversals queued for reconciliation."], ["2026-10-16 12:00", "Supply Team", "Closed. Follow-up review with the supplier is booked."]]],
  ["TKT-1024", "Can approvers see the payment file before approving?", "Finance and billing", "P4", "Arjun Mehta", "Product Team", "2026-10-06 15:00", "2026-10-09 10:00", "Open", "",
    [["2026-10-06 15:00", "Arjun Mehta", "Approvers want a preview of the payment file next to the approve button."]]],
];

export async function seedHelp(db: Exec) {
  const run = (s: string) => db.execute(sql.raw(s));
  await run(`CREATE TABLE IF NOT EXISTS support_tickets (id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(12) NOT NULL UNIQUE, subject VARCHAR(160) NOT NULL, category VARCHAR(40) NOT NULL,
    priority CHAR(2) NOT NULL, raised_by INT NULL, raised_by_name VARCHAR(80) NOT NULL, assignee VARCHAR(80) NOT NULL, ref VARCHAR(40) NULL, impact VARCHAR(300) NULL, status VARCHAR(20) NOT NULL,
    created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL, INDEX st_status_idx (status))`);
  await run(`CREATE TABLE IF NOT EXISTS support_ticket_messages (id INT AUTO_INCREMENT PRIMARY KEY, ticket_id INT NOT NULL, author_id INT NULL, author_name VARCHAR(80) NOT NULL, body TEXT NOT NULL,
    file_name VARCHAR(200) NULL, file_path VARCHAR(300) NULL, file_mime VARCHAR(100) NULL, file_size INT NULL, created_at DATETIME NOT NULL, INDEX stm_ticket_idx (ticket_id))`);
  await run(`CREATE TABLE IF NOT EXISTS help_article_votes (id INT AUTO_INCREMENT PRIMARY KEY, article VARCHAR(10) NOT NULL, user_id INT NOT NULL, helpful TINYINT(1) NOT NULL, created_at DATETIME NOT NULL,
    UNIQUE KEY hav_unique (article, user_id))`);
  await run("DELETE FROM support_ticket_messages"); await run("DELETE FROM support_tickets"); await run("DELETE FROM help_article_votes");
  const [[admin]] = (await db.execute(sql.raw("SELECT id, name FROM users ORDER BY id LIMIT 1"))) as unknown as [{ id: number; name: string }[]];
  /* the original newest activity (19 Oct, 12:45) moves to 2 hours ago */
  const shift = Date.now() - 2 * 3600_000 - Date.parse("2026-10-19T12:45:00Z");
  const at = (s: string) => new Date(Date.parse(`${s.replace(" ", "T")}:00Z`) + shift).toISOString().slice(0, 19).replace("T", " ");
  const who = (n: string) => (n === ME ? { id: admin.id, name: admin.name } : { id: null, name: n });
  for (const [code, subject, cat, pri, by, to, created, updated, status, ref, thread] of TICKETS) {
    const r = who(by);
    await run(`INSERT INTO support_tickets (code, subject, category, priority, raised_by, raised_by_name, assignee, ref, status, created_at, updated_at) VALUES
      ('${code}', '${esc(subject)}', '${cat}', '${pri}', ${r.id ?? "NULL"}, '${esc(r.name)}', '${esc(to)}', ${ref ? `'${ref}'` : "NULL"}, '${status}', '${at(created)}', '${at(updated)}')`);
    for (const [w, a, text] of thread) {
      const u = who(a);
      await run(`INSERT INTO support_ticket_messages (ticket_id, author_id, author_name, body, created_at) SELECT id, ${u.id ?? "NULL"}, '${esc(u.name)}', '${esc(text)}', '${at(w)}' FROM support_tickets WHERE code = '${code}'`);
    }
  }
  /* earlier feedback on a few articles */
  const votes: [string, number, number][] = [["KB-117", 3, 1], ["KB-117", 4, 1], ["KB-120", 5, 1], ["KB-127", 3, 1], ["KB-127", 8, 0], ["KB-115", 8, 1], ["KB-128", 4, 0]];
  for (const [a, u, h] of votes) await run(`INSERT IGNORE INTO help_article_votes (article, user_id, helpful, created_at) VALUES ('${a}', ${u}, ${h}, NOW())`);
  return { tickets: TICKETS.length };
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("db/help.ts")) {
  (async () => {
    (await import("./guard")).refuseInProduction("db/help.ts");
    const { config } = await import("dotenv");
    config({ path: ".env.local" }); config();
    const mysql = (await import("mysql2/promise")).default;
    const { drizzle } = await import("drizzle-orm/mysql2");
    const { utcSessions } = await import("./utc");
    const pool = utcSessions(mysql.createPool({ uri: process.env.DATABASE_URL! }));
    console.log(await seedHelp(drizzle(pool)));
    await pool.end();
  })();
}
