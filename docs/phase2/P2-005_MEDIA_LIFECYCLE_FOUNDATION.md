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

## Exact-head signed-access/deletion regression update — 2026-12-12

PR #63 source head a6845b97c4607d9d3c5fce6db012d7706c8bf6f4, run [48985797373](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48985797373), passed all ten workflow jobs. The media unit suite uses a fake provider to verify ready-state signed downloads, owner isolation, HTTPS/expiry checks, delete-pending/deleted transitions, provider failure/retry and idempotency.

**Acceptance remains PARTIAL/BLOCKED.** No provider is selected or activated. The Neon test bucket contains seven pre-existing objects and was not used for synthetic tests. No actual object bytes were uploaded/downloaded/deleted. Metadata checksum agreement proves integrity against the supplied digest, not MIME sniffing, malware scanning or content safety. A valid completion remains uploaded; there is no approved content processor or worker transition to processing / ready / rejected, so signed downloads remain unavailable. Real adapter, private bucket policy, scanner/processor, retry/cancel worker, retention and orphan cleanup remain NOT RUN.

## Server-side media inspection pipeline contract — 2026-12-13

The combined candidate carries forward the media processing branch's explicit server-side MediaContentInspector port and worker consumer. After upload metadata and checksum verification, the service records the inspection request transactionally through the outbox; the worker opens a private server-side object stream and delegates actual byte inspection to the configured inspector. Only a trusted inspector may report a clean result with detected content type, byte size and SHA-256; rejected results fail closed.

**No real provider or scanner has been activated.** Both the storage provider and content inspector remain unconfigured/null in the module, so uploads remain unavailable by default. Fake inspector/provider unit tests exercise the contract but do not prove malware scanning, actual private bucket access, signed transfer, byte-level deletion, retry processing or retention cleanup. Existing Neon objects were not read or modified.

## P2 completion batch status update — 2026-12-16

Backend implementation batch on `appjet` (PR #75 draft line), including the composition-root `AlertNotifier` startup fix at code commit `8c875d7`, was verified locally with `npm run typecheck && npm run build && npm test -- --runInBand` (25 suites, 174 tests including PostgreSQL integration). GitHub Actions run `49829269125` passed the exact-code-commit backend, live mobile round-trip and secret-scan jobs. See [P2_COMPLETION_BACKEND_REMEDIATION_2026-12-16.md](P2_COMPLETION_BACKEND_REMEDIATION_2026-12-16.md) for file-by-file scope, tests and gates. State remains PARTIAL/HOLD: provider, account-owner, trusted-proxy and live recovery/drill gates are not waived. No deploy, no merge, no P3 work.
