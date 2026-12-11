# FYNX-P2-003 — Backend modular foundation

Status: **IMPLEMENTED AND TESTED IN THIS WORKSPACE**
Task: FYNX-P2-003 (GitHub Issue #22)
Branch: `appjet`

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
  migrations/0003_outbox_claim_lease_fencing.sql unique per-claim fencing token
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
- Every outbox claim now receives a unique lease token. A worker may acknowledge delivery or
  failure only while presenting the token for its exact claim; after another worker reclaims
  the message, the old token cannot overwrite the new worker's state.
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

The `platform-foundation` job added in `.github/workflows/fynx-foundation.yml` runs this suite
against a PostgreSQL 17 service container on every push that touches `platform/**`, so the
integration tests no longer depend on a developer's local server. The job's command sequence was
verified locally from the committed lockfiles (4 suites / 43 tests passed). The Actions run for
commit `53303ed` is **NOT VERIFIED** here: this environment has no authenticated Actions access.


## 7. Worker lease fencing — FYNX-P2-003 reliability extension

A review of the original claim/acknowledgement flow found a race: worker A could exceed its
lock duration, worker B could reclaim the message, and worker A could later mark worker B's
claim delivered or failed because acknowledgements were matched only by message ID.

The extension adds a per-claim UUID lease token:
- each claim/reclaim generates a fresh token;
- delivery and failure updates require the matching message ID, in-flight state and lease token;
- stale acknowledgements affect zero rows and cannot clear or overwrite a newer claim;
- the migration backfills tokens for any in-flight rows before enforcing the state/token
  consistency constraint;
- integration coverage proves an expired worker cannot acknowledge or fail a message after
  another worker has reclaimed it.

The same grouped reliability change fixes worker shutdown polling when an abort signal is
already set: the worker no longer waits through a full polling interval before exiting.

Implementation: draft PR #32, commit `f1c86a1870b8bbabbcd6814d3f997a6406160cc2`.
GitHub Actions run `48763260091`: the combined P2-002/P2-003 backend and client foundation
validation job completed successfully on the PR merge ref. Native Android emulator and iOS
jobs were still pending at the time this evidence was written; no device-launch result is
claimed here.
