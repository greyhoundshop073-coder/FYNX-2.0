# FYNX 2.0 — TASK-11 Private Resource Access and Revocation

**Task ID:** POC-TASK11-SECURITY-01  
**Workstream:** Architecture, Backend Security, Data Integrity and Compliance  
**Phase:** 0 — isolated synthetic technical POC  
**Status:** BACKEND IMPLEMENTATION PRESENT / EXACT-HEAD CI UNVERIFIED / END-TO-END INCOMPLETE  
**Governing acceptance:** `docs/research/FYNX_PRODUCT_UX_PHASE0_POC_USER_TASK_SCRIPT.md`, TASK-11  
**Scope boundary:** DEC-025; synthetic data only, no production auth, real users or live financial capability

## 1. Approved user outcome

A viewer who previously had access to a private resource must lose access after the server revokes the grant. The acceptance contract explicitly includes refresh, deep-link entry, cached re-entry, real-time subscription and the same checks after session revocation. The client must avoid exposing stale private content or showing a stale success state.

This document records the backend slice only. It does not replace or modify the approved Product/UX acceptance script.

## 2. Backend implementation

The implementation is in:
- `experiments/poc/backend/src/private-resource-access.service.ts`
- `experiments/poc/backend/src/private-resource-access.controller.ts`
- `experiments/poc/backend/src/session.service.ts`
- `experiments/poc/backend/test/private-resource-access.api.integration.spec.ts`

The isolated POC creates synthetic private-resource rows, VIEW grant rows and durable revocation audit/idempotency rows in PostgreSQL. Resource reads verify the durable session and the resource/viewer grant within a transaction. Owner revocation verifies owner identity and updates the grant plus audit/idempotency record transactionally. The API exposes:
- `GET /poc/users/:ownerId/private/:resourceId`
- `GET /poc/users/:ownerId/private/:resourceId/subscription/authorize`
- `POST /poc/users/:ownerId/private/:resourceId/grants/:granteeId/revoke`

The subscription route is only a protected authorization re-check. It does not upgrade an HTTP request to a WebSocket, register a subscription or terminate an existing connection.

## 3. Security/root-cause correction

A review identified a TOCTOU window: session authentication occurred before the protected resource transaction. A concurrent session revocation could commit after that check but before resource access. The implementation now uses `SessionService.authenticateInTransaction(client, token)`, which looks up the hash of the bearer token and locks the durable session row using `SELECT ... FOR SHARE` inside the protected transaction.

The same pattern has been applied to the database-backed messaging, acting-identity and Marketplace catalogue read paths. The service owning the DB operation receives the token and derives the principal from the locked session record. For shop-context reads, the relevant membership row is also held with `FOR SHARE`. This prevents a stale pre-transaction authentication result from being reused after a session revocation or role change has committed.

## 4. Regression coverage added

The TASK-11 integration suite includes tests for:
1. A granted viewer can read a shared synthetic resource and pass the protected-subscription authorization check.
2. A viewer/unrelated caller cannot revoke access or create audit side effects.
3. Owner revocation commits; subsequent HTTP/subscription authorization checks are denied; unrelated access remains unaffected.
4. Revocation remains durable across a fresh PostgreSQL pool and service initialization.
5. An in-flight resource read serializes against grant revocation.
6. A resource read returns 401 when a concurrent session-revocation transaction wins the session row lock.
7. A revoked owner session cannot revoke the viewer grant; the grant and audit remain unchanged.
8. The viewer's own session revocation denies later access.
9. Missing/oversized idempotency keys are rejected without mutation.
10. Concurrent same-key revocation retries produce one durable audit effect.

Cross-API tests were also added for the same session-revocation race in messaging send/history, shop context and Marketplace product detail. These tests are located in their respective backend integration suites.

## 5. Commit and CI evidence

Implementation commits:
- `cf1576a7b91901b907cdab28fe1bb6616e548aab` — initial TASK-11 private-resource grant/revocation backend.
- `598103148d382afe3f6d2af80e453523fee29382` — simultaneous duplicate-revocation regression.
- `20acfa36ba3f9e17ce1b186e95107a722c63ef82` — session-to-resource transaction locking and concurrent session-revocation tests.
- `814cce4f2f8a7a06b731c0371cb9887c5b431adc` — same session-transaction guard extended to messaging, acting identity and Marketplace catalogue.
- `e5b03a0a23cbc522d6309f9c8939252520605828` — integration test isolation for synthetic session state.

[Run #241](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47795273720) passed all six jobs on SHA `598103148d382afe3f6d2af80e453523fee29382`. It does not validate subsequent session/auth changes.

[Run #253](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47812400341) targeted latest code SHA `e5b03a0a23cbc522d6309f9c8939252520605828`. Three attempts failed before any job step: job records have `steps: null`, `logs_url: null` and log retrieval returned `404 BlobNotFound`. No project command ran. Classification: **CI EXECUTION FAILED BEFORE RUNNER STEPS / SOURCE UNVERIFIED**. This is neither a green result nor evidence of a failing application test.

No local full-project typecheck or PostgreSQL/Jest integration run was possible in the available environment because there was no mounted repository checkout, project node_modules or PostgreSQL service/CLI.

## 6. Outstanding acceptance gaps and owners

| Acceptance path | Evidence/status | Responsibility |
|---|---|---|
| HTTP resource read and server-side grant check | Implemented; exact latest code CI unverified | Architecture/Security backend |
| Owner-only revoke, transactional audit/idempotency | Implemented; earlier SHA #241 passed; later session change CI unverified | Architecture/Security backend |
| Session revocation serialized with resource access | Implemented with DB row lock and regression test; latest CI unverified | Architecture/Security backend |
| Actual WebSocket handshake/authenticated subscription | Not implemented; no WS gateway/server dependency in current POC | Backend realtime + Architecture/Security, with agreed transport contract |
| Terminate already-open socket after grant/session revocation | Not implemented or tested | Backend realtime |
| Client cache eviction and stale-content removal | Not evidenced in backend; no mobile edit made | Mobile owner |
| Deep-link and cached re-entry denial/recovery | Not evidenced end-to-end | Mobile owner + Product/UX acceptance |
| Safe denied/expired UI state and restoration | Not evidenced end-to-end | Mobile owner |
| Physical-device acceptance | Not run | Mobile/POC device owner |

A green HTTP test is not proof of a working WebSocket teardown or privacy-safe mobile cache handling.

## 7. Current completion judgement

**Backend slice:** implemented; prior baseline SHA `598103...` was CI-verified; expanded session-race hardening on SHA `e5b03a0...` is source-unverified because the exact-head workflow failed before runner steps.

**TASK-11 overall:** IN PROGRESS. Do not mark complete until latest backend CI executes successfully and the WebSocket, mobile cache, deep-link/cached re-entry and safe UI acceptance paths have end-to-end evidence.

## 8. Repository/phase boundary

PR #4 must remain open and draft. Keep the work inside the approved isolated POC. Do not merge to `main`, deploy, provision paid infrastructure, add production credentials or data, enable live payments/escrow/custody/refunds/payouts, or represent synthetic demo tokens as a production identity system.
