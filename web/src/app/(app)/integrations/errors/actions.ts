"use server";

/* api-errors.php → API Error Details: Save Resolution (status, owner, resolution date, notes) */

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, apiErrors } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { errorState, parseForm, type ActionState } from "@/lib/actions";

const schema = z.object({
  status: z.enum(["open", "investigating", "monitoring", "resolved"]),
  ownerId: z.coerce.number().int().positive().optional().or(z.literal("").transform(() => undefined)),
  resolvedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("").transform(() => undefined)),
  notes: z.string().trim().max(2000),
}).refine((v) => v.status !== "resolved" || (v.resolvedAt && v.notes), { message: "Resolution date and notes are required to resolve an error", path: ["notes"] });

export async function saveResolution(id: number, _: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const user = await assertPermission("integrations");
    if (!canDo(user.permissions, "API.Integration.Edit")) throw new Error("You don't have permission to do that");
    const parsed = parseForm(schema, fd);
    if (parsed.state) return parsed.state;
    const v = parsed.data;
    const [cur] = await db.select().from(apiErrors).where(eq(apiErrors.id, id));
    if (!cur) throw new Error("Error record not found");
    await db.update(apiErrors).set({ status: v.status, ownerId: v.ownerId ?? null, resolvedAt: v.status === "resolved" ? v.resolvedAt! : null, notes: v.notes || null }).where(eq(apiErrors.id, id));
    await audit(user.id, "update", "api_error", id, `Updated ERR-${String(id).padStart(6, "0")} (${cur.errorCode})`, { previous: cur.status, next: v.status });
    revalidatePath("/integrations/errors");
    return { ok: true };
  } catch (e) {
    return errorState(e);
  }
}
