/* Supplier-facing documentation for the HBG Supply API, served at /docs/supply */

import type { FastifyInstance } from "fastify";
import { config } from "../config.js";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

type Field = [name: string, type: string, desc: string];
const table = (head: string[], rows: string[][]) =>
  `<div class="tbl"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td${i === 0 ? ' class="k"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const fields = (rows: Field[]) => table(["Field", "Type", "Description"], rows.map(([n, t, d]) => [`<code>${n}</code>`, `<span class="type">${t}</span>`, d]));
const code = (lang: string, body: string) => `<div class="code"><div class="code-bar"><span>${lang}</span><button class="copy" type="button">Copy</button></div><pre><code>${esc(body)}</code></pre></div>`;
const tabs = (id: string, items: [string, string][]) =>
  `<div class="tabs" data-tabs="${id}"><div class="tab-bar" role="tablist">${items.map(([l], i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-i="${i}">${l}</button>`).join("")}</div>${items.map(([l, b], i) => `<div class="tab-panel"${i ? " hidden" : ""}>${code(l, b)}</div>`).join("")}</div>`;
const endpoint = (id: string, method: string, path: string, alias: string | null, title: string, intro: string, body: string) =>
  `<section class="ep" id="${id}"><div class="ep-head"><h2>${title}</h2><div class="route"><span class="m m-${method.toLowerCase()}">${method}</span><code>${path}</code><button class="copy mini" type="button" data-copy="${esc(path)}">Copy</button></div>${alias ? `<p class="alias">Also at <code>${alias}</code></p>` : ""}</div><p>${intro}</p>${body}</section>`;

function page(base: string) {
  const key = "hbg_sup_xxxx.your-secret";
  const projectsExample = `{
  "ResponseCode": 1,
  "Message": "wow.. we got the project for you.",
  "Data": [
    {
      "survey_id": "4",
      "survey_code": "SUR-000004",
      "survey_name": "Auto Ownership 2026 – Wave 2",
      "survey_country": "Japan",
      "survey_country_code": "JP",
      "survey_language": "Japanese",
      "survey_category": "Brand Tracking",
      "survey_currency": "USD",
      "audience_type": "B2C",
      "collects_pii": "No",
      "application_download": "No",
      "facial_coding": "No",
      "incidence_rate": "54",
      "length_of_interview": "22",
      "cost_per_interview": "3.92",
      "quota": "128",
      "remaining_quota": "68",
      "live_click_quota": "0",
      "test_click_quota": "0",
      "survey_start_date": "2026-10-07",
      "survey_end_date": "2026-11-21",
      "entry_live_url": "${base}/entry?sup=SUP-000002&sv=SUR-000004&country=JP&rid=[identifier]",
      "entry_test_url": "${base}/entry?sup=SUP-000002&sv=SUR-000004&country=JP&mode=test&rid=[identifier]",
      "device_type": "Desktop,Mobile,Tablet",
      "survey_status": "Live",
      "qualifications": [
        { "question_id": "1", "question_code": "QUAL_AGE", "title": "AGE", "control_type": "6",
          "range": [ { "range": "18-24" }, { "range": "25-34" } ], "quota": [] },
        { "question_id": "2", "question_code": "QUAL_GENDER", "title": "GENDER", "control_type": "1",
          "option": [ { "option": 1, "option_text": "Male" }, { "option": 2, "option_text": "Female" } ],
          "quota": [ { "option": 1, "option_text": "Male", "quota": "375", "remaining": "190", "status": "open" } ] }
      ]
    }
  ]
}`;
  const nav: [string, [string, string, string?][]][] = [
    ["Getting started", [["intro", "Introduction"], ["auth", "Authentication"], ["limits", "Rate limits"]]],
    ["Endpoints", [["projects", "Get projects", "GET"], ["country", "Country data", "GET"], ["language", "Language data", "GET"], ["question", "Question data", "GET"]]],
    ["Respondents", [["flow", "Respondent flow"], ["signed", "Signed links"], ["outcomes", "Outcomes & postbacks"]]],
    ["Reference", [["control", "Control types"], ["errors", "Errors"], ["changes", "Changes from the old API"]]],
  ];

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>HBG Supply API</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{--bg:#eef1f4;--panel:#fff;--ink:#202654;--muted:#545454;--soft:#8a8d94;--line:#e4e6eb;--navy:#202654;--navy-2:#30365f;--gold:#e3b10e;--accent:#202654;
  --code-bg:#161b40;--code-ink:#e6e8f5;--code-bar:#202654;--get:#149557;--post:#ad7300;--chip:#f7f8fa;--side:#ffffff;--hl:#eceef5;--type:#7655df;
  --ok:#149557;--ok-soft:#e6f8ef;--warn:#ad7300;--warn-soft:#fff3d9;--err:#c83243;--err-soft:#ffeaed;--gold-soft:#fff6d6}
:root[data-theme="dark"]{--bg:#0f1229;--panel:#171b3a;--ink:#eef0fa;--muted:#b4b8cf;--soft:#8b90b0;--line:#2b3060;--navy:#161b40;--navy-2:#202654;--gold:#f5c518;--accent:#f5c518;
  --code-bg:#0b0e24;--code-ink:#e6e8f5;--code-bar:#1a1f46;--get:#1fb36b;--post:#e3b10e;--chip:#1e2347;--side:#13163a;--hl:#252a52;--type:#a48df0;
  --ok:#3fcf8e;--ok-soft:#12392a;--warn:#e3b10e;--warn-soft:#3a2f0c;--err:#ff6b7d;--err-soft:#3d1820;--gold-soft:#3a2f0c}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#0f1229;--panel:#171b3a;--ink:#eef0fa;--muted:#b4b8cf;--soft:#8b90b0;--line:#2b3060;--navy:#161b40;--navy-2:#202654;--gold:#f5c518;--accent:#f5c518;
  --code-bg:#0b0e24;--code-ink:#e6e8f5;--code-bar:#1a1f46;--get:#1fb36b;--post:#e3b10e;--chip:#1e2347;--side:#13163a;--hl:#252a52;--type:#a48df0;
  --ok:#3fcf8e;--ok-soft:#12392a;--warn:#e3b10e;--warn-soft:#3a2f0c;--err:#ff6b7d;--err-soft:#3d1820;--gold-soft:#3a2f0c}}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:76px}
body{margin:0;font:14.5px/1.65 Poppins,system-ui,-apple-system,Segoe UI,sans-serif;color:var(--ink);background:var(--bg)}
a{color:var(--accent)}a:hover{color:var(--gold)}code,pre{font-family:"JetBrains Mono",ui-monospace,Consolas,monospace}
p code,li code,td code,.alias code{font-size:12.5px;background:var(--chip);border-radius:5px;padding:1px 6px;color:var(--ink)}
header.top{position:sticky;top:0;z-index:20;height:60px;display:flex;align-items:center;gap:14px;padding:0 20px;background:var(--navy);color:#fff}
.logo{display:flex;align-items:center;gap:10px;font-weight:600;font-size:16px;white-space:nowrap}.logo b{display:grid;place-items:center;width:32px;height:32px;border-radius:8px;background:#e3b10e;color:#202654;font-size:13px}
.logo span{opacity:.7;font-weight:400;font-size:13px}.top .sp{flex:1}.pill{font-size:12px;border:1px solid #ffffff40;border-radius:20px;padding:3px 10px;white-space:nowrap}
.icon-btn{background:transparent;border:1px solid #ffffff40;color:#fff;border-radius:8px;height:34px;min-width:34px;cursor:pointer;font:inherit;font-size:13px;padding:0 10px}
#menu{display:none}
.layout{display:grid;grid-template-columns:264px minmax(0,1fr);max-width:1380px;margin:0 auto}
aside{position:sticky;top:60px;height:calc(100vh - 37px);overflow-y:auto;padding:20px 14px 36px;border-right:1px solid var(--line);background:var(--side)}
aside .grp{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--soft);margin:18px 10px 6px}
aside .grp:first-child{margin-top:0}
aside a{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border-radius:7px;color:var(--muted);text-decoration:none;font-size:13.5px}
aside a:hover{background:var(--chip);color:var(--ink)}aside a.on{background:var(--hl);color:var(--accent);font-weight:600}
aside a .m{font-size:10px;padding:1px 6px}
main{padding:34px 44px 80px;min-width:0}
.hero{background:linear-gradient(135deg,var(--navy),var(--navy-2));color:#fff;border-radius:16px;padding:30px 30px 26px;margin-bottom:28px;position:relative;overflow:hidden}
.hero h1{margin:0 0 6px;font-size:28px;font-weight:600}.hero p{margin:0;color:#ffffffcc;max-width:640px}
.hero .base{margin-top:18px;display:inline-flex;align-items:center;gap:10px;background:#ffffff1a;border:1px solid #ffffff30;border-radius:10px;padding:8px 12px;font-size:13px;max-width:100%}
.hero .base{flex-wrap:wrap}.hero .base .lbl{white-space:nowrap;opacity:.8}.hero .base code{color:#fff;word-break:break-all;background:none;padding:0}.hero .base .copy{background:#ffffff26;color:#fff;border:0}
.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0 0 8px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:14px 16px}
.card b{display:block;font-size:13.5px;margin-bottom:2px}.card span{font-size:12.5px;color:var(--muted)}
.card i{display:grid;place-items:center;width:30px;height:30px;border-radius:8px;background:var(--gold-soft);color:var(--ink);font-style:normal;font-weight:700;margin-bottom:8px;font-size:13px}
section{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:24px 26px;margin:18px 0}
section h2{margin:0 0 6px;font-size:19px;font-weight:600}section h3{font-size:15px;margin:22px 0 6px;font-weight:600}section p{color:var(--muted);margin:6px 0 10px}
.ep-head{border-bottom:1px solid var(--line);padding-bottom:14px;margin-bottom:12px}
.route{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px;background:var(--chip);border-radius:10px;padding:8px 10px}
.route code{font-size:13px;overflow-wrap:anywhere;flex:1;min-width:0}.alias{font-size:12.5px;margin:6px 0 0}
.m{display:inline-block;font:600 11px "JetBrains Mono",monospace;color:#fff;border-radius:5px;padding:3px 8px;letter-spacing:.03em}.m-get{background:var(--get)}.m-post{background:var(--post)}
.tbl{overflow-x:auto;border:1px solid var(--line);border-radius:10px;margin:10px 0 14px}
table{border-collapse:collapse;width:100%;font-size:13px}th{background:var(--chip);text-align:left;font-weight:600;color:var(--muted);padding:9px 12px;white-space:nowrap}
td{padding:9px 12px;border-top:1px solid var(--line);vertical-align:top;color:var(--muted)}td.k{white-space:nowrap;color:var(--ink)}
.type{font:500 11.5px "JetBrains Mono",monospace;color:var(--type);white-space:nowrap}
.req{font-size:10.5px;font-weight:600;color:var(--err);background:var(--err-soft);border-radius:4px;padding:1px 6px;margin-left:6px}
.code{border-radius:10px;overflow:hidden;margin:10px 0 14px;background:var(--code-bg);border:1px solid #ffffff10}
.code-bar{display:flex;align-items:center;justify-content:space-between;padding:6px 10px 6px 14px;background:var(--code-bar);color:#9fb2c8;font:500 11.5px "JetBrains Mono",monospace;text-transform:uppercase;letter-spacing:.05em}
pre{margin:0;padding:14px 16px;overflow-x:auto;color:var(--code-ink);font-size:12.5px;line-height:1.6}
.copy{font:500 11.5px Poppins,sans-serif;background:#ffffff14;color:#cfe0f1;border:1px solid #ffffff22;border-radius:6px;padding:3px 10px;cursor:pointer}
.copy.mini{background:var(--panel);color:var(--muted);border:1px solid var(--line)}.copy.done{color:var(--gold);border-color:var(--gold)}
.tab-bar{display:flex;gap:4px;margin-top:10px}.tab-bar button{font:500 12.5px Poppins,sans-serif;border:1px solid var(--line);background:var(--panel);color:var(--muted);border-radius:8px 8px 0 0;padding:6px 14px;cursor:pointer}
.tab-bar button[aria-selected="true"]{background:var(--code-bar);color:#fff;border-color:var(--code-bar)}.tabs .code{margin-top:0;border-top-left-radius:0}
.steps{counter-reset:s;list-style:none;padding:0;margin:12px 0}.steps li{counter-increment:s;position:relative;padding:0 0 16px 46px;color:var(--muted)}
.steps li::before{content:counter(s);position:absolute;left:0;top:0;width:30px;height:30px;border-radius:50%;background:var(--navy);color:#fff;display:grid;place-items:center;font-weight:600;font-size:13px;box-shadow:0 0 0 3px var(--gold-soft)}
.steps li b{color:var(--ink);display:block}
.flow{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:14px 0}.flow span{background:var(--chip);border:1px solid var(--line);border-radius:20px;padding:5px 12px;font-size:12.5px;color:var(--ink)}.flow em{color:var(--soft);font-style:normal}
.note{display:flex;gap:10px;border-radius:10px;padding:11px 14px;font-size:13px;margin:12px 0;background:var(--hl);color:var(--ink);border:1px solid var(--line)}.note b{color:var(--accent)}
.badge{display:inline-block;font-size:11.5px;font-weight:600;border-radius:20px;padding:2px 10px}.b-ok{background:var(--ok-soft);color:var(--ok)}.b-warn{background:var(--warn-soft);color:var(--warn)}.b-err{background:var(--err-soft);color:var(--err)}
footer{color:var(--soft);font-size:12.5px;text-align:center;padding:10px}
@media (max-width:980px){.layout{grid-template-columns:1fr}aside{position:fixed;left:0;top:60px;width:280px;z-index:30;transform:translateX(-100%);transition:transform .2s;box-shadow:0 10px 30px #0004}
  aside.open{transform:none}#menu{display:inline-block}main{padding:22px 16px 60px}.cards{grid-template-columns:1fr}section{padding:18px 16px}.top .pill{display:none}.hero{padding:22px 18px}.hero h1{font-size:23px}}
</style></head><body>
<header class="top"><button id="menu" class="icon-btn" type="button" aria-label="Open menu">☰</button>
  <div class="logo"><b>HBG</b>Supply API <span>v1</span></div><div class="sp"></div>
  <span class="pill">REST • JSON</span><button id="theme" class="icon-btn" type="button" aria-label="Toggle dark mode">◐</button></header>
<div class="layout">
<aside id="side">${nav.map(([g, items]) => `<div class="grp">${g}</div>${items.map(([id, label, m]) => `<a href="#${id}">${label}${m ? `<span class="m m-${m.toLowerCase()}">${m}</span>` : ""}</a>`).join("")}`).join("")}</aside>
<main>
<div class="hero" id="intro"><h1>HBG Supply API</h1>
  <p>For supply partners: fetch the live HBG projects allocated to you, send respondents to them, and get each respondent back with their outcome.</p>
  <div class="base"><span class="lbl">Base URL</span><code>${base}</code><button class="copy" type="button" data-copy="${base}">Copy</button></div></div>

<div class="cards">
  <div class="card"><i>1</i><b>Get a key</b><span>Your HBG account manager issues a supplier API key and, if needed, a signing secret.</span></div>
  <div class="card"><i>2</i><b>Poll projects</b><span>Call Get projects every 5–15 minutes and map the qualifications to your panel.</span></div>
  <div class="card"><i>3</i><b>Send respondents</b><span>Open each entry link with your respondent id; they come back to your redirect URLs.</span></div>
</div>

<section id="auth"><h2>Authentication</h2>
<p>Every call needs your supplier API key in the <code>token</code> header. <code>X-API-Key</code> and <code>Authorization: Bearer</code> also work.</p>
${table(["Header", "Required", "Description"], [["<code>token</code>", '<span class="badge b-err">Required</span>', "Your supplier API key"], ["<code>Supplierid</code>", '<span class="badge b-ok">Optional</span>', "Your supplier code, for example <code>SUP-000002</code>; when sent it must match the key"]])}
${tabs("auth", [["curl", `curl "${base}/webservices/survey/send_supplier_data" \\\n  -H "token: ${key}" \\\n  -H "Supplierid: SUP-000002"`],
  ["JavaScript", `const res = await fetch("${base}/webservices/survey/send_supplier_data", {\n  headers: { token: "${key}", Supplierid: "SUP-000002" },\n});\nconst { ResponseCode, Data } = await res.json();`],
  ["PHP", `$ch = curl_init("${base}/webservices/survey/send_supplier_data");\ncurl_setopt_array($ch, [\n  CURLOPT_RETURNTRANSFER => true,\n  CURLOPT_HTTPHEADER => ["token: ${key}", "Supplierid: SUP-000002"],\n]);\n$data = json_decode(curl_exec($ch), true);`]])}
</section>

<section id="limits"><h2>Rate limits</h2>
<p>You can make <b>${config.rateLimitPerMin} requests per minute</b> per key. Over the limit, you get <code>429</code>; wait and retry. Projects change as quotas fill, so polling every 5 to 15 minutes is enough.</p></section>

${endpoint("projects", "GET", "/webservices/survey/send_supplier_data", "/api/v1/supply/projects", "Get projects",
  "Returns the live and paused HBG projects allocated to you, with <b>your</b> CPI and quota. Send traffic only to projects with status <code>Live</code>.",
  `<h3>Query parameters</h3>${table(["Name", "Type", "Description"], [["<code>project_id</code>", '<span class="type">string</span>', "Optional. One project, by id or code"], ["<code>country</code>", '<span class="type">string</span>', "Optional. 2-letter market code, for example <code>US</code>"]])}
  <h3>Response fields</h3>${fields([
    ["survey_id, survey_code, survey_name", "string", "Project id, code and name"],
    ["survey_country, survey_country_code", "string", "Market name and 2-letter code"],
    ["survey_language, survey_category", "string", "Language and project type"],
    ["audience_type", "B2B | B2C", "Business or consumer audience"],
    ["collects_pii, application_download, facial_coding", "Yes | No", "Special requirements of the survey"],
    ["incidence_rate, length_of_interview", "number (string)", "Expected IR in % and LOI in minutes"],
    ["cost_per_interview, survey_currency", "decimal (string)", "What HBG pays you per complete"],
    ["quota, remaining_quota", "integer (string)", "Completes allowed for you, and how many are still open"],
    ["live_click_quota, test_click_quota", "integer (string)", "Entry cap; 0 means no cap"],
    ["survey_start_date, survey_end_date", "YYYY-MM-DD", "Field dates"],
    ["entry_live_url, entry_test_url", "URL", "Where to send respondents; replace <code>[identifier]</code> with your respondent id"],
    ["device_type", "string", "Allowed devices, for example <code>Desktop,Mobile,Tablet</code>"],
    ["survey_status", "Live | Paused", "Send traffic only when Live"],
    ["qualifications[]", "array", "Targeting by <code>question_id</code> (see Question data): <code>range[]</code> or <code>option[]</code>, and <code>quota[]</code> per answer with <code>quota</code>, <code>remaining</code> and <code>status</code>"],
  ])}
  <h3>Example response</h3>${code("json", projectsExample)}`)}

${endpoint("country", "GET", "/webservices/survey/get_master_data/country", "/api/v1/supply/get_master_data/country", "Country data", "All markets HBG works in.",
  `${fields([["country_id", "string", "HBG country id"], ["name", "string", "Country name"], ["short_name", "string", "ISO 2-letter code"]])}${code("json", `{ "ResponseCode": 1, "Message": "wow.. we got data found for you.",\n  "Data": [ { "country_id": "10", "name": "Australia", "short_name": "AU" } ] }`)}`)}

${endpoint("language", "GET", "/webservices/survey/get_master_data/language", "/api/v1/supply/get_master_data/language", "Language data", "All survey languages.",
  `${fields([["language_id", "string", "HBG language id"], ["name", "string", "Language name"], ["short_name", "string", "ISO 639-1 code"]])}${code("json", `{ "ResponseCode": 1, "Message": "wow.. we got data found for you.",\n  "Data": [ { "language_id": "15", "name": "English", "short_name": "en" } ] }`)}`)}

${endpoint("question", "GET", "/webservices/survey/get_master_data/question", "/api/v1/supply/get_master_data/question (GET or POST)", "Question data",
  "The qualification questions for one market and language. Use them to read <code>qualifications</code> in Get projects.",
  `<h3>Parameters</h3>${table(["Name", "Type", "Description"], [["<code>country_id</code><span class=\"req\">required</span>", '<span class="type">integer</span>', "From Country data"], ["<code>language_id</code><span class=\"req\">required</span>", '<span class="type">integer</span>', "From Language data"]])}
  <p>Send the parameters as query parameters or as a JSON body. A JSON body also works on GET, as with the old API.</p>
  ${fields([["question_id", "string", "Used in project qualifications"], ["question_code", "string", "Stable HBG code, for example <code>QUAL_GENDER</code>"], ["title, question", "string", "Short title and the question text"], ["control_type", "string", "See Control types"], ["mapped_option", "object", "<code>\"&lt;question&gt;-&lt;option&gt;\": \"answer text\"</code>"], ["from_range, to_range", "string | null", "Allowed range for range questions"]])}
  ${code("json", `{ "ResponseCode": 1, "Message": "wow.. we got data found for you.",\n  "Data": [\n    { "question_id": "1", "question_code": "QUAL_AGE", "control_type": "0", "title": "AGE",\n      "question": "What is your age?", "mapped_option": { "1-1": "" }, "from_range": "13", "to_range": "99" },\n    { "question_id": "2", "question_code": "QUAL_GENDER", "control_type": "1", "title": "GENDER",\n      "question": "How do you describe your gender?", "mapped_option": { "2-1": "Male", "2-2": "Female" } }\n  ] }`)}`)}

<section id="flow"><h2>Respondent flow</h2>
<div class="flow"><span>Your panel</span><em>→</em><span>entry_live_url</span><em>→</em><span>HBG checks</span><em>→</em><span>Survey</span><em>→</em><span>HBG</span><em>→</em><span>Your redirect URL + postback</span></div>
<ol class="steps">
<li><b>Send the respondent</b>Open <code>entry_live_url</code> with <code>[identifier]</code> replaced by your respondent id. Add the profile you know so HBG can screen them first: <code>&amp;country=US&amp;age=34&amp;gender=Female&amp;device=Mobile</code>.</li>
<li><b>HBG checks</b>The blocklist, repeat entries, your allocation, market, device, targeting and open quotas. A respondent who fails comes straight back to you.</li>
<li><b>Survey</b>The respondent takes the survey.</li>
<li><b>Back to you</b>HBG sends the respondent to your redirect URL for the outcome and calls your postback URL.</li></ol>
${code("url", `${base}/entry?sup=SUP-000002&sv=SUR-000004&rid=R12345&country=JP&age=34&gender=Female&device=Mobile`)}
<div class="note"><b>Testing</b><span>Use <code>entry_test_url</code> while you integrate. Test respondents follow the same path but are not paid or counted, and get no postback.</span></div></section>

<section id="signed"><h2>Signed links</h2>
<p>When HBG enables signed links for your account, add <code>&amp;sig=</code> as the last parameter, followed by the HMAC-SHA256 (hex) of the full URL up to and including <code>&amp;sig=</code>, using your signing secret as the key. Links that are unsigned or altered are rejected as <code>security</code>.</p>
${tabs("sig", [["JavaScript", `import { createHmac } from "node:crypto";\nconst url = "${base}/entry?sup=SUP-000002&sv=SUR-000004&rid=R12345&country=JP&sig=";\nconst link = url + createHmac("sha256", SECRET).update(url).digest("hex");`],
  ["PHP", `$url = "${base}/entry?sup=SUP-000002&sv=SUR-000004&rid=R12345&country=JP&sig=";\n$link = $url . hash_hmac("sha256", $url, $secret);`],
  ["Python", `import hmac, hashlib\nurl = "${base}/entry?sup=SUP-000002&sv=SUR-000004&rid=R12345&country=JP&sig="\nlink = url + hmac.new(secret.encode(), url.encode(), hashlib.sha256).hexdigest()`]])}
</section>

<section id="outcomes"><h2>Outcomes &amp; postbacks</h2>
<p>Give HBG one redirect URL per outcome (<code>{rid}</code> is replaced) and, if you want, one postback URL. HBG calls the postback server to server with <code>{rid}</code>, <code>{status}</code>, <code>{txn}</code> and <code>{cpi}</code>, and retries 3 times when it fails.</p>
${code("url", "https://your-panel.com/hbg/postback?rid={rid}&status={status}&txn={txn}&cpi={cpi}")}
${table(["status", "Meaning", "Paid"], [["<code>complete</code>", "Completed the survey", '<span class="badge b-ok">Yes, {cpi}</span>'], ["<code>terminate</code>", "Screened out, or no matching survey", '<span class="badge b-err">No</span>'],
  ["<code>quota_full</code>", "The quota or your allocation is full", '<span class="badge b-err">No</span>'], ["<code>security</code>", "Blocked by a quality or security check", '<span class="badge b-err">No</span>'], ["<code>drop</code>", "Left the survey", '<span class="badge b-err">No</span>']])}
</section>

<section id="control"><h2>Control types</h2>
${table(["control_type", "Meaning", "Answers in"], [["<code>1</code>", "Single punch", "<code>option[]</code>"], ["<code>2</code>", "Open end", "free text"], ["<code>4</code>", "Multi punch", "<code>option[]</code>"], ["<code>6</code> or <code>0</code>", "Range", "<code>range[]</code>, for example <code>25-65</code>"]])}</section>

<section id="errors"><h2>Errors</h2>
<p>Errors keep the same shape, with <code>ResponseCode: 0</code> and the reason in <code>Message</code>.</p>
${code("json", `{ "ResponseCode": 0, "Message": "The API key is unknown, revoked or expired.", "Data": [] }`)}
${table(["HTTP", "", "When"], [["<code>200</code>", '<span class="badge b-ok">OK</span>', "Success. An empty <code>Data</code> means nothing is allocated right now"], ["<code>400</code>", '<span class="badge b-warn">Bad request</span>', "Missing or invalid parameters"],
  ["<code>401</code>", '<span class="badge b-err">Unauthorized</span>', "No key, or the key is unknown, revoked or expired"], ["<code>403</code>", '<span class="badge b-err">Forbidden</span>', "Not a supplier key, Supplierid does not match, or the account is inactive"],
  ["<code>429</code>", '<span class="badge b-warn">Too many</span>', "Over the rate limit; wait and retry"], ["<code>500</code>", '<span class="badge b-err">Server error</span>', "HBG error; retry later"]])}</section>

<section id="changes"><h2>Changes from the old API</h2>
<ul>
<li>The paths, field names and <code>ResponseCode / Message / Data</code> shape are the same, so moving over only means changing the host and the key.</li>
<li>The <code>token</code> is required, and you see only the projects allocated to you, with your own CPI and quota.</li>
<li>Field types are documented correctly: CPI is a decimal string, and URLs and dates are strings. Filters are query parameters; GET requests need no body.</li>
<li>New fields: <code>survey_country_code</code>, <code>remaining_quota</code>, <code>question_code</code>, <code>option_text</code>, and <code>remaining</code> and <code>status</code> on each quota.</li>
<li>New: the respondent flow, outcomes, postbacks, signed links, test links, error format and rate limit.</li>
</ul></section>
<footer>HBG Connect • Supply API v1</footer>
</main></div>
<script>
(function(){
  var root=document.documentElement,KEY="hbg-docs-theme";
  try{var t=localStorage.getItem(KEY);if(t)root.setAttribute("data-theme",t);}catch(e){}
  document.getElementById("theme").onclick=function(){var dark=root.getAttribute("data-theme")==="dark"||(!root.getAttribute("data-theme")&&matchMedia("(prefers-color-scheme: dark)").matches);
    var next=dark?"light":"dark";root.setAttribute("data-theme",next);try{localStorage.setItem(KEY,next);}catch(e){}};
  var side=document.getElementById("side");document.getElementById("menu").onclick=function(){side.classList.toggle("open");};
  side.addEventListener("click",function(e){if(e.target.closest("a"))side.classList.remove("open");});
  document.addEventListener("click",function(e){var b=e.target.closest(".copy");if(!b)return;
    var text=b.getAttribute("data-copy")||b.closest(".code").querySelector("pre").innerText;
    (navigator.clipboard?navigator.clipboard.writeText(text):Promise.reject()).then(function(){b.textContent="Copied";b.classList.add("done");setTimeout(function(){b.textContent="Copy";b.classList.remove("done");},1400);},function(){});});
  document.querySelectorAll(".tabs").forEach(function(t){var btns=t.querySelectorAll("[role=tab]"),panels=t.querySelectorAll(".tab-panel");
    btns.forEach(function(b){b.onclick=function(){btns.forEach(function(x){x.setAttribute("aria-selected","false");});b.setAttribute("aria-selected","true");
      panels.forEach(function(p,i){p.hidden=String(i)!==b.getAttribute("data-i");});};});});
  var links=[].slice.call(side.querySelectorAll("a")),secs=links.map(function(a){return document.querySelector(a.getAttribute("href"));});
  var spy=function(){var y=scrollY+90,cur=0;secs.forEach(function(s,i){if(s&&s.offsetTop<=y)cur=i;});links.forEach(function(a,i){a.classList.toggle("on",i===cur);});};
  addEventListener("scroll",spy,{passive:true});spy();
})();
</script></body></html>`;
}

export async function docsRoutes(app: FastifyInstance) {
  app.get("/docs/supply", async (req, reply) => reply.type("text/html").send(page(config.publicUrl || `${req.protocol}://${req.headers.host}`)));
}
