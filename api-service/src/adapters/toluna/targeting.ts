/* A Toluna quota in the targeting shape engine/routing reads. Their rule: every layer must match, any open subquota of a
   layer will do. One targeting entry per layer says exactly that, because routing requires every entry.
   shortcut: only layers asking one question, age or gender, are understood; other quotas are skipped. */

import { AGE_Q, GENDER_Q, GENDERS, type TolunaQa, type TolunaQuota } from "./client.js";

const AGE_BUCKETS: Record<number, [number, number]> = {
  2006351: [13, 17], 2006352: [18, 24], 2006353: [25, 29], 2006354: [30, 34], 2006355: [35, 39], 2006356: [40, 44],
  2006357: [45, 49], 2006358: [50, 54], 2006359: [55, 59], 2006360: [60, 64], 2006361: [65, 200],
};

/** age comes either as answer ids or as "18-100" strings */
const ages = (qa: TolunaQa) => [
  ...qa.AnswerIDs.flatMap((id) => (AGE_BUCKETS[id] ? [AGE_BUCKETS[id]] : [])),
  ...qa.AnswerValues.flatMap((v) => { const m = v.match(/^(\d+)-(\d+)$/); return m ? [[Number(m[1]), Number(m[2])] as [number, number]] : []; }),
].map(([ageStart, ageEnd]) => ({ OptionId: 0, ageStart, ageEnd }));

export function toTargeting(quota: TolunaQuota) {
  const out: { QuestionKey: "AGE" | "GENDER"; QuestionText: string; Options: { OptionId: number; OptionText?: string; ageStart?: number; ageEnd?: number }[] }[] = [];
  for (const layer of quota.Layers) {
    const ids = new Set(layer.SubQuotas.flatMap((s) => s.QuestionsAndAnswers.map((x) => x.QuestionID)));
    const id = [...ids][0];
    if (ids.size !== 1 || (id !== AGE_Q && id !== GENDER_Q) || layer.SubQuotas.some((s) => s.QuestionsAndAnswers.length !== 1)) return null;
    const open = layer.SubQuotas.filter((s) => s.CurrentCompletes < s.MaxTargetCompletes).map((s) => s.QuestionsAndAnswers[0]);
    const Options = id === AGE_Q ? open.flatMap(ages) : open.flatMap((qa) => qa.AnswerIDs.map((a) => ({ OptionId: a, OptionText: GENDERS[a] })));
    if (!Options.length) return null; // a full layer, or answers we do not know: nobody can enter
    out.push({ QuestionKey: id === AGE_Q ? "AGE" : "GENDER", QuestionText: id === AGE_Q ? "Age" : "Gender", Options });
  }
  return out;
}
