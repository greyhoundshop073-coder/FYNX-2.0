# FYNX 2.0 — PostgreSQL Backup and Restore Runbook

**Phase:** 2 — Core Platform Foundation  
**Task:** FYNX-P2-006 — Observability and operational readiness  
**Status:** CONTROLLED PROCEDURE — live provider backup policy, production restore drill, RPO/RTO and owner approval remain open  
**Applies to:** FYNX 2.0 PostgreSQL environments only

## 1. Purpose and safety boundary

This runbook distinguishes a repeatable CI restore test from a production disaster-recovery drill.

The CI verifier at `scripts/verify-disposable-postgres-backup-restore.sh` runs only inside GitHub Actions. It accepts only the loopback PostgreSQL service and fixed databases `fynx_test` → `fynx_backup_restore`; it refuses non-local hosts, requires the GitHub Actions runtime and uses synthetic schema/data. It creates a custom-format archive with PostgreSQL 17 `pg_dump`, restores it into a new disposable database with `pg_restore`, checks a run-specific marker and validates the core Phase 2 tables. The archive and restored database are removed after verification.

**This is not a production backup, scheduled backup, Neon PITR verification, Cloudflare object-store backup, or proof of production recovery.** It must never be modified to accept a Railway/Neon production URL or real customer database.

## 2. CI restore verification

The canonical execution path is the `FYNX PHASE 2 | P2-002 P2-003 ACCEPTANCE CLOSEOUT` workflow, in the PostgreSQL-backed backend foundation job. It runs after backend typecheck/build/tests. The workflow supplies only:

- `SOURCE_DATABASE_URL=postgres://fynx:fynx@localhost:5432/fynx_test`
- `RESTORE_DATABASE_URL=postgres://fynx:fynx@localhost:5432/fynx_backup_restore`

The script:
1. Requires GitHub Actions execution and a 40-character workflow SHA.
2. Validates both database URLs use a local host and the exact disposable database names.
3. Writes a synthetic run marker to a dedicated verification schema.
4. Produces a custom-format dump using the PostgreSQL 17 client.
5. Creates a fresh restore database and restores with owner/ACL changes disabled.
6. Confirms the marker, migration history and key platform/identity/media/notification tables exist.
7. Drops the restore database and deletes the archive on exit.

A passing workflow step proves that the source test database can be dumped and restored in that isolated CI run. Record its exact workflow URL, source SHA, PostgreSQL major version and verifier result in the P2-006 evidence. Cancelled, skipped, failed or absent steps are not passes.

## 3. Production backup and recovery — prerequisites before execution

The production Railway service belongs to the older FYNX repository and is outside this runbook's execution scope. Do not connect FYNX 2.0 scripts to that environment.

Before any FYNX 2.0 production backup/restore activity, the Project Owner and infrastructure owner must record:
- the exact Railway environment/service and Neon project/branch mapping;
- the database provider's current backup/PITR policy, retention, region, encryption and access controls;
- the approved backup operator/role and secret retrieval path (never copy secrets into this repository or mobile code);
- agreed recovery point objective (RPO) and recovery time objective (RTO);
- the target restore location and isolation plan;
- application write-freeze, migration/schema compatibility and rollback/forward-fix plan;
- integrity checks and post-restore sign-off owner.

No production branch, database, backup retention setting, service variable or deployment may be changed under the current Phase 2 authorization. Obtain separate explicit approval and use provider-native controls for any actual production drill.

## 4. Recovery sequence (procedure outline; not yet executed in production)

1. Declare the incident and identify the affected environment/branch and UTC incident time.
2. Freeze or route writes away from the affected database using an approved operator-controlled method.
3. Confirm the approved restore point and record expected data-loss window against the agreed RPO.
4. Restore to a new isolated provider branch/database; do not overwrite the source.
5. Verify schema version, migration checksums, identity/session invariants, outbox lease consistency, media metadata references and notification recipient isolation.
6. Run the exact backend integration suite and a read-only application smoke test against the restored target.
7. Compare expected critical row counts/checksums and confirm provider/object-store references remain valid.
8. Obtain owner/infrastructure approval before switching application routing.
9. Retain the original source/backup until post-restore validation and incident approval are complete.
10. Record actual restore time/data gap and corrective actions; then close the incident only with owner approval.

## 5. Current status and limitations

- CI-only synthetic database dump/restore: implemented by the accompanying Phase 2 change; acceptance depends on exact-head workflow evidence.
- Neon provider-managed backup/PITR configuration and retention: not verified in this task.
- Separate backup custody/region and immutable retention: not verified.
- Production restore drill: not run and not authorized by this task.
- RPO/RTO: not yet agreed or measured.
- Cloudflare R2 media-object recovery and cross-store consistency: separate open P2-000/P2-005 gate.
- Incident communications, on-call ownership, alert delivery and production rollback rehearsal: remain open P2-006 work.

Do not interpret this runbook or the CI verifier as security certification, production disaster-recovery readiness or approval to modify live infrastructure.
