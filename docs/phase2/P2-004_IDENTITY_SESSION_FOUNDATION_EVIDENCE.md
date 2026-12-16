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
- PostgreSQL-backed failed-login throttling keyed by an HMAC pseudonym of the normalized email address: 8 failed attempts in a 15-minute window trigger a 2-minute cooldown; successful authentication clears the record. Expired records are pruned in bounded batches. The public error shape remains identical for ordinary and throttled failures.
- Sensitive identity lifecycle audit events recorded in the same transaction as the corresponding account/session write.
- Protected `GET /api/v1/identity/me` and `POST /api/v1/identity/logout` endpoints.

## Explicit limitations / security gates

- This is a foundation, not production-ready account onboarding. Email verification, password reset, MFA/passkeys, device/session management UI, adaptive throttling, abuse controls and account recovery remain separate reviewed work.
- No email/SMS provider, external identity provider or paid service was added.
- Access tokens are returned once to the client and stored in native builds through Expo SecureStore (OS-protected storage). The browser preview deliberately does not store tokens. Physical-device confirmation of the Android Keystore/iOS Keychain lifecycle remains part of P2-004 acceptance.
- The current bearer-session design is deliberately simple and revocable. Cookie/CSRF strategy and refresh-token rotation require a separate API/client contract review.
- Support/admin role provisioning is not exposed through registration or public endpoints; any privileged provisioning requires a separate controlled administrative workflow.
- The identity module now provides shared per-identifier failed-login throttling using PostgreSQL, not process-local counters. It is defence-in-depth only: source-IP/network rate limiting must still be configured at the trusted edge/API gateway before public launch. The API does not trust arbitrary forwarded-IP headers.
- Production must set a private, stable `IDENTITY_RATE_LIMIT_SECRET` of at least 32 UTF-8 bytes in the target backend environment. The 2.0 production deployment has not been created or configured here.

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


## Login abuse-control implementation update — 2026-12-12

The identity foundation now includes a PostgreSQL-backed failed-login limiter. The key is an
HMAC-SHA256 digest of the normalized email identifier using the server-only
`IDENTITY_RATE_LIMIT_SECRET`; raw email is not written to the throttle table. The default
policy is eight failed attempts in a 15-minute window followed by a two-minute cooldown.
A successful login deletes the corresponding throttle record in the same identity
transaction. Expired records are pruned in batches capped at 100 rows per login check.

The generic `UNAUTHENTICATED` response is retained for both ordinary failures and active
cooldowns, and a dummy scrypt verification still runs during cooldown to avoid making the
throttled path an account-existence oracle.

**Configuration gate:** production startup now rejects a missing or weak
`IDENTITY_RATE_LIMIT_SECRET`; development/test may use a clearly local-only fallback.
No production environment variable was read, written or deployed. No new provider or
Redis service was added.

**Remaining boundary:** this is per-identifier defence-in-depth, not a substitute for
trusted edge/network rate limiting, abuse monitoring, email verification, recovery,
MFA/passkeys or device/session management. A short identifier cooldown has residual
targeted-denial-of-service risk; the two-minute cap and generic response limit disclosure,
but public launch still requires a trusted source-IP limiter and abuse-response policy.
Exact-head CI/security review and device verification remain pending.


## P2-005 integration boundary update — 2026-12-12

The media restack in PR #44 consumes the current identity/session implementation from this
branch. The identity module now registers its bearer-session guard globally with NestJS
`APP_GUARD`; protected-by-default routing is shared by media and future domain modules.
Only explicit `@PublicRoute()` metadata bypasses authentication. At the time of the initial media integration, registration/login, health and the
P2-003 echo probe were explicit public routes while outbox inspection/media operations
required ordinary bearer authentication. The subsequent P2-008 least-privilege
correction removes HTTP outbox inspection and limits echo to NODE_ENV=test; see the
privileged-session boundary below. The identity failed-login limiter remains registered
alongside the global guard.


## Privileged-session boundary — 2026-12-12

The current identity foundation issues ordinary bearer sessions and public registration
always grants only `member`. Support/admin provisioning is not exposed, and the separate
short-lived privileged session, step-up authentication and audit requirements in
`docs/phase1/P1-001-PERSONA-AND-ROLE-MATRIX.md` are not yet implemented.

Accordingly, no HTTP operational outbox inspection route is exposed in the integrated
API until that privileged-session contract exists. The synthetic system echo probe is
available only in the isolated test runtime. This is a fail-closed limitation, not a
claim that privileged administration is complete.


## Session lifecycle acceptance coverage added — 2026-12-12

A dedicated PostgreSQL integration suite, `platform/apps/backend/test/integration/identity-session-lifecycle.test.ts`, now asserts:
- public registration cannot self-assign `admin` or caller-supplied permissions and always receives `member`;
- password and bearer session secrets are persisted only as digests;
- `GET /api/v1/identity/me` accepts a valid active session;
- a second login creates an independent session;
- logout revokes only the selected session while another session for the same account remains valid;
- the revoked session is rejected on the next protected request;
- missing, malformed and expired bearer sessions are rejected.

This is new acceptance coverage, not yet a pass. The integration job must execute the test against the exact PR head and its real PostgreSQL 17 service. It complements the existing login-throttling tests and mobile API/SecureStore tests; it does not claim email verification, recovery, MFA/passkeys, privileged sessions, physical-device acceptance or public-launch abuse controls are complete.


## Rebased exact-head CI result — 2026-12-12

Before the P2-001/P2-002 integration restack, the dedicated identity lifecycle tests
were executed on source head `bdc757014d681affd318bc3a7e6d360a8f0e0e0a` in workflow
[48975511355](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48975511355).
The backend validation job passed: 18 test suites and 132 tests passed, including
`identity-session-lifecycle.test.ts`.

That workflow was not fully green: the Android emulator job failed during x86_64 APK
Gradle dependency resolution because `org.jetbrains.kotlin:kotlin-gradle-plugin:2.2.0`
could not be resolved. It failed before emulator boot/install/launch; this is not
evidence of an application runtime crash. The standalone APK compile and iOS simulator
jobs were still in progress at the last check. This branch has now been restacked on
the P2-001/P2-002-integrated PR #52 head, so all tests/native jobs must rerun on the
new exact source SHA before acceptance.


## Real sign-in notification integration — 2026-12-12

P2-004 login now emits a typed `security.sign_in` notification event from the same
identity-owned transaction that persists the server session and successful-login audit
event. This is an outbox event, not a cross-module database write: notification record
creation remains owned by P2-007's notifications module and its consumer transaction.
A dedicated identity session lifecycle integration test verifies the session-scoped
outbox idempotency key, the exact privacy-minimized event payload, the notifications
consumer, and exactly one stored recipient-owned security notification after repeated
consumption. No push notification is claimed or enabled.

## Exact-head identity/mobile regression update — 2026-12-12

PR #61 source head bc2a4cac55c620a579eec6b030afb1aefae588dc, run [48984987799](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48984987799), passed all ten jobs. It validates the shared 401 invalidation path for identity and notification APIs, secure token-store clear success/failure, and mounted session consumer behavior. Its branch is stacked on the approved notification preferences/native centre chain.

PR #60 source head 019bf2eea0baddacb707f6f038b87bd48b12fb15, run [48984369940](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48984369940), passed all ten jobs, including PostgreSQL registration throttling across two independent application instances. This is keyed-email defence-in-depth; do not infer trusted IP/device throttling.

P2-004 remains PARTIAL: email verification, password/account recovery, MFA/passkeys, trusted privileged roles and step-up sessions, physical device identity/trust metadata, physical secure-storage validation and independent security review remain open. The active-session listing and remote-revocation UI/API are now implemented in the 2026-12-16 slice below; production secret readiness is not proven by test fixtures.

## Registration abuse-control addition — 2026-12-13

The combined candidate adds the PostgreSQL-backed registration attempt limiter from the P2-008 branch to the existing P2-004 identity service. It allows five normalized-email attempts in a 60-minute window before a 30-minute cooldown. Identifiers are HMAC-pseudonymized with the configured server-side rate-limit secret; raw email addresses and forwarded-IP headers are not stored in this limiter. Expired attempt records are pruned in bounded batches and have a 24-hour expiry.

The limiter runs inside the identity-owned transaction and shares state across API instances. The integration test exercises two independent application instances against the same test database. This is keyed-account abuse defence, not proof of trusted proxy/client-IP throttling, device reputation, or bot mitigation. Production secret provisioning and trusted proxy semantics remain owner/operations gates.


## Owner-scoped active-session management — 2026-12-16

The integrated P2-004 identity service now exposes authenticated active-session management:
- `GET /api/v1/identity/sessions` lists only the authenticated account's unrevoked, unexpired sessions and marks the current bearer session. The response contains only opaque session ID, creation time, expiry and current-session flag; it does not expose bearer tokens, IP addresses, user-agent strings or device fingerprints.
- `DELETE /api/v1/identity/sessions/:sessionId` revokes another active session only when it belongs to the same account. The current authorizing session is explicitly excluded from remote revocation. A successful revocation writes an identity-owned audit event.
- The signed-in Me screen exposes an Active sessions panel with the current session distinguished from other sessions and a revoke action for other sessions. Bearer credentials remain in the existing OS-protected token store and are never placed in component state or URLs.

Regression coverage was added to the PostgreSQL integration suite for owner-only listing, foreign-account isolation, refusal to revoke the current session, successful remote revocation, invalid identifiers and continued validity of the authorizing session. Mobile API tests cover the response contract, authenticated header, DELETE method and local rejection of malformed session IDs.

This closes the basic session-listing and remote-revocation UI/API slice only. It does not identify physical devices, verify secure storage on the Project Owner's OPPO A5, or replace MFA/passkeys, email verification, account recovery, privileged step-up sessions, production secret/proxy controls or an independent security review. P2-004 remains PARTIAL until those gates are accepted.


## Exact integrated-candidate verification — 2026-12-16

The owner-scoped active-session implementation is present on PR #75 source HEAD `b2bc7b9b5394c8723e0dd2ab5ad5e9130fb9fcb0`. Workflow [run #906](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49701211759) completed all 14 required jobs successfully on that exact source HEAD. The run passed repository secret-history scanning, dependency/SBOM audit, governance, P2-002/P2-003 foundation checks, mobile/backend health round trip, 59-screen and Home/Discover previews, Expo native generation, standalone Android APK compilation, Android emulator install/launch, iOS simulator build/launch, visual evidence publication and required-result summary.

This verifies the current automated identity regression suite as part of the integrated candidate; it does not close the remaining identity gates listed above. PR #75 remains a draft review candidate and has not been merged into `appjet` or `main`.

## Latest integrated-candidate exact-head verification — 2026-12-16

PR #75 source HEAD `311fa2ad2c3b04ca362df8a48f8fb1c038a4e407` passed [workflow run #49759592622](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49759592622), with all **14/14 mandatory jobs passing**. This run includes the backend PostgreSQL identity regression suite and mobile API/session contract tests as part of the full P2 candidate workflow, plus Android emulator and iOS simulator validation. The source commit is documentation-only after the previously validated session-management implementation; this run confirms the latest candidate still passes the integrated suite.

Artifacts for the exact workflow were present and unexpired at inspection, including Android preview APK/manifest/emulator launch evidence, iOS simulator app/launch evidence, Home/Discover shell preview and supply-chain SBOMs.

This is candidate CI evidence only. It does not close email verification, account/password recovery, MFA/passkeys, trusted privileged roles and step-up sessions, physical device identity/trust metadata, physical secure-storage verification, production secret/proxy controls or independent identity security review. P2-004 remains PARTIAL; PR #75 remains draft and unmerged.


## Current AppJet baseline and session-contract update — 2026-12-16

The current appjet identity service returns session records with: id, user-supplied deviceLabel (nullable), createdAt, lastSeenAt, expiresAt and current. The mobile API validator and signed-in Me screen are aligned to this current response shape. The UI displays the device label and last-active time, never a bearer token or device fingerprint. The server rejects revocation of the currently authorizing session with HTTP 409; foreign-account session IDs return 404; malformed IDs return 422. The session-list integration test asserts only the approved metadata fields and verifies that credentials, IP addresses, user-agent strings and fingerprints are absent.

This is a verified P2-004 sub-slice, not full identity acceptance. Email verification delivery, account recovery, MFA/passkeys, device security review, physical-device acceptance and independent security review remain open. No email-sending provider is connected or activated.
