"use server";

/* quota-management.php: Save Quotas (quotas, interlock, supplier caps, pacing, alerts; versioned and
   audited) and quota Sync Now. */

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, surveys, surveyQuotas, surveySuppliers } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { errorState, type ActionState } from "@/lib/actions";
import { CONFIG_READ_ONLY } from "@/config/survey-config";
import { QUOTA_GROUP_TYPES, quotaChanges, quotaSettingsOf, type QuotaSettings, type SupplierCap, type QuotaRow } from "@/config/quotas";
import { quotaStateOf } from "./state";

type Payload = { quotas: QuotaRow[]; settings: QuotaSettings; caps: SupplierCap[] };
const whole = (v: unknown, min: number, max = Number.MAX_SAFE_INTEGER) => Number.isInteger(Number(v)) && Number(v) >= min && Number(v) <= max;

export async function saveQuotas(id: number, _: ActionState, fd: FormData): Promise<NonNullable<ActionState> & { version?: number }> {
  try {
    const user = await assertPermission("surveys");
    const [s] = await db.select().from(surveys).where(eq(surveys.id, id));
    if (!s) return { error: "Survey not found" };
    if (CONFIG_READ_ONLY.includes(s.status)) return { error: `A ${s.status} survey cannot be edited.` };
    if (Number(fd.get("version")) !== s.quotaVersion) return { error: "Someone else saved this survey first. Reload to see their changes." };
    const note = String(fd.get("note") ?? "").trim();
    if (!note) return { error: "Please fix the highlighted fields.", fieldErrors: { note: "Add a short note for the quota history." } };

    const b = JSON.parse(String(fd.get("payload") ?? "{}")) as Payload;
    for (const q of b.quotas) {
      if (!q.name?.trim() || !q.cond?.trim()) return { error: "Each quota needs a name and a condition." };
      if (!(QUOTA_GROUP_TYPES as readonly string[]).includes(q.type)) return { error: `Unknown quota type ${q.type}.` };
      if (!whole(q.target, 1)) return { error: `Enter a target above 0 for ${q.name}.` };
      if (!whole(q.warn, 50, 99)) return { error: `Warn at for ${q.name} must be between 50 and 99%.` };
    }
    const keys = b.quotas.map((q) => `${q.type}|${q.name.trim().toLowerCase()}`);
    if (new Set(keys).size !== keys.length) return { error: "Quota names must be unique within a quota type." };
    if (b.caps.some((c) => !whole(c.cap, 0))) return { error: "Supplier caps must be 0 or more." };
    const p = b.settings.pacing;
    if (![p.daily, p.hourly].every((v) => v == null || whole(v, 1))) return { error: "Daily target and hourly limit must be whole numbers above 0." };
    if (!whole(b.settings.alerts.near, 50, 99)) return { error: "Nearing full threshold must be between 50 and 99%." };

    const before = await quotaStateOf(s);
    const settings = quotaSettingsOf(b.settings, s.source === "api", s.requiredCompletes);
    const changes = quotaChanges(before, { quotas: b.quotas, settings, caps: b.caps });
    if (!changes.length) return { error: "No changes to save." };

    const version = s.quotaVersion + 1;
    await db.transaction(async (tx) => {
      const keep = new Set(b.quotas.filter((q) => !q.id.startsWith("new")).map((q) => Number(q.id)));
      for (const o of before.quotas) if (!keep.has(Number(o.id))) await tx.delete(surveyQuotas).where(and(eq(surveyQuotas.id, Number(o.id)), eq(surveyQuotas.surveyId, id)));
      for (const q of b.quotas) {
        const target = Number(q.target);
        const row = {
          name: q.name.trim(), quotaType: q.type, criteria: q.cond.trim(), target, enforcement: q.flag === "Soft" ? "soft" : "hard", warnPct: Number(q.warn),
          status: q.closed ? "closed" : q.achieved >= target && q.flag === "Hard" ? "full" : "open",
        };
        if (q.id.startsWith("new")) await tx.insert(surveyQuotas).values({ surveyId: id, ...row });
        else await tx.update(surveyQuotas).set(row).where(and(eq(surveyQuotas.id, Number(q.id)), eq(surveyQuotas.surveyId, id), ne(surveyQuotas.quotaType, "Total")));
      }
      for (const c of b.caps) await tx.update(surveySuppliers).set({ maxCompletes: Number(c.cap) }).where(and(eq(surveySuppliers.id, c.id), eq(surveySuppliers.surveyId, id)));
      await tx.update(surveys).set({ quotaSettings: settings, quotaVersion: version }).where(eq(surveys.id, id));
    });
    const list = (k: "from" | "to") => changes.map((c) => `${c.label}: ${c[k]}`).join("; ");
    await audit(user.id, "updated", "survey", id, `saved quotas v${version} (${changes.length} change${changes.length > 1 ? "s" : ""}): ${note}`, { previous: list("from"), next: list("to") });
    revalidatePath(`/surveys/${id}`, "layout");
    revalidatePath("/surveys/quotas");
    return { ok: true, version };
  } catch (e) {
    return { ...errorState(e) };
  }
}

export async function syncQuotas(id: number): Promise<{ error?: string; at?: string }> {
  const user = await assertPermission("surveys");
  const [s] = await db.select({ source: surveys.source, name: surveys.name }).from(surveys).where(eq(surveys.id, id));
  if (s?.source !== "api") return { error: "Only API surveys sync quotas from a partner." };
  const at = new Date();
  await db.update(surveyQuotas).set({ syncedAt: at }).where(and(eq(surveyQuotas.surveyId, id), eq(surveyQuotas.source, "API")));
  await audit(user.id, "synced", "survey", id, `quota sync run manually for “${s.name}” (no partner changes)`);
  revalidatePath(`/surveys/${id}/quotas`);
  return { at: at.toISOString() };
}
