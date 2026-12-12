# FYNX-P2-003 — Backend modular foundation

Status: **IMPLEMENTED — exact-head backend validation PASS; full PR workflow still in progress**

Task: FYNX-P2-003 (GitHub Issue #22)  
Branch: `project-lead/p2-003-outbox-lease-safety`  
Source head: `57fe32e47cc1ba203c2d9c9467c19255453a781f`

## 1. Scope and acceptance

| Requirement | Result |
|---|---|
| NestJS 11 with Express adapter and explicit module boundaries | Implemented; boundaries asserted by tests |
| PostgreSQL schema/migration conventions and transaction ownership | Implemented; SQL migrations, runner and unit-of-work |
| Contract tests | Implemented for envelope, errors and health |
| Worker process | Implemented (`src/worker.ts`) |
| Idempotent job/outbox patterns | Implemented; transactional outbox and consumer dedupe |
| Durable queue decision | **DEC-047 recorded:** PostgreSQL transactional outbox is the Phase 2 durable queue; Redis/BullMQ remains deferred |
| PostgreSQL as durable source of truth | Enforced; Redis is absent from the stack |
| No premature microservices or unapproved providers | Single modular monolith; no external provider calls |

## 2. Structure

```
platform/apps/backend
  migrations/0001_platform_outbox.sql             outbox_messages + idempotency
  migrations/0002_outbox_consumer_dedupe.sql      processed_events (consumer dedupe)
  migrations/0003_outbox_claim_lease_fencing.sql  per-claim UUID fencing token
  src/main.ts                                     HTTP entry point
  src/worker.ts                                   worker entry point
  src/app.factory.ts / src/app.module.ts          shared bootstrap for app and tests
  src/modules/health, src/modules/system          first modules with controllers
  src/platform/boundaries/module-boundaries.ts    allowed cross-module edges
  src/platform/boundaries/table-ownership.ts      one owning module per table
  src/platform/database/                          database service, migrator, unit-of-work
  src/platform/outbox/                            outbox service, dispatcher, handlers, module
  src/platform/http/                               request context and response envelope
  src/platform/errors/domain-error.ts
  src/platform/env.ts                             validated configuration
  src/cli/migrate.ts                              migration CLI
  test/unit, test/integration                     unit and real-PostgreSQL suites
```

## 3. Design and reliability properties

- A domain write and its event commit in the same PostgreSQL transaction. The outbox row is the durable queue, so a crash cannot commit one without the other.
- Delivery is **at-least-once**, not exactly-once. Consumers record processed event IDs in `processed_events`; duplicate delivery is harmless rather than corrupting derived state.
- Lease renewal, success acknowledgement and failure acknowledgement match the exact message ID, worker ID and per-claim token. A stale worker cannot renew or overwrite a reclaimed claim.
- Worker heartbeats extend only the exact claims held by their batch.
- Module boundaries and table ownership are enforced by tests.
- Every response carries a request/correlation ID and stable envelope; domain failures use typed `DomainError` codes.
- Configuration is validated at boot; missing database configuration fails fast.

## 4. Exact-head checks

| Check | Result |
|---|---|
| Strict TypeScript check | PASS in backend validation job |
| Unit + integration | **4 suites / 51 tests PASS** against PostgreSQL 17 |
| Mobile shell contract/type tests in the same validation job | **5 files / 77 tests PASS; 1 test skipped** |
| Current PostgreSQL outbox throughput smoke | **PASS** — 250 claimed, 250 delivered, 0 failed, all attempts exactly 1 |
| Product/phase governance | PASS in the same workflow |
| Live mobile API/backend health round trip | PASS in the same workflow |

Exact workflow: [49022772012](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49022772012)  
Exact backend validation job: `150788106423`  
Source SHA: `57fe32e47cc1ba203c2d9c9467c19255453a781f`

### Current outbox measurement

The integration benchmark uses the actual `OutboxService` and `OutboxDispatcher` against the CI PostgreSQL 17 service. It inserts 250 synthetic `benchmark.outbox` events, dispatches them with eight concurrent workers and batch size 8, and deletes them in `finally`.

```text
FYNX_OUTBOX_BENCHMARK {
  "workload": "synthetic PostgreSQL outbox claim + acknowledgement (no-op handler)",
  "jobs": 250,
  "workers": 8,
  "batchSize": 8,
  "elapsedMs": 77.98,
  "throughputJobsPerSecond": 3206.07,
  "claimLatencyMs": { "p50": 9.39, "p95": 27.35 },
  "acknowledgementLatencyMs": { "p50": 7.35, "p95": 11.15 },
  "claimBatches": 32,
  "emptyClaimPolls": 8,
  "acknowledgementBatches": 32,
  "claimed": 250,
  "delivered": 250,
  "failed": 0,
  "statuses": { "delivered": 250 },
  "rowsWithUnexpectedAttempts": 0
}
```

This is a bounded hosted-CI smoke measurement, not a production capacity test, SLO, sustained-load/soak, slow-consumer, failure/retry, outage-recovery or Neon I/O benchmark.

## 5. Queue comparison and Phase 2 decision — DEC-047

### Historical Phase 0 comparison

The Phase 0 master register Section 14 records two 250-job / 8-worker synthetic no-op comparisons:

| Adapter | Run #289 | Run #291 |
|---|---:|---:|
| PostgreSQL + pg-boss | 15.61 jobs/s; p95 14,770 ms | 15.62 jobs/s; p95 14,757 ms |
| Redis + BullMQ | 1,488.10 jobs/s; p95 4 ms | 1,497.01 jobs/s; p95 4 ms |

The historical comparison used different queue implementations and polling/worker semantics. It explicitly does not prove durability, retry, outage recovery or production capacity. It is not directly comparable to the current custom outbox benchmark.

### Recorded technical decision

**For the Phase 2 foundation, retain PostgreSQL transactional outbox as the durable event queue. Do not add or provision Redis/BullMQ now.**

Rationale:
- The current outbox implementation completed the exact-delivery smoke workload at 3,206.07 jobs/s on the hosted CI runner, with measured claim and acknowledgement latency and zero unexpected attempts.
- The P2 benchmark is not representative enough to claim production capacity, but it provides no evidence that the current Phase 2 outbox needs a separate broker.
- Keeping the durable queue in PostgreSQL preserves transaction atomicity and avoids another service, credential set, operational failure mode and cost.
- This is consistent with DEC-045: Redis is optional and requires a measured gap plus explicit Owner cost approval.

Reopen this decision only when representative payloads and handler service times, sustained load, retry/dead-letter behaviour, outage recovery, operational cost and an agreed capacity target demonstrate an unmet need. Any new paid Redis resource still requires explicit Project Owner approval. This decision does not prohibit a future Redis/BullMQ use for a distinct justified ephemeral/derived workload.

## 6. Limitations and non-claims

1. The 250-event benchmark uses a no-op handler and one hosted CI environment. It is not a throughput SLO or production capacity certification.
2. No sustained load/soak, slow consumer, forced worker crash, retry storm, PostgreSQL outage or Neon network/IO benchmark is claimed by this measurement.
3. Redis/BullMQ is intentionally not introduced; no Redis dependency, instance or paid service was added.
4. Backup/restore, secret management, alerting and full observability remain P2-006 responsibilities.
5. No production database or paid infrastructure was provisioned. Integration tests use disposable PostgreSQL 17.
6. At-least-once delivery plus consumer deduplication is the guarantee; exactly-once delivery is not claimed.

## 7. Migration concurrency safety — carried forward from PR #27

- One session-scoped PostgreSQL advisory lock is acquired before `schema_migrations` is created or read.
- One checked-out PostgreSQL client holds the lock through metadata verification and each migration transaction.
- A migration and its checksum record commit atomically; the in-memory applied-version map advances only after commit.
- The lock is released in `finally`. If unlock fails, the pooled client is discarded rather than returned with a potentially held session lock.
- A real-PostgreSQL concurrency test runs two migration runners together and verifies each manifest migration is applied exactly once.
- A checksum-mismatch regression test proves the lock is released so a separate pool/session can proceed.
- Test expectations derive from the SQL migration manifest rather than a brittle fixed migration count.

## 8. Full PR acceptance boundary

The backend validation job passed on the exact source SHA. The overall PR workflow is still in progress: Android emulator/APK and iOS simulator jobs must complete on this head before the full PR is accepted. Do not reuse earlier runs as proof for this SHA. The work remains draft and unmerged; do not merge to `appjet` or `main` without the Project Owner's separate release decision.
