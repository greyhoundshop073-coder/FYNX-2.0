# P2-008 — API privacy and secure-default controls

**Phase:** 2 — Core Platform Foundation  
**Task:** FYNX-P2-008 — Privacy, safety and secure defaults  
**Status:** PARTIAL — API privacy/security defaults are integrated on top of P2-005 media/identity and P2-006 observability; exact-head CI is required.

## Delivered
- Every API response receives `Cache-Control: no-store` and `Pragma: no-cache`, preventing caches from retaining account, identity or commerce responses.
- Adds `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, restrictive `Permissions-Policy`, DNS prefetch off, download no-open and cross-domain policy none.
- Removes Express `X-Powered-By` disclosure.
- CORS is exact-origin allow-list only; no wildcard, cookies or credentialed cross-origin requests.
- Production does not inherit development origins. If `CORS_ALLOWED_ORIGINS` is unset in production, browser cross-origin access is disabled until exact HTTPS origins are configured. Native clients are unaffected.
- Development defaults are limited to local Expo/web origins.
- CORS entries must be absolute origins only, without paths, queries, credentials or fragments. Remote HTTP origins are rejected; localhost HTTP is only accepted outside production.
- Only required API methods and headers are exposed; preflight is cached for ten minutes.
- No new package, paid provider, bucket, database or monitoring vendor is introduced.
- HSTS is intentionally not emitted until the trusted TLS proxy boundary is configured; the API does not blindly trust `X-Forwarded-Proto`.

## Tests
- Unit tests validate exact production origin allow-lists, no credential mode, no wildcard, local development defaults and rejection of insecure/malformed origins.
- Unit tests assert the secure response headers and cache directives.
- PostgreSQL API integration tests verify allowed/denied CORS preflight behavior and security headers.

## Remaining P2-008 acceptance
1. Configure the trusted Railway proxy boundary and client IP semantics before enabling IP-derived abuse controls or HSTS.
2. Add adaptive registration/login throttling that works across API replicas, using existing approved infrastructure and no new paid queue/store.
3. Complete secret/configuration validation and secret-safe operational handling.
4. Add privacy retention/deletion policy, data access review, audit retention and admin least-privilege controls.
5. Add dependency, secret, license and SBOM checks through P2-001 and complete a focused security threat-model review.
6. Confirm exact production CORS domains before allowing browser access.

This is not a full security certification or production go-live approval.


## Integration status — 2026-12-12

- Stacked after PR #30's current media/identity integration and PR #33's privacy-safe HTTP/database observability.
- The application factory keeps one request-context middleware and one completion-telemetry middleware. API security headers and exact-origin, credential-free CORS are added before route handling.
- Production browser origins remain disabled when `CORS_ALLOWED_ORIGINS` is unset. Do not assume an application or admin origin is approved until the Project Owner confirms the deployed web origins.
- HSTS and forwarded-IP trust remain disabled until the Railway TLS/proxy boundary is verified. No rate-limit policy derived from untrusted `X-Forwarded-For` is enabled.
- Exact-origin CORS preflight integration tests are combined with media authentication/provider fail-closed and observability tests.
- The Jest matcher uses `toHaveBeenCalledTimes(1)`, compatible with the repository Jest version.
- Adaptive cross-replica registration/login throttling, privacy retention/deletion and external legal/store determinations remain open. This is not security certification or go-live approval.


## Current integration chain — 2026-12-12

At the time of PR #47's initial integration, its combined suite retained authenticated
outbox inspection and fail-closed media behavior while adding exact-origin CORS
preflight/security-header assertions. The subsequent P2-008 least-privilege correction
in PR #51 removes the HTTP outbox inspection routes because ordinary bearer sessions
are not privileged operator sessions. No production CORS domains are enabled by
default. Exact-head CI is required for the correction; this remains partial implementation,
not security certification.


## Least-privilege regression — system diagnostics and privileged sessions (2026-12-12)

A security review found that `GET /api/v1/system/outbox` and
`GET /api/v1/system/outbox/:id` were protected only by ordinary authentication.
The test created a public-registration `member` while describing it as an operator.
That did not satisfy the P1-001 requirement that privileged contexts use separate,
stronger sessions with step-up authentication and a separate audit trail.

**Correction:** both HTTP diagnostics routes are removed; the outbox remains internal
to backend services and tests. The public CI echo probe now responds NOT_FOUND outside
the isolated test runtime, and unit/integration regressions cover both boundaries.

**Still open:** implementation of privileged sessions, step-up authentication,
privileged role provisioning, and purpose-bound/audited support/admin access. Until
those contracts are approved and implemented, no operator-facing diagnostics endpoint
may be added. This change is a containment correction, not administrative acceptance
or security certification.


## Exact-head CI evidence — 2026-12-12

Source head: `d4eabe318df9211971a5eb5178d18b3d9b1b2ce6`  
Workflow: [49021924932](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49021924932)

Completed checks on this exact source head:

- Backend validation job `150785449435`: **16 Jest suites / 119 tests passed**, including system-controller least-privilege regressions, media-service tests, notification policy, API security, request/database telemetry and metrics tests.
- Standalone Android APK job `150785449488`: Gradle build succeeded in 14m 13s; manifest declares `.MainActivity`, no Expo development launcher is included, JS bundle is embedded, expected FYNX strings are present, and `apksigner` verified the APK signature. Artifact: [Android preview APK](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49021924932/artifacts/16638280239). This is a CI debug-signed internal preview, not a production/release-signed APK.
- Android emulator job `150785449422`: emulator booted; APK installed; `com.fynx.app` launcher started; FYNX process remained running and was the resumed activity; logcat showed no Expo dev launcher and no fatal exception. Emulator evidence: [launch logcat/screenshot artifact](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49021924932/artifacts/16637811379).
- Live mobile API/backend health round trip, product/phase governance, screen preview rendering and native project generation also completed successfully in this workflow.

**Not yet claimed:** the iOS simulator job was still building at the time of this evidence update, so iOS installation/launch is NOT VERIFIED on this source head. The overall workflow is not complete until that job finishes.

These CI results validate the Android build and emulator workflow on the P2-008 source head. They do not validate the later P2-002 navigation changes on PR #68, which require their own exact-head run. P2-008 remains PARTIAL: trusted proxy configuration, production CORS domains, adaptive cross-replica throttling, secret ownership, privacy retention/deletion, privileged sessions and step-up authentication remain open. This is not security certification or go-live approval.
