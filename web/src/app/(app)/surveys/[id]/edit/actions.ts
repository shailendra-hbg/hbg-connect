"use server";

/* survey-configuration.php: Save Changes (versioned, audited, effective-dated CPI) and Sync Now. */

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, projects, surveys, surveyCpiHistory } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { errorState, type ActionState } from "@/lib/actions";
import { deviceLabel } from "@/config/options";
import { SURVEY_COUNTRIES } from "@/config/survey-create";
import {
  CONFIG_FIELDS, CONFIG_READ_ONLY, MARKET_LOCKED, SYNC_INTERVALS, configChanges, configText, controlsOf, paramsText,
  type ConfigValues, type SurveyControls,
} from "@/config/survey-config";
import { valuesOf } from "./values";

const invalid = (fieldErrors: Record<string, string>) => ({ error: "Please fix the highlighted fields.", fieldErrors });
const https = (v: string) => !v || /^https:\/\/\S+$/.test(v);
const int = (v: unknown, min: number, max = Number.MAX_SAFE_INTEGER) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
};

export async function saveSurveyConfig(id: number, _: ActionState, fd: FormData): Promise<NonNullable<ActionState> & { version?: number }> {
  try {
    const user = await assertPermission("surveys");
    const [s] = await db.select().from(surveys).where(eq(surveys.id, id));
    if (!s) return { error: "Survey not found" };
    if (CONFIG_READ_ONLY.includes(s.status)) return { error: `A ${s.status} survey cannot be edited.` };
    /* reject if someone else saved first */
    if (Number(fd.get("version")) !== s.configVersion) return { error: "Someone else saved this survey first. Reload to see their changes." };

    const v = JSON.parse(String(fd.get("payload") ?? "{}")) as ConfigValues;
    const note = String(fd.get("note") ?? "").trim();
    const cpiFrom = String(fd.get("cpiFrom") ?? "");
    const before = valuesOf(s);
    const changed = configChanges(before, v);
    if (!changed.length) return { error: "No changes to save." };

    /* validation, mirroring the form */
    const e: Record<string, string> = {};
    if (!v.name?.trim()) e.name = "Enter a survey name.";
    const [proj] = await db.select({ clientId: projects.clientId, code: projects.code }).from(projects).where(eq(projects.id, Number(v.projectId)));
    if (!proj || proj.clientId !== s.clientId) e.projectId = "Select a project of this client.";
    const market = SURVEY_COUNTRIES.find((c) => c.code === v.country);
    if (!market) e.country = "Select a country.";
    else if (!(market.languages as readonly string[]).includes(v.language)) e.language = "Select a language for this country.";
    if (MARKET_LOCKED.includes(s.status) && (v.country !== s.country || v.language !== s.language)) e.country = "Country and language are locked once a survey has been Live.";
    if (!v.startDate) e.startDate = "Select a start date.";
    if (!v.endDate || (v.startDate && v.endDate < v.startDate)) e.endDate = "Select an end date after the start date.";
    if (!v.surveyUrl?.trim() || !https(v.surveyUrl.trim())) e.surveyUrl = "Enter a valid https URL.";
    if (!https(v.testUrl?.trim() ?? "")) e.testUrl = "Enter a valid https URL.";
    const cpi = Number(v.cpi);
    if (!(cpi > 0)) e.cpi = "Enter the client CPI.";
    const loi = int(v.loi, 1, 120), ir = int(v.ir, 1, 100), required = int(v.requiredCompletes, 1);
    if (loi == null) e.loi = "Enter LOI in minutes (1–120).";
    if (ir == null) e.ir = "Enter IR between 1 and 100.";
    if (required == null) e.requiredCompletes = "Enter the number of completes.";
    else if (required < s.completes) e.requiredCompletes = `This survey already has ${s.completes.toLocaleString()} completes.`;
    if (!v.devices?.length) e.devices = "Select at least one device.";
    const cpiChanged = changed.includes("cpi") || changed.includes("currency");
    const effective = cpiFrom ? new Date(cpiFrom) : null;
    if (cpiChanged && (!effective || Number.isNaN(effective.getTime()))) e.cpiFrom = "Choose when the new CPI starts.";
    if (!(SYNC_INTERVALS as readonly string[]).includes(v.syncInterval)) e.syncInterval = "Select a sync interval.";
    if (!note) e.note = "Add a short note for the version history.";
    if (Object.keys(e).length) return invalid(e);

    const controls: SurveyControls = controlsOf({
      autoClose: !!v.autoClose, overQuota: int(v.overQuota, 0, 100) ?? 0, closeAtEnd: !!v.closeAtEnd,
      autoPause: !!v.autoPause, pauseConv: int(v.pauseConv, 0, 100) ?? 0, pauseAfter: int(v.pauseAfter, 0) ?? 0,
      dailyCap: v.dailyCap == null || String(v.dailyCap) === "" ? null : int(v.dailyCap, 1),
      dupRid: !!v.dupRid, dupIp: !!v.dupIp, dupDevice: !!v.dupDevice, blockVpn: !!v.blockVpn, geoMatch: !!v.geoMatch,
      speeder: !!v.speeder, speederPct: int(v.speederPct, 1, 100) ?? 33, maxPerIp: int(v.maxPerIp, 1) ?? 1,
      autoSync: !!v.autoSync, syncInterval: v.syncInterval, lockCpi: !!v.lockCpi, lockLoiIr: !!v.lockLoiIr, lockQuotas: !!v.lockQuotas, lockStatus: !!v.lockStatus,
    });
    const params = paramsText(v.params ?? []);
    const version = s.configVersion + 1;
    await db.update(surveys).set({
      externalRef: v.externalRef?.trim() || null, name: v.name.trim(), projectId: Number(v.projectId), country: v.country, language: v.language,
      startDate: new Date(v.startDate), endDate: new Date(v.endDate), surveyUrl: v.surveyUrl.trim(), testUrl: v.testUrl?.trim() || null,
      entryParams: params || null, entryParam: params.split("=")[0] || "rid",
      cpi, currency: v.currency, loi: loi!, ir: ir!, requiredCompletes: required!, device: deviceLabel(v.devices), targetAudience: v.targetAudience?.trim() || null,
      configSettings: controls, configVersion: version,
    }).where(eq(surveys.id, id));
    if (cpiChanged) await db.insert(surveyCpiHistory).values({ surveyId: id, cpi, currency: v.currency, effectiveFrom: effective!, createdBy: user.id });

    /* one audit record per save: the version, the note and each field's before → after */
    const [oldProj] = changed.includes("projectId") ? await db.select({ code: projects.code }).from(projects).where(eq(projects.id, s.projectId)) : [];
    const line = (k: keyof ConfigValues, src: ConfigValues) =>
      `${CONFIG_FIELDS[k][0]}: ${k === "projectId" ? (src === v ? proj!.code : oldProj?.code ?? src.projectId) : configText(k, src[k])}`;
    const pricing = cpiChanged ? ` · CPI ${cpi.toFixed(2)} ${v.currency} from ${cpiFrom.replace("T", " ")}` : "";
    await audit(user.id, "updated", "survey", id, `saved configuration v${version} (${changed.length} change${changed.length > 1 ? "s" : ""})${pricing}: ${note}`, {
      previous: changed.map((k) => line(k, before)).join("; "), next: changed.map((k) => line(k, v)).join("; "),
    });
    revalidatePath(`/surveys/${id}`, "layout");
    revalidatePath("/surveys");
    return { ok: true, version };
  } catch (err) {
    return { ...errorState(err) };
  }
}

export async function syncSurveyNow(id: number): Promise<{ error?: string; at?: string }> {
  const user = await assertPermission("surveys");
  const [s] = await db.select({ source: surveys.source, name: surveys.name }).from(surveys).where(eq(surveys.id, id));
  if (s?.source !== "api") return { error: "Only API surveys sync from a partner." };
  const at = new Date();
  await db.update(surveys).set({ lastSyncedAt: at }).where(eq(surveys.id, id));
  await audit(user.id, "synced", "survey", id, `API sync run manually for “${s.name}”`);
  revalidatePath(`/surveys/${id}`, "layout");
  return { at: at.toISOString() };
}
