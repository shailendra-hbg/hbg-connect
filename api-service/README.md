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

**API keys** are the ones issued in the admin app (Clients / Suppliers → API Credentials). Send them as `X-API-Key: <prefix>.<secret>` or `Authorization: Bearer …`. Rate limit: `RATE_LIMIT_PER_MIN` per key, or per IP when no key is sent.

## InnovateMR adapter (`src/adapters/innovatemr`)

- `INNOVATEMR_MODE=mock` (default): no network; a built-in fake inventory that changes over time.
- `sandbox` / `production`: calls `stagediysamplingapi.innovatesample.com/api/v2` or `supplier.innovatemr.net/api/v2` with `INNOVATEMR_TOKEN`. 5xx, 429 and timeouts are retried twice.
- A sync calls `getAllocatedSurveys`, then `getSurveyTargeting` for each survey and `getQuotaForSurvey` when `isQuota` is set. It upserts `partner_surveys` and marks surveys that are no longer allocated as closed. Each run is written to `partner_sync_runs` and updates the integration's health.
- Every partner call is written to `api_logs`, so it shows on the admin's API Activity, Errors and Latency screens.
- Postback status codes map to HBG outcomes: 1 complete; 2 and 5 terminate; 3 and 7 quota_full; 4 and 8 security; 0 and 6 drop.
- The worker runs inside the server every `SYNC_INTERVAL_MIN` minutes (0 turns it off). Every 30 seconds it also picks up runs queued from the admin app's **Partner Inventory → Sync Now** button (`partner_sync_runs.outcome = 'queued'`). A run left `running` by a crash is marked failed on the next start.

## Tables

`partner_surveys`, `partner_sync_runs`, `partner_postbacks`. They are created by `src/db/migrate.ts`.

## Next

- Map partner surveys to HBG surveys and quotas.
- Add the respondent entry/redirect flow (PID, security checks, routing).
- Add the Toluna adapter (member sync + External Sample).
- Move jobs to a MySQL queue.
