# P2 completion backend remediation — 2026-12-16

Branch: `appjet` (PR #75 candidate line continued on `appjet`; no merge, no deploy, no P3 feature work).
Scope: grouped P2 backend implementation across P2-004, P2-005, P2-007, P2-008, P2-003 and P2-006.
Status: **IMPLEMENTED / UNIT-VERIFIED locally; P2 remains PARTIAL/HOLD because provider, account-owner and environment acceptance gates are external.**

## Delivered code (this batch)

### P2-004 — identity, credentials and sessions
- `identity.service.ts`, `identity.controller.ts`, `identity.policy.ts`, `credentials.ts`, `identity-email-delivery.ts`: email-verification and account-recovery action-token interfaces, recovery/verification flows and a fail-closed delivery boundary (no real email provider configured or claimed).
- Session listing/revocation/rotation/logout expanded, session guard checks live session state, audit events emitted, recovery/MFA/passkey foundations gated behind unavailable-provider checks.
- `identity-action-rate-limiter.ts`, `identity-login-attempt-limiter.ts`: action and login abuse throttles with pseudonymized identifiers.
- Migration `0011_identity_lifecycle.sql` (verification/recovery/MFA foundation tables).

### P2-008 — API security, authorization and privacy
- `api-security.middleware.ts`, `app.factory.ts`, `env.ts`: explicit body-size limit, security headers, exact-origin CORS behavior and safe defaults; trusted proxy/HSTS remain opt-in and unverified.
- `roles.decorator.ts`: role-assignment protection foundation; privileged step-up remains gated pending an approved privileged-session contract.
- `account-deletion.service.ts` / `.controller.ts`: authenticated user-scoped deletion request (14-day scheduled date), idempotent existing-request return, cancel, status and audit events.
- Unit tests: `api-security.test.ts`, `account-deletion.test.ts`.

### P2-005 — media lifecycle (provider fail-closed)
- `media-lifecycle.service.ts`, `media.controller.ts`, `media.module.ts`, migration `0012_media_lifecycle_and_device_tokens.sql`: upload-intent ownership, signed-grant expiry, checksum verification, lifecycle transition/retry/cancel/delete/retention interfaces and orphan cleanup boundary.
- Publication/upload remains fail-closed; no real storage provider, scanner or processor is activated or claimed.

### P2-007 — notifications and deep links
- `notification-device-tokens.policy.ts` / `.service.ts` / `.controller.ts`: device-token register/refresh/revoke lifecycle with hashed token storage and ownership checks.
- `notification-deep-links.ts`: allowlisted internal deep-link validation and destination authorization; external/unknown targets rejected.
- Push dispatch remains disabled pending verified Firebase/APNs ownership and credentials.
- Unit tests: `notification-device-tokens.test.ts`, `notification-deep-links.test.ts`.

### P2-003 / P2-006 — operations and observability
- `alerting.ts`: `AlertNotifier` + `LoggingAlertSink` with outbox dead-letter/failure/lease and server-error-rate alerts; counter-only attributes, no payloads/user ids/secrets. External paging sink is an interface only and stays disabled until an approved channel is configured.
- `migrations.test.ts`: verifies contiguous zero-padded migration numbering, uniqueness and non-destructive additive migration invariants (including migration 0012).
- Migration `0012`: retention column + `notification_device_tokens` + `identity_deletion_requests`.
- `alerting.test.ts`, `migrations.test.ts` added; table-ownership boundary updated for the new tables.

## Verification run

Command: `cd platform/apps/backend && npm run typecheck && npm run test:unit`
Result: **PASS** — TypeScript typecheck clean; 22 unit suites, 140 tests passed (0 failed).
Exact code revision at run: workspace revision 46 (HEAD `40eba10`; all test/code edits included). CI on the final exact commit is not claimed from this workspace; Project Lead must read the latest workflow run for the resulting head.

## Remaining gates (not waived, not simulated)
1. **P2-004**: real email provider credentials/delivery, verified MFA/passkey provider, privileged step-up/admin role contract, session-management mobile UI, secure-storage device validation, independent security review.
2. **P2-005**: approved real storage provider + bucket/private policy + content inspector/scanner; real object-byte upload/download/delete and worker retention/orphan E2E not run.
3. **P2-007**: verified Firebase FCM/APNs ownership and credentials; push dispatch and receipt cleanup disabled; quiet-hours scheduler and native notification-centre UX remain open.
4. **P2-008**: trusted Railway proxy/TLS/client-IP semantics unverified (HSTS/forwarded-IP trust disabled); production CORS origins/secrets not configured; privileged support/admin sessions; full cross-store deletion/export (objects, backups, logs) and independent threat-model review open.
5. **P2-003/P2-006**: real PostgreSQL/Redis CI integration suite on exact head, sustained-load/SLO baselines, approved isolated restore/rollback/incident drill, durable centralized metrics/alerts, distributed traces and measured RPO/RTO remain NOT RUN / owner-gated.
6. **Repository/hosting**: no deployment, no paid resources, no legacy FYNX or production data touched, PR kept draft/unmerged, P3 not started.
