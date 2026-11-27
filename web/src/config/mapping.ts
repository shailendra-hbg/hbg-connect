/* mapping.php: mapping types, directions and the validation rules (client-safe: no db import) */

export const MAP_TYPES = ["Country", "Language", "Qualification", "Answer", "Device", "Status", "Termination Reason", "Survey", "Quota", "Currency"];
export const MAP_DIRECTIONS = [{ value: "inbound", label: "Inbound" }, { value: "outbound", label: "Outbound" }, { value: "bidirectional", label: "Bidirectional" }];
export const VALIDATIONS = [{ value: "valid", label: "Valid" }, { value: "unmapped", label: "Unmapped" }, { value: "conflict", label: "Conflict" }, { value: "invalid", label: "Invalid" }];
export type HbgOption = { id: string; text: string; entity: string };
export type MapRow = { id: number; integrationId: number; mapType: string; externalKey: string; externalValue: string; hbgValue: string | null; direction: string; status: string };

const reads = (d: string) => d !== "outbound"; // partner → HBG
const writes = (d: string) => d !== "inbound"; // HBG → partner

/** Valid / Unmapped / Invalid (not in HBG master data) / Conflict (two active rules disagree for the same direction) */
export function validateMapping(m: MapRow, options: Record<string, HbgOption[]>, all: MapRow[]): string {
  if (!m.hbgValue) return "unmapped";
  if (!(options[m.mapType] ?? []).some((o) => o.id === m.hbgValue)) return "invalid";
  if (m.status !== "active") return "valid";
  const peers = all.filter((o) => o.id !== m.id && o.status === "active" && o.integrationId === m.integrationId && o.mapType === m.mapType && o.hbgValue);
  const inbound = reads(m.direction) && peers.some((o) => reads(o.direction) && o.externalKey === m.externalKey && o.externalValue === m.externalValue && o.hbgValue !== m.hbgValue);
  const outbound = writes(m.direction) && peers.some((o) => writes(o.direction) && o.hbgValue === m.hbgValue && o.externalKey === m.externalKey && o.externalValue !== m.externalValue);
  return inbound || outbound ? "conflict" : "valid";
}

export const nextVersion = (v: string) => { const m = v.match(/^v(\d+)\.(\d+)$/); return m ? `v${m[1]}.${Number(m[2]) + 1}` : "v1.0"; };
