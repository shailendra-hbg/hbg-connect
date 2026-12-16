# HBG Connect API Platform

Partner-facing API, demand adapters and background sync workers. It is a separate Node.js service (Fastify + TypeScript) that shares the MySQL database with the admin app in `../web`.

> The root `api/` folder holds the old PHP mockups, so this service lives in `api-service/`.

## Run

```bash
cp .env.example .env        # defaults work with XAMPP MySQL
npm install
npm run db:migrate          # creates partner_* tables + the InnovateMR integration (INT-IMR-001)
npm run dev                 # http://127.0.0.1:4000
npm run sync:innovatemr     # one inventory sync by hand
```

## Endpoints

| Route | Auth | What it does |
|---|---|---|
| `GET /api/v1/health` | none | Service and DB status, partner modes |
| `GET /api/v1/me` | API key | Who the key belongs to (client or supplier) |
| `GET /postbacks/innovatemr?token=&pid=&status=&revenue=&surveyId=&trackId=&hash=` | HMAC-SHA256 signed URL | Stores InnovateMR status postbacks. Repeats of a token are counted, not stored twice |

### HBG Supply API (for supply partners)

This API is compatible with the legacy CRM Supply API: it keeps the same paths and the `ResponseCode / Message / Data` shape. Docs are at **`/docs/supply`**. The key goes in the `token` header and must be a supplier key. `Supplierid` is optional and must match the key.

| Route | What it returns |
|---|---|
| `GET /webservices/survey/send_supplier_data` (also `/api/v1/supply/projects`) | Live and paused HBG surveys allocated to the supplier, with the supplier's own CPI, quota, remaining quota and qualifications (question ids and option numbers from the question list, with per-answer quotas), plus `entry_live_url` and `entry_test_url` |
| `GET /webservices/survey/get_master_data/country` and `.../language` | Master data lists |
| `GET`/`POST /webservices/survey/get_master_data/question` | The question library for a `country_id` and `language_id` (sent as query parameters or a JSON body, which also works on GET) |

The entry links (`/entry?sup=…&sv=SUR-…&rid=…`, with `country` optional on these) send the respondent straight to that HBG survey after the security, allocation, market, device, targeting and quota checks. The client returns the respondent at `/c/<client code>/<complete|terminate|quotafull|security|error>?rid=<token>`, the same format as each client's redirect rules. A complete counts toward the survey, the supplier's allocation and every quota the respondent fits (`src/engine/quotas.ts` reads each quota's name, type and free-text criteria for gender and age bands), and it adds a Pending line to Finance (`finance_transactions`). A correction away from complete reverses all of these. Entries that would fall into a full or closed hard quota are returned as `quota_full`. `mode=test` links are free and never reach the supplier. With `MOCK_CLIENT_SURVEYS=true`, respondents go to a local stand-in for the client survey.

### Respondent journey (browser redirects)

| Route | What it does |
|---|---|
| `GET /entry?sup=SUP-000002&rid=abc&country=US&age=34&gender=Male&device=Mobile[&ps=<partner survey id>]` | A supplier sends a respondent. The service runs security checks (blocklist, velocity, profile), routes to the best partner survey (market, device, age, gender, open quotas; ranked by CPI × IR), and redirects there with our PID and a `trackId`. When nothing fits, the respondent goes back to the supplier |
| `GET /return/innovatemr?trackId=&status=&revenue=&hash=` | The partner sends the respondent back. The outcome is recorded and the respondent is redirected to the supplier's URL for that outcome (`suppliers.redirect_urls` JSON with `{rid}`; without one, the `/end` page) |
| `GET /mock/innovatemr/survey` | Mock mode only: stands in for the partner's questionnaire with Complete, Terminate, Over quota and Quality buttons |

Each trip is written to the admin's **Respondent Sessions** (`routing_decisions`) and **Transactions** (`traffic_transactions` + `traffic_events`) screens. `partner_sessions` links them to the partner survey. A signed postback for the `trackId` can correct an outcome the redirect reported. The supplier is paid the partner CPI minus a 30% margin.

### Live Test (admin: Partner Inventory → Test Entry)

The admin creates a one-time ticket that is valid for 30 minutes and gets an entry link with `&test=<ticket>`. That respondent goes through the real security checks and routing; the supplier's signature check is skipped because the ticket proves the link came from the admin. The test is kept out of business data: CPI is 0 on both sides, the supplier is never redirected or sent a postback, the partner's `testEntryLink` is used outside mock mode, and the transaction detail starts with "TEST •". Results show under **Recent Test Entries**, with links to the transaction and the session.

### Supplier settings (admin: Suppliers → API Configuration → Respondent Links)

- **Redirect URLs** per outcome, with `{rid}` replaced.
- **Postback URL**, with `{rid} {status} {txn} {cpi}` replaced. A worker sends one every 15 seconds for each finished respondent, retrying 3 times (1, 2, 4 min). With `SUPPLIER_POSTBACK_MODE=mock` (the default) it records the delivery without calling the supplier.
- **Signed entry links**: when required, the supplier appends `&sig=` plus the HMAC-SHA256 (hex) of the full link ending in `&sig=`, keyed with the secret issued in the admin. Unsigned or altered links are recorded as security terminates.

**API keys** are the ones issued in the admin app (Clients / Suppliers → API Credentials). Send them as `X-API-Key: <prefix>.<secret>` or `Authorization: Bearer …`. Rate limit: `RATE_LIMIT_PER_MIN` per key, or per IP when no key is sent.

## InnovateMR adapter (`src/adapters/innovatemr`)

- `INNOVATEMR_MODE=mock` (default): no network; a built-in fake inventory that changes over time.
- `sandbox` / `production`: calls `stagediysamplingapi.innovatesample.com/api/v2` or `supplier.innovatemr.net/api/v2` with `INNOVATEMR_TOKEN`. 5xx, 429 and timeouts are retried twice.
- A sync calls `getAllocatedSurveys`, then `getSurveyTargeting` for each survey and `getQuotaForSurvey` when `isQuota` is set. It upserts `partner_surveys` and marks surveys that are no longer allocated as closed. Each run is written to `partner_sync_runs` and updates the integration's health.
- Every partner call is written to `api_logs`, so it shows on the admin's API Activity, Errors and Latency screens.
- Old `api_logs` rows are deleted at start and every hour: real calls after API Settings → **Keep API logs (days)** (30 by default), mock calls after one day.
- Postback status codes map to HBG outcomes: 1 complete; 2 and 5 terminate; 3 and 7 quota_full; 4 and 8 security; 0 and 6 drop.
- The worker runs inside the server every `SYNC_INTERVAL_MIN` minutes (0 turns it off). Every 30 seconds it also picks up runs queued from the admin app's **Partner Inventory → Sync Now** button (`partner_sync_runs.outcome = 'queued'`). A run left `running` by a crash is marked failed on the next start.

## Opnion adapter (`src/adapters/opnion`)

- `OPNION_MODE=mock` (default) needs no network. `sandbox` / `production` call `OPNION_BASE_URL` (default `https://supplier.opnion.io`, the only server their docs list) with `OPNION_TOKEN`.
- A sync reads the country list, `getAvailableSurveys`, then `getSurvey/{id}` per survey. Re-contact surveys are skipped until `getRecontacts` is added. Soft quotas (`hardStop: false`) do not block. `excluded_surveys` / `excluded_status` are honoured.
- Give Opnion one return URL per outcome, with the status fixed: `https://<host>/return/opnion?status=1` (complete), `2` (fail), `3` (over quota), `4` (quality), `5` (screener). They add our `trackId` and `&hash=` (`OPNION_HASH_ALGO`). Confirm this with them: their guide does not describe the redirect parameters, and mentions no postback. Elicit Research can use `/return/elicit` in place of `/return/opnion`.
- `npm test` checks the four hash methods; `npm run sync:opnion` runs one sync.
- Shared by all partners: `src/lib/partner-http.ts` (retry, logging), `src/adapters/sync.ts` (inventory upsert), `src/adapters/partners.ts` (modes and signing).

## Research For Good adapter (`src/adapters/rfg`)

- `RFG_MODE=mock` (default) needs no network. `production` calls `https://api.researchforgood.com/API` with signed POSTs (`RFG_APID`, `RFG_SECRET`).
- A sync reads `livealert/inventory/1`, then `targeting` and `createLink` per project. Only in-field projects that ask for age and gender alone are taken; re-contacts, offers and other datapoints are skipped.
- Their entry link needs a postal code and birth date, so a supplier's link must carry `&zip=` and `&dob=YYYY-MM-DD` (with `gender`); without them RFG surveys are passed over.
- Return URL to give RFG: `https://<host>/return/rfg?trackId={params.trackId}&status={start.result}&revenue={payout}`, signed with `&security=` (`RFG_HASH_SECRET`). Confirm the parameter name, the key and the `{params.trackId}` echo with them.
- Not built: their duplicate check (browser fingerprint), per-quota CPI, and server-side callbacks.

## Toluna adapter (`src/adapters/toluna`)

- `TOLUNA_MODE=mock` (default) needs no network. Their docs give no server names, so `sandbox` / `production` need every `TOLUNA_*` value in `.env`. Nothing has been run against Toluna yet.
- A sync reads the open quotas of each panel; each quota is one partner survey. Only quotas asking age and gender are taken; re-contacts, device-restricted surveys and non-USD prices are skipped.
- Each respondent is registered (member code = our PID) and gets their own invite link, so a supplier's link must carry `&dob=YYYY-MM-DD` and `&gender=`.
- End pages to give Toluna, one per outcome: `https://<host>/return/toluna?status=1` (qualified), `2` (terminated), `3` (quota full), `4` (fraud). They add our `trackId` and `&encValue=`.
- Notification URL for completes and terminates: `POST https://<host>/postbacks/toluna` (JSON), with `EncryptedValue` turned on. It signs only survey, wave and member, so it must also match the session.
- Not built: quota status and survey closed notifications (the sync covers them), other questions, recontacts, XML.

## Tables

`partner_surveys`, `partner_sync_runs`, `partner_postbacks`. They are created by `src/db/migrate.ts`.

## Next

- Map partner surveys to HBG surveys and quotas.
- Add the Toluna adapter (member sync + External Sample).
- Move jobs to a MySQL queue.
