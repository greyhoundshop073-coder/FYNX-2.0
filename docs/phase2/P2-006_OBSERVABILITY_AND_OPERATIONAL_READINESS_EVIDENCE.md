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

## Exact-head worker/operations verification — 2026-12-12

PR #56 source head 041088125c7baef4fad5eff775e06d32a2fc9c18, workflow [48982317239](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48982317239), passed all ten jobs. The worker summary accounts for claimed, delivered, failed, retried, dead-lettered, lease-lost and lease-renewal-failure counts plus duration, while avoiding event IDs, topics, payloads, recipients, raw errors and secrets. This is process-local structured logging; it is not central aggregation, tracing or alert delivery.

PR #62 run [48985418299](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48985418299) passed all ten jobs and validates the recovery-runbook changes at that exact head. The runbook identifies restore/recovery steps and records the external operations that still need execution.

P2-006 remains PARTIAL: distributed trace propagation, durable centralized metrics, approved alert channel/fire drills, workload-derived SLO baselines, backup schedule/restore test, object recovery, rollback drill, incident exercise and measured RPO/RTO remain NOT VERIFIED. No recovery action was run against production or shared resources.

## Combined worker telemetry and recovery tooling — 2026-12-13

The combined candidate carries forward the structured, privacy-safe outbox batch summary and adds the operations runbook plus a synthetic PostgreSQL backup/restore verification script. The documented runbook separates a simulated test restore from any production or shared-resource recovery procedure and requires an isolated owner-approved target before a real restore exercise.

The new script and CI synthetic database checks do not establish that the live Neon project has a validated backup schedule, point-in-time recovery target, measured RPO/RTO or tested recovery. No Railway or Neon resource was changed and no restore was run against the legacy testing branch. Centralized durable metrics, distributed traces, alert delivery, measured SLOs and a real incident drill remain open.


## Request-to-outbox W3C trace propagation — 2026-12-16

The integrated P2 candidate now binds a validated W3C Trace Context v00 `traceparent` to each HTTP request's AsyncLocalStorage context. Incoming values are accepted only when the version/field shape and non-zero trace/span IDs are valid; invalid or duplicate header values start a server-owned trace. Request telemetry includes the trace ID while continuing to omit raw URLs, query strings, headers, bodies, cookies, IPs and user identifiers. Transactional outbox append now adds a server-generated child `traceparent` and the validated request ID to the outbox headers; server-owned propagation metadata takes precedence over caller-supplied values.

A PostgreSQL integration test covers valid inbound W3C context, child-span generation, request-ID propagation and persisted outbox headers. The same batch restores the established `req_<UUID>` request-ID format using `node:crypto.randomUUID()`; run #925 exposed a regression where the new random-hex generator changed that established format and broke the health-contract assertion. The trace/request-ID code and regression test are now corrected in candidate source commit `59f49cf44a89567ce294d1a099e4b5ea052748e5`.

**Verification pending:** full workflow run `49795316351` was queued against source commit `59f49cf44a89567ce294d1a099e4b5ea052748e5` at evidence refresh. P2-006 remains PARTIAL: this is application-level trace-context propagation, not a deployed collector, durable trace backend, cross-service trace viewer or alerting service. No provider, production secret, paid resource or external service was enabled.


**Regression correction — run #932 (2026-12-16):** The first exact-head validation after trace propagation exposed an outdated P2-004 identity integration assertion. Notification outbox headers now correctly include server-owned `x-fynx-request-id` and child W3C `traceparent` alongside the existing `fynx-module`; the identity lifecycle test now asserts this complete metadata contract and the expected formats. This corrects the test to match the new cross-cutting trace propagation behavior; it does not weaken production assertions. Run #932 otherwise passed mobile builds/emulator/simulator, visual preview, SBOM/dependency audit and governance jobs. Backend total: 136 passed, 1 failed before this test correction. The duplicate-email database constraint logs came from the dedicated concurrent registration-throttling test's expected six-way race (one creation, conflicts and one rate-limit); that test itself passed. Revalidation of the new source head is pending.


## Current-baseline trace propagation update — 2026-12-16

The current candidate ports validated W3C Trace Context v00 handling into the existing request context, retains the server-owned request ID, propagates the traceparent and request ID into transactional outbox headers, and adds privacy-safe request telemetry. The telemetry must not log raw URLs/query strings, request bodies, cookies, IP addresses or user identifiers. Backend integration tests cover valid/invalid inbound trace context and outbox propagation.

This completes a trace-propagation sub-slice only. P2-006 remains PARTIAL until durable metrics/tracing storage, alert delivery/SLOs, operational dashboards, live backup/restore evidence and an incident-response drill are accepted. Provider/hosted observability connections remain dormant under the Owner's sequencing instruction.
