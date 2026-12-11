# P2-008 — API privacy and secure-default controls

**Phase:** 2 — Core Platform Foundation  
**Task:** FYNX-P2-008 — Privacy, safety and secure defaults  
**Status:** PARTIAL — first API boundary controls are implemented in draft PR #31.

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
