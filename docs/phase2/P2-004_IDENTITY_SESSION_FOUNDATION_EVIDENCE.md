# FYNX-P2-004 — Identity, session and authorization foundation

**Phase:** 2 — Core Platform Foundation  
**Task:** FYNX-P2-004  
**Implementation branch:** `project-lead/p2-004-identity-foundation`  
**Starting base:** `appjet` at `b8388fc761b34599f588c1027c7977299dfa1320`  
**Status:** IMPLEMENTED IN BRANCH — CI AND SECURITY REVIEW PENDING

## Scope delivered

- PostgreSQL-backed identity accounts with normalized unique email addresses.
- Password hashing using Node.js scrypt with per-password random salt and constant-time digest comparison.
- Opaque random bearer sessions; only SHA-256 token digests are persisted.
- Server-side session expiry and revocation; each protected request resolves the token against PostgreSQL.
- Registration always creates the least-privileged `member` role. The public API accepts no role, permission or account-status field, preventing self-assignment of elevated access.
- Generic login failure response to avoid disclosing whether an email address exists.
- Sensitive identity lifecycle audit events recorded in the same transaction as the corresponding account/session write.
- Protected `GET /api/v1/identity/me` and `POST /api/v1/identity/logout` endpoints.

## Explicit limitations / security gates

- This is a foundation, not production-ready account onboarding. Email verification, password reset, MFA/passkeys, device/session management UI, adaptive throttling, abuse controls and account recovery remain separate reviewed work.
- No email/SMS provider, external identity provider or paid service was added.
- Access tokens are returned once to the client and are not stored in plaintext. Client storage must use platform-protected secure storage before mobile login is enabled.
- The current bearer-session design is deliberately simple and revocable. Cookie/CSRF strategy and refresh-token rotation require a separate API/client contract review.
- Support/admin role provisioning is not exposed through registration or public endpoints; any privileged provisioning requires a separate controlled administrative workflow.
- Rate limiting must be enforced at the edge/API gateway before public launch.

## Verification required

Exact-head backend CI evidence:
- PR head: `4afc642db346959b373f58c19934259c910f3ea9`.
- Workflow run: `48732251981`.
- Backend strict TypeScript typecheck: SUCCESS.
- Backend production TypeScript build: SUCCESS.
- Backend unit + PostgreSQL integration tests: **5 suites passed, 53 tests passed**. Coverage includes duplicate registration, successful/failed login, expiry, revocation, role escalation rejection and password/token digest storage.
- Mobile-to-backend live health round trip: SUCCESS.
- Governance validation and 59-screen preview: SUCCESS.

The overall workflow is not yet green: Android native build/emulator checks remain in progress, and the iOS simulator job exposed an unrelated workflow target-selection defect (the workflow selected a CocoaPods `boost` scheme instead of the FYNX app scheme). That CI correction is being handled in the separate P2-001 PR #26. Do not treat P2-004 as accepted until the full exact-head workflow and security review pass.

Remaining security review must also verify no token/password leakage in logs or response envelopes, plus abuse/rate-limit controls, email verification, account recovery and secure client token storage before any public launch.

No production database, provider credentials, paid infrastructure or live financial feature was touched. Do not merge to `main`.
