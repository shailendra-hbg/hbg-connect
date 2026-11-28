/* help-support.php Raise a Ticket: validates, stores the optional file and opens the ticket with the first message.
   Nothing is emailed from here; a P1 adds a note that the team's on-call was alerted. */

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, supportTicketMessages, supportTickets } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { HELP_ROOT } from "@/lib/help";
import { CATEGORY_TEAM, FILE_TYPES, MAX_FILE, PRIORITIES, REF_RE, TICKET_CATS } from "@/config/help";

const MIME: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", pdf: "application/pdf", csv: "text/csv", txt: "text/plain", har: "application/json" };
const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Sign in again.", 401);
  const fd = await req.formData();
  const cat = String(fd.get("category") ?? ""), pri = String(fd.get("priority") ?? ""), ref = String(fd.get("ref") ?? "").trim().toUpperCase();
  const subject = String(fd.get("subject") ?? "").trim(), desc = String(fd.get("description") ?? "").trim(), impact = String(fd.get("impact") ?? "").trim(), file = fd.get("file");
  if (!TICKET_CATS.includes(cat)) return fail("Choose a category.");
  if (!PRIORITIES.some(([p]) => p === pri)) return fail("Choose a priority.");
  if (subject.length < 10 || subject.length > 120) return fail("Subject must be 10 to 120 characters.");
  if (desc.length < 30) return fail("Describe the problem in at least 30 characters.");
  if (ref && !REF_RE.test(ref)) return fail("Related ID is not an HBG ID.");
  if (pri === "P1" && impact.length < 5) return fail("P1 tickets need the business impact.");
  let stored: { name: string; path: string; mime: string; size: number } | null = null;
  if (file instanceof File && file.size > 0) {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!FILE_TYPES.includes(ext)) return fail(`Attach a ${FILE_TYPES.join(", ")} file.`);
    if (file.size > MAX_FILE) return fail("The file is larger than 10 MB.");
    stored = { name: file.name.slice(0, 200), path: `${randomUUID()}.${ext}`, mime: MIME[ext], size: file.size };
  }
  const res = (await db.execute(sql`SELECT COALESCE(MAX(CAST(SUBSTRING(code, 5) AS UNSIGNED)), 1000) + 1 AS n FROM support_tickets`)) as unknown as [{ n: number }[]];
  const code = `TKT-${res[0][0].n}`, now = new Date(), team = CATEGORY_TEAM[cat];
  await db.insert(supportTickets).values({ code, subject, category: cat, priority: pri, raisedBy: user.id, raisedByName: user.name, assignee: team, ref: ref || null, impact: pri === "P1" ? impact.slice(0, 300) : null, status: "Open", createdAt: now, updatedAt: now });
  const [t] = await db.select({ id: supportTickets.id }).from(supportTickets).where(eq(supportTickets.code, code));
  /* the file is written once the ticket exists, so a failed request leaves nothing behind */
  if (stored && file instanceof File) {
    await mkdir(path.join(process.cwd(), HELP_ROOT), { recursive: true });
    await writeFile(path.join(process.cwd(), HELP_ROOT, stored.path), Buffer.from(await file.arrayBuffer()));
  }
  await db.insert(supportTicketMessages).values({ ticketId: t.id, authorId: user.id, authorName: user.name, body: `${desc}${pri === "P1" ? `\n\nBusiness impact: ${impact}` : ""}`.slice(0, 4000),
    fileName: stored?.name ?? null, filePath: stored?.path ?? null, fileMime: stored?.mime ?? null, fileSize: stored?.size ?? null, createdAt: now });
  if (pri === "P1") await db.insert(supportTicketMessages).values({ ticketId: t.id, authorId: null, authorName: "HBG Connect", body: `${team} on-call has been alerted.`, createdAt: new Date(now.getTime() + 1000) });
  await audit(user.id, "created", "ticket", t.id, `${code} ${pri} ${cat}: ${subject}`);
  revalidatePath("/help");
  return Response.json({ code, team });
}
