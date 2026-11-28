/* help-support.php: download a file attached to a ticket message */

import { readFile } from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import { db, supportTicketMessages } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { HELP_ROOT } from "@/lib/help";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getCurrentUser())) return new Response("Sign in again.", { status: 401 });
  const [m] = await db.select().from(supportTicketMessages).where(eq(supportTicketMessages.id, Number((await params).id)));
  if (!m?.filePath || !/^[\w-]+\.\w+$/.test(m.filePath)) return new Response("Not found", { status: 404 });
  try {
    const buf = await readFile(path.join(process.cwd(), HELP_ROOT, m.filePath));
    return new Response(new Uint8Array(buf), { headers: { "Content-Type": m.fileMime ?? "application/octet-stream", "Content-Disposition": `attachment; filename="${(m.fileName ?? "file").replace(/"/g, "")}"`, "X-Content-Type-Options": "nosniff" } });
  } catch { return new Response("Not found", { status: 404 }); }
}
