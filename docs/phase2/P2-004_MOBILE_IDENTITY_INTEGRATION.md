# P2-004 — Native mobile identity/session integration

**Phase:** 2 — Core Platform Foundation  
**Task:** FYNX-P2-004 — Identity, session and authorization foundation  
**Implementation branch:** `project-lead/p2-004-identity-after-p2-003`

## Delivered in this extension

- Adds Expo SecureStore `~58.0.4` as the native OS-protected access-token store.
- Stores only the opaque bearer token using one versioned key in iOS Keychain / Android Keystore-backed storage; never in AsyncStorage, browser localStorage, URLs, logs or analytics.
- Adds a typed client for the existing `POST /identity/register`, `POST /identity/login`, `GET /identity/me` and `POST /identity/logout` endpoints.
- Validates the shared `{ data, meta }` response envelope and API version, validates user/session shapes and refuses malformed tokens.
- Enforces the configured request deadline through response-body consumption; a stalled body is aborted and reported as `TIMEOUT`.
- Restores an existing session by reading the secure token and checking it with the backend; removes expired/revoked tokens.
- Adds sign-in, account creation and sign-out flows to the existing Me tab without introducing another navigation tab.
- Does not enable token storage or sign-in in the browser preview. The browser preview explicitly explains that secure sign-in requires the installed native app.
- Clears local secure storage on sign-out even when the remote revocation request cannot be confirmed, and reports that distinction to the user.

## Regression coverage added

- API contract tests for registration, login, authenticated identity lookup and logout.
- Tests reject wrong API versions, malformed session grants and unsafe error-message leakage.
- SecureStore adapter tests prove reads/writes/deletes are routed only through Expo SecureStore and malformed tokens are refused.

## Remaining identity security gates

This completes the native client wiring foundation, not production-ready onboarding. Email verification, password recovery, MFA/passkeys, adaptive rate-limits/abuse controls, device/session management and end-to-end runtime verification on a physical Android device remain open. No production identity provider, SMS/email provider, paid service or real customer account was used.
