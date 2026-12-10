/* The respondent journey (browser redirects, no API key):
   1. GET /entry?sup=SUP-000002&rid=abc&country=US&age=34&gender=Male   supplier sends a respondent
   2. security checks → routing → 302 to the partner survey (pid + trackId)
   3. GET /return/innovatemr?trackId=…&status=1&revenue=…&hash=…       partner sends them back
   4. 302 to the supplier's redirect URL for that outcome
   With sv=<HBG survey code> (Supply API entry links) the respondent goes straight to that HBG survey's client link,
   and the client sends them back to /c/<client code>/<status>?rid=<token>. */

import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { config } from "../config.js";
import { exec, now, q } from "../db/pool.js";
import { checkUrl } from "../lib/signature.js";
import { isPartner, PARTNERS } from "../adapters/partners.js";
import { integrationId } from "../db/migrate.js";
import { pidOf, runSecurity, type Entry } from "../engine/security.js";
import { route } from "../engine/routing.js";
import { findSession, markSupplierRedirect, recordOutcome, recordRejected, recordRouted, recordRoutedHbg, supplierRedirect, type Outcome } from "../engine/session.js";
import { checkHbgSurvey } from "../engine/hbg-survey.js";

const baseUrl = (req: FastifyRequest) => config.publicUrl || `${req.protocol}://${req.headers.host}`;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const page = (reply: FastifyReply, code: number, title: string, body: string) =>
  reply.code(code).type("text/html").send(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<style>body{font-family:system-ui,sans-serif;background:#f3f5f9;color:#1b2333;display:grid;place-items:center;min-height:100vh;margin:0;padding:16px}
.c{background:#fff;border-radius:12px;padding:28px;max-width:460px;width:100%;box-shadow:0 2px 12px #0001}h1{font-size:20px;margin:0 0 8px}p{color:#5b6478;line-height:1.5}
a.b{display:block;margin:8px 0;padding:11px 14px;border-radius:8px;background:#14324a;color:#fff;text-decoration:none;text-align:center}a.b.alt{background:#eef1f5;color:#14324a}
small{color:#8d95a7}</style></head><body><div class="c">${body}</div></body></html>`);

type EntryQuery = { sup?: string; rid?: string; country?: string; age?: string; gender?: string; device?: string; ps?: string; sv?: string; mode?: string; test?: string; zip?: string; dob?: string };

export async function respondentRoutes(app: FastifyInstance) {
  app.get<{ Querystring: EntryQuery }>("/entry", async (req, reply) => {
    const started = Date.now(), p = req.query;
    if (!p.sup || !p.rid) return page(reply, 400, "Link error", "<h1>This survey link is incomplete</h1><p>Please go back to the site you came from.</p>");
    const [sup] = await q<{ id: number; code: string; status: string; traffic_status: string; entry_secret: string | null; require_signed_entry: number }>(
      "SELECT id, code, status, traffic_status, entry_secret, require_signed_entry FROM suppliers WHERE code = ?", [p.sup]);
    if (!sup || sup.status !== "active" || sup.traffic_status !== "enabled")
      return page(reply, 403, "Not available", "<h1>Surveys are not available</h1><p>This link is not active. Please go back to the site you came from.</p>");

    /* admin Live Test: a one-time ticket from the admin app; used up on first entry */
    let ticketId: number | null = null;
    if (p.test) {
      const [t] = await q<{ id: number }>("SELECT id FROM partner_test_tickets WHERE ticket = ? AND supplier_id = ? AND used_at IS NULL AND expires_at > UTC_TIMESTAMP()", [p.test, sup.id]);
      if (!t) return page(reply, 403, "Test link expired", "<h1>This test link has expired or was already used</h1><p>Create a new one from Partner Inventory → Test Entry.</p>");
      const used = await exec("UPDATE partner_test_tickets SET used_at = ? WHERE id = ? AND used_at IS NULL", [now(), t.id]);
      if (!used.affectedRows) return page(reply, 403, "Test link expired", "<h1>This test link was already used</h1>");
      ticketId = t.id;
    }
    const rid = p.rid.slice(0, 80), ua = String(req.headers["user-agent"] ?? "");
    /* postal code and birth date go on to partners that need them; they are not stored */
    const dob = p.dob && /^(19|20)\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(p.dob) ? p.dob : null;
    const e: Entry = {
      zip: p.zip && /^[A-Za-z0-9 -]{3,12}$/.test(p.zip) ? p.zip.trim() : null, dob,
      /* admin ticket, or a supplier using its entry_test_url (mode=test): no money, no supplier redirect or postback */
      test: ticketId != null || p.mode === "test", supplierId: sup.id, supplierCode: sup.code, rid, pid: pidOf(sup.id, rid), ip: req.ip, country: String(p.country ?? "").toUpperCase(),
      device: p.device ? p.device[0].toUpperCase() + p.device.slice(1).toLowerCase() : /Mobi|Android|iPhone/i.test(ua) ? "Mobile" : /iPad|Tablet/i.test(ua) ? "Tablet" : "Desktop",
      age: p.age && /^\d{1,3}$/.test(p.age) ? Number(p.age) : dob ? Math.floor((Date.now() - Date.parse(dob)) / 31_557_600_000) : null, gender: p.gender ? p.gender[0].toUpperCase() + p.gender.slice(1).toLowerCase() : null,
    };

    /* signed entry links: the supplier signs the whole link with its secret, &sig= last */
    const signature = !sup.require_signed_entry || ticketId != null ? "unchecked" : sup.entry_secret ? checkUrl(`${baseUrl(req)}${req.url}`, sup.entry_secret, "sig") : "missing";
    const checks = signature === "unchecked" || signature === "valid"
      ? [...(signature === "valid" ? [{ name: "Signature", ok: true, text: "Entry link signature is valid." }] : []), ...(await runSecurity(e, !!p.sv))]
      : [{ name: "Signature", ok: false, text: `Entry link signature is ${signature === "missing" ? "missing" : "wrong (link altered or old secret)"}.`, reason: "Bad signature" }];
    /* the end page for test respondents, the supplier's page for everyone else */
    const back = async (outcome: Outcome) => (e.test ? `${baseUrl(req)}/end?status=${outcome}&test=1` : await supplierRedirect(sup.id, outcome, rid, baseUrl(req)));

    if (p.sv) {
      const hbg = checks.every((c) => c.ok) ? await checkHbgSurvey(e, p.sv.slice(0, 24)) : null;
      if (!hbg?.survey || hbg.reason) {
        const { outcome, ref } = await recordRejected(e, checks, hbg ? { steps: hbg.steps, attempts: [] } : null, started, hbg?.quotaFull, hbg?.reason);
        if (ticketId != null) await exec("UPDATE partner_test_tickets SET session_ref = ? WHERE id = ?", [ref, ticketId]);
        return reply.redirect(await back(outcome), 302);
      }
      const s = hbg.survey, { token, ref, code } = await recordRoutedHbg(e, checks, hbg.steps, s, started);
      if (ticketId != null) await exec("UPDATE partner_test_tickets SET session_ref = ?, transaction_code = ? WHERE id = ?", [ref, code, ticketId]);
      const link = (e.test && s.test_url) || s.survey_url || "";
      /* the client link carries our token in place of {RID} (or in its entry parameter) */
      const target = config.mockClientSurveys || !link
        ? `${baseUrl(req)}/mock/client/survey?rid=${token}&client=${encodeURIComponent(s.client_code)}&survey=${encodeURIComponent(s.code)}`
        : /\{RID\}/i.test(link) ? link.replace(/\{RID\}/gi, token) : `${link}${link.includes("?") ? "&" : "?"}${encodeURIComponent(s.entry_param || "rid")}=${token}`;
      return reply.redirect(target, 302);
    }

    const routing = checks.every((c) => c.ok) ? await route(e, p.ps ? Number(p.ps) || -1 : undefined) : null;
    if (!routing?.pick) {
      const { outcome, ref } = await recordRejected(e, checks, routing, started);
      if (ticketId != null) await exec("UPDATE partner_test_tickets SET session_ref = ? WHERE id = ?", [ref, ticketId]);
      /* test respondents never go to the supplier */
      return reply.redirect(await back(outcome), 302);
    }
    const pick = routing.pick, { token, ref, code } = await recordRouted(e, checks, routing, pick, started);
    if (ticketId != null) await exec("UPDATE partner_test_tickets SET session_ref = ?, transaction_code = ? WHERE id = ?", [ref, code, ticketId]);
    req.log.info({ token, survey: pick.externalId, supplier: sup.code }, "respondent routed");
    const [key, partner] = Object.entries(PARTNERS).find(([, v]) => v.code === pick.integrationCode)!;
    /* a link made for this respondent: asked for in mock mode too, so the calls show in the API logs */
    let own: string | null = null;
    if ("entry" in partner) {
      try { own = await partner.entry(e, pick); }
      catch (err) {
        /* the quota filled or the partner refused them: close the session and send them back */
        req.log.warn({ err, token, survey: pick.externalId }, "partner gave no survey link");
        const s = (await findSession(token))!;
        await recordOutcome(s, "quota_full", "no link", null, "redirect");
        const url = await back("quota_full");
        await markSupplierRedirect(s, url);
        return reply.redirect(url, 302);
      }
    }
    const target = partner.mode() === "mock"
      ? `${baseUrl(req)}/mock/${key}/survey?trackId=${token}&pid=${e.pid}&survey=${pick.externalId}`
      : own ? `${own}${own.includes("?") ? "&" : "?"}trackId=${token}`
      : `${(e.test && pick.testEntryLink ? pick.testEntryLink : pick.entryLink).replace("[%%pid%%]", encodeURIComponent(e.pid)).replace("%%pid%%", encodeURIComponent(e.pid))
        .replace(/\[%%(country|zip|dob|gender)%%\]/g, (_, k: "country" | "zip" | "dob" | "gender") => encodeURIComponent(k === "gender" ? (e.gender?.[0] ?? "") : e[k] ?? ""))}&trackId=${token}`;
    return reply.redirect(target, 302);
  });

  /* client survey returns, the format of each client's redirect rules: /c/CL-000001/complete?rid={rid} */
  const CLIENT_STATUS: Record<string, [Outcome, string]> = {
    complete: ["complete", "10"], terminate: ["terminate", "20"], quotafull: ["quota_full", "30"], quota_full: ["quota_full", "30"],
    security: ["security", "40"], error: ["drop", "50"],
  };
  app.get<{ Params: { client: string; status: string }; Querystring: { rid?: string } }>("/c/:client/:status", async (req, reply) => {
    const st = CLIENT_STATUS[req.params.status.toLowerCase()];
    const s = req.query.rid ? await findSession(req.query.rid) : null;
    if (!st || !s || !s.survey_id) return page(reply, 400, "Link error", "<h1>We could not find your survey session</h1><p>Please go back to the site you came from.</p>");
    /* the token must belong to a survey of this client */
    const [ok] = await q("SELECT 1 FROM surveys sv JOIN clients c ON c.id = sv.client_id WHERE sv.id = ? AND c.code = ?", [s.survey_id, req.params.client]);
    if (!ok) return page(reply, 400, "Link error", "<h1>This link does not match the survey</h1>");
    await recordOutcome(s, st[0], st[1], null, "redirect");
    const fresh = (await findSession(s.token))!;
    const url = s.is_test ? `${baseUrl(req)}/end?status=${fresh.status}&test=1` : await supplierRedirect(s.supplier_id, fresh.status as Outcome, s.rid, baseUrl(req));
    await markSupplierRedirect(s, url);
    return reply.redirect(url, 302);
  });

  /* development stand-in for a client's survey (MOCK_CLIENT_SURVEYS=true) */
  app.get<{ Querystring: { rid?: string; client?: string; survey?: string } }>("/mock/client/survey", async (req, reply) => {
    if (!config.mockClientSurveys) return reply.code(404).send({ error: "not_found" });
    const { rid = "", client = "", survey = "" } = req.query;
    const [sv] = await q<{ name: string }>("SELECT name FROM surveys WHERE code = ?", [survey]);
    const link = (st: string) => esc(`${baseUrl(req)}/c/${encodeURIComponent(client)}/${st}?rid=${encodeURIComponent(rid)}`);
    return page(reply, 200, "Mock client survey", `<small>MOCK CLIENT SURVEY ${esc(survey)} • ${esc(client)}</small><h1>${esc(sv?.name ?? "Survey")}</h1>
      <p>This page stands in for the client's questionnaire. Pick how the respondent's attempt ends:</p>
      <a class="b" href="${link("complete")}">Complete</a><a class="b alt" href="${link("terminate")}">Terminate</a>
      <a class="b alt" href="${link("quotafull")}">Quota full</a><a class="b alt" href="${link("security")}">Security</a>`);
  });

  /* where partners send respondents back; &hash= last, signed their way (adapters/partners.ts)
     InnovateMR, one URL: https://<host>/return/innovatemr?trackId=%%trackId%%&pid=%%pid%%&status=%%status%%&revenue=%%revenue%%&hash=
     Opnion, one URL per outcome with the status fixed, they add our trackId: https://<host>/return/opnion?status=1 (2, 3, 4, 5)
     Research For Good, one URL, &security= last: https://<host>/return/rfg?trackId={params.trackId}&status={start.result}&revenue={payout}
     Toluna, one end page per outcome with the status fixed, they add our trackId and &encValue=: https://<host>/return/toluna?status=1 (2, 3, 4) */
  app.get<{ Params: { partner: string }; Querystring: { trackId?: string; status?: string; revenue?: string } }>("/return/:partner", async (req, reply) => {
    /* Elicit Research is on the Opnion platform and may use its own name in the links; the hash is checked on the URL as sent */
    const key = req.params.partner === "elicit" ? "opnion" : req.params.partner;
    if (!isPartner(key)) return reply.code(404).send({ error: "not_found" });
    const sig = PARTNERS[key].check(`${baseUrl(req)}${req.url}`);
    if (sig === "invalid" || sig === "missing") return page(reply, 403, "Link error", "<h1>We could not verify this link</h1><p>Please go back to the site you came from.</p>");
    const s = req.query.trackId ? await findSession(req.query.trackId) : null;
    const mapped = (PARTNERS[key].statuses as Record<string, string>)[req.query.status ?? ""];
    /* a partner may only settle sessions that were sent to its own surveys */
    if (!s || !mapped || s.integration_id !== (await integrationId(PARTNERS[key].code))) return page(reply, 400, "Link error", "<h1>We could not find your survey session</h1><p>Please go back to the site you came from.</p>");
    const revenue = req.query.revenue && !Number.isNaN(Number(req.query.revenue)) ? Number(req.query.revenue) : null;
    await recordOutcome(s, mapped as Outcome, req.query.status!, revenue, "redirect");
    const fresh = (await findSession(s.token))!;
    const url = s.is_test ? `${baseUrl(req)}/end?status=${fresh.status}&test=1` : await supplierRedirect(s.supplier_id, fresh.status as Outcome, s.rid, baseUrl(req));
    await markSupplierRedirect(s, url);
    return reply.redirect(url, 302);
  });

  /* shown when a supplier has no redirect URL for an outcome yet */
  app.get<{ Querystring: { status?: string; test?: string } }>("/end", async (req, reply) => {
    const msg: Record<string, [string, string]> = {
      complete: ["Thank you!", "You have completed the survey."], terminate: ["Thank you for your time", "You did not qualify for this survey."],
      quota_full: ["Thank you for your time", "This survey already has enough people like you."], security: ["Thank you", "We could not accept this survey attempt."],
      drop: ["Thank you", "The survey ended."],
    };
    const [h, t] = msg[req.query.status ?? ""] ?? ["Thank you", "The survey has ended."];
    const test = req.query.test ? `<p style="background:#fff7e6;color:#8a5a00;padding:8px 10px;border-radius:6px">Admin test finished: <b>${esc(req.query.status ?? "")}</b>. Open Partner Inventory → Recent Test Entries to see the full journey.</p>` : "";
    return page(reply, 200, h, `<h1>${h}</h1><p>${t}</p>${test}<small>You can close this page.</small>`);
  });

  /* mock mode only: stands in for the partner's survey so the whole loop can be clicked through locally */
  app.get<{ Params: { partner: string }; Querystring: { trackId?: string; pid?: string; survey?: string } }>("/mock/:partner/survey", async (req, reply) => {
    const key = req.params.partner;
    if (!isPartner(key) || PARTNERS[key].mode() !== "mock") return reply.code(404).send({ error: "not_found" });
    const { trackId = "", pid = "", survey = "" } = req.query;
    const [ps] = await q<{ name: string; cpi: number }>("SELECT name, cpi FROM partner_surveys WHERE external_id = ? AND integration_id = ?", [survey, await integrationId(PARTNERS[key].code)]);
    const link = (status: string) => esc(PARTNERS[key].sign(
      `${baseUrl(req)}/return/${key}?trackId=${encodeURIComponent(trackId)}&pid=${encodeURIComponent(pid)}&status=${status}&revenue=${status === "1" ? ps?.cpi ?? "" : ""}&surveyId=${encodeURIComponent(survey)}`));
    return page(reply, 200, "Mock partner survey", `<small>MOCK ${PARTNERS[key].label.toUpperCase()} SURVEY #${esc(survey)}</small><h1>${esc(ps?.name ?? "Survey")}</h1>
      <p>This page stands in for the partner's questionnaire. Pick how the respondent's attempt ends:</p>
      <a class="b" href="${link("1")}">Complete</a><a class="b alt" href="${link("2")}">Terminate (screened out)</a>
      <a class="b alt" href="${link("3")}">Over quota</a><a class="b alt" href="${link(PARTNERS[key].quality)}">Quality terminate</a>`);
  });
}
