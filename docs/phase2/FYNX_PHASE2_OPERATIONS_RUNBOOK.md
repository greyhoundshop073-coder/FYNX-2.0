# FYNX 2.0 — Phase 2 Operations, Backup, Restore and Incident Runbook

**Phase:** 2 — Core Platform Foundation  
**Tasks:** P2-000 / P2-006 / P2-008  
**Status:** DOCUMENTED + SYNTHETIC CI RESTORE CHECK ADDED — NOT VERIFIED BY A LIVE NEON RESTORE OR INCIDENT DRILL  
**Owner:** Project Owner approves recovery, production cutover, RPO/RTO and incident communications. Project Lead maintains the technical procedure and evidence.

## 1. Scope and hard safety boundary

This runbook describes how FYNX 2.0 should be recovered once its isolated Railway service and Neon branch mapping are explicitly verified.

- The existing Railway production service currently belongs to the older FYNX repository. It is **not** a FYNX 2.0 recovery target and must not be deployed to, rolled back, reconfigured or used for testing.
- The FYNX 2.0 repository integration branch is `appjet`; draft PR branches are not production deployments.
- No production customer data, live payments, wallet custody, escrow, transfers or payouts may be used in Phase 2 recovery tests.
- Do not create, delete, restore, rewind, promote, overwrite or change Railway, Neon, Cloudflare or Firebase resources without the relevant Owner approval.
- Never paste database URLs, API keys, service-account JSON, private keys, signed URLs or customer data into GitHub, CI logs or incident reports.

**Precondition:** Before executing any environment action, record and independently verify the Railway project, environment, service ID, source repository/branch, root directory, deployment commit, and the exact Neon project/branch used by that service. Current inventory does not yet prove the Railway-to-Neon connection mapping.

## 2. Recovery objectives and prerequisites

The following are intentionally **NOT SET** until the Project Owner approves them:

| Control | Current status | Evidence needed |
|---|---|---|
| Recovery Point Objective (RPO) | NOT APPROVED | Maximum acceptable data loss for identity, social, messaging, marketplace and media metadata |
| Recovery Time Objective (RTO) | NOT APPROVED | Maximum acceptable service interruption by critical service |
| Neon restore-history window | PARTIALLY OBSERVED | Existing Neon project metadata reports 21,600 seconds (6 hours); the canonical FYNX 2.0 Railway-to-Neon mapping, plan and restore policy remain unverified. |
| Database backup schedule/export | NOT VERIFIED | Owner-approved schedule, storage destination, encryption, retention and last successful restore test |
| Active media object store | NOT SELECTED | Confirm whether existing Neon Object Storage or Cloudflare R2 is active; identify bucket, owner, region, contents and billing |
| Media object backup/retention | NOT VERIFIED | Selected provider's current lifecycle/retention/replication configuration and tested object recovery |
| Incident contacts/escalation | NOT COMPLETE | Named technical owner, Project Owner, provider contacts and legal/privacy escalation route |

Neon documents branching and point-in-time restore, but plan/configuration determine the available window. Read-only metadata inspection of the existing FYNX project shows a six-hour history window; this is not yet proven to be the FYNX 2.0 service's canonical project, and no restore has been tested. See [Neon storage and restore overview](https://neon.com/storage) and [Neon branching workflows](https://neon.com/branching).

## 3. Railway application rollback — isolated FYNX 2.0 environment only

Use only after the exact isolated FYNX 2.0 service mapping is verified and the Project Owner authorizes the action.

1. Record the incident start time, affected service/environment, current deployment ID, source commit SHA, latest successful deployment ID and current configuration revision.
2. Confirm that the target service is the isolated FYNX 2.0 service. Stop if the source is the old `greyhoundshop073-coder/FYNX` repository or the production service.
3. Open the target Railway service's Deployments history and identify the last known-good deployment. Confirm its source commit and environment configuration.
4. Use Railway's deployment rollback action only after approval. Railway documents that rollback restores the previous successful deployment, including the image and custom variables, subject to deployment retention for the account plan.
5. Do not assume rollback reverses database migrations, object-store writes, queue side effects or external provider operations.
6. Verify health/readiness, API version, database connectivity, identity registration/login/session validation, worker/outbox state, media fail-closed behavior and notification provider state.
7. Capture the deployment ID, commit SHA, health evidence and any migration compatibility issue. Keep the failed deployment and logs available for investigation.

Reference: [Railway deployment rollback and redeploy actions](https://docs.railway.com/deployments/deployment-actions).

## 4. Neon PostgreSQL recovery — branch first, never destructive rewind by default

The existing Neon project has a default `production` branch and a non-default `fynx-testing` child branch (created 2026-10-14). The `fynx-testing` branch is itself a parent of `live-recovery-20261101`; another backend test branch descends from that recovery branch. Project metadata reports a 21,600-second (six-hour) history window. The `fynx-testing` branch also contains seven pre-existing media objects. Because this lineage is production-derived and the objects' purpose is unknown, treat it as potentially real/sensitive data: do not inspect contents, reset, truncate, overwrite, restore, or use it for synthetic tests. The exact Railway-to-Neon mapping for FYNX 2.0 remains unverified.

When an approved recovery is needed:

1. Pause writes to the affected FYNX 2.0 API and stop the matching worker process using the verified isolated environment. Do not delete outbox rows or identity/session data.
2. Record the target project ID, branch ID, recovery timestamp, migration version, affected deployment SHA and incident scope.
3. Verify that the requested timestamp is within the actual restore-history window for the canonical Neon project.
4. Prefer creating an isolated recovery branch at the approved timestamp. Do not rewind the root/production branch as an initial diagnostic action.
5. Validate the restored branch before cutover:
   - schema/migration ledger and expected migration version;
   - row counts and foreign-key integrity for identity, sessions, media metadata, outbox and idempotency records;
   - stale/in-flight outbox lease state and idempotent replay behavior;
   - media metadata against the selected object-store inventory;
   - authentication and protected-route smoke tests;
   - privacy-safe telemetry and health/readiness.
6. Keep the original branch unchanged while the restored branch is reviewed.
7. A connection-string switch or branch promotion requires explicit Owner approval. Update only the verified isolated FYNX 2.0 Railway service, never the older production service.
8. Restart the API and worker in a controlled order, verify health and critical journeys, and record the exact new database branch and deployment.
9. Keep the incident branch and evidence until the Owner accepts recovery and the retention decision is recorded.

A Neon database restore does not prove that external object-store bytes, FCM delivery state, third-party provider state or client-side files have been restored. Those are separate recovery domains.

## 5. Media object recovery — blocked until provider selection

P2-005 deliberately fails closed. The active provider is not yet verified: both Neon Object Storage and Cloudflare R2 are existing candidates, and the Railway provider selector value is unavailable through the connected OAuth view.

Until the Owner confirms the active provider and bucket:

- Do not issue real upload/download grants.
- Do not create a new bucket or copy the seven existing Neon test objects.
- Do not change lifecycle, CORS, encryption, retention, object-lock or access policies.
- Do not assume database point-in-time restore restores object bytes.

After provider selection, the media recovery plan must identify the exact bucket, jurisdiction/region, ownership, credential scope, encryption, lifecycle/retention, object inventory, integrity metadata, orphan-cleanup behavior and a tested restore method.

If Cloudflare R2 is selected, inspect existing lifecycle rules before changes. R2 lifecycle rules can expire objects, and replacing the bucket lifecycle configuration can remove rules omitted from the replacement request. Treat lifecycle changes as potentially destructive. See [R2 object lifecycles](https://developers.cloudflare.com/r2/buckets/object-lifecycles/) and [R2 lifecycle API replacement warning](https://developers.cloudflare.com/api/r2/buckets/lifecycle/methods/replace/).

## 6. Worker, outbox and notification recovery

- Stop only the worker process belonging to the verified isolated FYNX 2.0 environment.
- Preserve pending, in-flight, failed and dead-letter outbox rows. Do not truncate or manually mark messages delivered.
- Record worker ID, lease/claim state, queue counts, last successful batch and relevant safe error codes.
- Resume using the existing lease-token fencing, retry and idempotency rules. A stale worker must not acknowledge or overwrite a newer claim.
- Reconcile external side effects before replaying a message. Provider dispatch must be idempotent; do not claim a push was sent when FCM is disabled or unconfigured.
- FCM device-token registration and delivery remain disabled pending verification of Firebase project ownership, service-account credentials, Android application identity and APNs configuration.

## 7. Incident response procedure

### Detect and classify

- **Critical:** suspected credential compromise, unauthorized access, data corruption/loss, cross-user data exposure, or complete outage of an essential service.
- **High:** repeated authentication abuse, major API/worker degradation, failed migration, media-integrity incident or sustained delivery failure.
- **Moderate:** isolated non-critical feature failure without evidence of data exposure or integrity loss.

These classifications are operational labels, not a customer-facing SLA.

### Contain and preserve evidence

1. Record time, reporter, affected service, deployment SHA, request IDs and observed symptoms.
2. Preserve relevant Railway deployment/build/runtime logs and GitHub workflow evidence. Keep telemetry privacy-safe; do not copy tokens, request bodies, raw URLs or customer content into the incident record.
3. If credentials may be compromised, ask the credential owner to revoke/rotate them in the provider console and update the verified isolated service through the approved secret-management path. Do not rotate unknown production secrets from this runbook.
4. If a worker is producing unsafe side effects, pause the verified worker; preserve the outbox and database state.
5. If a provider is unsafe or unconfigured, keep the provider boundary disabled. Do not switch to a second provider as an emergency shortcut.
6. For suspected personal-data exposure, preserve evidence and escalate immediately to the Project Owner and qualified legal/privacy counsel for applicable notification decisions.

### Recover and close

1. Choose application rollback, isolated database recovery, provider containment or forward fix based on the failure domain.
2. Verify the critical acceptance checks in Sections 3–6.
3. Record impact, root cause, timeline, containment, data-integrity result, customer/privacy implications, exact recovery SHA/deployment/branch and follow-up tasks.
4. The Project Owner accepts the incident closure and any customer/legal communications.

## 8. Database migration and schema rollback policy

- Applied migrations are immutable; do not edit historical migration files.
- Prefer forward-fix migrations for additive or compatible changes.
- Do not roll application code back across a schema change unless backward compatibility is demonstrated by tests.
- For destructive or data-transforming migrations, require a tested recovery branch/backup and explicit Owner approval before execution.
- A Railway application rollback does not roll back Neon data.
- No destructive migration or production cutover is authorized by this runbook.

## 9. Recovery drill checklist

A Phase 2 recovery drill is **NOT RUN**. The following checklist must be completed in an isolated environment with synthetic data after service/branch mapping and Owner approval.

- [ ] Verify FYNX 2.0 Railway isolated service and Neon branch mapping without exposing connection strings.
- [ ] Confirm the exact-head CI synthetic PostgreSQL dump/restore mechanics check passes (this does not replace Neon recovery).\n- [ ] Confirm whether the observed six-hour history window applies to the canonical FYNX 2.0 branch and obtain an Owner-approved retention target before any restore drill.
- [ ] Create a synthetic test record and confirm point-in-time branch creation/recovery.
- [ ] Validate migrations, foreign keys, idempotency and outbox behavior on the recovery branch.
- [ ] Verify application rollback against a known-good FYNX 2.0 test deployment.
- [ ] Verify object-store recovery only after provider selection and with a synthetic object in an approved isolated bucket.
- [ ] Verify worker restart and idempotent replay without duplicate side effects.
- [ ] Measure actual recovery time and data loss; obtain Owner approval for RTO/RPO.
- [ ] Record exact evidence, failures and corrective actions.


### Initial synthetic CI attempt — harness correction

The first exact-head CI attempt (run `49021545388`) reached the new backup/restore step after all 18 backend suites / 132 tests passed, then failed because `pg_restore` interpreted the literal `-` argument as a filename rather than reading the archive from standard input. The harness now omits the filename so `pg_restore` consumes the piped custom archive, and `pg_isready` is given an explicit PostgreSQL user to avoid root-role probe noise. This was a test-script defect; no database or application data was changed. The corrected exact-head run is pending.

## 10. Current operational readiness status

| Gate | Status |
|---|---|
| Runbook document | DOCUMENTED |
| Railway FYNX 2.0 service mapping | PARTIALLY OBSERVED — inspected Production and populated Testing services still deploy legacy `greyhoundshop073-coder/FYNX` at `/backend`; no FYNX-2.0 service found. |
| Railway application rollback drill | NOT RUN |
| Neon project/branch mapping for FYNX 2.0 | NOT VERIFIED |
| Neon restore-history/plan configuration | PARTIALLY OBSERVED — six hours on the existing project; canonical FYNX 2.0 mapping/retention target NOT VERIFIED |
| Synthetic PostgreSQL logical dump/restore mechanics (CI) | PASS — run `49024376922`, backend job `150793413650`, source SHA `719f905b3e0e7d5642e7339f9fe94143aea117be`; 18 suites / 132 tests; two rows, exact markers, index and CHECK constraint restored. |n `49021741975`, backend job `150784850772`, source SHA `50c84035805f76cd7f7b0817b8f6481f0003d219`; two rows, exact markers, index and CHECK constraint restored. |\n| Neon point-in-time recovery drill | NOT RUN |
| RPO/RTO | NOT APPROVED |
| Active media provider and bucket | OWNER VERIFICATION REQUIRED |
| Media object backup/restore | NOT IMPLEMENTED / NOT VERIFIED |
| FCM service-account/device-token lifecycle | DISABLED / NOT VERIFIED |
| Worker/outbox recovery drill | NOT RUN |
| Incident contacts and escalation ownership | NOT COMPLETE |
| Monitoring/alerting and measured SLOs | PARTIAL / NOT VERIFIED |

**This runbook is documentation, not evidence that backups exist, that a restore succeeds, that an RPO/RTO is met, or that FYNX 2.0 is production-ready.** Phase 2 operational acceptance remains partial until the external mappings are confirmed and isolated recovery drills are completed.

## 11. References

- Railway — [Deployment rollback and redeploy actions](https://docs.railway.com/deployments/deployment-actions)
- Neon — [Storage, branching and restore overview](https://neon.com/storage)
- Neon — [Branching workflows](https://neon.com/branching)
- Cloudflare — [R2 object lifecycle rules](https://developers.cloudflare.com/r2/buckets/object-lifecycles/)
- Cloudflare — [R2 lifecycle API replacement behavior](https://developers.cloudflare.com/api/r2/buckets/lifecycle/methods/replace/)

### CI-only synthetic PostgreSQL backup/restore mechanics

The workflow now runs `scripts/verify-postgres-backup-restore.sh` against its disposable PostgreSQL 17 service. The script refuses to run unless the explicit synthetic-test flag is set and the target host is loopback. It creates two temporary databases, inserts two fixed synthetic markers plus an index and CHECK constraint, creates a custom-format `pg_dump`, restores it into a second database with `pg_restore`, verifies the restored rows/markers/index/constraint, and drops both temporary databases on exit.

This is a **logical dump/restore mechanics test only**. It does not prove a scheduled backup exists, a Neon point-in-time branch restore works, the actual FYNX 2.0 database mapping is correct, media object bytes are recoverable, or any RPO/RTO is met. Those remain NOT VERIFIED and require separate Owner-approved isolated drills.

### Synthetic PostgreSQL dump/restore CI verification — PASS (2026-12-12)

Exact source SHA: `50c84035805f76cd7f7b0817b8f6481f0003d219`. Workflow [49021741975](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49021741975), backend validation job [150784850772](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49021741975), completed successfully. The log records:

```
Test Suites: 18 passed, 18 total
Tests:       132 passed, 132 total
PASS synthetic PostgreSQL logical backup/restore: 2 rows, exact markers, index and CHECK constraint restored.
```

This verifies only the disposable PostgreSQL 17 CI service's logical `pg_dump` / `pg_restore` mechanics. It does **not** verify Neon point-in-time recovery, an actual scheduled backup, FYNX 2.0's eventual live DB mapping, object-store/media recovery, production RPO/RTO, restore isolation, or an incident drill. Those remain NOT VERIFIED and P2-006 remains PARTIAL. The overall workflow was later cancelled while unrelated native jobs were running; this focused backend/restore PASS must not be mistaken for a full workflow pass.


## Read-only Neon metadata review — 2026-12-12

The connected Neon account was inspected without retrieving a connection string, running SQL, reading table contents, or changing any resource. The existing project has a default `production` branch and a non-default `fynx-testing` branch whose parent is `production`; `fynx-testing` is itself the parent of `live-recovery-20261101`. A backend test branch descends from that recovery branch. The project history-retention metadata is `21600` seconds (six hours). The `fynx-testing` branch contains seven pre-existing media objects, but their data purpose is not established.

**Safety decision:** no live restore or synthetic data write was attempted. The branch is production-derived and potentially contains real/sensitive data, so it is not a safe synthetic restore target. The FYNX 2.0 Railway service's canonical database mapping is still not verified. A future live Neon PITR drill requires an Owner-approved, isolated synthetic-only project/branch, confirmed retention window, and explicit approval for the branch/compute operation. The observed six-hour history window is recorded as metadata only; it is not accepted as a production backup policy or RPO.


## Read-only Railway source mapping — 2026-12-12

The connected Railway account was inspected without reading variable values, changing settings, deploying, or committing staged changes:

- Project `FYNX-Production`, environment `production`, service `fynx-backend-production`: source is the legacy repository `greyhoundshop073-coder/FYNX`, root directory `/backend`.
- One `FYNX-Isolated-Testing` project, environment `testing`, service `fynx-backend-testing`: source is also the legacy repository `greyhoundshop073-coder/FYNX`, root directory `/backend`. Railway reports seven staged changes on this service; they were not inspected, applied or committed.
- A second project also named `FYNX-Isolated-Testing` has a `testing` environment but no services.
- No service in these inspected projects is sourced from `greyhoundshop073-coder/FYNX-2.0`.

**Safety decision:** do not change or redeploy the legacy Production or Testing services as part of P2. No variable values were retrieved. The empty isolated project may be a candidate for a future FYNX 2.0 environment, but creating a service/database or enabling compute is provisioning and is not authorized under the current no-paid-resource restriction. P2-006 cannot claim a live FYNX 2.0 operational environment until the Project Owner approves a clean isolated target and its resource/cost boundary.
