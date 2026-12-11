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

Run backend strict typecheck, unit tests and PostgreSQL integration tests on the exact PR head. Add integration coverage for duplicate registration, successful/failed login, expiry, revocation, role escalation rejection, and cross-user session access. Security review must verify no token/password leakage in logs or response envelopes.

No production database, provider credentials, paid infrastructure or live financial feature was touched. Do not merge to `main`.
