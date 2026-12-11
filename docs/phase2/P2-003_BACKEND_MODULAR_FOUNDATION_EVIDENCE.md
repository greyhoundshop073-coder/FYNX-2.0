# FYNX-P2-003 — Backend modular foundation and migration safety

**Phase:** 2 — Core Platform Foundation  
**Task:** FYNX-P2-003 — Backend modular foundation  
**Baseline:** `appjet` at `b8388fc761b34599f588c1027c7977299dfa1320`  
**Hardening candidate:** PR #27, branch `project-lead/p2-003-migration-safety`  
**Status:** Backend foundation exists; migration-concurrency hardening is proposed and exact-head CI is pending.

## 1. Existing backend foundation

The current foundation uses NestJS 11 with the Express adapter, PostgreSQL as the durable source of truth, explicit module/table boundaries, transactional unit-of-work, checksum-verified SQL migrations, a PostgreSQL outbox and a separately runnable worker.

| Requirement | Baseline state |
| --- | --- |
| NestJS 11 / Express module foundation | Implemented |
| PostgreSQL and migration conventions | Implemented; migration runner is checksum-verified |
| Transaction ownership and idempotent writes | Implemented and covered by integration tests |
| Worker process and transactional outbox | Implemented |
| Consumer deduplication and retry/dead-letter behavior | Implemented |
| Queue/broker selection | Not decided; outbox remains PostgreSQL-backed pending workload measurement |
| Redis | Not introduced; no measured requirement justifies it yet |
| Backup/restore and operational observability | Separate P2-006 work; not complete |

## 2. Migration race identified

The baseline migration runner read `schema_migrations` before acquiring a lock and obtained a separate database connection for each migration. If two Railway processes, or an API process and migration CLI, started together, both could observe the same migration version as missing and attempt to apply it.

## 3. PR #27 implementation

- Acquires a stable two-integer PostgreSQL session advisory lock before creating or reading `schema_migrations`.
- Holds one checked-out client for the whole migration run.
- Commits each SQL migration and its checksum row in one transaction.
- Updates in-memory migration state only after commit.
- Releases the advisory lock in a `finally` block before returning the client to the pool.
- Does not edit any already-applied migration file and adds no dependency/provider.

## 4. Regression test added

`platform/apps/backend/test/integration/platform.test.ts` creates an isolated PostgreSQL schema, runs two migration runners concurrently, and asserts:
- two migration files are applied exactly once across both runners;
- the competing runner observes those two files as already applied;
- the isolated schema contains exactly two migration records;
- the temporary schema is dropped after the assertion.

This is a real PostgreSQL integration test, not an in-memory approximation. Exact-head execution is pending GitHub Actions for PR #27.

## 5. Baseline tests and verification boundary

The earlier backend foundation evidence recorded 4 suites and 43 unit/integration tests against PostgreSQL. Those results validate the baseline before the new concurrency regression. They must not be represented as proof that the new PR #27 changes passed until its own exact-head CI completes.

## 6. Remaining P2-003 acceptance work

1. Validate PR #27 exact-head type-check, build, unit and PostgreSQL integration tests.
2. Validate worker lease renewal and owner-checked acknowledgements in its separate PR #28.
3. Measure outbox polling/throughput and failure recovery before choosing any broker or Redis.
4. Add worker operational metrics, structured privacy-safe logs, monitoring and alert thresholds under P2-006.
5. Produce backup/restore and deployment/recovery evidence.
6. Complete the Owner/Project Lead review of module contracts, migration strategy and production operational boundaries.

No production database, deployment, customer data, provider credentials, paid service or live financial capability was touched. P2-003 remains PARTIAL until its complete acceptance criteria pass.
