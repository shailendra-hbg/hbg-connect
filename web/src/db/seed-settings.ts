/* system-settings.php seed: setting defaults (existing values are kept), alert rules and master data. */
import { sql } from "drizzle-orm";
import * as s from "./schema";
import { FIELDS, MODULE_LIST, moduleKey, type Area } from "../config/system-settings";
import { ALERT_RULE_SEED, MASTER_LISTS } from "../config/system-settings-seed";
import { API_DEFAULTS } from "../config/api-settings";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function seedSystemSettings(db: any) {
  const rows: { key: string; value: string; group: string; label: string }[] = (Object.keys(FIELDS) as Area[]).flatMap((area) => FIELDS[area].map((f) => ({ key: f.key, value: f.def, group: area, label: f.label })));
  rows.push(...API_DEFAULTS.map((d) => ({ key: d.key, value: d.def, group: "api", label: d.label })));
  rows.push(...MODULE_LIST.map(([name, , avail]) => ({ key: moduleKey(name), value: avail, group: "modules", label: `Module: ${name}` })));
  await db.insert(s.settings).values(rows).onDuplicateKeyUpdate({ set: { label: sql`values(${s.settings.label})` } });

  const [{ n }] = await db.select({ n: sql<number>`count(*)` }).from(s.alertRules);
  if (!Number(n)) await db.insert(s.alertRules).values(ALERT_RULE_SEED.map((r) => ({ ...r, cooldownMin: r.cooldown })));
  const [{ m }] = await db.select({ m: sql<number>`count(*)` }).from(s.masterData);
  if (!Number(m)) await db.insert(s.masterData).values(MASTER_LISTS.flatMap((l) => l.values.map(([code, name, extra, used, active]) => ({ listKey: l.key, code, name, extra: extra || null, usedCount: used, active }))));
}
