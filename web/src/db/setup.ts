/* Sets up a new, empty database for staging or production: loads db/baseline.sql (structure and reference
   data, no demo data) and creates the first administrator. Refuses to run on a database that already has users.
   Usage (on the server, from web/):
     ADMIN_EMAIL=you@company.com ADMIN_NAME="Your Name" npm run db:setup
   The administrator's temporary password is printed once; change it after the first login.
   Then start api-service once: it creates its own tables (partner_*) and the InnovateMR client. */

import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import bcrypt from "bcryptjs";
import mysql from "mysql2/promise";
import { config } from "dotenv";

config({ path: ".env.local" });
config();

type Row = Record<string, unknown>;

async function main() {
  const url = process.env.DATABASE_URL;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase(), name = process.env.ADMIN_NAME?.trim() || "Administrator";
  if (!url) throw new Error("DATABASE_URL is not set.");
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("Set ADMIN_EMAIL to the first administrator's email address.");

  const conn = await mysql.createConnection({ uri: url, multipleStatements: true, timezone: "Z" });
  try {
    await conn.query("SET time_zone = '+00:00'");
    const [tables] = (await conn.query("SELECT COUNT(*) AS n FROM information_schema.tables WHERE table_schema = DATABASE()")) as unknown as [Row[]];
    if (Number(tables[0].n) > 0) {
      const [users] = (await conn.query("SELECT COUNT(*) AS n FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'users'")) as unknown as [Row[]];
      const [[count]] = Number(users[0].n) ? ((await conn.query("SELECT COUNT(*) AS n FROM users")) as unknown as [Row[]]) : [[{ n: 0 }]];
      if (Number(count.n) > 0) throw new Error("This database already has users. db:setup only runs on a new, empty database.");
      throw new Error("This database already has tables. Create a new, empty database for db:setup.");
    }

    const sql = readFileSync(resolve("db/baseline.sql"), "utf8");
    await conn.query(sql);
    console.log("baseline loaded");

    const [[role]] = (await conn.query("SELECT id FROM roles WHERE name = 'System Administrator' LIMIT 1")) as unknown as [Row[]];
    if (!role) throw new Error("The System Administrator role is missing from the baseline.");
    const password = randomBytes(12).toString("base64url");
    const [res] = (await conn.query(
      `INSERT INTO users (name, email, department, team, password_hash, role_id, status, auth_method, mfa_enabled, finance_access, data_clients, data_suppliers, data_projects, password_changed_at)
       VALUES (?, ?, 'Technology', 'Platform', ?, ?, 'active', 'Password', 0, 'Full', '"*"', '"*"', '"*"', UTC_TIMESTAMP())`,
      [name, email, await bcrypt.hash(password, 10), Number(role.id)])) as unknown as [{ insertId: number }];
    await conn.query("INSERT INTO user_roles (user_id, role_id, from_date) VALUES (?, ?, UTC_DATE())", [res.insertId, Number(role.id)]);

    console.log(`\nAdministrator created: ${email}\nTemporary password (shown once): ${password}\nLog in, then change the password under your profile.`);
  } finally {
    await conn.end();
  }
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
