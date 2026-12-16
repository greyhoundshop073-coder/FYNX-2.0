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

## Exact-head abuse-control and security verification — 2026-12-12

PR #60 source head 019bf2eea0baddacb707f6f038b87bd48b12fb15, run [48984369940](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48984369940), passed all ten jobs, including the PostgreSQL cross-instance registration limiter integration: two independent Nest application instances share one DB-backed throttle; normalized identifiers are HMACed and raw email/forwarded IP are not persisted. The threshold and cooldown behavior are covered by integration tests. Descendant workflow validation also covers the P2-008 system-diagnostics containment correction.

P2-008 remains PARTIAL: trusted Railway proxy/TLS/client-IP semantics are unverified, so HSTS and forwarded-IP trust remain disabled. Production CORS origins and rate-limit secrets are not configured/verified here. Per-email throttling does not stop distributed attempts across many addresses. Data retention/deletion/audit retention, privileged support/admin sessions and step-up, independent threat-model review and owner-controlled repository settings remain open. No external security certification or production readiness is claimed.

## Registration attempt limit integration — 2026-12-13

The combined candidate wires the PostgreSQL/HMAC registration attempt limiter into the existing identity registration path and adds an explicit HTTP 429 RATE_LIMITED domain error. Its current policy is five attempts per normalized email in a rolling 60-minute window, followed by a 30-minute cooldown, with bounded cleanup of expired pseudonymous records.

This control is additional defence-in-depth. It is not a substitute for trusted client-IP rate limiting; forwarded headers are not trusted until the actual edge proxy topology and trusted-proxy configuration are verified. No production secret, CORS allowlist, TLS/HSTS or proxy setting was changed.

## P2 completion batch status update — 2026-12-16

Backend implementation batch on `appjet` (PR #75 draft line), including the composition-root `AlertNotifier` startup fix at code commit `8c875d7`, was verified locally with `npm run typecheck && npm run build && npm test -- --runInBand` (25 suites, 174 tests including PostgreSQL integration). GitHub Actions run `49829269125` passed the exact-code-commit backend, live mobile round-trip and secret-scan jobs. See [P2_COMPLETION_BACKEND_REMEDIATION_2026-12-16.md](P2_COMPLETION_BACKEND_REMEDIATION_2026-12-16.md) for file-by-file scope, tests and gates. State remains PARTIAL/HOLD: provider, account-owner, trusted-proxy and live recovery/drill gates are not waived. No deploy, no merge, no P3 work.
