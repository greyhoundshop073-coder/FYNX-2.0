# P2-003 — Outbox worker lease and acknowledgement safety

**Phase:** 2 — Core Platform Foundation  
**Task:** FYNX-P2-003 — Backend modular foundation  
**Implementation branch:** `project-lead/p2-003-outbox-lease-safety`

## Defect addressed

The PostgreSQL outbox used `FOR UPDATE SKIP LOCKED` and stale-lock reclamation, but a worker could claim an entire batch and process messages sequentially. A slow earlier handler could let later messages' fixed leases expire before the same worker reached them. The acknowledgement and failure updates also matched only the message ID, allowing an old worker to overwrite state after another worker reclaimed the message.

## Implementation

- Renew outstanding leases while a claimed batch is processed, matching worker ID plus each exact message ID and lease token. An expired claim cannot renew a later claim, even if a worker identifier is reused.
- Generate a unique process-specific worker ID even when Railway supplies a static `WORKER_ID`.
- Give every claim a fresh UUID lease token and make successful/failed acknowledgements conditional on `status = 'in_flight'`, the exact `locked_by` owner and that claim's token.
- Backfill tokens for any existing in-flight rows and enforce that only in-flight rows carry a token.
- Treat a stale acknowledgement as a lost lease instead of overwriting the current owner's state.
- Persist and log only a generic error class for handler failures, not raw downstream exception messages that could contain credentials or customer data.
- Await an in-flight lease renewal before the batch returns, avoiding overlapping renewal updates.
- Preserve dead-letter behavior, exponential retry/backoff, `FOR UPDATE SKIP LOCKED` and consumer deduplication.
- Return from the worker's poll delay immediately when shutdown was already requested.
- Prevent a stale worker from acknowledging a message after another worker has reclaimed it, even if a worker ID is accidentally reused.

A small forward-only migration adds the per-claim token; no new queue, Redis service, package, provider or external database is required.

## Regression coverage

The test suite adds:
- A unit test proving the dispatcher renews leases while a slow handler runs.
- A unit test throws a sentinel email/password in a downstream error and proves only `Consumer handler failed (Error)` is stored.
- A PostgreSQL integration test proving a renewed lease cannot be reclaimed by another worker.
- A PostgreSQL integration test proving a different worker cannot acknowledge, fail or renew a message it does not own.
- A PostgreSQL integration test proving an old lease token cannot renew a claim after another worker has reclaimed the same message.
- A PostgreSQL integration test proving an old lease token cannot acknowledge or fail a message after reclamation by a new worker.
- Existing retry, dead-letter, stale-lock reclamation and consumer-deduplication tests remain in place.

## Acceptance boundary

This reduces duplicate-processing risk but does not create exactly-once delivery. The outbox remains at-least-once; external side effects must still use idempotency keys or consumer deduplication. Load/throughput benchmarking, worker scaling, queue decision, observability, backup/restore and full P2-003 acceptance remain separate gates.
