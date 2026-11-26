import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { db, alertRules, auditLogs, masterData, settings, users } from "@/db";
import { requirePermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { MASTER_LISTS } from "@/config/system-settings-seed";
import { FIELDS, MODULE_LIST, moduleKey } from "@/config/system-settings";
import { PageHeader } from "@/components/page-header";
import { SettingsView } from "./settings-view";

export const metadata: Metadata = { title: "System Settings" };

export default async function SystemSettingsPage() {
  const me = await requirePermission("admin");
  if (!canDo(me.permissions, "Settings.View")) redirect("/forbidden");
  const [rows, rules, values, history] = await Promise.all([
    db.select().from(settings),
    db.select().from(alertRules).orderBy(asc(alertRules.code)),
    db.select().from(masterData).orderBy(asc(masterData.id)),
    db.select({ a: auditLogs, by: users.name }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id)).where(eq(auditLogs.entityType, "setting")).orderBy(desc(auditLogs.createdAt), desc(auditLogs.id)),
  ]);
  const value = (k: string, def: string) => rows.find((r) => r.key === k)?.value ?? def;
  return (
    <>
      <PageHeader title="System Settings" description="Platform-wide configuration, master data and alert rules." crumbs={[{ label: "Administration" }, { label: "System Settings" }]} />
      <SettingsView
        canEdit={canDo(me.permissions, "Settings.Configure")}
        values={Object.fromEntries(Object.values(FIELDS).flat().map((f) => [f.key, value(f.key, f.def)]))}
        modules={Object.fromEntries(MODULE_LIST.map(([n, , def]) => [n, value(moduleKey(n), def)]))}
        rules={rules.map((r) => ({ id: r.id, code: r.code, type: r.type, name: r.name, what: r.what, threshold: r.threshold, unit: r.unit, window: r.window, severity: r.severity, teams: r.teams, channels: r.channels, cooldown: r.cooldownMin, active: r.active }))}
        lists={MASTER_LISTS.map((l) => ({ key: l.key, name: l.name, desc: l.desc, extra: l.extra, values: values.filter((v) => v.listKey === l.key).map((v) => ({ id: v.id, code: v.code, name: v.name, extra: v.extra ?? "", used: v.usedCount, active: v.active })) }))}
        history={history.map(({ a, by }) => ({ id: a.id, at: a.createdAt.toISOString(), by: by ?? "System", text: a.summary }))}
      />
    </>
  );
}
