# FYNX-P0-005 — Backend Security, Schema and Readiness Review

**Workstream:** FYNX-P0-005 (backend security and reliability)
**Branch:** `poc/task05-backend-security-reliability`
**Milestone:** FYNX-P0-005-B
**Scope:** `experiments/poc/backend` only. Mobile/Expo files are outside this workstream and were not modified.

This review is evidence-based: every "verified" line below corresponds to a check listed in §7 of the handoff, executed against PostgreSQL 17.6 / Redis 8.2.1 / Node 22.18.0. Items marked **gap** are recorded, not silently waived.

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
| Rotation, refresh, idle timeout | **gap G-6** — demo tokens never expire in practice |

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

**Gap G-1 — no throttling exists on any route.** Unauthenticated surface (`/health`, `/poc/marketplace/listings`, `/poc/marketplace/listings/:productId`) and the signature-verified webhook can be flooded. Mitigating factors: the webhook verifies HMAC **before** parsing, so unsigned floods cost a hash comparison only; all other write paths require a session. This is not sufficient for production and is recorded as a blocking pre-production item.

---

## 6. Sensitive information in logs and error responses

| Check | Result |
| --- | --- |
| Tokens in logs | **verified** absent — only token hashes are handled, and no route logs the header |
| Database driver text in logs | **verified** — the worker logs a **fixed failure code** only; `onFailure` receives `code` and `consecutiveFailures`, never the driver message |
| Handler error text persisted | **verified** — a fixed failure code is stored on the outbox event |
| Signature material | **verified** — never logged; comparison is timing-safe |
| Configuration detail in 500 responses | **gap G-3** — e.g. the webhook secret-length failure surfaces its message to the caller. Low severity (it describes a configuration requirement, not a value), but a generic 500 body is the production target |
| Stack traces to clients | **verified** absent from domain paths (framework defaults only) |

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
| Graceful shutdown | **verified** — `SIGINT`/`SIGTERM` set a stop flag; the in-flight batch is drained before exit |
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

- **Gap G-4** — no migration tool. `public.*` tables are created at service start with `CREATE TABLE IF NOT EXISTS`, `sql/marketplace.sql` is applied manually, and the **messaging and ledger schemas exist only in their test harnesses**. Consequence: the application cannot provision a messaging or ledger database by itself, and there is no versioned schema history. This must be resolved before any shared environment.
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
