# FYNX-P0-005 — Backend Security, Schema and Readiness Review

**Workstream:** FYNX-P0-005 (backend security and reliability)
**Branch:** `poc/task05-backend-security-reliability`
**Milestone:** FYNX-P0-005-C — Backend Hardening and Final Acceptance
**Scope:** `experiments/poc/backend` only. Mobile/Expo files are outside this workstream and were not modified.

This review is evidence-based: every "verified" line below corresponds to a check listed in §10 of the handoff, executed against PostgreSQL 17.6 / Redis 8.2.1 / Node 22.18.0. Items marked **gap** are recorded, not silently waived. Gaps G-1, G-3, G-5 and G-6 from milestone B were closed inside the POC in milestone C; their residual production concerns are stated where they appear.

---

## 1. Authentication and session revocation

| Check | Result |
| --- | --- |
| Token stored as hash only | **verified** — SHA-256 `token_hash` is the primary key; raw token never persisted or logged |
| Missing / malformed credential | **verified** — treated as no credential, 401 |
| Unknown token | **verified** — 401 |
| Expired token | **verified** — `expires_at_ms` compared server-side, 401 |
| Revoked token | **verified** — validity read per request, so revocation takes effect immediately; regression test asserts a post-revocation request fails |
| Revocation is idempotent | **verified** — conditional update, repeat revocation is safe |
| Session fixation / role claims | not applicable at POC: no cookie session, no client-supplied roles honoured |
| Expiry enforced | **verified** — `expires_at_ms` is compared server-side on every request; a session past its TTL is refused and revoked |
| Rotation | **verified** — `POST /poc/session/refresh` issues a new token, invalidates the previous one and extends expiry, all in one transaction |
| Reuse detection | **verified** — presenting an already-rotated token is treated as theft and revokes the whole rotation family |
| Concurrent refresh | **verified** — two concurrent refreshes cannot both succeed and leave a usable token |
| Rotation monotonicity | **verified** — `rotation` has a database `CHECK (rotation >= 0)` and a non-decreasing application invariant |
| Idle timeout | **gap G-6 residual** — TTL is absolute (`POC_SESSION_TTL_MS`), not sliding; acceptable for synthetic POC identities |

**Residual risk:** revocation correctness depends on the database being reachable; there is no local cache to be stale, which is the safer trade-off for a POC.

---

## 2. Resource-level authorization and ownership

| Check | Result |
| --- | --- |
| Private resource read by non-owner without grant | **verified** 403 |
| Read by granted viewer | **verified** allowed |
| Read by viewer after revocation | **verified** 403 |
| Grant revocation by non-owner | **verified** 403 |
| Ownership check race (TOCTOU) | **fixed** — the grant row is now locked `FOR SHARE` for the duration of the decision; previously the check was a plain read and a concurrent revocation could land between check and use |
| Conversation access by non-member | **verified** 403 with no message side effect |
| Owner-only shop settings | **verified** — admin/staff receive 403 |
| Client-supplied role / shop / subject trust | **verified** ignored; all authority derives from the database |

---

## 3. Input validation and injection

| Check | Result |
| --- | --- |
| SQL injection via identifiers | **verified** — schema names pass a `safeSchemaName` allowlist; all values are parameterised (`$n`). No string interpolation of user values into SQL |
| SQL injection via query params | **verified** — `q`, `category`, `sort`, `limit`, `offset`, `afterId` are validated and bounded; `sort` is mapped from an allowlist, not interpolated |
| Oversized body | **verified** — webhook rejects bodies above 65536 bytes before parsing |
| Empty/whitespace message body | **verified** — rejected, and enforced again by a database `CHECK (length(trim(body)) > 0)` |
| Malformed JSON | **verified** — 400, no partial state |
| Negative or non-integer quantity | **verified** — rejected; database also enforces `available_stock >= 0` and `price_minor > 0` |
| Unbounded pagination | **verified** — `limit` is clamped |

---

## 4. Idempotency and duplicate processing

| Check | Result |
| --- | --- |
| 32 concurrent identical message sends | **verified** — one message, one outbox event |
| Same key, different payload | **verified** — 409, no mutation (payload fingerprint comparison) |
| 40 concurrent duplicate webhook deliveries | **verified** — one business effect |
| Reservation key reused with different SKU | **verified** — rejected without stock mutation |
| Grant revocation replay | **verified** — idempotent, returns original outcome |
| Duplicate delivery of an outbox event by two workers | **verified** — exactly-once at the idempotent sink |

**Design note:** idempotency is enforced by database constraints, not by an application-level map, so it survives process restarts and multiple instances.

---

## 5. Rate limiting and abuse protection

**Gap G-1 is closed for the POC** by a fixed-window limiter applied as a global guard, backed by a **shared Redis counter** so one budget is enforced across API instances rather than per process.

| Aspect | Implementation |
| --- | --- |
| Buckets | `default`, `session-refresh`, `messaging-send`, `messaging-read`, `marketplace-read`, `private-resource`, `identity`, `health`, `webhook` |
| Keying | authenticated callers are keyed by a SHA-256 prefix of the token (never the raw token); anonymous callers by socket address |
| Separation | `/health` has its own bucket so container probes never consume a client budget |
| Tightest budget | credential rotation (`POC_RATE_LIMIT_SESSION_REFRESH_MAX`, default 10/min) — the endpoint that mints credentials |
| Overrides | `POC_RATE_LIMIT_<BUCKET>_MAX` and `POC_RATE_LIMIT_WINDOW_MS`, bounded at parse time |
| Response | **429** with `Retry-After`, `RateLimit-Limit`, and the standard error envelope |
| Failure mode | see *Store* and *Store failure policy* below — the budget is no longer per process |
| Store | **Redis-backed shared counter** whenever `REDIS_URL` is set (ioredis), so N API instances enforce one budget. The process-local window is only the fallback when no `REDIS_URL` is configured |
| Atomicity | one Lua script performs `INCR` + `PEXPIRE` and returns the remaining TTL, so two concurrent requests cannot both observe an under-budget count |
| Store failure policy | `POC_RATE_LIMIT_REDIS_FAILURE_POLICY`: `fail-closed` (default — request is refused, never admitted without a shared decision) or `local-degrade` (serve on the process-local window and mark the decision as degraded) |
| Provenance | every rate-limited response carries `x-fynx-rate-limit-store` (`redis` or `local`) so a test or operator can prove which store decided |

**Verified:** a spent budget returns 429 with a stable envelope and retry hints; each authenticated principal is counted separately; an anonymous caller is not charged to another user's token; rotation has a tighter budget than ordinary reads.

**Verified against real Redis** by `npm run test:rate-limit` (9 checks, 0 skipped): two API instances sharing one budget, concurrent requests unable to overspend it, an expired window reopening the budget, principals and buckets staying isolated, keys carrying a TTL, a lost store failing closed, `local-degrade` applying only when configured, and enforcement resuming on the shared store after a Redis restart. The suite runs in the branch CI workflow against the `redis:8.2.1` service, so the shared-store claim is CI-evidenced rather than unit-mocked.

**Residual (G-1 residual): closed for the POC.** The shared store is implemented in `src/rate-limit.ts` and proven against real Redis by `npm run test:rate-limit`, which now runs in the branch CI workflow. What remains is operational rather than code: highly-available Redis (or an edge limiter in front of the API), a documented operating position for the store-failure policy, and per-tenant quota reporting. Note the deliberate trade-off — with `REDIS_URL` set, Redis becomes a dependency of request admission, which is exactly what the default `fail-closed` policy makes explicit.

---

## 6. Sensitive information in logs and error responses

| Check | Result |
| --- | --- |
| Tokens in logs | **verified** absent — only token hashes are handled, and no route logs the header |
| Database driver text in logs | **verified** — the worker logs a **fixed failure code** only; `onFailure` receives `code` and `consecutiveFailures`, never the driver message |
| Handler error text persisted | **verified** — a fixed failure code is stored on the outbox event |
| Signature material | **verified** — never logged; comparison is timing-safe |
| Configuration detail in 500 responses | **fixed (G-3)** — a single global filter returns a generic `internal_error` body; configuration text is logged server-side only |
| Uniform error contract | **verified** — every error is `{error:{code,message,requestId}}`; 4xx messages are intentional client guidance, 5xx messages are fixed strings |
| Correlation | **verified** — each response carries `x-request-id`, echoed in the error body; a caller-supplied id is accepted only when it matches a safe character/length pattern |
| Stack traces to clients | **verified** absent — the filter never serialises an exception or its stack |
| Configuration validation | **verified** — `config.ts` fails fast at startup with a named reason, so a misconfigured process never serves traffic with a silent default |

---

## 7. Database transaction boundaries and rollback

| Check | Result |
| --- | --- |
| Message + outbox atomicity | **verified** — same transaction; a message cannot exist without its event |
| Failed reservation leaves no trace | **verified** — no reservation row, no idempotency row |
| Unbalanced journal rejected | **verified** — deferred trigger rejects unbalanced direct SQL, so the invariant holds even outside the service |
| Non-atomic aggregate write | **verified** — unbalanced journals leave no header and no entries |
| Ledger precision | **verified** — unsafe aggregate imbalance rejected via BigInt comparison |
| Transaction isolation | default `READ COMMITTED`, with explicit row locks (`FOR SHARE` / `FOR UPDATE` / `SKIP LOCKED`) at every contended decision point. No reliance on implicit serialisation |
| Connection release on error | **verified** — clients released in `finally`; rollback on the error path |

---

## 8. Worker retry, shutdown and recovery

| Check | Result |
| --- | --- |
| Transient dispatch failure | **verified** — recorded with a fixed code and retried with bounded exponential backoff (cap 300s) |
| Failure escaping the process | **fixed** — the loop previously awaited a single dispatch and let a rejection escape `main()`, terminating the worker on the first transient database error. The loop now backs off, retries, and reports consecutive failures |
| Graceful shutdown | **fixed** — shutdown is now two-phase: the first `SIGINT`/`SIGTERM` stops claiming new work and drains the in-flight batch, a second signal (or a drain deadline) forces exit. Previously the process exited immediately, so an in-flight delivery could be abandoned mid-transaction |
| Shutdown deadline | **verified** — a drain that exceeds its deadline forces exit rather than hanging the orchestrator's stop timeout |
| Lease expiry / crash recovery | **verified** — an abandoned lease is reclaimed and the event delivered |
| Double acknowledgement after recovery | **verified** prevented — acknowledgement is conditional on still holding the lease |
| Duplicate delivery by two workers | **verified** — one event claimed once (`SKIP LOCKED`) |
| Poison event | **verified** — dead-lettered after the attempt ceiling instead of blocking the queue |

---

## 9. Schema, indexes, constraints and migration review

**Constraints that carry correctness (not just validation):**

- `messages` `UNIQUE (conversation_id, sender_id, idempotency_key)` — the actual idempotency guarantee.
- `listing_variants` `CHECK (price_minor > 0)`, `CHECK (available_stock >= 0)` — oversell and negative price are impossible even under direct SQL.
- `messages.body` `CHECK (length(trim(body)) > 0)` — blank messages impossible.
- `listings.status` `CHECK IN ('ACTIVE','UNLISTED','DELETED')` — no undefined state.
- `outbox.event_key` `UNIQUE` — duplicate event emission impossible.
- `journal_transactions.idempotency_key` + `request_hash` — replay with a different payload detected.
- Deferred balance trigger on `journal_transactions` / `ledger_entries` — a journal cannot commit unbalanced.
- `outbox_deliveries` FK to the event with cascade.

**Indexes reviewed:**

- `outbox_dispatch_ready_idx` supports the claim query (ready + unpublished ordering).
- Partial `fynx_poc_marketplace_active_category_idx` on `(category, created_at DESC) WHERE status='ACTIVE'` matches the catalogue browse path exactly.
- `fynx_poc_marketplace_variants_product_idx` supports variant lookup by product.
- Message read path is served by `messages.id` ordering within `conversation_id`; the composite `UNIQUE (conversation_id, sender_id, idempotency_key)` covers the idempotency probe.
- **Gap G-8** — `ILIKE '%q%'` title search has no trigram index; sequential scan. Acceptable at POC size only.

**Migration findings:**

- **G-4 partially closed** — an ordered, transactional migration runner now exists (`src/migrations.ts`): migrations `0001_session_store` and `0002_session_rotation` run in a single transaction each, are recorded in `public.fynx_poc_schema_migrations`, and are serialised across the API and worker processes by `pg_advisory_lock`. Boot is idempotent and a partially applied migration cannot be recorded as applied.
- **G-4 residual** — the runner currently covers the session store only. `sql/marketplace.sql` and `sql/outbox-dispatcher.sql` are still applied outside the runner, and the **messaging and ledger schemas still exist only in their test harnesses**. A fresh environment therefore cannot provision messaging or ledger from the application. This remains a pre-production blocker for a shared environment.
- **Messaging migration regression fixed (2026-12-08)** — migration `0005_messaging_and_outbox` now adds the outbox dispatcher columns with `ADD COLUMN IF NOT EXISTS` before creating its partial index. The HTTP integration fixture creates the legacy outbox shape first; `CREATE TABLE IF NOT EXISTS` alone had skipped the new columns and caused all 12 messaging API tests to fail. The existing fixture now exercises the upgrade path, and the exact-commit hosted CI run passed.
- Audit table `fynx_poc_resource_access_revocations` intentionally has no FK to grants, so revoking evidence is preserved after grant deletion. This is deliberate, not an omission.
- `fynx_poc_payment_webhook_events.reference` / event sequence columns are nullable for backward compatibility with already-recorded events; ordering treats a missing sequence as lowest. Noted so a future migration can backfill and tighten to `NOT NULL`.

**Race conditions examined and closed:** concurrent reservation (lock + conditional update), concurrent grant revocation vs read (`FOR SHARE`), concurrent duplicate send (unique constraint + fingerprint), concurrent webhook delivery (unique `event_id` + sequence), concurrent outbox claim (`SKIP LOCKED`), concurrent session revocation (conditional update).

**Remaining race, accepted:** two concurrent *different* webhook events for the same reference arriving with equal sequence numbers are resolved by arrival order. The POC assumes the provider assigns strictly increasing sequences per reference; a production integration must confirm that contract (G-7).

---

## 10. Connection pooling, dependency failure and observability

| Check | Result |
| --- | --- |
| Pool bounded | **fixed** — the pool is capped at 16 clients by default (`POC_DB_POOL_MAX`, bounded 1–100), so a request burst cannot open unbounded connections; the worker uses the same bound |
| Statement timeout | **fixed** — `statement_timeout` 15s (`POC_DB_STATEMENT_TIMEOUT_MS`, bounded 250ms–120s) and a client-side `query_timeout`, so one slow query cannot pin a client indefinitely |
| Idle recycling | **verified** — idle clients are recycled after 10s, so a restarted database does not leave stale connections in the pool |
| Connection release | **verified** — clients are released in `finally` on every path, including error paths |
| Pool exhaustion visibility | **verified** — `/health/ready` reports `total`/`idle`/`waiting`, so saturation is observable before it becomes a timeout |
| PostgreSQL unavailable | **verified** — authenticated routes fail closed with 500 (never as an anonymous identity); `/health` stays 200 as a liveness signal while `/health/ready` returns **503** with `database: down` |
| Redis unavailable | **verified** — `/health/ready` returns 503 with `redis: down`; the API request path does not depend on Redis, so only readiness is affected |
| Probe safety | **verified** — dependency probes are time-boxed (1.5s) and return booleans/latency only, never driver text, hostnames or connection strings |
| Startup configuration failure | **verified** — the process refuses to start with a named reason instead of serving with a silent default |

**Residual:** there is no retry/circuit-breaker around transient database errors on the request path. A request fails; the client retries. For the worker, retry and backoff exist (§8). Circuit breaking is a production concern.

## 11. API compatibility and versioning

| Aspect | Decision |
| --- | --- |
| URL versioning | none — a single unversioned `/poc` namespace, deliberately, for a synthetic environment |
| Contract identifier | `API_CONTRACT_VERSION = 2026-12-poc-1`, returned as `apiVersion` in health responses and as the `x-fynx-api-contract` response header |
| Error contract | one envelope, `{error:{code,message,requestId}}`, on every error path |
| Compatibility risk | a breaking change to a response body would be silent to a client that does not assert the contract header |
| Production requirement | real URL or media-type versioning with a deprecation policy |

**Verified:** the contract header is present on ordinary responses and on readiness responses; the error envelope shape is identical for validation failures, authorization failures, throttling and unhandled errors, distinguished only by `code`.

## 12. AI integration readiness

FYNX AI is a core product capability. Nothing AI-specific is implemented in this POC, and no model provider, credential or paid service was introduced. The following records what the backend must provide before AI features can be built on it.

**Already suitable**

- Authorization is server-authoritative and evaluated in SQL inside the transaction, so an assistant acting on behalf of a user can inherit exactly the caller's permissions rather than a parallel model.
- Conversation membership and message history are server-derived, so an assistant context window can be built from an authorized read path rather than client-supplied ids.
- Message writes are idempotent and paired with an outbox event in one transaction, which is the correct shape for assistant-generated messages and asynchronous tool results.
- Error responses are generic in 5xx and never echo internals, so provider failures cannot leak configuration through the API.
- Rate limiting already distinguishes buckets, so a separate AI budget can be added without changing the contract.

**Gaps that must be decided before AI work starts**

1. **Provider configuration** — no secret storage exists; model credentials need a secret manager, not environment files in a repository.
2. **Context boundaries** — no endpoint defines what a model may read. A dedicated context-assembly service is needed that enforces conversation membership, shop membership and private-resource grants per request.
3. **Data minimisation and retention** — no retention or redaction policy exists for message bodies that would be sent to a provider; this is a privacy decision, not a backend detail.
4. **Tool/action authorization** — any assistant-initiated write (send message, create listing, move money) must pass the same server-side authorization and idempotency path as a human request; the POC's idempotency keys are the right hook.
5. **Usage controls and cost** — per-user and per-shop token budgets need a durable counter; the current limiter is in-process and unsuitable for billing-grade quotas.
6. **Auditability** — assistant actions need an append-only record of actor, model, prompt hash and outcome; the `fynx_poc_resource_access_revocations` table is the pattern to follow.
7. **Failure handling** — provider timeouts and refusals must degrade to a normal user-facing error without partial writes; the outbox pattern already supports this shape.
8. **Prompt-injection surface** — user-supplied message bodies and product text reach the model; tool calls must never be authorized from model output alone.

None of these was implemented: they require decisions and infrastructure outside this assignment's authorisation.

## 13. Production-readiness conclusion

**POC status: ready for handoff.** All six assigned areas are implemented, regression-tested against real PostgreSQL and Redis, and verified on the exact CI versions. No test was weakened, removed or skipped to reach green.

**Production status: not authorised.** The following must be closed first, in rough priority order:

1. **G-4 residual** versioned migrations for messaging and ledger DDL, and move `sql/marketplace.sql` and `sql/outbox-dispatcher.sql` into the runner.
2. **G-2** configurable bind address and explicit CORS allowlist (also an integration blocker).
3. **G-1 residual** highly-available Redis (or an edge limiter) plus documented per-tenant quotas — the shared store itself is implemented and CI-tested.
4. **G-7** webhook signed-timestamp window, rejected-event store, and a confirmed provider sequence contract.
5. **G-6 residual** sliding idle expiry and real credential issuance/recovery flows.
6. **G-9** TLS, secret management, structured audit logging, metrics and tracing, plus circuit breaking on dependency failure.
7. **G-8** search indexing at production catalogue size.
8. **G-10** authorised payment-provider integration under a separate decision.

G-1, G-3, G-5 and G-6 (POC scope) are closed by this milestone; what remains above is their production residual, not unfinished POC work.

---

## 14. Open items for the Project Lead

1. **Bind address decision (G-2):** change the POC to a configurable `HOST`, or have the integration workstream use a tunnel? Not changed unilaterally because it alters network exposure.
2. **Migration ownership (G-4 residual):** assign a workstream to own versioned migrations for messaging and ledger before any shared environment.
3. **AI decisions (§12):** provider configuration, retention/redaction policy, usage budgets and tool-action authorization need an owner before AI features start.
4. **Actions run confirmation (verified 2026-12-08):** GitHub Actions run [47994157305](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47994157305) passed both `backend` and `postgres-redis` jobs on commit `dfe374c43c4d160eda8179847781798173ea6bec`. This confirms typecheck, unit/security/contract/fixture tests and the configured PostgreSQL/Redis integration suite, including messaging API, authorization, marketplace, outbox, session, webhook, ledger and queue-reliability checks.
5. **Mobile advisories:** the dependency scan's findings are all in `experiments/poc/mobile/expo/package-lock.json`, explicitly outside this assignment and left untouched. They remain open and need their own workstream.
