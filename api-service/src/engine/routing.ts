/* Picks the best partner survey for a respondent: market, device, targeting (age, gender) and open quotas must fit,
   then the highest expected earnings per click (CPI × incidence) wins. */

import { q } from "../db/pool.js";
import type { Entry } from "./security.js";

type Option = { OptionId: number; OptionText?: string; ageStart?: number; ageEnd?: number };
type Question = { QuestionKey: string; Options: Option[] };
type Quota = { quotaName?: string; RemainingN: number; quotaStatus: string; targeting?: Record<string, Option[]> };

export type Candidate = { id: number; integrationId: number; integrationCode: string; clientId: number | null; externalId: string; name: string; cpi: number; ir: number; loi: number | null; entryLink: string; testEntryLink: string | null; score: number };
export type RoutingResult = { pick: Candidate | null; considered: number; steps: { stage: string; text: string; res: "ok" | "fail" }[]; attempts: { id: number; name: string; score: number; ok: boolean; text: string }[] };

type Raw = { needs?: ("zip" | "dob" | "gender")[]; shut?: boolean; noDevices?: string[]; testEntryLink?: string; excluded_surveys?: (number | string)[]; excluded_status?: string[] };
const EXCLUDED_STATUS: Record<string, string> = { "Client Completes": "complete", "Client Fails": "terminate", "Client OverQuota": "quota_full", "Client Quality Termination": "security" };

const parse = <T,>(v: unknown): T | null => { try { return v == null ? null : (JSON.parse(String(v)) as T); } catch { return null; } };
const norm = (s: string | undefined) => (s ?? "").trim().toLowerCase();

/** why this survey does not fit the respondent, or null when it fits */
function misfit(e: Entry, device: string, targeting: Question[], quotas: Quota[]): string | null {
  if (device !== "All" && norm(device) !== norm(e.device)) return `needs ${device}`;
  for (const qn of targeting) {
    if (qn.QuestionKey === "AGE" && e.age != null) {
      const ok = qn.Options.some((o) => o.ageStart == null || (e.age! >= o.ageStart && e.age! <= (o.ageEnd ?? 200)));
      if (!ok) return `age ${e.age} outside ${qn.Options.map((o) => `${o.ageStart}–${o.ageEnd}`).join(", ")}`;
    }
    if (qn.QuestionKey === "GENDER" && e.gender && !qn.Options.some((o) => norm(o.OptionText) === norm(e.gender!))) return `gender ${e.gender} not targeted`;
  }
  /* a closed quota the respondent falls in (every gender / age condition it has) means they would be over quota */
  const full = quotas.find((qt) => {
    const g = qt.targeting?.GENDER, a = qt.targeting?.AGE;
    return (qt.quotaStatus.toLowerCase() !== "open" || qt.RemainingN <= 0) && !!(g || a)
      && (!g || (!!e.gender && g.some((o) => norm(o.OptionText) === norm(e.gender!))))
      && (!a || (e.age != null && a.some((o) => e.age! >= (o.ageStart ?? 0) && e.age! <= (o.ageEnd ?? 200))));
  });
  return full ? `quota ${full.quotaName ?? "for this respondent"} is full` : null;
}

/** conditions the partner puts on the whole survey */
function barred(e: Entry, raw: Raw | null): string | null {
  if (raw?.shut) return "closed for now by the partner";
  const missing = (raw?.needs ?? []).filter((k) => !e[k]);
  if (missing.length) return `link has no ${missing.join(", ")}`;
  return raw?.noDevices?.includes(e.device) ? `not for ${e.device}` : null;
}

export async function route(e: Entry, onlySurveyId?: number): Promise<RoutingResult> {
  const steps: RoutingResult["steps"] = [], attempts: RoutingResult["attempts"] = [];
  const rows = await q<Record<string, unknown>>(
    `SELECT p.id, p.integration_id, i.code AS integration_code, i.client_id, p.external_id, p.name, p.device, p.cpi, p.ir, p.loi, p.entry_link, p.targeting, p.quotas, p.raw
       FROM partner_surveys p JOIN integrations i ON i.id = p.integration_id
      WHERE p.status = 'live' AND p.remaining_n > 0 AND p.country_code = ? ${onlySurveyId ? "AND p.id = ?" : ""}`,
    onlySurveyId ? [e.country, onlySurveyId] : [e.country]);
  steps.push({ stage: "Eligibility", text: `${rows.length} live partner survey${rows.length === 1 ? "" : "s"} with completes left in ${e.country}${onlySurveyId ? " (survey requested by the supplier)" : ""}.`, res: rows.length ? "ok" : "fail" });

  /* respondents never get the same partner survey twice */
  const history = await q<{ partner_survey_id: number; status: string; integration_id: number; external_id: string }>(
    "SELECT s.partner_survey_id, s.status, p.integration_id, p.external_id FROM partner_sessions s JOIN partner_surveys p ON p.id = s.partner_survey_id WHERE s.pid = ?", [e.pid]);
  const taken = new Set(history.map((r) => Number(r.partner_survey_id)));
  /* linked surveys (Opnion excluded_surveys): an earlier attempt that ended in a listed status bars this one */
  const linked = (integration: number, raw: Raw | null) => history.some((h) => h.integration_id === integration && raw?.excluded_surveys?.map(String).includes(h.external_id)
    && (raw.excluded_status ?? []).some((st) => EXCLUDED_STATUS[st] === h.status));

  const fits: Candidate[] = [];
  for (const r of rows) {
    const raw = parse<Raw>(r.raw);
    const c: Candidate = { id: Number(r.id), integrationId: Number(r.integration_id), integrationCode: String(r.integration_code), clientId: r.client_id == null ? null : Number(r.client_id), externalId: String(r.external_id), name: String(r.name), cpi: Number(r.cpi), ir: Number(r.ir),
      loi: r.loi == null ? null : Number(r.loi), entryLink: String(r.entry_link), testEntryLink: raw?.testEntryLink ?? null, score: Math.round(Number(r.cpi) * Number(r.ir)) / 100 };
    const why = taken.has(c.id) ? "already taken by this respondent" : linked(c.integrationId, raw) ? "took a linked survey" : barred(e, raw) ?? misfit(e, String(r.device ?? "All"), parse<Question[]>(r.targeting) ?? [], parse<Quota[]>(r.quotas) ?? []);
    attempts.push({ id: c.id, name: c.name, score: c.score, ok: !why, text: why ?? "fits" });
    if (!why) fits.push(c);
  }
  if (rows.length) steps.push({ stage: "Targeting", text: `${fits.length} of ${rows.length} fit device, age, gender and open quotas.`, res: fits.length ? "ok" : "fail" });

  fits.sort((a, b) => b.score - a.score || b.cpi - a.cpi);
  const pick = fits[0] ?? null;
  if (pick) steps.push({ stage: "Priority", text: `Picked ${pick.name} (#${pick.externalId}): CPI $${pick.cpi.toFixed(2)} × IR ${pick.ir}% = $${pick.score.toFixed(2)} per click.`, res: "ok" });
  return { pick, considered: rows.length, steps, attempts: attempts.sort((a, b) => Number(b.ok) - Number(a.ok) || b.score - a.score).slice(0, 10) };
}
