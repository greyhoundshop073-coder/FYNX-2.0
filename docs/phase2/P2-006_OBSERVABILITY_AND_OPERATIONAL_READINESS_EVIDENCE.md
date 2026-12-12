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
4. Backup and restore procedure, scheduled backup verification, restore drill and data-integrity evidence.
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


## Worker/outbox observability integration — 2026-12-12

Draft implementation branch: `project-lead/p2-006-worker-observability`, stacked on the current P2-007/P2-004 dependency head `631af7ac482a4fac619573205d06c6f0b5fd012a`.

The outbox dispatcher emits one JSON `outbox.batch.completed` summary for each non-empty batch. It records claimed, delivered, failed, retried, dead-lettered, lease-lost and lease-renewal-failure counts plus batch duration and a process-unique worker ID. The summary intentionally excludes message IDs, topics, recipients, payloads, raw errors and credentials. Separate structured error events record only the exception class for lease-renewal and dispatch-loop failures. The report is process-local and emitted to the existing worker log stream; it is not a durable metrics backend, distributed trace or alerting system.

Regression coverage verifies summary counts, stale-lease accounting and that private payload/error strings never appear in the summary. Exact-head CI is required before acceptance. Distributed tracing, centralized aggregation, alerting, SLO measurement, backup/restore and incident drills remain open.


## First exact-head CI correction — 2026-12-12

The first workflow for PR #56, run `48981694511`, passed the dispatcher unit suite but the PostgreSQL integration suite failed six assertions in `test/integration/platform.test.ts`. The implementation had expanded `DispatchReport` with safe retry/dead-letter/lease counters and duration; six integration assertions still compared against the old three-field object shape. No worker delivery, lease, migration or database behavior failed. The integration assertions now match the expanded report and assert the relevant counts. This is a test-contract correction, not a passing result; the new exact-head workflow must pass before acceptance.


### Lease-renewal count correction — 2026-12-12

Code review found that the first worker-observability slice treated any resolved `extendLocks` call as successful even though the service returns the number of rows renewed. The dispatcher now counts partial/zero-row renewals as missed leases, emits only requested/renewed/missed counts, and counts a rejected renewal for every affected lease. A focused slow-handler test verifies the partial-renewal event contains no message ID, lease token or payload. This correction is included in the replacement exact-head CI run; no acceptance is claimed until it passes.
