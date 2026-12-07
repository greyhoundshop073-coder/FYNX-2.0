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

**Gap G-1 is closed for the POC** by a fixed-window limiter applied as a global guard.

| Aspect | Implementation |
| --- | --- |
| Buckets | `default`, `session-refresh`, `messaging-send`, `messaging-read`, `marketplace-read`, `private-resource`, `identity`, `health`, `webhook` |
| Keying | authenticated callers are keyed by a SHA-256 prefix of the token (never the raw token); anonymous callers by socket address |
| Separation | `/health` has its own bucket so container probes never consume a client budget |
| Tightest budget | credential rotation (`POC_RATE_LIMIT_SESSION_REFRESH_MAX`, default 10/min) — the endpoint that mints credentials |
| Overrides | `POC_RATE_LIMIT_<BUCKET>_MAX` and `POC_RATE_LIMIT_WINDOW_MS`, bounded at parse time |
| Response | **429** with `Retry-After`, `RateLimit-Limit`, and the standard error envelope |
| Failure mode | limiter state is in-process, so each instance has its own budget |

**Verified:** a spent budget returns 429 with a stable envelope and retry hints; each authenticated principal is counted separately; an anonymous caller is not charged to another user's token; rotation has a tighter budget than ordinary reads.

**Residual (G-1 residual):** per-process counters reset on restart and are not shared between the API and worker processes. A multi-instance deployment needs a shared store (Redis) or an edge limiter. Not implemented here because it changes the POC's dependency surface.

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
- Audit table `fynx_poc_resource_access_revocations` intentionally has no FK to grants, so revoking evidence is preserved after grant deletion. This is deliberate, not an omission.
- `fynx_poc_payment_webhook_events.reference` / event sequence columns are nullable for backward compatibility with already-recorded events; ordering treats a missing sequence as lowest. Noted so a future migration can backfill and tighten to `NOT NULL`.

**Race conditions examined and closed:** concurrent reservation (lock + conditional update), concurrent grant revocation vs read (`FOR SHARE`), concurrent duplicate send (unique constraint + fingerprint), concurrent webhook delivery (unique `event_id` + sequence), concurrent outbox claim (`SKIP LOCKED`), concurrent session revocation (conditional update).

**Remaining race, accepted:** two concurrent *different* webhook events for the same reference arriving with equal sequence numbers are resolved by arrival order. The POC assumes the provider assigns strictly increasing sequences per reference; a production integration must confirm that contract (G-7).

---

## 10. Production-readiness conclusion

**POC status: ready for handoff.** All six assigned areas are implemented, regression-tested against real PostgreSQL and Redis, and verified on the exact CI versions. No test was weakened, removed or skipped to reach green.

**Production status: not authorised.** The following must be closed first, in rough priority order:

1. **G-1** rate limiting and abuse protection.
2. **G-4** versioned migrations, including committed messaging and ledger DDL.
3. **G-2** configurable bind address and explicit CORS allowlist (also an integration blocker).
4. **G-6** real session issuance: short TTL, rotation, idle expiry.
5. **G-7** webhook signed-timestamp window, rejected-event store, and a confirmed provider sequence contract.
6. **G-5** readiness probe covering PostgreSQL and Redis.
7. **G-3** global exception filter with generic 500 bodies.
8. **G-9** TLS, secret management, structured audit logging, metrics and tracing.
9. **G-10** authorised payment-provider integration under a separate decision.

None of these was implemented here: they are production infrastructure or cross-workstream decisions outside the POC boundary and outside this assignment's authorisation.

---

## 11. Open items for the Project Lead

1. **Bind address decision (G-2):** change the POC to a configurable `HOST`, or have the integration workstream use a tunnel? Not changed unilaterally because it alters network exposure.
2. **Migration ownership (G-4):** assign a workstream to own versioned migrations before any shared environment.
3. **Actions run confirmation:** a GitHub-hosted run for this branch could not be verified from the agent workspace. Confirm via the Actions tab or `gh run list --branch poc/task05-backend-security-reliability`.
4. **Mobile advisories:** the dependency scan's 52 findings (25 blocking) are all in `experiments/poc/mobile/expo/package-lock.json`, explicitly outside this assignment and left untouched. They remain open and need their own workstream.
