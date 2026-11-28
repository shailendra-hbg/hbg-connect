"use server";

/* help-support.php actions: reply to a ticket, mark resolved / reopen, rate an article. New tickets go through
   /api/help/tickets because they can carry a file. */

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, helpArticleVotes, supportTicketMessages, supportTickets } from "@/db";
import { requireUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { ARTICLES } from "@/config/help";

type Res = { ok?: boolean; error?: string; message?: string };

export async function replyTicket(id: number, textIn: string): Promise<Res> {
  try {
    const user = await requireUser();
    const text = textIn.trim().slice(0, 4000);
    if (text.length < 2) return { error: "Write a reply." };
    const [t] = await db.select().from(supportTickets).where(eq(supportTickets.id, id));
    if (!t) return { error: "Ticket not found." };
    if (t.status === "Resolved") return { error: "Reopen the ticket to reply." };
    const now = new Date();
    await db.insert(supportTicketMessages).values({ ticketId: id, authorId: user.id, authorName: user.name, body: text, createdAt: now });
    /* a reply from the person who raised it answers a "Waiting on you" */
    await db.update(supportTickets).set({ updatedAt: now, ...(t.status === "Waiting on you" && t.raisedBy === user.id ? { status: "In progress" } : {}) }).where(eq(supportTickets.id, id));
    await audit(user.id, "replied", "ticket", id, `${t.code}: ${text.slice(0, 200)}`);
    revalidatePath("/help");
    return { ok: true, message: "Reply sent" };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}

export async function setTicketStatus(id: number, kind: "resolve" | "reopen"): Promise<Res> {
  try {
    const user = await requireUser();
    const [t] = await db.select().from(supportTickets).where(eq(supportTickets.id, id));
    if (!t) return { error: "Ticket not found." };
    if (t.raisedBy !== user.id) return { error: "Only the person who raised the ticket can do that." };
    if ((kind === "resolve") === (t.status === "Resolved")) return { error: kind === "resolve" ? "The ticket is already resolved." : "The ticket is not resolved." };
    const now = new Date(), status = kind === "resolve" ? "Resolved" : "Open";
    await db.update(supportTickets).set({ status, updatedAt: now }).where(eq(supportTickets.id, id));
    await db.insert(supportTicketMessages).values({ ticketId: id, authorId: user.id, authorName: user.name, body: kind === "resolve" ? "Marked resolved." : "Reopened.", createdAt: now });
    await audit(user.id, kind === "resolve" ? "resolved" : "reopened", "ticket", id, t.code);
    revalidatePath("/help");
    return { ok: true, message: kind === "resolve" ? `${t.code} resolved` : `${t.code} reopened` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}

export async function voteArticle(article: string, helpful: boolean): Promise<Res> {
  try {
    const user = await requireUser();
    if (!ARTICLES.some((a) => a.id === article)) return { error: "Article not found." };
    await db.delete(helpArticleVotes).where(and(eq(helpArticleVotes.article, article), eq(helpArticleVotes.userId, user.id)));
    await db.insert(helpArticleVotes).values({ article, userId: user.id, helpful, createdAt: new Date() });
    revalidatePath("/help");
    return { ok: true };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}
