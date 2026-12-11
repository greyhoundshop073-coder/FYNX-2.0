# P2-006 — Privacy-safe HTTP request telemetry

**Phase:** 2 — Core Platform Foundation  
**Task:** FYNX-P2-006 — Operations and observability  
**Implementation branch:** `project-lead/p2-006-request-telemetry`

## Implementation

- Adds one structured `http.request.completed` event when a response finishes.
- Adds `database.query.slow` events for PostgreSQL operations lasting at least 100ms and `database.query.failed` events for failed operations. Events contain request ID, owning module, SQL command category, duration and exception class only.
- Carries the existing request correlation ID, HTTP method, status code and elapsed milliseconds.
- Does not log URL/path, query strings, request/response bodies, headers, cookies, IP addresses or user-agent values.
- Replaces raw unexpected-exception message/stack logging with structured error code, status, correlation ID and exception class.
- Registers telemetry after request-context middleware so the same correlation ID is present in envelopes and logs.
- Uses stdout JSON and built-in Node/Express/Nest facilities; no new monitoring vendor, paid service or package.

## Regression coverage

- Middleware test checks the structured fields and proves sample email, password, bearer token and URL query data are not emitted.
- Error-filter test proves a sentinel secret in an exception message is not emitted to error logs.
- Database telemetry tests prove slow/failure events omit SQL text, parameter values, secret-bearing exception messages and stack traces; queries under the slow threshold are not emitted.
- The existing HTTP and health integration checks continue to validate response correlation IDs.

## Scope and remaining acceptance

This is the privacy-safe request-log baseline, not complete observability. P2-006 still needs operational dashboards/alert thresholds, database and worker metrics, deployment health, retention policy, and backup/restore evidence. The in-process worker and API logs must be collected by the already approved hosting environment; no new log vendor is introduced.
