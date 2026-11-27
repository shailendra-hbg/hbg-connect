import "server-only";
import { desc, eq, inArray } from "drizzle-orm";
import { db, auditLogs, customQualifications, integrations, masterData, surveyQuotas, surveys, users, valueMappings } from "@/db";
import { QUAL_LIBRARY } from "@/config/targeting";
import type { HbgOption } from "@/config/mapping";

/* mapping.php: HBG master-data options, the partner mapping directory, validation exceptions and change history */

type Sp = Record<string, string | undefined>;
export const mapRef = (id: number) => `MAP-${String(id).padStart(6, "0")}`;
const MASTER_LIST: Record<string, string> = { Country: "country", Language: "language", Device: "device", Status: "status", "Termination Reason": "term", Currency: "currency" };

/** HBG standard values per mapping type (the Add Mapping "HBG Standard Value" options) */
export async function hbgOptions(): Promise<Record<string, HbgOption[]>> {
  const [md, custom, survs, quotas] = await Promise.all([
    db.select().from(masterData).where(inArray(masterData.listKey, Object.values(MASTER_LIST))).orderBy(masterData.id),
    db.select().from(customQualifications).orderBy(customQualifications.name),
    db.select({ id: surveys.id, code: surveys.code, name: surveys.name }).from(surveys).orderBy(desc(surveys.id)),
    db.select({ id: surveyQuotas.id, name: surveyQuotas.name, surveyId: surveyQuotas.surveyId }).from(surveyQuotas).orderBy(surveyQuotas.id),
  ]);
  const quals = [...QUAL_LIBRARY.map((q) => ({ code: q.code, name: q.name, answers: q.answers })), ...custom.map((c) => ({ code: c.code, name: c.name, answers: c.answers.split("\n").map((a) => a.trim()).filter(Boolean) }))];
  const surveyCode = new Map(survs.map((s) => [s.id, s.code]));
  const out: Record<string, HbgOption[]> = Object.fromEntries(Object.entries(MASTER_LIST).map(([type, key]) => [type, md.filter((m) => m.listKey === key && m.active).map((m) => ({ id: m.code, text: m.name, entity: `MD-${String(m.id).padStart(5, "0")}` }))]));
  out.Qualification = quals.map((q) => ({ id: q.code, text: q.name, entity: q.code }));
  out.Answer = quals.flatMap((q) => q.answers.map((a) => ({ id: `${q.code}:${a}`, text: `${q.name} - ${a}`, entity: q.code })));
  out.Survey = survs.map((s) => ({ id: s.code, text: s.name, entity: `SRV-${s.id}` }));
  out.Quota = quotas.map((q) => ({ id: `QTA-${String(q.id).padStart(5, "0")}`, text: `${surveyCode.get(q.surveyId) ?? ""} • ${q.name}`, entity: surveyCode.get(q.surveyId) ?? "" }));
  return out;
}

export async function loadMapping(sp: Sp) {
  const [ints, people, rows, options, history] = await Promise.all([
    db.select({ id: integrations.id, code: integrations.code, name: integrations.name }).from(integrations).orderBy(integrations.name),
    db.select({ id: users.id, name: users.name }).from(users),
    db.select().from(valueMappings).orderBy(valueMappings.id),
    hbgOptions(),
    db.select().from(auditLogs).where(eq(auditLogs.entityType, "value_mapping")).orderBy(desc(auditLogs.createdAt)).limit(500),
  ]);
  const names = new Map(ints.map((i) => [i.id, i]));
  const person = new Map(people.map((p) => [p.id, p.name]));
  const label = (type: string, v: string | null) => (v ? options[type]?.find((o) => o.id === v) : undefined);
  const q = sp.q?.trim().toLowerCase();
  const all = rows.map((r) => {
    const o = label(r.mapType, r.hbgValue);
    return {
      id: r.id, ref: mapRef(r.id), integrationId: r.integrationId, integration: names.get(r.integrationId)?.name ?? "", code: names.get(r.integrationId)?.code ?? "", mapType: r.mapType,
      externalKey: r.externalKey, externalValue: r.externalValue, hbgValue: r.hbgValue, hbgText: o?.text ?? (r.hbgValue ? "Not in HBG master data" : "No HBG match"), hbgEntityId: r.hbgEntityId ?? o?.entity ?? "",
      direction: r.direction, version: r.version, effectiveDate: r.effectiveDate, status: r.status, validation: r.validation, modifiedBy: r.modifiedBy ? person.get(r.modifiedBy) ?? "—" : "System", updatedAt: r.updatedAt,
    };
  });
  const list = all.filter((r) => (!sp.id || String(r.integrationId) === sp.id) && (!sp.mtype || r.mapType === sp.mtype) && (!sp.direction || r.direction === sp.direction)
    && (!sp.validation || r.validation === sp.validation) && (!sp.mstatus || r.status === sp.mstatus)
    && (!q || [r.ref, r.integration, r.code, r.externalKey, r.externalValue, r.hbgValue ?? "", r.hbgText].some((s) => s.toLowerCase().includes(q))));

  const count = (v: string) => list.filter((r) => r.validation === v).length;
  const coverage = [...new Set(list.map((r) => r.mapType))].map((type) => ({ type, valid: list.filter((r) => r.mapType === type && r.validation === "valid").length, issues: list.filter((r) => r.mapType === type && r.validation !== "valid").length }));
  const exceptions = list.filter((r) => r.validation !== "valid").sort((a, b) => ["conflict", "invalid", "unmapped"].indexOf(a.validation) - ["conflict", "invalid", "unmapped"].indexOf(b.validation)).map((r) => ({
    key: r.id, severity: r.validation,
    title: r.validation === "unmapped" ? `Unmapped ${r.mapType.toLowerCase()} ${r.externalValue}` : r.validation === "conflict" ? `Conflicting ${r.mapType.toLowerCase()} mapping` : `Invalid ${r.mapType.toLowerCase()} mapping`,
    message: r.validation === "unmapped" ? `No valid HBG ${r.mapType.toLowerCase()} exists for the external ${r.externalKey} code.` : r.validation === "conflict" ? `External ${r.externalKey} ${r.externalValue} has conflicting active HBG mappings.` : `${r.hbgValue} is not a valid HBG ${r.mapType.toLowerCase()} value.`,
    ref: `${r.code} • ${r.ref}`,
  }));

  const changes = history.map((h) => ({
    id: h.id, at: h.createdAt, ref: h.entityId ? mapRef(h.entityId) : "—", integration: names.get(rows.find((r) => r.id === h.entityId)?.integrationId ?? 0)?.name ?? "—",
    action: h.action === "created" ? "Mapping created" : h.action === "updated" ? "Mapping updated" : h.action === "detected_unmapped" ? "Unmapped value detected" : h.action === "detected_conflict" ? "Mapping conflict detected" : h.action === "detected_invalid" ? "Invalid mapping detected" : h.action === "validated" ? "Mappings validated" : h.action,
    previous: h.previousValue ?? "—", next: h.newValue ?? "—", version: h.summary.match(/\bv\d+\.\d+\b/)?.[0] ?? "—", actor: h.userId ? person.get(h.userId) ?? "—" : "System",
    correlation: `COR-${(h.hash ?? h.id.toString(16)).slice(0, 6).toUpperCase().padStart(6, "0")}`,
  }));

  return {
    integrations: ints.map((i) => ({ id: i.id, name: i.name })), options, rows: list, exceptions, changes, coverage,
    kpi: { total: list.length, valid: count("valid"), unmapped: count("unmapped"), conflicts: count("conflict") + count("invalid") },
    distribution: [{ name: "Valid", value: count("valid"), color: "#28a745" }, { name: "Unmapped", value: count("unmapped"), color: "#f0ad4e" }, { name: "Conflict / Invalid", value: count("conflict") + count("invalid"), color: "#dc3545" }],
  };
}
