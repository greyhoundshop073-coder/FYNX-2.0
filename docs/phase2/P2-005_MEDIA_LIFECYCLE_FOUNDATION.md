# P2-005 — Media authorization and lifecycle foundation

**Phase:** 2 — Core Platform Foundation  
**Task:** FYNX-P2-005 — Media foundation  
**Status:** PARTIAL — media metadata, authorization, lifecycle API and fail-closed provider contract are implemented in the current identity-based integration branch; the selected object-store adapter remains gated.

## Delivered
- PostgreSQL media metadata with owner foreign key, unique opaque object key, provider ID, purpose, media type, declared/verified size, checksum, expiry and lifecycle state.
- Explicit `media` table ownership.
- Authenticated upload-intent, upload-complete, download-grant and delete endpoints. Authentication is enforced by a global guard with protected-by-default routing; the media module does not import the identity module.
- Server-generated owner-scoped object keys; clients cannot choose a bucket or object key.
- Strict MIME allow-list for JPEG, PNG, WebP, AVIF, MP4, WebM and selected audio types. SVG, HTML, scripts, archives and unsupported types are rejected.
- Limits: images 15 MiB, video 100 MiB, audio 25 MiB. Signed upload grants are constrained to the request's declared byte length, then actual stored content type, exact size and optional SHA-256 checksum are inspected again.
- HTTPS-only, short-lived signed upload/download grants; safe upload headers.
- Cross-user lookups return not found; deletion uses a retryable `delete_pending` state.
- Download grants are issued only for `ready` assets. Uploaded media is not automatically viewable.
- Upload completion, expiry/rejection and deletion use compare-and-set transitions; a lost race returns conflict instead of false success.

## Deliberate fail-closed boundary
The module currently has no configured provider. Upload creation returns `SERVICE_UNAVAILABLE` before a signed URL or metadata row is created. This is intentional: P2-000 has not yet verified whether the existing Cloudflare R2 or Neon Object Storage resource is active, nor its bucket policy, region, usage and billing.

No bucket, credential, SDK, provider, vendor or paid resource is provisioned. After P2-000 verification, implement exactly one adapter behind `MediaStorageProvider`; do not activate both candidate stores.

## Authentication architecture
The identity module registers one global bearer-session guard. Routes are protected by default; only explicit `@PublicRoute()` endpoints bypass it (identity register/login and liveness/readiness). The outbox echo/write probe is also session-protected. Outbox inspection and media APIs require a valid session. The guard attaches an authenticated identity using a platform-owned request contract, so domain modules do not import one another merely to reuse authentication.\n\n## Tests\n- Policy tests cover valid media/purpose pairs, active-content rejection, size limits and invalid sizes.
- Service tests verify fail-closed behavior and rejection before storage calls.
- PostgreSQL integration tests verify media routes require identity authentication and no asset row is written while the provider is unconfigured.

## Remaining P2-005 acceptance
1. Verify existing R2/Neon mapping and select exactly one active provider.
2. Verify private bucket policy, region, CORS, encryption, lifecycle/retention and least-privilege credentials.
3. Implement/test the selected adapter for signed PUT/GET, HEAD/metadata and deletion, including enforced upload size.
4. Add scanning/processing and controlled `uploaded → processing → ready/rejected` transitions before enabling downloads.
5. Add retry/cancel orchestration, orphan cleanup, retention/deletion worker and failure recovery.
6. Verify physical end-to-end uploads and owner-isolation tests on the selected existing bucket.

No production bucket, production database, credentials, customer data, payment capability or deployment was touched.


## Combined identity/media integration — 2026-12-12

The media foundation is consolidated on the current P2-004 identity base. Identity login
throttling remains migration `0005_identity_login_attempts.sql`; media metadata uses
`0006_media_assets.sql`. The global bearer-session guard protects all routes by default; only identity registration/login and liveness/readiness have explicit public-route declarations. The idempotent system echo/outbox-write probe also requires an authenticated session.

The active object-store provider remains unverified: the Railway account exposed the
provider selector name but redacted its value, while R2 and Neon S3 variable names both
exist. Runtime DI therefore remains null and upload-intent returns `SERVICE_UNAVAILABLE`
without writing metadata. No adapter, bucket, credential or production setting is activated.


## Protected outbox write probe — security correction

The idempotent system echo endpoint writes to the PostgreSQL outbox and is therefore
protected by the global session guard. It is not an anonymous/test-public route. The
integration suite creates a short-lived test member session before each case and sends
that bearer token for all echo calls; a separate assertion verifies anonymous echo is
rejected with 401. This prevents an unauthenticated caller from generating arbitrary
durable outbox traffic.
