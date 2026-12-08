import assert from "node:assert/strict";
import { checkNotification, checkToluna, notificationValue, signToluna } from "./signature.js";
import { toTargeting } from "./targeting.js";
import { AGE_Q, GENDER_Q, type TolunaQuota } from "./client.js";

const url = "https://x.test/return/toluna?status=1&trackId=T1", signed = signToluna(url, "key");
assert.equal(checkToluna(signed, "key"), "valid");
assert.equal(checkToluna(signed.replace("status=1", "status=2"), "key"), "invalid");
assert.equal(checkToluna(url, "key"), "missing");
assert.equal(checkToluna(url, ""), "unchecked");
assert.ok(checkNotification(notificationValue(1, 2, "H1", "key"), 1, 2, "H1", "key"));
assert.ok(!checkNotification(notificationValue(1, 2, "H1", "key"), 1, 2, "H2", "key"));

const sub = (QuestionID: number, AnswerIDs: number[], AnswerValues: string[] = [], CurrentCompletes = 0) =>
  ({ SubQuotaID: 1, CurrentCompletes, MaxTargetCompletes: 10, QuestionsAndAnswers: [{ QuestionID, AnswerIDs, AnswerValues }] });
const quota = (...layers: ReturnType<typeof sub>[][]): TolunaQuota => ({ QuotaID: 1, CompletesRequired: 10, EstimatedCompletesRemaining: 10, Layers: layers.map((SubQuotas, LayerID) => ({ LayerID, SubQuotas })) });

const t = toTargeting(quota([sub(AGE_Q, [2006352], ["40-50"])], [sub(GENDER_Q, [2000246]), sub(GENDER_Q, [2000247], [], 10)]))!;
assert.deepEqual(t[0].Options.map((o) => [o.ageStart, o.ageEnd]), [[18, 24], [40, 50]]);
assert.deepEqual(t[1].Options.map((o) => o.OptionText), ["Female"]); // the male subquota is full
assert.equal(toTargeting(quota([sub(1005151, [1])])), null);
assert.equal(toTargeting(quota([sub(GENDER_Q, [2000246], [], 10)])), null);
console.log("toluna: ok");
