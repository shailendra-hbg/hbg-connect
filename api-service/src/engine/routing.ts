/* Picks the best partner survey for a respondent: market, device, targeting (age, gender) and open quotas must fit,
   then the highest expected earnings per click (CPI × incidence) wins. */

import { q } from "../db/pool.js";
import type { Entry } from "./security.js";

type Option = { OptionId: number; OptionText?: string; ageStart?: number; ageEnd?: number };
type Question = { QuestionKey: string; Options: Option[] };
type Quota = { quotaName?: string; RemainingN: number; quotaStatus: string; targeting?: Record<string, Option[]> };

export type Candidate = { id: number; integrationId: number; clientId: number | null; externalId: string; name: string; cpi: number; ir: number; loi: number | null; entryLink: string; testEntryLink: string | null; score: number };
export type RoutingResult = { pick: Candidate | null; considered: number; steps: { stage: string; text: string; res: "ok" | "fail" }[]; attempts: { id: number; name: string; score: number; ok: boolean; text: string }[] };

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
  /* a closed quota that targets exactly this respondent's gender means they would be over quota */
  if (e.gender) {
    const full = quotas.find((qt) => (qt.quotaStatus.toLowerCase() !== "open" || qt.RemainingN <= 0) && qt.targeting?.GENDER?.some((o) => norm(o.OptionText) === norm(e.gender!)));
    if (full) return `quota ${full.quotaName ?? "for " + e.gender} is full`;
  }
  return null;
}

export async function route(e: Entry, onlySurveyId?: number): Promise<RoutingResult> {
  const steps: RoutingResult["steps"] = [], attempts: RoutingResult["attempts"] = [];
  const rows = await q<Record<string, unknown>>(
    `SELECT p.id, p.integration_id, i.client_id, p.external_id, p.name, p.device, p.cpi, p.ir, p.loi, p.entry_link, p.targeting, p.quotas, p.raw
       FROM partner_surveys p JOIN integrations i ON i.id = p.integration_id
      WHERE p.status = 'live' AND p.remaining_n > 0 AND p.country_code = ? ${onlySurveyId ? "AND p.id = ?" : ""}`,
    onlySurveyId ? [e.country, onlySurveyId] : [e.country]);
  steps.push({ stage: "Eligibility", text: `${rows.length} live partner survey${rows.length === 1 ? "" : "s"} with completes left in ${e.country}${onlySurveyId ? " (survey requested by the supplier)" : ""}.`, res: rows.length ? "ok" : "fail" });

  /* respondents never get the same partner survey twice */
  const taken = new Set((await q<{ partner_survey_id: number }>("SELECT DISTINCT partner_survey_id FROM partner_sessions WHERE pid = ?", [e.pid])).map((r) => Number(r.partner_survey_id)));

  const fits: Candidate[] = [];
  for (const r of rows) {
    const c: Candidate = { id: Number(r.id), integrationId: Number(r.integration_id), clientId: r.client_id == null ? null : Number(r.client_id), externalId: String(r.external_id), name: String(r.name), cpi: Number(r.cpi), ir: Number(r.ir),
      loi: r.loi == null ? null : Number(r.loi), entryLink: String(r.entry_link), testEntryLink: parse<{ testEntryLink?: string }>(r.raw)?.testEntryLink ?? null, score: Math.round(Number(r.cpi) * Number(r.ir)) / 100 };
    const why = taken.has(c.id) ? "already taken by this respondent" : misfit(e, String(r.device ?? "All"), parse<Question[]>(r.targeting) ?? [], parse<Quota[]>(r.quotas) ?? []);
    attempts.push({ id: c.id, name: c.name, score: c.score, ok: !why, text: why ?? "fits" });
    if (!why) fits.push(c);
  }
  if (rows.length) steps.push({ stage: "Targeting", text: `${fits.length} of ${rows.length} fit device, age, gender and open quotas.`, res: fits.length ? "ok" : "fail" });

  fits.sort((a, b) => b.score - a.score || b.cpi - a.cpi);
  const pick = fits[0] ?? null;
  if (pick) steps.push({ stage: "Priority", text: `Picked ${pick.name} (#${pick.externalId}): CPI $${pick.cpi.toFixed(2)} × IR ${pick.ir}% = $${pick.score.toFixed(2)} per click.`, res: "ok" });
  return { pick, considered: rows.length, steps, attempts: attempts.sort((a, b) => Number(b.ok) - Number(a.ok) || b.score - a.score).slice(0, 10) };
}
