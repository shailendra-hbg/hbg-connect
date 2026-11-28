"use server";

/* integration-failures.php: Pause / Resume an integration, Test Connection, run a sync job by hand. Each lands in the
   integration's change log (audit log). */

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, integrations, syncJobs } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";

type Res = { ok?: boolean; error?: string; message?: string };
async function gate(perm: string) {
  const user = await assertPermission("alerts");
  if (!canDo(user.permissions, perm)) throw new Error("You don't have permission to do that");
  return user;
}
const refresh = () => { revalidatePath("/alerts/integrations"); revalidatePath("/integrations"); revalidatePath("/integrations/health"); };

export async function togglePause(id: number): Promise<Res> {
  try {
    const [i] = await db.select().from(integrations).where(eq(integrations.id, id));
    if (!i) return { error: "Integration not found." };
    if (!["active", "paused"].includes(i.status)) return { error: `A ${i.status} integration cannot be paused or resumed here.` };
    const pause = i.status === "active";
    const user = await gate(pause ? "API.Integration.Deactivate" : "API.Integration.Activate");
    await db.update(integrations).set({ status: pause ? "paused" : "active" }).where(eq(integrations.id, id));
    await audit(user.id, "status_changed", "integration", id, pause ? "Integration paused by hand" : "Integration resumed by hand", { previous: i.status, next: pause ? "paused" : "active" });
    refresh();
    return { ok: true, message: `${i.name} ${pause ? "paused" : "resumed"}` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}

/** HEAD request to the configured production base URL (set by administrators in API Settings) */
export async function testIntegration(id: number): Promise<Res> {
  try {
    const user = await gate("API.Integration.Edit");
    const [i] = await db.select().from(integrations).where(eq(integrations.id, id));
    if (!i?.baseUrl) return { error: "Set a production base URL in API Settings first." };
    const started = Date.now();
    let result: string;
    try {
      const res = await fetch(i.baseUrl, { method: "HEAD", signal: AbortSignal.timeout(5000), redirect: "manual" });
      result = `${res.status} in ${Date.now() - started} ms`;
    } catch (err) {
      result = `Failed after ${Date.now() - started} ms: ${err instanceof Error ? (err.cause as { code?: string })?.code ?? err.message : "error"}`;
    }
    await db.update(integrations).set({ lastTestAt: new Date(), lastTestResult: `Production ${result}`.slice(0, 300) }).where(eq(integrations.id, id));
    await audit(user.id, "tested", "integration", id, `Connection test: ${result}`);
    refresh();
    return { ok: true, message: `Connection test: ${result}` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}

export async function runSyncJob(id: number): Promise<Res> {
  try {
    const user = await gate("API.Integration.Edit");
    const [j] = await db.select().from(syncJobs).where(eq(syncJobs.id, id));
    if (!j) return { error: "Sync job not found." };
    const [i] = await db.select({ status: integrations.status, name: integrations.name }).from(integrations).where(eq(integrations.id, j.integrationId));
    if (i?.status !== "active") return { error: `${i?.name ?? "The integration"} is ${i?.status ?? "missing"}; resume it before running its jobs.` };
    const note = "Queued by hand; runs on the next worker cycle";
    await db.update(syncJobs).set({ lastRunAt: new Date(), lastRunBy: user.id, lastNote: note }).where(eq(syncJobs.id, id));
    await audit(user.id, "sync_run", "integration", j.integrationId, `${j.name} run by hand (${j.endpoint})`);
    refresh();
    return { ok: true, message: `${j.name} for ${i.name} queued` };
  } catch (e) { return { error: e instanceof Error ? e.message : "Failed" }; }
}
