# FYNX-P2-003 — Backend modular foundation

Status: **IMPLEMENTED AND TESTED IN THIS WORKSPACE**
Task: FYNX-P2-003 (GitHub Issue #22)
Branch: `appjet`

## 1. Scope of the work package

| Requirement (execution plan, P2-003) | State |
| --- | --- |
| NestJS 11 with the Express adapter and explicit module boundaries | Implemented, boundaries asserted by test |
| PostgreSQL schema/migration conventions and transaction ownership | Implemented — SQL migrations, checksum-verified runner, transaction ownership and cross-process advisory-locked migration serialization |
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

## 4. Migration concurrency regression proof\n\n`test/integration/platform.test.ts` creates an isolated PostgreSQL schema and starts two migration runners concurrently. The acceptance assertion requires exactly two migrations to be applied once, exactly two to be observed as skipped by the other runner, and exactly two rows in `schema_migrations`. The schema is dropped after the test. This proves serialization against the real PostgreSQL service rather than a mock.\n\n## 5. Limitations

1. The queue implementation decision (dedicated broker vs. outbox-table polling at scale) is
   still open; no measured throughput evidence exists yet, so no choice is recorded.
2. Redis is intentionally not introduced. The Phase 0 finding that PostgreSQL must remain the
   durable source of truth is respected, but the "supporting infrastructure only" role has no
   implementation because nothing yet needs it.
3. Backup/restore, secret management and observability are P2-006 scope and are not claimed.
4. No production database or paid infrastructure was provisioned; the integration suite runs
   against the local PostgreSQL available in this environment.

## 6. Next steps

1. P2-004: identity, session and authorization primitives on top of the existing module
   boundary and unit-of-work contracts.
2. Record the queue decision with measured outbox-polling numbers before adding any broker.
3. P2-006: health/readiness, structured privacy-safe logs, metrics and backup/restore evidence.

## 7. CI coverage

The `platform-foundation` job added in `.github/workflows/fynx-foundation.yml` runs this suite
against a PostgreSQL 17 service container on every push that touches `platform/**`, so the
integration tests no longer depend on a developer's local server. The job's command sequence was
verified locally from the committed lockfiles (4 suites / 43 tests passed). The Actions run for
commit `53303ed` is **NOT VERIFIED** here: this environment has no authenticated Actions access.
