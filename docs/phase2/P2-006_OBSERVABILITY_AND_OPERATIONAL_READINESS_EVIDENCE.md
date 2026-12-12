# FYNX-P2-006 — Observability and operational readiness evidence

**Phase:** 2 — Core Platform Foundation  
**Task:** FYNX-P2-006  
**Status:** PARTIAL — privacy-safe request logging and authenticated process-local HTTP metrics implemented; distributed traces, alerts, measured SLOs and recovery evidence remain open.  
**Implementation PR:** #45 (draft)  
**Implementation branch:** `project-lead/p2-006-observability-restack`

## 1. Delivered in this slice

### Structured request telemetry
- One structured completion event per HTTP request.
- Fields: event name, validated correlation/request ID, HTTP method, route template, response status and duration.
- Raw URL/query string, request/response body, headers, cookies, IP address and user identity are deliberately excluded.
- Route labels use Express route templates; unmatched paths collapse to a fixed `unmatched` label.

### Privacy-safe 5xx logging
- Replaced raw exception message and stack logging with structured failure metadata.
- Logs include request ID, status, stable error code and exception type.
- This avoids accidentally writing database URLs, SQL values, request data or provider secrets to ordinary application logs. Detailed diagnostics must use protected systems with access controls; this slice does not create such a system.

### HTTP metrics
- Added process-local Prometheus counters and duration histograms.
- Labels are bounded to method, route template and HTTP status; arbitrary user/request data is never used as a label.
- Histograms expose fixed duration buckets for measurement. These are not declared SLO thresholds.
- Metrics are in-memory and reset when the process restarts. They are not a durable time-series database and do not aggregate replicas by themselves.

### Scrape endpoint protection
- `GET /api/v1/internal/metrics` returns Prometheus text only when `METRICS_TOKEN` is configured.
- The endpoint is disabled by default; an unset token returns not found.
- Configured tokens must be at least 32 characters.
- Bearer token comparison uses a constant-time comparison after length validation.
- No token was added to any Railway environment or source file.

## 2. Tests and CI evidence

Regression tests cover:
- request ID and route-template logging without raw URL/query or user data;
- unmatched routes using a fixed label;
- exception messages and stacks excluded from 5xx logs;
- counter and histogram output;
- metric label escaping and bounds for invalid method/status values;
- metrics endpoint disabled by default and authorized only by a valid bearer token;
- environment validation for optional metrics token length.

GitHub Actions run `48764870311` validated code head `509f2eca5a3c31df61921adb028ae0a2c200777c`:
- backend install, strict type-check, production build and unit/integration tests: **PASS**;
- mobile shell type-check, tests and preview build: **PASS**;
- Expo config/native project generation: **PASS**;
- product/phase governance validation: **PASS**;
- 59-screen preview render and connected-journey smoke checks: **PASS**;
- live mobile-to-backend health round trip: **PASS**;
- standalone Android APK compile, emulator launch and iOS simulator checks: pending at the time of this evidence entry.

A documentation-only follow-up commit is being validated separately; no local build result is claimed.

## 3. Existing foundations reused

- Existing request context and request ID resolver.
- Existing health/liveness and database readiness checks.
- Existing NestJS logger and platform module.
- No new paid service, vendor SDK or runtime dependency was added.

## 4. Remaining P2-006 work

1. Distributed traces and trace-context propagation across API and worker boundaries.
2. Actionable alerts routed through an already-approved operational channel.
3. Workload observation and measured SLO candidates; do not invent latency or availability targets.
4. Scheduled backup verification, Neon point-in-time recovery, object-store recovery, RPO/RTO and production restore evidence. A CI-only synthetic PostgreSQL logical dump/restore mechanics check is being added separately and does not close these live recovery gates.
5. Incident runbook, rollback procedure and recovery evidence.
6. Production-safe retention, access control and redaction review for any future centralized telemetry provider.

## 5. Safety boundaries

- No production Railway, Neon or Cloudflare resource was modified.
- No secret or metrics token was created, read or stored.
- Metrics remain disabled unless an operator explicitly configures a strong token in the intended environment.
- No production deployment or customer-data operation was performed.
- This PR does not mark P2-006 complete.


## 6. Database query telemetry integration — 2026-12-12

This line carries forward the distinct database instrumentation from PR #29 and combines it with the newer route-template HTTP instrumentation from this PR.

- Emits `database.query.slow` only for successful queries at or above 100 ms, and `database.query.failed` for failed queries.
- Each event contains only request ID, owning module, normalized SQL command category, duration and exception class.
- SQL statements, parameters, identifiers, row contents, connection details, exception messages and stacks are excluded.
- Direct platform queries, module-owned transaction queries, transaction control and rollback failures use the same privacy-safe wrapper.
- HTTP telemetry remains one request-completion middleware with route templates and low-cardinality metrics; the older duplicate request middleware from PR #29 is deliberately not copied.

## 7. Integration and verification boundary

This branch is being integrated on top of the current P2-005 media/identity head. The metrics endpoint is explicitly public to the identity session guard only because it independently enforces a configured `METRICS_TOKEN` using a timing-safe bearer comparison and returns 404 while the token is unset. The integration test verifies the disabled-by-default behavior.

Exact-head CI for this combined commit is required. Earlier PR #29 and PR #33 workflow results are historical evidence only, not a pass for this merged SHA. Metrics are process-local and reset on restart; distributed tracing, durable time-series storage, alert delivery, measured SLOs, backups/restore and incident drills remain open.


### Restacked dependency line — 2026-12-12

This PR is restacked on P2-005 PR #44, which itself is based on the current P2-004 identity branch. The environment schema and tests preserve both `IDENTITY_RATE_LIMIT_SECRET` and optional `METRICS_TOKEN`. The current exact-head CI is the only acceptance evidence for this integrated chain; earlier PR #33 results are historical only.


## Operations runbook — 2026-12-12

A Phase 2 operations, backup/restore and incident-response runbook is added in draft PR branch `project-lead/p2-006-operations-runbook`. It documents the safe Railway rollback boundary, Neon branch-first recovery, object-store recovery prerequisites, outbox/worker recovery, incident containment and a recovery-drill checklist. Status is DOCUMENTED / NOT VERIFIED: no restore drill, incident drill, backup schedule, RPO/RTO or object-store recovery has been proven. The old FYNX Railway production service remains explicitly excluded. See `FYNX_PHASE2_OPERATIONS_RUNBOOK.md`.

## 8. Synthetic PostgreSQL backup/restore mechanics — 2026-12-12

A CI-only script, `scripts/verify-postgres-backup-restore.sh`, is added to the existing backend validation job. It uses the job's disposable PostgreSQL 17 service and a matching PostgreSQL client container, creates two temporary databases, writes only fixed synthetic rows, creates a custom-format logical dump, restores into a second database, and verifies row values, an index and a CHECK constraint. The script requires an explicit synthetic-test flag, refuses non-loopback hosts, and removes both temporary databases and the dump file on exit.

The corrected exact-head backend job `150784850772` in workflow `49021741975` passed on source SHA `50c84035805f76cd7f7b0817b8f6481f0003d219` (18 suites / 132 tests and the synthetic logical dump/restore round-trip). The overall workflow was later cancelled while unrelated jobs were running. This proves only logical dump/restore mechanics on an ephemeral database. It does not verify Neon Instant Restore, a production backup schedule, actual FYNX 2.0 branch mapping, media object recovery, incident response, or approved RPO/RTO. P2-006 remains PARTIAL. 

### Initial exact-head attempt and harness correction — 2026-12-12

Run [49021545388](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49021545388) passed the backend typecheck/build and all 18 suites / 132 tests, then failed in the new synthetic restore step because `pg_restore` treated the literal `-` argument as a filename instead of reading stdin. The script now omits the filename for both archive listing and restore and passes an explicit PostgreSQL user to readiness checks. No production/Neon/Railway data was involved. Corrected exact-head backend job passed in workflow `49021741975` / job `150784850772`; no live Neon restore pass is claimed.


### Synthetic PostgreSQL dump/restore CI verification — PASS (2026-12-12)

Exact source SHA: `50c84035805f76cd7f7b0817b8f6481f0003d219`. Workflow [49021741975](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49021741975), backend validation job [150784850772](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49021741975), completed successfully. The log records:

```
Test Suites: 18 passed, 18 total
Tests:       132 passed, 132 total
PASS synthetic PostgreSQL logical backup/restore: 2 rows, exact markers, index and CHECK constraint restored.
```

This verifies only the disposable PostgreSQL 17 CI service's logical `pg_dump` / `pg_restore` mechanics. It does **not** verify Neon point-in-time recovery, an actual scheduled backup, FYNX 2.0's eventual live DB mapping, object-store/media recovery, production RPO/RTO, restore isolation, or an incident drill. Those remain NOT VERIFIED and P2-006 remains PARTIAL. The overall workflow was later cancelled while unrelated native jobs were running; this focused backend/restore PASS must not be mistaken for a full workflow pass.


## Live Neon recovery boundary — 2026-12-12

Read-only Neon metadata shows the existing `fynx-testing` branch is a child of the default `production` branch and is itself the parent of `live-recovery-20261101`; the project history-retention setting is six hours. The branch contains seven pre-existing media objects with unknown purpose. No connection string was retrieved, no SQL or table contents were read, and no branch/database/resource was modified.

Because this is production-derived and not proven synthetic-only, it was not used for a live restore drill. The six-hour metadata is not accepted as FYNX 2.0 backup policy or an adequate RPO. The canonical FYNX 2.0 Railway-to-Neon mapping, plan, retention target and live PITR remain NOT VERIFIED; a separate Owner-approved synthetic-only restore target is required. P2-006 remains PARTIAL.


## Railway deployment boundary — 2026-12-12

Read-only Railway metadata confirms the existing `FYNX-Production` service and the populated `FYNX-Isolated-Testing` service both deploy the legacy `greyhoundshop073-coder/FYNX` repository from `/backend`. A second isolated-testing project is empty. No service sourced from `FYNX-2.0` was found. The populated testing service has seven staged changes; these were not inspected or committed. Variable values were not retrieved and no deployments or service changes were made.

The current production/testing resources are therefore not a verified FYNX 2.0 deployment target. Creating a new service/database or enabling compute would provision cloud resources and is blocked by the current authorization. P2-006 remains PARTIAL until an Owner-approved, clean FYNX 2.0 isolated target and cost boundary exist.


## Latest exact-head CI verification — 2026-12-12

Current source SHA: `719f905b3e0e7d5642e7339f9fe94143aea117be`  
Workflow: [49024376922](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49024376922)

- Backend/client validation job `150793413650`: **18 backend suites / 132 tests passed**; mobile 7 test files / 90 tests passed with 1 skipped.
- Synthetic PostgreSQL 17 logical backup/restore check: **PASS** — two rows, exact markers, index and CHECK constraint restored into a separate disposable database.
- Android emulator job `150793413620`: **PASS** — APK installation and launch checks completed.
- Standalone Android APK build and iOS simulator build were still running at this evidence update. Overall workflow remains in progress; no full 10/10 claim is made.
- This remains a synthetic CI mechanics test only. The read-only Neon lineage/retention review and Railway source mapping above show why no live Neon restore was attempted: existing branches are production-derived, six-hour history only, and the Railway services still point to the legacy FYNX repository.
