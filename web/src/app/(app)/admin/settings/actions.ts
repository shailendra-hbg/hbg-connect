"use server";

/* system-settings.php: Save an area (with its alert rules or module availability) and Save a master data value.
   Every save needs a reason and is written to the Audit Log (entity "setting"). */

import { and, eq, inArray, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, alertRules, masterData, settings } from "@/db";
import { assertPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { canDo } from "@/lib/permissions";
import { errorState } from "@/lib/actions";
import {
  AREAS, CHANNELS, FIELDS, MODULE_LIST, NOT_BUILT, RULES_BY_SETTING, RULE_WINDOWS, SEVERITIES, TEAMS, moduleKey, settingErrors, show, thresholdText, type Area, type Rule,
} from "@/config/system-settings";

type Result = { ok?: boolean; error?: string; fieldErrors?: Record<string, string> };
const gate = async () => {
  const user = await assertPermission("admin");
  if (!canDo(user.permissions, "Settings.Configure")) throw new Error("You don't have permission to change settings");
  return user;
};

export async function saveSettings(area: Area, values: Record<string, string>, reason: string, rules?: Rule[], modules?: Record<string, string>): Promise<Result> {
  try {
    const user = await gate();
    const keys = FIELDS[area].map((f) => f.key);
    const stored = await db.select().from(settings).where(inArray(settings.key, keys));
    const before = Object.fromEntries(keys.map((k) => [k, stored.find((r) => r.key === k)?.value ?? FIELDS[area].find((f) => f.key === k)!.def]));
    const next = Object.fromEntries(keys.map((k) => [k, String(values[k] ?? before[k]).trim()]));
    const savedRules: Rule[] = (await db.select().from(alertRules)).map(({ cooldownMin, ...r }) => ({ ...r, cooldown: cooldownMin }));
    const ruleSet = area === "notify" && rules ? rules : savedRules;
    const e = settingErrors(area, next, ruleSet);

    /* alert rule edits (Notifications) */
    const ruleChanges: string[] = [];
    if (area === "notify" && rules) {
      for (const r of rules) {
        const o = savedRules.find((x) => x.id === r.id);
        if (!o) return { error: "Unknown alert rule." };
        if (!(Number(r.threshold) > 0) || !RULE_WINDOWS.includes(r.window) || !(SEVERITIES as readonly string[]).includes(r.severity) || !r.teams.length || r.teams.some((t) => !TEAMS.includes(t))) return { error: `Check ${r.name}: threshold, window, severity and at least one team.` };
        if (!r.channels.length || r.channels.some((c) => !CHANNELS.some(([n, ok]) => n === c && ok))) return { error: `${r.name} needs at least one approved channel (In-app or Email).` };
        if (!(Number(r.cooldown) >= 0 && Number(r.cooldown) <= 10080)) return { error: `Check the repeat window of ${r.name}.` };
        const parts = [
          ...(Number(o.threshold) !== Number(r.threshold) ? [`threshold ${thresholdText(o)} to ${thresholdText(r)}`] : []), ...(o.window !== r.window ? [`window ${o.window} to ${r.window}`] : []),
          ...(o.severity !== r.severity ? [`severity ${o.severity} to ${r.severity}`] : []), ...(o.teams.join() !== r.teams.join() ? [`sent to ${r.teams.join(", ")}`] : []),
          ...(o.channels.join() !== r.channels.join() ? [`channels ${r.channels.join(", ")}`] : []), ...(o.cooldown !== Number(r.cooldown) ? [`repeat after ${r.cooldown} min`] : []),
          ...(o.active !== r.active ? [r.active ? "switched on" : "switched off"] : []),
        ];
        if (parts.length) ruleChanges.push(`${o.name}: ${parts.join(", ")}`);
      }
    }
    /* module availability (Modules & Workflows) */
    const moduleChanges: [string, string, string][] = [];
    if (area === "modules" && modules) {
      const savedMods = await db.select().from(settings).where(inArray(settings.key, MODULE_LIST.map(([n]) => moduleKey(n))));
      const activeRules = savedRules.filter((r) => r.active).length;
      for (const [name, , def, , locked] of MODULE_LIST) {
        const from = savedMods.find((r) => r.key === moduleKey(name))?.value ?? def, to = modules[name] ?? from;
        if (from === to) continue;
        if (!["On", "Beta", "Off"].includes(to) || locked) return { error: `${name} cannot be changed.` };
        if (to === "Off" && name === "Alerts & Exceptions" && activeRules) return { error: `Alerts & Exceptions cannot be switched off while ${activeRules} alert rules are on.` };
        if (to === "Off" && name === "Finance") return { error: "Finance cannot be switched off: reconciliation and invoices run from it." };
        if (from === "Off" && NOT_BUILT.includes(name)) return { error: `${name} is not built yet, so it cannot be switched on.` };
        moduleChanges.push([name, from, to]);
      }
    }
    if (Object.keys(e).length) return { error: "Please fix the highlighted fields.", fieldErrors: e };
    const changed = keys.filter((k) => before[k] !== next[k]);
    if (!changed.length && !ruleChanges.length && !moduleChanges.length) return { error: "Nothing has changed." };
    if (!reason.trim()) return { error: "Please fix the highlighted fields.", fieldErrors: { reason: "Give a reason." } };

    await db.transaction(async (tx) => {
      for (const k of changed) await tx.update(settings).set({ value: next[k] }).where(eq(settings.key, k));
      if (rules) for (const r of rules) await tx.update(alertRules).set({ threshold: Number(r.threshold), window: r.window, severity: r.severity, teams: r.teams, channels: r.channels, cooldownMin: Number(r.cooldown), active: r.active }).where(eq(alertRules.id, r.id));
      for (const [name, , to] of moduleChanges) await tx.update(settings).set({ value: to }).where(eq(settings.key, moduleKey(name)));
      /* linked settings: the minimum margin and rejection threshold also drive alert rules */
      for (const k of changed.filter((x) => RULES_BY_SETTING[x])) {
        const [r] = await tx.select().from(alertRules).where(eq(alertRules.code, RULES_BY_SETTING[k]));
        if (r) {
          const name = r.name.replace(/\d+(\.\d+)?%/, `${next[k]}%`);
          await tx.update(alertRules).set({ threshold: Number(next[k]), name }).where(eq(alertRules.id, r.id));
          ruleChanges.push(`Alert rule "${r.name}" now "${name}"`);
        }
      }
    });
    const label = (k: string) => FIELDS[area].find((f) => f.key === k)!.label;
    const lines = [...changed.map((k) => `${label(k)} ${show(k, before[k])} to ${show(k, next[k])}`), ...moduleChanges.map(([n, f, t]) => `${n} ${f} to ${t}`), ...ruleChanges];
    await audit(user.id, "updated", "setting", null, `${AREAS[area]}: ${lines.join("; ").slice(0, 400)}. Reason: ${reason.trim().slice(0, 200)}`);
    revalidatePath("/admin/settings");
    return { ok: true };
  } catch (err) {
    return { ...errorState(err) };
  }
}

export async function saveMasterValue(id: number | null, listKey: string, v: { code: string; name: string; extra: string; active: boolean }, reason: string): Promise<Result> {
  try {
    const user = await gate();
    const e: Record<string, string> = {};
    const code = v.code.trim().toUpperCase();
    if (!/^[A-Z0-9_]{2,30}$/.test(code)) e.code = "Use 2 to 30 letters, numbers or underscores.";
    if (!v.name.trim()) e.name = "Enter a name.";
    if (!reason.trim()) e.reason = "Give a reason.";
    const [dupe] = await db.select({ id: masterData.id }).from(masterData).where(and(eq(masterData.listKey, listKey), eq(masterData.code, code), ...(id ? [ne(masterData.id, id)] : [])));
    if (dupe) e.code = "This code is already in the list.";
    if (Object.keys(e).length) return { error: "Please fix the highlighted fields.", fieldErrors: e };
    const [cur] = id ? await db.select().from(masterData).where(eq(masterData.id, id)) : [];
    if (cur && !v.active && cur.active && cur.usedCount > 0 && listKey === "status") return { error: "A status that records already use cannot be deactivated." };
    const row = { code, name: v.name.trim(), extra: v.extra.trim() || null, active: v.active };
    if (cur) await db.update(masterData).set(row).where(eq(masterData.id, cur.id));
    else await db.insert(masterData).values({ listKey, ...row });
    const what = cur ? [cur.name !== row.name ? `renamed to ${row.name}` : "", cur.active !== row.active ? (row.active ? "activated" : "deactivated") : "", cur.code !== code ? `code ${cur.code} to ${code}` : "", (cur.extra ?? "") !== (row.extra ?? "") ? "details updated" : ""].filter(Boolean).join(", ") || "saved" : "added";
    await audit(user.id, "updated", "setting", null, `${AREAS.master}: ${row.name} (${code}) ${what} in ${listKey}. Reason: ${reason.trim().slice(0, 200)}`);
    revalidatePath("/admin/settings");
    return { ok: true };
  } catch (err) {
    return { ...errorState(err) };
  }
}
