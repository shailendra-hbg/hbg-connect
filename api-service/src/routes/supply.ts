/* HBG Supply API: what suppliers call to fetch HBG's live projects and the master data to read them.
   Same paths and response shape as the legacy CRM API (crm.hbgknowledge.com/apidocument/supply.html), so existing
   suppliers can switch by changing only the host, plus /api/v1/supply/* aliases. Differences from the legacy API:
   the key (token header) is required, it must be a supplier key, and each supplier sees only its own allocations,
   with its own CPI and quota. */

import { country } from "../engine/hbg-survey.js";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { config } from "../config.js";
import { q } from "../db/pool.js";
import { readKey, verifyKey } from "../lib/auth.js";
import { QUAL_LIBRARY } from "../../../web/src/config/targeting.js";

type Row = Record<string, unknown>;
const ok = (reply: FastifyReply, message: string, data: unknown) => reply.send({ ResponseCode: 1, Message: message, Data: data });
const fail = (reply: FastifyReply, code: number, message: string) => reply.code(code).send({ ResponseCode: 0, Message: message, Data: [] });

/* legacy control types: 1 single punch, 2 open end, 4 multi punch, 6 range */
const CONTROL: Record<string, string> = { single: "1", open: "2", multi: "4", range: "6" };

/** the question list, numbered the way suppliers map against: library questions 1…n, custom questions 1000 + id */
async function questions() {
  const custom = await q<{ id: number; code: string; name: string; question_text: string; answer_type: string; answers: string }>("SELECT * FROM custom_qualifications ORDER BY id");
  return [
    ...QUAL_LIBRARY.filter((x) => !x.passive).map((x, i) => ({ id: i + 1, code: x.code, title: x.name.toUpperCase(), question: x.q, type: x.type, answers: x.answers, min: x.min ?? null, max: x.max ?? null, countries: x.countries })),
    ...custom.map((c) => ({ id: 1000 + c.id, code: c.code, title: c.name.toUpperCase(), question: c.question_text, type: c.answer_type === "multi" ? "multi" : c.answer_type === "open" ? "open" : "single",
      answers: c.answers.split("\n").map((a) => a.trim()).filter(Boolean), min: null, max: null, countries: "All" })),
  ];
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9+]/g, "");

/** the authenticated supplier; Supplierid, when sent, must be the same supplier */
async function supplierOf(req: FastifyRequest, reply: FastifyReply) {
  const key = readKey(req);
  if (!key) { fail(reply, 401, "Send your API key in the token header."); return null; }
  const caller = await verifyKey(key);
  if (!caller) { fail(reply, 401, "The API key is unknown, revoked or expired."); return null; }
  if (caller.ownerType !== "supplier") { fail(reply, 403, "This API is for supply partners; use a supplier key."); return null; }
  const [s] = await q<{ id: number; code: string; status: string }>("SELECT id, code, status FROM suppliers WHERE id = ?", [caller.ownerId]);
  const claimed = req.headers.supplierid;
  if (typeof claimed === "string" && claimed && claimed !== s?.code && claimed !== String(s?.id)) { fail(reply, 403, "Supplierid does not match the API key."); return null; }
  if (!s || s.status !== "active") { fail(reply, 403, "This supplier account is not active."); return null; }
  return s;
}

/** legacy clients send GET with a JSON body; Fastify does not parse GET bodies, so read it here */
async function getBody(req: FastifyRequest): Promise<Row> {
  if (req.body && typeof req.body === "object") return req.body as Row;
  if (req.method !== "GET" || !req.headers["content-length"] || req.headers["content-length"] === "0") return {};
  const raw = await new Promise<string>((res) => { let d = ""; req.raw.on("data", (c) => (d += c)); req.raw.on("end", () => res(d)); req.raw.on("error", () => res("")); });
  try { return JSON.parse(raw) as Row; } catch { return {}; }
}

export async function supplyRoutes(app: FastifyInstance) {
  const base = (req: FastifyRequest) => config.publicUrl || `${req.protocol}://${req.headers.host}`;

  /* ---------- live projects allocated to the calling supplier ---------- */
  const projects = async (req: FastifyRequest<{ Querystring: { project_id?: string; country?: string } }>, reply: FastifyReply) => {
    const sup = await supplierOf(req, reply);
    if (!sup) return;
    const rows = await q<Row>(
      `SELECT s.id, s.code, s.name, s.country, s.language, s.status, s.currency, s.loi, s.ir, s.device, s.start_date, s.end_date, s.required_completes, s.completes, s.target_audience,
          p.project_type, ss.cpi AS sup_cpi, ss.max_completes, ss.completes AS sup_completes, ss.traffic_cap, m.name AS country_name
         FROM survey_suppliers ss JOIN surveys s ON s.id = ss.survey_id JOIN projects p ON p.id = s.project_id
         LEFT JOIN master_data m ON m.list_key = 'country' AND m.code = IF(s.country = 'UK', 'GB', s.country)
        WHERE ss.supplier_id = ? AND ss.status = 'active' AND s.status IN ('live', 'paused')
          AND NOT FIND_IN_SET(?, REPLACE(COALESCE(s.excluded_suppliers, ''), ' ', ''))
          ${req.query.project_id ? "AND (s.id = ? OR s.code = ?)" : ""} ${req.query.country ? "AND s.country = ?" : ""}
        ORDER BY s.status = 'live' DESC, s.id`,
      [sup.id, String(sup.id), ...(req.query.project_id ? [Number(req.query.project_id) || -1, req.query.project_id] : []), ...(req.query.country ? [req.query.country.toUpperCase()] : [])]);
    if (!rows.length) return ok(reply, "No live projects are allocated to you right now.", []);

    const ids = rows.map((r) => Number(r.id)), lib = await questions();
    const [quals, quotas] = await Promise.all([
      q<{ survey_id: number; code: string; question: string; answers: string }>(`SELECT survey_id, REPLACE(UPPER(code), '-', '_') AS code, MIN(question) AS question,
        GROUP_CONCAT(answers ORDER BY sort_order, id SEPARATOR ', ') AS answers
       FROM survey_qualifications WHERE survey_id IN (?) GROUP BY survey_id, REPLACE(UPPER(code), '-', '_') ORDER BY survey_id, MIN(sort_order), MIN(id)`, [ids]),
      q<{ survey_id: number; name: string; criteria: string; target: number; achieved: number; status: string }>("SELECT survey_id, name, criteria, target, achieved, status FROM survey_quotas WHERE survey_id IN (?)", [ids]),
    ]);
    const entry = `${base(req)}/entry?sup=${encodeURIComponent(sup.code)}`;
    /* the survey's market goes into its links, so reports show a country even when the supplier adds none */
    const market = (r: { country?: unknown }) => { const c = country({ country: String(r.country ?? "") }); return c ? `&country=${encodeURIComponent(c)}` : ""; };
    const day = (d: unknown) => (d instanceof Date ? d.toISOString().slice(0, 10) : d ? String(d).slice(0, 10) : null);

    const data = rows.map((r) => {
      const id = Number(r.id), my = quals.filter((x) => x.survey_id === id), qs = quotas.filter((x) => x.survey_id === id);
      const qualifications = my.map((ql) => {
        const def = lib.find((x) => x.code === ql.code);
        const answers = ql.answers.split(",").map((a) => a.trim()).filter(Boolean);
        const quotaFor = (label: string) => qs.find((x) => norm(x.criteria).endsWith(norm(label)) || norm(x.name) === norm(label));
        const quotaOut = (label: string, key: Record<string, unknown>) => { const x = quotaFor(label); return x ? { ...key, quota: String(x.target), remaining: String(Math.max(0, x.target - x.achieved)), status: x.status } : null; };
        if (def?.type === "range" || /^\d/.test(answers[0] ?? "")) {
          const range = answers.map((a) => a.replace(/\s+/g, "").replace(/[–—]/g, "-").replace(/^(\d+)\+$/, "$1-99"));
          return { question_id: String(def?.id ?? ql.code), question_code: ql.code, title: def?.title ?? ql.question.toUpperCase(), control_type: CONTROL.range,
            range: range.map((x) => ({ range: x })), quota: answers.map((a, i) => quotaOut(a, { range: range[i] })).filter(Boolean) };
        }
        const options = answers.map((a) => ({ option: (def?.answers.findIndex((x) => norm(x) === norm(a)) ?? -1) + 1 || null, option_text: a }));
        return { question_id: String(def?.id ?? ql.code), question_code: ql.code, title: def?.title ?? ql.question.toUpperCase(), control_type: CONTROL[def?.type ?? "single"],
          option: options, quota: options.map((o) => quotaOut(o.option_text, { option: o.option, option_text: o.option_text })).filter(Boolean) };
      });
      const quota = Number(r.max_completes) || Number(r.required_completes);
      const description = qualifications.map((x) => `Question: ${x.title}\nOptions: ${x.range ? x.range.map((y) => y.range).join(", ") : (x.option ?? []).map((y) => y.option_text).join(", ")}`).join("\n");
      return {
        survey_id: String(id), survey_code: String(r.code), survey_name: String(r.name), survey_country: String(r.country_name ?? r.country), survey_country_code: String(r.country),
        survey_language: String(r.language), survey_category: String(r.project_type ?? "Consumer"), survey_currency: String(r.currency),
        audience_type: /b2b|business/i.test(String(r.project_type ?? "")) || my.some((x) => /INDUSTRY|JOB|COMPANY|DEPARTMENT|DECISION/.test(x.code)) ? "B2B" : "B2C",
        collects_pii: "No", application_download: "No", facial_coding: "No",
        incidence_rate: String(r.ir), length_of_interview: String(r.loi), cost_per_interview: Number(r.sup_cpi).toFixed(2),
        quota: String(quota), remaining_quota: String(Math.max(0, quota - Number(r.sup_completes))),
        live_click_quota: String(r.traffic_cap ?? 0), test_click_quota: "0",
        survey_start_date: day(r.start_date), survey_end_date: day(r.end_date),
        entry_live_url: `${entry}&sv=${encodeURIComponent(String(r.code))}${market(r)}&rid=[identifier]`,
        entry_test_url: `${entry}&sv=${encodeURIComponent(String(r.code))}${market(r)}&mode=test&rid=[identifier]`,
        device_type: /all/i.test(String(r.device)) ? "Desktop,Mobile,Tablet" : String(r.device).replace(/ only/i, "").replace(/\s*&\s*/g, ","),
        survey_status: String(r.status)[0].toUpperCase() + String(r.status).slice(1),
        survey_description: description, qualifications,
      };
    });
    return ok(reply, "wow.. we got the project for you.", data);
  };

  /* ---------- master data ---------- */
  const countries = async (req: FastifyRequest, reply: FastifyReply) => {
    if (!(await supplierOf(req, reply))) return;
    const rows = await q<{ id: number; code: string; name: string }>("SELECT id, code, name FROM master_data WHERE list_key = 'country' AND active = 1 ORDER BY name");
    return ok(reply, "wow.. we got data found for you.", rows.map((r) => ({ country_id: String(r.id), name: r.name, short_name: r.code })));
  };
  const languages = async (req: FastifyRequest, reply: FastifyReply) => {
    if (!(await supplierOf(req, reply))) return;
    const rows = await q<{ id: number; code: string; name: string }>("SELECT id, code, name FROM master_data WHERE list_key = 'language' AND active = 1 ORDER BY name");
    return ok(reply, "wow.. we got data found for you.", rows.map((r) => ({ language_id: String(r.id), name: r.name, short_name: r.code.toLowerCase() })));
  };
  const questionData = async (req: FastifyRequest<{ Querystring: { country_id?: string; language_id?: string } }>, reply: FastifyReply) => {
    if (!(await supplierOf(req, reply))) return;
    const body = await getBody(req);
    const countryId = Number(body.country_id ?? req.query.country_id), languageId = Number(body.language_id ?? req.query.language_id);
    if (!countryId || !languageId) return fail(reply, 400, "country_id and language_id are required.");
    const [c] = await q<{ code: string }>("SELECT code FROM master_data WHERE id = ? AND list_key = 'country'", [countryId]);
    const [l] = await q<{ code: string }>("SELECT code FROM master_data WHERE id = ? AND list_key = 'language'", [languageId]);
    if (!c || !l) return fail(reply, 400, "Unknown country_id or language_id; see the country and language lists.");
    const list = (await questions()).filter((x) => x.countries === "All" || x.countries.split(",").map((y) => y.trim()).includes(c.code === "GB" ? "UK" : c.code) || x.countries.includes(c.code));
    return ok(reply, "wow.. we got data found for you.", list.map((x) => ({
      question_id: String(x.id), question_code: x.code, country: String(countryId), language: String(languageId), control_type: x.type === "range" ? "0" : CONTROL[x.type],
      title: x.title, question: x.question,
      mapped_option: x.type === "range" ? { [`${x.id}-1`]: "" } : Object.fromEntries(x.answers.map((a, i) => [`${x.id}-${i + 1}`, a])),
      from_range: x.min == null ? null : String(x.min), to_range: x.max == null ? null : String(x.max),
    })));
  };

  for (const prefix of ["/webservices/survey", "/api/v1/supply"]) {
    app.get(prefix === "/api/v1/supply" ? `${prefix}/projects` : `${prefix}/send_supplier_data`, projects);
    app.post(prefix === "/api/v1/supply" ? `${prefix}/projects` : `${prefix}/send_supplier_data`, projects);
    app.get(`${prefix}/get_master_data/country`, countries);
    app.get(`${prefix}/get_master_data/language`, languages);
    app.get(`${prefix}/get_master_data/question`, questionData);
    app.post(`${prefix}/get_master_data/question`, questionData);
  }
}
