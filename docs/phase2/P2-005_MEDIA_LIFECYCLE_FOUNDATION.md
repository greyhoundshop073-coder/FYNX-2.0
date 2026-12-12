# P2-005 — Media authorization and lifecycle foundation

**Phase:** 2 — Core Platform Foundation  
**Task:** FYNX-P2-005 — Media foundation  
**Status:** PARTIAL — media metadata, authorization, lifecycle API and fail-closed provider contract are implemented in this P2-005 restack PR; identity login throttling, global protected-by-default session guard and media compare-and-set transitions are integrated on the current P2-004 base. Migration 0006 follows P2-004 migrations 0004 and 0005.

## Delivered
- PostgreSQL media metadata with owner foreign key, unique opaque object key, provider ID, purpose, media type, declared/verified size, checksum, expiry and lifecycle state.
- Explicit `media` table ownership.
- Authenticated upload-intent, upload-complete, download-grant and delete endpoints. Authentication is enforced by a global guard with protected-by-default routing; the media module does not import the identity module.
- Server-generated owner-scoped object keys; clients cannot choose a bucket or object key.
- Strict MIME allow-list for JPEG, PNG, WebP, AVIF, MP4, WebM and selected audio types. SVG, HTML, scripts, archives and unsupported types are rejected.
- Limits: images 15 MiB, video 100 MiB, audio 25 MiB. Signed upload grants are constrained to the request's declared byte length. Completion independently checks the stored content type, exact byte length and provider-reported SHA-256 digest against the upload intent; missing, malformed or mismatched digests are rejected.
- HTTPS-only, short-lived signed upload/download grants; safe upload headers.
- Cross-user lookups return not found; deletion uses a retryable `delete_pending` state.
- Download grants are issued only for `ready` assets. Uploaded media is not automatically viewable.
- Upload completion, expiry/rejection and deletion use compare-and-set transitions; a lost race returns conflict instead of false success.

## Deliberate fail-closed boundary
The module currently has no configured provider. Upload creation returns `SERVICE_UNAVAILABLE` before a signed URL or metadata row is created. This is intentional: P2-000 has not yet verified whether the existing Cloudflare R2 or Neon Object Storage resource is active, nor its bucket policy, region, usage and billing.

No bucket, credential, SDK, provider, vendor or paid resource is provisioned. After P2-000 verification, implement exactly one adapter behind `MediaStorageProvider`; do not activate both candidate stores.

## Authentication architecture
The identity module registers one global bearer-session guard. Routes are protected by default; only explicit `@PublicRoute()` endpoints bypass it (identity register/login, liveness/readiness and the platform echo probe). Outbox inspection and media APIs require a valid session. The guard attaches an authenticated identity using a platform-owned request contract, so domain modules do not import one another merely to reuse authentication.

## Tests
- Policy tests cover valid media/purpose pairs, active-content rejection, size limits, invalid sizes and mandatory SHA-256 format/canonicalization.
- Service tests verify fail-closed behavior, digest binding on upload grants, matching-checksum completion, and rejection plus cleanup when a digest is missing or mismatched.
- Migration `0007_media_expected_checksum.sql` records the expected digest, backfills previously verified digests, expires legacy pending intents without an expected digest, and prevents new pending intents without one.
- PostgreSQL integration tests verify media routes require identity authentication and no asset row is written while the provider is unconfigured.

## Remaining P2-005 acceptance
1. Verify existing R2/Neon mapping and select exactly one active provider.
2. Verify private bucket policy, region, CORS, encryption, lifecycle/retention and least-privilege credentials.
3. Implement/test the selected adapter for signed PUT/GET, HEAD/metadata and deletion, including enforced upload size.
4. Add scanning/processing and controlled `uploaded → processing → ready/rejected` transitions before enabling downloads.
5. Add retry/cancel orchestration, orphan cleanup, retention/deletion worker and failure recovery.
6. Verify physical end-to-end uploads and owner-isolation tests on the selected existing bucket.

No production bucket, production database, credentials, customer data, payment capability or deployment was touched.

## Upload integrity contract hardening — 2026-12-12

The upload intent now requires a normalized 64-character SHA-256 hex digest. The same digest is passed to the storage-provider adapter when it creates the signed upload grant. Completion is rejected, the asset transitions to `rejected`, and the object is best-effort deleted unless the provider independently reports a valid matching SHA-256 digest together with the exact declared size and content type.

Migration `0007_media_expected_checksum.sql` introduces the expected digest without rewriting applied migration `0006`. It backfills previously verified digests where available and expires legacy pending intents that cannot satisfy the new check. The database now prevents new `upload_pending` rows without an expected digest.

This closes the previous optional-checksum acceptance gap at the provider contract boundary. It does not prove that an object-store adapter exists or that a provider has been selected. The module remains fail-closed; content sniffing/scanning, transformation, thumbnails, worker retries, retention/orphan cleanup and real bucket integration remain open. Exact-head CI and PostgreSQL migration tests are pending on this branch.


## Signed access and deletion regression coverage — 2026-12-12

Draft PR branch `project-lead/p2-005-media-access-deletion-tests` extends the media-service unit suite with provider-contract tests for owner-scoped signed download grants, ready-state gating, HTTPS/expiry validation, delete-pending behavior, storage-delete failure/retry, idempotent deletion and cross-owner denial. These tests use a fake provider and do not prove a real object-store integration. The service intentionally has no uploaded-to-processing-to-ready transition yet; downloads remain blocked until an approved scanner/processor is selected and integrated. The media provider remains disabled pending Owner verification of Neon Object Storage versus Cloudflare R2. Exact-head CI is pending.


## Trusted inspection boundary and durable processing handoff — 2026-12-12

The media lifecycle now defines a dedicated server-side content-inspector port. Upload-intent creation requires both an approved private object-store adapter and a configured trusted inspector; the production module currently injects neither and therefore remains fail-closed. A valid metadata/checksum completion moves an asset to uploaded and appends the media inspection request to the PostgreSQL outbox in the same transaction.

The worker now consumes that event. It uses a compare-and-set uploaded → processing transition, invokes the inspector against the exact selected storage object, and permits processing → ready only when the inspector returns a clean verdict plus matching detected content type, exact size and SHA-256. Rejected or mismatched content is marked rejected and the object is deleted; cleanup failure is retried by outbox redelivery. Transient inspection errors leave the item in processing so the durable worker can retry. Download grants remain ready-only.

This is a contract and orchestration foundation, not a malware scanner or provider implementation. There is no configured inspector, real bucket, object-byte test, MIME-sniffing/scanning library or retention/orphan-cleanup job. The module still returns SERVICE_UNAVAILABLE for upload until P2-000 selects/verifies an existing private store and an approved scanner/processor is implemented. Unit tests use a fake inspector only to test the state machine. P2-005 remains PARTIAL/BLOCKED.



### Private streaming inspection contract

The provider port exposes a server-only object stream and the inspector receives an open-stream callback, provider identifier, asset policy and expected checksum. The inspector contract must consume the stream to sniff bytes, compute SHA-256/length and apply the approved malware/active-content policy; provider HEAD metadata by itself is not a clean verdict. No concrete stream adapter or scanner is configured in this PR. Module defaults remain null and upload stays disabled.



### Upload-grant issuance ordering — 2026-12-12

Upload intent creation now commits the owner-scoped pending record before requesting a provider-signed URL. The URL is returned only after its exact expiry is persisted against that same still-pending record. Database failure therefore cannot leave a grant that is usable without a metadata record. Provider/grant validation or expiry-persistence failure marks the intent failed and does not return the grant. Unit tests cover insert-before-grant, exact expiry persistence and provider failure. The provider is still unconfigured in the module; this is a tested orchestration contract only.
