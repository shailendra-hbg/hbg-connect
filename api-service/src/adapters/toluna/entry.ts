/* One respondent's way into a Toluna quota: register them (member code = our PID), then ask for their invite link. */

import { q } from "../../db/pool.js";
import type { Candidate } from "../../engine/routing.js";
import type { Entry } from "../../engine/security.js";
import { createTolunaClient, GENDERS } from "./client.js";

export async function tolunaEntry(e: Entry, pick: Candidate) {
  const client = createTolunaClient(pick.integrationId);
  const [row] = await q<{ raw: string }>("SELECT raw FROM partner_surveys WHERE id = ?", [pick.id]);
  const panel = String((JSON.parse(row.raw) as { panel: string }).panel);
  const [y, m, d] = e.dob!.split("-"); // routing only picks Toluna for people with a birth date and gender
  const genderId = Number(Object.keys(GENDERS).find((id) => GENDERS[Number(id)] === e.gender));
  await client.addMember({ code: e.pid, birthDate: `${m}/${d}/${y}`, postalCode: e.zip ?? null, genderId, isTest: !!e.test });
  return client.invite(panel, e.pid, pick.externalId);
}
