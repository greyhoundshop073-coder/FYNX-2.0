# P2-003 — PostgreSQL migration concurrency hardening

**Phase:** 2 — Core Platform Foundation  
**Task:** FYNX-P2-003 — Backend modular foundation  
**Change:** Serialize schema migration runners across FYNX processes  
**Implementation branch:** `project-lead/p2-003-migration-safety`

## Verified defect

The prior migrator read `schema_migrations` through the pool before acquiring any lock, then obtained a separate connection for each migration. Two Railway processes, or an API process and the migration CLI, could therefore both observe a missing version and attempt to apply the same file concurrently. A primary-key collision or partially idempotent DDL could make a deployment fail nondeterministically.

## Implementation

- Acquire a stable two-integer PostgreSQL session advisory lock before creating or reading `schema_migrations`.
- Keep the same checked-out PostgreSQL client for the complete migration sequence.
- Apply each migration and its checksum row in one transaction.
- Update the in-memory applied-version map only after a successful commit.
- Release the session lock in a `finally` block before the client returns to the pool.
- Preserve forward-only checksums; applied SQL files remain immutable.

No Redis, new package, paid service, schema provider or production database was introduced.

## Regression test

The integration test creates an isolated PostgreSQL schema, invokes `runMigrations` twice concurrently against the real PostgreSQL server, and asserts:
- two unique migrations applied in total;
- two corresponding migration files skipped by the second runner after it acquires the lock;
- exactly two records in the isolated `schema_migrations` table;
- the temporary schema is dropped after the assertion.

## Failure and lock-release regression

A second PostgreSQL integration test seeds an isolated migration table with a deliberately incorrect checksum, verifies the runner rejects the modified migration, then corrects the checksum and invokes the runner through a separate PostgreSQL pool/session. A short server-side statement timeout prevents a broken advisory-lock release from hanging CI. The second session must acquire the same lock and complete the remaining migrations. The test always drops its isolated schema.

## Acceptance

This change is a backend migration-safety hardening, not a claim that P2-003 is complete. Worker throughput measurement, operational metrics, backup/restore and deployment/recovery evidence remain separate Phase 2 gates.
