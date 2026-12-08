# FYNX-P0-005 — Backend Integration Handoff

**Workstream:** FYNX-P0-005 (backend security and reliability)
**Branch:** `poc/task05-backend-security-reliability`
**Milestone:** FYNX-P0-005-C — Backend Hardening and Final Acceptance
**Audience:** the mobile integration workstream, and the Project Lead / Control Tower
**Status:** handoff-ready for the isolated Phase 0 POC. **Not** production-authorised (see §9).

This document is backend-owned. It does not modify shared governance documents.

---

## 1. Scope and boundaries

The backend under `experiments/poc/backend` is a DEC-025 isolated Phase 0 POC. It uses:

- **synthetic data only** — every response carries `synthetic: true` or `syntheticDataOnly: true`;
- **no live payment provider** — the payment webhook is a locally signed POC endpoint, not a real provider integration;
- **no customer data** — demo identities and seeded catalogue only.

The mobile Expo package files are explicitly outside this workstream and were not modified.

---

## 2. Runtime, configuration and how to start it

| Item | Value |
| --- | --- |
| Framework | NestJS on Node.js |
| Verified Node version | **22.18.0** (exact CI version) |
| Verified database | **PostgreSQL 17.6** (exact CI version) |
| Verified cache/queue dependency | **Redis 8.2.1** (exact CI version) |
| Default port | `4100` (`PORT` override) |
| Bind address | `127.0.0.1` (see §9 gap G-2) |
| Raw body | enabled (`rawBody: true`) — required for webhook signature verification |

Required environment for the POC API process:

| Variable | Purpose |
| --- | --- |
| `POC_MODE` | must be `true`; the worker refuses to start otherwise |
| `DATABASE_URL` | PostgreSQL connection string |
| `POC_WEBHOOK_SECRET` | HMAC secret, **minimum 32 characters**; the service refuses shorter values |
| `PORT` | optional, defaults to `4100` |
| `POC_MESSAGING_SCHEMA` | optional, defaults to the POC messaging schema |
| `POC_MARKETPLACE_SCHEMA` | optional, defaults to `fynx_poc_marketplace` |
| `POC_SESSION_TTL_MS` | optional, session lifetime; bounded at parse time |
| `POC_DB_POOL_MAX` | optional, pool cap (default 16, bounded 1–100) |
| `POC_DB_STATEMENT_TIMEOUT_MS` | optional, per-statement ceiling (default 15000) |
| `POC_RATE_LIMIT_WINDOW_MS` | optional, limiter window (default 60000) |
| `POC_RATE_LIMIT_<BUCKET>_MAX` | optional per-bucket budget, e.g. `POC_RATE_LIMIT_SESSION_REFRESH_MAX` |
| `REDIS_URL` | optional; when set, the limiter keeps a **shared Redis counter** so every API instance enforces one budget. Unset = process-local window only |
| `POC_RATE_LIMIT_KEY_PREFIX` | optional Redis key prefix (default `fynx:rl`) |
| `POC_RATE_LIMIT_REDIS_FAILURE_POLICY` | optional `fail-closed` (default: refuse the request) or `local-degrade` (serve on the process-local window, marked degraded) |

Every value is validated at startup: an out-of-range or missing required value stops the process with a named reason instead of silently defaulting.

Worker process (`src/worker.ts`) additionally uses `REDIS_URL`, `POC_QUEUE_JOB_COUNT` and `POC_QUEUE_CONCURRENCY` for the queue reliability check. The **API process also reads `REDIS_URL`** — for the shared rate-limit counter, not only for the queue.

---

## 3. Authentication and authorization requirements

**Transport:** every authenticated endpoint takes `Authorization: Bearer <token>`. A missing or malformed header is treated as *no credential*, never as an anonymous identity.

**Session model**

- Tokens are stored **only as a SHA-256 hash** in `public.fynx_poc_sessions`; the raw token is never persisted or logged.
- A session carries `subject_id`, `expires_at_ms` and a `revoked` flag.
- `authenticate()` rejects a missing, unknown, expired or revoked token with **401**.
- Revocation is immediate and server-authoritative: the next request using that token fails, because validity is read from the database on every request, not from a cached claim.

**Authorization rules enforced in SQL, not in the client**

| Area | Rule |
| --- | --- |
| Private resource read | caller must be the owner, or hold an active non-revoked grant; the grant row is locked `FOR SHARE` during the check |
| Protected subscription | same rule, plus a `transport` marker in the response |
| Grant revocation | **owner only**; a non-owner receives 403 |
| Conversation read/send | caller must be a row in `conversation_members` for that conversation, locked `FOR SHARE`; non-members receive 403 with **no message side effect** |
| Acting identity | roles come from `fynx_poc_shop_memberships`; client-supplied roles are ignored |
| Owner-only shop settings (e.g. `PAYOUT_SETTINGS`) | **owner role only**; admins and staff receive 403 |
| Marketplace listing detail | public for `ACTIVE`; non-ACTIVE requires seller-shop membership |
| Marketplace price sort | rejected when the filtered set spans more than one currency |

The POC does **not** trust any role, subject id, shop id or ownership claim supplied in a request body.

---

## 4. API surface

Base path is the origin root. All POC domain routes are namespaced under `/poc`. Responses are JSON.

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | none | liveness only; `{status, mode, syntheticDataOnly, apiVersion}` — independent of PostgreSQL and Redis |
| `GET` | `/health/ready` | none | readiness; **503** when a configured dependency is down, else `{status, dependencies:{database,redis}, pool, apiVersion}` |
| `GET` | `/poc/me` | Bearer | current subject; `{subjectId, synthetic}` |
| `POST` | `/poc/session/refresh` | Bearer | rotates the presenting session: returns `{token, subjectId, rotation, expiresAt}` and invalidates the previous token |
| `POST` | `/poc/session/revoke` | Bearer | revokes the presenting session; revocation acknowledgement |
| `GET` | `/poc/users/:ownerId/private` | Bearer | owner-scoped private view |
| `GET` | `/poc/users/:ownerId/private/:resourceId` | Bearer | private resource read (owner or granted viewer) |
| `GET` | `/poc/users/:ownerId/private/:resourceId/subscription/authorize` | Bearer | protected-subscription authorisation decision |
| `POST` | `/poc/users/:ownerId/private/:resourceId/grants/:granteeId/revoke` | Bearer (owner) | revoke a viewer's grant; body requires `idempotencyKey` |
| `GET` | `/poc/acting-identities` | Bearer | personal identity plus authorised shop identities and roles |
| `POST` | `/poc/acting-identity` | Bearer | select personal or shop identity; body `{type, shopId?}` |
| `GET` | `/poc/shops/:shopId/context` | Bearer | shop context for a member |
| `GET` | `/poc/shops/:shopId/settings/:settingKey` | Bearer (owner for owner-only keys) | shop setting read |
| `GET` | `/poc/conversations/:conversationId/messages` | Bearer (member) | message history; `?afterId=&limit=`; returns `{messages}` |
| `POST` | `/poc/conversations/:conversationId/messages` | Bearer (member) | send; body `{idempotencyKey, body, contextProductId?}` |
| `GET` | `/poc/marketplace/listings` | none | search; `?q=&category=&sort=&limit=&offset=` |
| `GET` | `/poc/marketplace/listings/:productId` | none / Bearer | listing detail |
| `POST` | `/poc/webhooks/payment` | HMAC signature | signed payment event intake |

### Error contract

Every error, on every route, uses one envelope:

```json
{ "error": { "code": "forbidden", "message": "...", "requestId": "..." } }
```

- `code` is a stable machine-readable string (`bad_request`, `unauthorized`, `forbidden`, `not_found`, `conflict`, `too_many_requests`, `internal_error`) — branch on this, not on the message.
- `message` is client guidance for 4xx. For 5xx it is a fixed generic string; configuration and driver detail is never returned.
- `requestId` matches the `x-request-id` response header, so a client can quote it in a bug report. A caller-supplied id is honoured only when safely formatted.

Statuses in use: **400** invalid input, **401** missing/invalid session or bad signature, **403** authenticated but not permitted, **404** unknown listing/resource, **409** idempotency key reused with a different payload, **429** rate limit exceeded, **500** server failure, **503** readiness failure.

### Cross-cutting response headers

| Header | Meaning |
| --- | --- |
| `x-fynx-api-contract` | contract identifier (`2026-12-poc-1`); assert it to detect a backend change |
| `x-request-id` | correlation id, echoed in the error body |
| `RateLimit-Limit` / `Retry-After` | present on **429** responses |

Rate limiting is applied per bucket. A **429** is a normal outcome, not a bug: wait for `Retry-After` and retry the same idempotency key.

With `REDIS_URL` configured the budget is a **shared counter**, so a client cannot multiply its allowance by hitting a different instance, and a restart does not refill it. Every rate-limited response reports `x-fynx-rate-limit-store` (`redis` or `local`) so a client, test or operator can see which store decided. If the shared store is unreachable, the default `fail-closed` policy refuses the request rather than silently granting a fresh local budget.

---

## 5. Messaging and notification integration points

**Send path** (`POST /poc/conversations/:conversationId/messages`)

1. Session resolved (401 on failure).
2. Membership asserted with `SELECT ... FOR SHARE` inside the transaction — a non-member is rejected before any write.
3. Message inserted with `ON CONFLICT (conversation_id, sender_id, idempotency_key) DO NOTHING RETURNING ...`.
4. On conflict the stored row is compared against a **payload fingerprint**; an identical replay returns the original message with `duplicate: true`, a *different* payload under the same key returns **409**.
5. The outbox event is inserted **in the same transaction** as the message, so a message can never exist without its event (or vice versa).
6. Commit.

**Read path** uses a stable cursor (`afterId`) over the message primary key, so a reconnect cannot re-deliver or skip messages. Verified by a reconnect regression test.

**Guarantees proven against PostgreSQL:** 32 concurrent duplicate sends produce exactly one message and exactly one outbox event; non-member send/read is denied with no message side effect.

---

## 6. Marketplace and inventory integration points

- Catalogue lives in `fynx_poc_marketplace.listings` and `.listing_variants`.
- Prices are `bigint price_minor` with `CHECK (price_minor > 0)`; stock is `integer available_stock` with `CHECK (available_stock >= 0)` — negative stock is impossible at the database level.
- Reservation takes `FOR SHARE` locks on the product row and the buyer's shop-membership row, then performs a **conditional** stock decrement, so the loser of a race sees zero affected rows and is rejected rather than overselling.
- Reservation idempotency is enforced by key; reusing the same key with a **different SKU is rejected without mutating stock**.
- A failed reservation rolls back completely — no reservation row and no idempotency row survive.
- A buyer outside the seller's shop cannot reserve.

**Proven:** 40 concurrent attempts on limited stock yield exactly one reservation, with correct rejection of the other 39.

---

## 7. Webhook and outbox behaviour

**Intake** (`POST /poc/webhooks/payment`)

- Header `x-fynx-poc-signature: sha256=<hex>` computed over the **raw body**; comparison is timing-safe.
- Signature is verified **before** the JSON body is parsed, so an unauthenticated caller cannot reach the parser.
- Missing, malformed or mismatched signatures are rejected with 401 and no state change.
- Duplicate `event_id` delivery is absorbed: the first delivery applies the effect, replays return `duplicate: true` with the original outcome.

**Delivery ordering** — this is the FYNX-P0-005 fix. Deduplicating on event id alone allowed an out-of-order arrival (an older event arriving after a newer one) to overwrite newer reference state. The service now resolves events per *reference* using an event **sequence**: an event older than the already-applied sequence is recorded but not applied (`stale: true`), so reference state is monotonic.

**Outbox dispatcher**

- Claims **one event at a time** with `FOR UPDATE SKIP LOCKED`, so two workers never claim the same event.
- Holds a **lease with a heartbeat**; if a worker dies mid-delivery the lease expires and the event is recoverable.
- Acknowledgement is **conditional** on still holding the lease, so a recovered event cannot be acknowledged by the worker that lost it.
- Transient handler failures record a fixed failure code and schedule a bounded exponential retry (capped at 300s).
- After the attempt ceiling the event is **dead-lettered**, not lost, and not retried forever.
- Delivery target is an idempotent PostgreSQL POC inbox — no external provider is contacted.

**Proven:** two concurrent workers deliver 20 events exactly once; transient failure retries successfully; an abandoned lease is recovered and delivered; ordering violations are recorded as stale rather than applied.

---

## 8. Database entities and relationships

Created at service start (`onModuleInit`) in schema `public`:

| Table | Key / notes |
| --- | --- |
| `fynx_poc_sessions` | PK `token_hash` (SHA-256 of token); `expires_at_ms`, `revoked` |
| `fynx_poc_shop_memberships` | shop ↔ user with role; PK (shop, user) |
| `fynx_poc_shop_settings` | shop-scoped settings, owner-gated for sensitive keys |
| `fynx_poc_private_resources` | PK (resource, owner) |
| `fynx_poc_private_resource_grants` | PK (resource, grantee); FK to resource with cascade |
| `fynx_poc_resource_access_revocations` | audit trail; deliberately **no FK** to grants so the audit survives grant deletion |
| `fynx_poc_payment_webhook_events` | PK `event_id`; reference and event sequence for ordering |
| `fynx_poc_payment_webhook_reference_state` | PK `reference`; last applied sequence |

Committed SQL:

- `sql/marketplace.sql` → `fynx_poc_marketplace.listings`, `.listing_variants`, plus a partial index on `(category, created_at DESC) WHERE status = 'ACTIVE'`.
- `sql/outbox-dispatcher.sql` → `fynx_poc_messaging.outbox_deliveries` and `outbox_dispatch_ready_idx`.

**Important for integration:** the messaging tables (`conversations`, `conversation_members`, `messages`, `outbox`) and the ledger tables (`journal_transactions`, `ledger_entries` plus the deferred balance trigger) currently exist **only inside their test harnesses**, not in a committed migration. See gap G-4.

---

## 9. Known limitations and production-readiness gaps

These are recorded deliberately. None of them is a POC blocker; all of them block production authorisation.

| ID | Gap | Impact | Needed before production |
| --- | --- | --- | --- |
| G-1 | **Closed for the POC** — fixed-window limiter with per-bucket budgets, 429 + `Retry-After`, and a **Redis-backed shared counter** when `REDIS_URL` is set, so budgets hold across API instances and survive restarts. Residual: Redis becomes a dependency of request admission (fail-closed by default), and there is no HA Redis or edge limiter yet | one shared budget is enforced cluster-wide; store loss follows the configured fail-closed/degrade policy | highly-available Redis (or an edge limiter) and per-tenant quota reporting |
| G-2 | Server binds **`127.0.0.1`** and sets no CORS policy | a physical device or emulator cannot reach the API; a browser client is blocked | bind a configurable `HOST` (e.g. `0.0.0.0`) and add an explicit CORS allowlist for POC tooling |
| G-3 | **Closed** — one global filter returns a generic `internal_error` body and logs detail server-side only | configuration text no longer reaches a client | no action |
| G-4 | **Partially closed** — ordered migration runner with a `fynx_poc_schema_migrations` ledger and `pg_advisory_lock` covers the session store. `sql/marketplace.sql` and `sql/outbox-dispatcher.sql` are still applied outside it, and **messaging and ledger DDL still live only in test harnesses** | a fresh environment cannot provision messaging or ledger from the application | move all DDL into the runner before any shared environment |
| G-5 | **Closed** — `/health` is pure liveness; `/health/ready` probes PostgreSQL and Redis and returns 503 with per-dependency status | orchestrators can distinguish "process up" from "dependency down" | no action |
| G-6 | **Closed for the POC** — absolute TTL (`POC_SESSION_TTL_MS`), rotation via `/poc/session/refresh`, and reuse detection that revokes the family. Residual: TTL is not sliding, and there is no credential recovery flow | synthetic identities only | sliding idle expiry plus real issuance and recovery |
| G-7 | Webhook has **no timestamp tolerance** and **no dead-letter store** for rejected events | replay is bounded only by event-id dedupe; rejected events are not retained for reconciliation | add a signed-timestamp window and a rejected-event store |
| G-8 | Search uses `ILIKE '%q%'` with no trigram index | sequential scan; fine at POC catalogue size | add `pg_trgm` index or a search service |
| G-9 | No TLS, no secret manager, no structured audit log, no metrics/tracing | not deployable as a real service | platform-level controls |
| G-10 | Payment provider is synthetic | no real money movement, no provider reconciliation | authorised provider integration under a separate decision |

**Outstanding decision for the Project Lead:** whether G-2 is changed inside the POC (so devices can reach the API) or handled by a tunnel/proxy on the integration side. This workstream did not change the bind address because it alters the POC's network exposure and was not authorised.

---

## 10. Exact checks and CI evidence

All of the following were executed against the **exact CI versions** — Node **22.18.0**, PostgreSQL **17.6**, Redis **8.2.1** — with `POC_MODE=true` and a real database.

| Command | Result |
| --- | --- |
| `npm ci` | pass (718 packages) |
| `npm run typecheck` | pass, no errors |
| `npm run test:unit` | **78/78 pass** (10 suites) |
| `npm run test:security` | **21/21 pass** |
| `npm run test:contracts` | pass |
| `npm run test:fixtures` | pass |
| `npm run test:postgres` | **4/4 pass** — concurrent inventory, idempotency conflict, rollback, 40-way duplicate delivery |
| `npm run test:messaging` | **4/4 pass** — authorization, 32-way idempotency + outbox, reconnect |
| `npm run test:messaging-api` | **12/12 pass** |
| `npm run test:acting-identity` | **8/8 pass** |
| `npm run test:marketplace-api` | **6/6 pass** |
| `npm run test:session-persistence` | **13/13 pass** (2 suites) — durable revocation, restart, private-resource access |
| `npm run test:session-rotation` | **7/7 pass** — migration ledger idempotency, rotation, reuse detection, expiry, revocation, concurrent refresh |
| `npm run test:outbox` | pass — concurrent claims, retry, lease recovery |
| `npm run test:ledger` | pass — balance, unsafe aggregate, constraint, rollback |
| `npm run test:queue-reliability` | pass |
| `npx jest --runInBand --runTestsByPath test/payment-webhook.api.integration.spec.ts` | pass |

**CI workflow:** `.github/workflows/fynx-p0-005-backend-validation.yml` is the branch-scoped workflow (the shared workflow does not trigger on this branch). It is validated with `actionlint` 1.7.7.

**CI coverage defect fixed in this milestone:** the `backend` job ran only the `security` jest pattern, so the messaging-authorization, worker-recovery, webhook-ordering and webhook-service-ordering suites — 28 of the 49 unit tests — were never executed by CI. A `test:unit` script and a "Unit tests" job step were added.

**Actions run evidence:** a GitHub-hosted run could not be confirmed from the agent workspace (private repository, no API credential). Confirm with:

```bash
gh run list --branch poc/task05-backend-security-reliability --limit 10
```

The authoritative record is the Actions tab for that branch.

---

## 11. Integration checklist for the mobile workstream

1. Resolve G-2 first — pick either a configurable bind address or a tunnel, otherwise no device can reach the API.
2. Poll `/health/ready`, not `/health`, before assuming the API is usable; treat **503** as "dependency down", not "app crashed".
3. Always send `Authorization: Bearer <token>`; treat any 401 as "re-authenticate", including after a successful sign-in (that is revocation working).
4. Branch on `error.code`, not `error.message`; quote `error.requestId` in any bug report.
5. Handle **429** as a normal outcome: wait for `Retry-After`, then retry the same idempotency key. Do not treat it as a failure to surface as a crash.
6. Rotate with `POST /poc/session/refresh` and store the returned token immediately — the previous token is invalid from that moment. A 401 after rotation means the rotated token was reused (treated as theft).
7. Always send a client-generated `idempotencyKey` on message send and grant revocation. Reuse the key **only** for a true retry of the same payload — reuse with a different payload is a 409 by design.
8. Treat `duplicate: true` as success and render the returned entity; do not retry.
9. Page message history with `afterId`; never re-request the whole history on reconnect.
10. Treat 403 as an authorization outcome to display, not a transient error to retry.
11. Expect `synthetic: true` everywhere and do not surface POC data as real.

---

## 10. Exact-head CI evidence — distributed rate limiting

Recorded 2026-12-08 on `poc/task05-backend-security-reliability`.

| Item | Value |
| --- | --- |
| Head commit | `a31392f8d7cd510e05e23b38dc78a4005484d019` |
| Workflow | **FYNX P0-005 backend validation** (`fynx-p0-005-backend-validation.yml`) |
| Run | **48045244587** |
| Result | **completed / success** |
| Jobs | `backend` → success; `postgres-redis` → success |
| Rate-limit step | step 16, "Redis-backed distributed rate limiting integration tests" → **success** |
| Store discovery step | step 15, "Locate a redis-server binary for the restart-recovery scenario" → **success** |
| Services | `postgres:17.6`, `redis:8.2.1`; `REDIS_URL=redis://127.0.0.1:6379`; Node `22.18.0` |
| Local equivalent | `npm run test:rate-limit` → **9 passed, 0 skipped** |

**What this proves.** The shared-budget claim in §5 and in the G-1 row is CI-evidenced, not unit-mocked: the
suite ran in the same job as the real `redis:8.2.1` service, after `npm ci`, and the step's success is the
suite's exit status — the suite exits non-zero when no Redis is reachable, so a misconfigured job fails
instead of passing quietly.

**Honest scope of the CI claim.** The run/job/step conclusions above come from the GitHub Actions API. The
step's stdout was not retrievable in this environment (`gh` is unauthenticated here and log download needs
credentials), so this document does not assert the per-check output of the CI run. Two consequences: the
restart-recovery check executes only when the runner exposes a `redis-server` binary (step 15 reports which
case applied; otherwise the suite marks that single check SKIP), and the per-check pass list is evidenced by
the local run above, where a binary was present and all nine checks passed.

**Scope of CI for rate limiting.** The shared workflow `fynx-poc-validation.yml` was returned to its owner's
version, so the branch workflow is the only place this suite runs. That is intentional: the shared workflow
belongs to the Phase 0 technical validation workstream and triggers on `poc/phase0-technical-validation`.
