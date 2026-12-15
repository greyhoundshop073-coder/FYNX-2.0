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
| Queue implementation chosen only after measured tests and a decision record | **Not chosen** — outbox table is the only mechanism; Redis is not a dependency |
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
| Unit + integration | `cd platform/apps/backend && npx jest --selectProjects unit integration --runInBand` | PASS — 4 suites, 43 tests, against a real PostgreSQL instance |

Integration tests are serialised (`maxWorkers: 1`) because they assert on real transaction and
row-lock behaviour. They are not SQLite or in-memory substitutes.

## 4. Limitations

1. The queue implementation decision (dedicated broker vs. outbox-table polling at scale) is
   still open; no measured throughput evidence exists yet, so no choice is recorded.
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
depend on a developer's local server. The local command record above (4 suites / 43 tests) is
historical workspace evidence, not a substitute for CI. The latest exact-head Actions run and SHA
are maintained in draft PR #28; this document does not claim a current CI pass. Do not accept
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


## HTTP diagnostics exposure correction — 2026-12-12

The original P2-003 reference controller exposed `GET /api/v1/system/outbox` and
`GET /api/v1/system/outbox/:id` to any authenticated account. That was not a valid
operator boundary: public registration issues only the `member` role, and the P1-001
role matrix requires separate, stronger privileged sessions with step-up authentication
for support/admin contexts.

The two HTTP diagnostics routes have therefore been removed. Outbox statistics and
records remain available to backend-owned services and integration tests; they are not
available to ordinary API sessions. The synthetic `POST /api/v1/system/echo` contract
probe now returns NOT_FOUND outside `NODE_ENV=test`, preventing non-test callers from
using it to enqueue arbitrary synthetic events.

This intentionally defers any HTTP operator diagnostics until P2-004 supplies the
required privileged-session and audit contract. It does not remove or weaken the
transactional outbox, worker dispatch, retries, idempotency or lease fencing.
Exact-head CI evidence is recorded in the implementing draft PR; no pass is claimed
before that run completes.

## Exact-head backend integration verification — 2026-12-12

Exact-head workflows #56–#63 completed the P2-002/P2-003 validation job and live mobile-to-backend/PostgreSQL health round trip successfully. PR #56 run [48982317239](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48982317239) recorded 18 backend suites / 135 tests; PR #60 run [48984369940](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48984369940) recorded 19 backend suites / 133 tests, including two independent Nest instances sharing PostgreSQL for registration throttling. Each listed workflow also completed native jobs and governance/security checks.

P2-003 remains PARTIAL: these runs do not verify sustained-load performance, agreed SLOs, backup/restore, recovery-point objectives, migration rollback against restored data, production topology or operational alert delivery. Documentation is not a restore test.

## Combined outbox hardening and worker observability — 2026-12-13

The combined candidate retains the latest PostgreSQL lease-fencing implementation and adds the migration-concurrency, advisory-lock release and multi-worker throughput regression coverage from the current P2-003 branch. Jest's integration-test timeout is set at the backend project root so the longer real-PostgreSQL concurrency checks receive the intended bound.

The dispatcher integration now uses the P2-006 structured batch report. Stable report assertions compare the public count fields rather than requiring an exact object with no optional observability fields. The unit suite covers partial lease renewal, stale acknowledgement/lease loss and a single aggregate completion log. Worker logs contain bounded counts and duration, not outbox payloads, recipient identifiers, event bodies or raw handler errors.

This is source integration and test coverage only; the combined candidate's new exact-head workflow must pass before these results are accepted. The existing synthetic PostgreSQL benchmark is not an agreed production SLO or sustained-load certification.
