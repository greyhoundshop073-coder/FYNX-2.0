# FYNX-P2-004 — Identity, session and authorization foundation

**Phase:** 2 — Core Platform Foundation  
**Task:** FYNX-P2-004  
**Implementation branch:** `project-lead/p2-004-identity-after-p2-003`  
**Starting base:** canonical P2-003 worker/lease foundation (PR #28), stacked on the P2-000/P2-001 governance baseline (PR #26).  
**Status:** IMPLEMENTED IN BRANCH — exact-head CI and security review pending  
**Exact-head evidence:** Current commit and workflow status are tracked in draft PR #35; this document deliberately avoids pinning a SHA/run number that changes during a dependency restack.

## Scope delivered

- PostgreSQL-backed identity accounts with normalized unique email addresses.
- Password hashing using Node.js scrypt with per-password random salt and constant-time digest comparison.
- Opaque random bearer sessions; only SHA-256 token digests are persisted.
- Server-side session expiry and revocation; each protected request resolves the token against PostgreSQL.
- Registration always creates the least-privileged `member` role. The public API accepts no role, permission or account-status field, preventing self-assignment of elevated access.
- Generic login failure response and a process-local dummy scrypt digest so unknown email addresses still incur password-verification work, reducing account-enumeration timing differences.
- Sensitive identity lifecycle audit events recorded in the same transaction as the corresponding account/session write.
- Protected `GET /api/v1/identity/me` and `POST /api/v1/identity/logout` endpoints.

## Explicit limitations / security gates

- This is a foundation, not production-ready account onboarding. Email verification, password reset, MFA/passkeys, device/session management UI, adaptive throttling, abuse controls and account recovery remain separate reviewed work.
- No email/SMS provider, external identity provider or paid service was added.
- Access tokens are returned once to the client and stored in native builds through Expo SecureStore (OS-protected storage). The browser preview deliberately does not store tokens. Physical-device confirmation of the Android Keystore/iOS Keychain lifecycle remains part of P2-004 acceptance.
- The current bearer-session design is deliberately simple and revocable. Cookie/CSRF strategy and refresh-token rotation require a separate API/client contract review.
- Support/admin role provisioning is not exposed through registration or public endpoints; any privileged provisioning requires a separate controlled administrative workflow.
- Rate limiting must be enforced at the edge/API gateway before public launch.

## Latest implementation hardening

The combined client branch also keeps its configured request timeout active through complete response-body consumption. A server that returns headers but stalls the body is aborted and reported as `TIMEOUT`; the regression is covered in `platform/apps/mobile/test/identity.test.ts`. This prevents a response-body stall from bypassing the client deadline.

## Verification required

Historical backend-only verification on early feature head `4afc642db346959b373f58c19934259c910f3ea9` (run `48732251981`) recorded strict TypeScript typecheck, production build and 5 backend unit/PostgreSQL integration suites (53 tests) passing. That run predates the mobile SecureStore integration and is not evidence for the latest combined branch.

The latest exact-head checks must re-run:
- mobile and backend TypeScript checks;
- mobile API/SecureStore unit tests;
- backend unit and PostgreSQL integration tests;
- Android standalone APK and emulator launch;
- iOS application scheme build, install and launch;
- live mobile-to-backend round trip and governance/screen preview checks.

PR #26 corrected the prior CI target-selection defect (iOS previously selected the CocoaPods `boost` scheme instead of FYNX) and Android platform-tools PATH. Do not treat P2-004 as accepted until all exact-head checks pass and a physical Android device confirms the native secure-storage/session lifecycle.

Remaining security review includes rate-limit/abuse controls, email verification, password recovery, MFA/passkeys, device/session management, password/token leakage checks and secure account recovery before public launch. The dummy scrypt digest narrows the login timing difference but is not a substitute for adaptive throttling or abuse detection.

No production database, provider credentials, paid infrastructure or live financial feature was touched. Do not merge to `main`.
