"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, integrations, integrationTestCases } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { errorState, type ActionState } from "@/lib/actions";
import { STANDARD_CASES, TEST_PRIORITIES, TEST_RESULTS, TEST_SUITES } from "@/config/integration-tests";

/* PRD 11.8: record a test result with evidence, add a test case, add the standard suite, sign off UAT.
   Results are recorded by the tester; nothing here calls the partner's API. */
const str = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);
const done = () => { revalidatePath("/integrations/testing"); return { ok: true }; };

export async function recordResult(id: number, _: ActionState | undefined, fd: FormData): Promise<ActionState | undefined> {
  try {
    const user = await assertPermission("integrations");
    const result = str(fd, "result", 10), actualStatus = fd.get("actualStatus") ? Number(fd.get("actualStatus")) : null;
    const actualResponse = str(fd, "actualResponse", 1000), evidence = str(fd, "evidence", 1000);
    if (!TEST_RESULTS.some(([v]) => v === result)) return { error: "Select a result." };
    if (actualStatus != null && !(Number.isInteger(actualStatus) && actualStatus >= 100 && actualStatus <= 599)) return { error: "HTTP status must be 100 to 599." };
    if (result !== "not_run" && !evidence) return { error: "Add evidence: a log reference, ticket or what you saw." };
    if (result === "failed" && !actualResponse) return { error: "Describe the actual response for a failed test." };
    const [prev] = await db.select().from(integrationTestCases).where(eq(integrationTestCases.id, id));
    if (!prev) return { error: "Test case not found." };
    const run = result !== "not_run";
    await db.update(integrationTestCases).set({ result, actualStatus: run ? actualStatus : null, actualResponse: run ? actualResponse || null : null, evidence: run ? evidence : null, runBy: run ? user.id : null, runAt: run ? new Date() : null }).where(eq(integrationTestCases.id, id));
    await audit(user.id, "updated", "integration_test", id, `recorded ${prev.code} on integration #${prev.integrationId} as ${result.replace("_", " ")}`, { previous: prev.result, next: result });
    return done();
  } catch (e) {
    return errorState(e);
  }
}

export async function addTestCase(integrationId: number, _: ActionState | undefined, fd: FormData): Promise<ActionState | undefined> {
  try {
    const user = await assertPermission("integrations");
    const code = str(fd, "code", 20).toUpperCase(), suite = str(fd, "suite", 40), name = str(fd, "name", 200), method = str(fd, "method", 8), endpoint = str(fd, "endpoint", 300);
    const expectedStatus = Number(fd.get("expectedStatus")), expectedResponse = str(fd, "expectedResponse", 500), priority = str(fd, "priority", 10);
    if (!/^[A-Z0-9-]{2,20}$/.test(code)) return { error: "Enter a code like QUOTA-02." };
    if (!TEST_SUITES.includes(suite as never) || !TEST_PRIORITIES.includes(priority as never)) return { error: "Select the suite and priority." };
    if (!name || !endpoint || !expectedResponse) return { error: "Enter the name, endpoint and expected response." };
    if (!["GET", "POST", "PUT", "PATCH", "DELETE"].includes(method)) return { error: "Select the method." };
    if (!(Number.isInteger(expectedStatus) && expectedStatus >= 100 && expectedStatus <= 599)) return { error: "Expected HTTP status must be 100 to 599." };
    const dup = await db.select({ id: integrationTestCases.id }).from(integrationTestCases).where(and(eq(integrationTestCases.integrationId, integrationId), eq(integrationTestCases.code, code)));
    if (dup.length) return { error: `${code} already exists for this integration.` };
    const [{ id }] = await db.insert(integrationTestCases).values({ integrationId, code, suite, name, method, endpoint, expectedStatus, expectedResponse, priority }).$returningId();
    await audit(user.id, "created", "integration_test", id, `added test case ${code} to integration #${integrationId}`);
    return done();
  } catch (e) {
    return errorState(e);
  }
}

export async function addStandardCases(integrationId: number): Promise<ActionState> {
  try {
    const user = await assertPermission("integrations");
    const [i] = await db.select({ type: integrations.type }).from(integrations).where(eq(integrations.id, integrationId));
    if (!i) return { error: "Integration not found." };
    const std = STANDARD_CASES[i.type === "supply" ? "supply" : "demand"];
    const have = new Set((await db.select({ code: integrationTestCases.code }).from(integrationTestCases).where(eq(integrationTestCases.integrationId, integrationId))).map((r) => r.code));
    const add = std.filter(([c]) => !have.has(c));
    if (!add.length) return { error: "All standard test cases are already there." };
    await db.insert(integrationTestCases).values(add.map(([code, suite, name, method, endpoint, expectedStatus, expectedResponse, priority]) => ({ integrationId, code, suite, name, method, endpoint, expectedStatus, expectedResponse, priority })));
    await audit(user.id, "created", "integration", integrationId, `added ${add.length} standard test cases`);
    return done();
  } catch (e) {
    return errorState(e);
  }
}

/** UAT sign-off: allowed once every critical and high case passed and nothing failed or is blocked */
export async function signOffUat(integrationId: number): Promise<ActionState> {
  try {
    const user = await assertPermission("integrations");
    const cases = await db.select({ p: integrationTestCases.priority, r: integrationTestCases.result }).from(integrationTestCases).where(eq(integrationTestCases.integrationId, integrationId));
    if (!cases.length) return { error: "Add and run the test cases first." };
    if (cases.some((c) => c.r === "failed" || c.r === "blocked" || (c.p !== "medium" && c.r !== "passed"))) return { error: "Every critical and high case must pass, with nothing failed or blocked." };
    const [i] = await db.select({ uat: integrations.uatCertifiedAt, stage: integrations.lifecycleStage }).from(integrations).where(eq(integrations.id, integrationId));
    if (!i || i.uat) return { error: "UAT is already signed off." };
    const today = new Date(new Date().toISOString().slice(0, 10));
    await db.update(integrations).set({ uatCertifiedAt: today, ...(i.stage !== "production" ? { lifecycleStage: "certification" } : {}) }).where(eq(integrations.id, integrationId));
    const passed = cases.filter((c) => c.r === "passed").length;
    await audit(user.id, "updated", "integration", integrationId, `signed off UAT with ${passed} of ${cases.length} test cases passed`, { previous: i.stage, next: "certification" });
    revalidatePath("/admin/api-settings");
    return done();
  } catch (e) {
    return errorState(e);
  }
}
