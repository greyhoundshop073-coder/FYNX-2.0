# FYNX-P2-003 — Backend modular foundation

Status: **IMPLEMENTED — exact-head acceptance pending**
Task: FYNX-P2-003 (GitHub Issue #22)
Branch: `project-lead/p2-003-outbox-lease-safety`

## 1. Scope of the work package

| Requirement (execution plan, P2-003) | State |
| --- | --- |
| NestJS 11 with the Express adapter and explicit module boundaries | Implemented, boundaries asserted by test |
| PostgreSQL schema/migration conventions and transaction ownership | Implemented — SQL migrations, runner, unit-of-work |
| Contract tests | Implemented for envelope, errors and health |
| Worker process | Implemented (`src/worker.ts`) |
| Idempotent job/outbox patterns | Implemented — transactional outbox, consumer dedupe |
| Queue implementation chosen only after measured tests and a decision record | **Deferred pending current-outbox measurement** — Phase 0 pg-boss vs. BullMQ smoke data exists (250 no-op jobs / 8 workers), but it is not a capacity/durability decision. This branch now measures the actual custom outbox; exact-head CI is pending. |
| PostgreSQL as durable source of truth; Redis supporting only | Enforced — Redis is absent from the stack |
| No premature microservices or unapproved providers | Single modular monolith, no external provider calls |

## 2. Structure

```
platform/apps/backend
  migrations/0001_platform_outbox.sql          outbox_messages + idempotency
  migrations/0002_outbox_consumer_dedupe.sql   processed_events (consumer dedupe)
  migrations/0003_outbox_claim_lease_fencing.sql  per-claim UUID fencing token
  src/main.ts                                  HTTP entry point
  src/worker.ts                                worker entry point
  src/app.factory.ts / src/app.module.ts        shared bootstrap for app and tests
  src/modules/health, src/modules/system       first modules with controllers
  src/platform/boundaries/module-boundaries.ts  allowed cross-module edges
  src/platform/boundaries/table-ownership.ts    one owning module per table
  src/platform/database/{database.service,migrator,unit-of-work}.ts
  src/platform/outbox/{outbox.service,outbox.dispatcher,handlers,outbox.module}.ts
  src/platform/http/{request-context,response.envelope}.ts
  src/platform/errors/domain-error.ts
  src/platform/env.ts                          validated configuration, no secrets in code
  src/cli/migrate.ts                           migration CLI
  test/unit, test/integration                  unit and real-PostgreSQL suites
```

Design notes worth keeping:

- A domain write and its event commit in the same PostgreSQL transaction; the outbox row is
  the durable queue, so a crash cannot commit one without the other.
- Delivery is at-least-once, so consumers record processed event ids (`processed_events`) and
  a duplicate delivery is harmless rather than corrupting derived state.
- Lease renewal, success acknowledgement and failure acknowledgement match the exact message ID,
  worker ID and per-claim token; a stale worker cannot renew or overwrite a reclaimed claim.
- A worker heartbeat extends only the exact claims held by its batch, so a slow earlier handler
  does not allow later messages in that same batch to expire unnoticed.
- Module boundaries and table ownership are data, not conventions: a test fails when an
  import crosses an undeclared edge or a table is owned by two modules.
- Every response carries a request/correlation id and a stable envelope; domain failures are
  typed `DomainError`s mapped to codes, never string-matched.
- Configuration is validated at boot, so a missing database URL fails fast instead of
  surfacing as a 500 later.

## 3. Executed checks

| Check | Command | Result |
| --- | --- | --- |
| Strict type check | `cd platform/apps/backend && npx tsc -p tsconfig.json --noEmit` | PASS |
| Unit + integration | `cd platform/apps/backend && npx jest --selectProjects unit integration --runInBand` | Previous exact-head PR #28 backend job PASS — 4 suites / 50 tests against PostgreSQL 17 (SHA `8693a3acc5c56901ca5448fe7006a47aad5fb6cf`); new benchmark test requires fresh exact-head CI. |

Integration tests are serialised (`maxWorkers: 1`) because they assert on real transaction and
row-lock behaviour. They are not SQLite or in-memory substitutes.

## 4. Limitations

1. The queue implementation decision (dedicated broker vs. outbox-table polling at scale) is
   still open. Phase 0 did record a 250-job / 8-worker no-op comparison (pg-boss 15.61–15.62 jobs/s; BullMQ 1,488.10–1,497.01 jobs/s), but those runs explicitly disclaim durability, retry, outage-recovery and production-capacity conclusions. The custom transactional outbox in this branch had not yet been benchmarked; a current-outbox smoke benchmark is now added and awaits exact-head CI. No production queue choice is inferred.
2. Redis is intentionally not introduced. The Phase 0 finding that PostgreSQL must remain the
   durable source of truth is respected, but the "supporting infrastructure only" role has no
   implementation because nothing yet needs it.
3. Backup/restore, secret management and observability are P2-006 scope and are not claimed.
4. No production database or paid infrastructure was provisioned; the integration suite runs
   against the local PostgreSQL available in this environment.

## 5. Next steps

1. P2-004: identity, session and authorization primitives on top of the existing module
   boundary and unit-of-work contracts.
2. Record the queue decision with measured outbox-polling numbers before adding any broker.
3. P2-006: health/readiness, structured privacy-safe logs, metrics and backup/restore evidence.

## 6. CI coverage

The `platform-foundation` job in `.github/workflows/fynx-foundation.yml` runs this suite against a
PostgreSQL 17 service container on every push that touches `platform/**`; integration tests do not
depend on a developer's local server. Previous exact-head PR #28 backend run [48929356877](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48929356877), attempt 3, passed 4 suites / 50 tests on SHA `8693a3acc5c56901ca5448fe7006a47aad5fb6cf`. The current benchmark commit requires fresh exact-head CI; no pass is claimed for the new benchmark yet. Do not accept
P2-003 until every mandatory check on the latest PR #28 head is green. The work remains
at-least-once delivery, not exactly-once.


## 7. Migration concurrency safety — carried forward from PR #27

The distinct PostgreSQL migration-race hardening from PR #27 is incorporated into this canonical P2-003 branch rather than maintained as a competing backend implementation.

- One session-scoped PostgreSQL advisory lock is acquired before `schema_migrations` is created or read.
- One checked-out PostgreSQL client holds the lock through metadata verification and every migration transaction.
- A migration and its checksum record commit atomically; the in-memory applied-version map advances only after commit.
- The lock is released in `finally`. If unlock itself fails, the pooled client is discarded instead of returning a potentially locked session to the pool.
- An isolated real-PostgreSQL concurrency test runs two migration runners at once and verifies each manifest migration is applied exactly once.
- A second real-PostgreSQL regression test proves the lock is released after a checksum mismatch so a separate pool/session can proceed.
- Test expectations derive from the SQL migration manifest, so adding the outbox lease-fencing migration does not leave a brittle two-migration count.

**Verification boundary:** this combined branch requires fresh exact-head CI. Earlier PR #27 migration tests and PR #28 outbox tests are not a pass for this new combined SHA. Backup/restore, sustained-load/throughput benchmarking, worker alerts and full operational recovery remain separate P2-003/P2-006 gates.

## 8. Queue benchmark evidence reconciliation — 2026-12-12

### Existing Phase 0 comparison (historical smoke benchmark)

The Phase 0 master register Section 14 records two exact-head benchmark artifacts, each with 250 synthetic no-op jobs and concurrency 8:

| Adapter | Run #289 | Run #291 |
|---|---:|---:|
| PostgreSQL + pg-boss | 15.61 jobs/s; p95 14,770 ms | 15.62 jobs/s; p95 14,757 ms |
| Redis + BullMQ | 1,488.10 jobs/s; p95 4 ms | 1,497.01 jobs/s; p95 4 ms |

Those runs explicitly state that the workload is a synthetic no-op smoke comparison, not a durability, retry, outage-recovery or production-capacity test. The pg-boss implementation used eight polling workers with a 500 ms minimum polling interval; BullMQ used worker concurrency 8. The roughly 95.7× observed throughput difference is a signal for further investigation, not a neutral product/database benchmark and not, by itself, authorization to provision Redis.

### Current P2-003 outbox benchmark

Added an integration benchmark to `test/integration/platform.test.ts` using the actual `OutboxService` and `OutboxDispatcher` against the CI PostgreSQL 17 service. It inserts 250 synthetic `benchmark.outbox` events, dispatches them with eight concurrent workers and batch size 8, records elapsed time, jobs/second and batch p50/p95, and asserts that all 250 rows are delivered once with one attempt and no pending/in-flight/dead rows. Synthetic rows are deleted in `finally`.

Exact-head workflow [49022095748](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49022095748) is pending on source SHA `637c6649b23d2e885d278a46451c2d5ce9eedc52`. The `FYNX_OUTBOX_BENCHMARK` log line will be the source of measured results. No throughput result is claimed until the test passes.

### Decision boundary

The current code uses PostgreSQL transactional outbox as the durable event source and worker queue. Redis/BullMQ remains unprovisioned and deferred. The P0 benchmark does not establish that the current outbox is inadequate; the new P2 benchmark measures only its no-op claim/ack path. A production queue decision still needs representative payload/service time, sustained load, retry and outage-recovery tests, operational cost and Owner approval before any new paid service. No exactly-once delivery guarantee is claimed; consumers remain idempotent.

## Current PostgreSQL outbox throughput smoke measurement — 2026-12-12

The integration suite now measures the **actual P2-003 custom PostgreSQL outbox claim and acknowledgement path**. It seeds 250 synthetic rows in the disposable PostgreSQL integration database and runs eight concurrent workers with a batch size of eight. Each worker executes the real `claimBatch` query (including `FOR UPDATE SKIP LOCKED` and fresh lease tokens) and exact-worker/token `markDelivered` acknowledgement with a no-op handler. It records elapsed time, rows/second, claim p50/p95 and acknowledgement p50/p95, then verifies all rows are delivered exactly once, with one attempt and no remaining pending/in-flight state. It deletes its synthetic rows in `finally`.

This is a bounded hosted-CI smoke measurement, not a production capacity test, SLO, sustained-load/soak, slow-consumer, failure/retry, outage-recovery or Neon I/O benchmark. It does not replace the historical Phase 0 pg-boss/BullMQ comparison; that comparison used a different implementation and is not like-for-like. Do not add Redis based on either smoke test alone. PostgreSQL remains durable source of truth; a queue decision remains deferred until measured workload, durability, retry, recovery and operational-cost evidence is sufficient.

The Jest `testTimeout` was moved from the integration project to the root configuration to remove the "unknown option" warning seen in CI; integration serialisation remains enabled.

**Verification:** fresh exact-head CI is required. No current-outbox benchmark result is claimed until the updated backend integration suite runs successfully on this exact branch head.