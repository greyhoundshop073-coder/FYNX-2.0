# FYNX-P2-007 — Shared platform services evidence

**Phase:** 2 — Core Platform Foundation  
**Task:** FYNX-P2-007  
**Status:** PARTIAL — shared contracts, cursor pagination, feature flags, a disabled notification provider boundary and server-owned notification preferences/quiet-hours foundations are implemented; in-app event generation, FCM delivery and product integration remain open.  
**Implementation PR:** #48 (draft)

## Delivered in this foundation slice

- **API contract:** the versioned success/error envelope types now live in a platform-owned contracts module and are consumed by the existing response interceptor. The current v1 wire shape is preserved.
- **Pagination:** common bounded page-size parsing (default 20, maximum 100), opaque base64url cursor validation, and limit-plus-one page result helpers. Invalid limits/cursors return the stable validation error contract. Callers must use deterministic, unique ordering keys.
- **Platform events:** typed event topics and payload contracts with event ID, schema version, occurrence timestamp and optional correlation ID. This is a compile-time contract; existing PostgreSQL outbox remains the durable delivery mechanism.
- **Feature flags:** an explicit allow-list for future social, Marketplace, messaging, AI, notifications and localization features. No flags are enabled by default. Unsupported flags (including wallet/payment/escrow) fail configuration validation. This is process configuration, not remote configuration or per-user targeting.
- **Notifications:** a provider port and service boundary. The default adapter returns `disabled / provider_not_configured`; it never claims that a push was sent. The existing Firebase FCM integration is the intended reuse candidate, but the FCM project/configuration/permissions have not yet been verified for this new backend, so no SDK or credentials are activated.

## Deliberate boundaries

- No second push provider, queue, analytics service, search vendor, remote-config product or paid resource.
- Authenticated preference API stores per-user categories and IANA timezone quiet-hours schedules. Security/account/financial categories are locked. Push grants/opt-ins return SERVICE_UNAVAILABLE while FCM is unverified; withdrawal is auditable and clears stored push choices.
- In-app notification record/event consumption and the notifications-owned outbox handler are implemented in the P2-007 follow-on batch below. Device-token registration, FCM delivery and quiet-hours scheduling remain unimplemented.
- No product feature is enabled by the feature flag registry merely by being listed.
- Wallet, custody, payments, transfers and payouts remain outside this flag registry and Phase 2 implementation.

## Tests and acceptance

Unit tests cover API contracts, cursor bounds, default-off flags, typed events, disabled push dispatch and strict preference policy. Six PostgreSQL integration scenarios cover unauthenticated access, per-user defaults/persistence, locked categories, timezone validation, fail-closed push opt-in and consent withdrawal. Exact-head CI and migration execution are pending.

## Remaining P2-007 acceptance

1. Integrate deterministic cursor pagination into actual list endpoints with permission-aware filters and stable ordering.
2. Verify the existing Firebase FCM project/configuration and owner permissions; then implement device-token lifecycle and connect consent-aware filtering to durable outbox delivery. Current FCM provider remains disabled.
3. Add notification deduplication, retry/backoff, invalid-token cleanup and delivery receipts without duplicate provider services.
4. Connect universal search and deep links to the canonical navigation/permission registry.
5. Add consent-aware analytics/event governance and remote configuration only after an approved reuse/provider decision.
6. Verify offline/retry behavior and cross-module API/event contract compatibility.

No production infrastructure, Firebase configuration, customer data or payment provider was modified.


## Notification preferences foundation — 2026-12-12

A notifications domain module exposes authenticated GET/PATCH preference routes. Migration `0008_notification_preferences.sql` persists per-user category choices, IANA-time-zone quiet-hours schedules and append-only push-consent grant/withdrawal events. Security, account and financial notifications cannot be muted. Push grant/opt-in is blocked while the existing FCM provider is unverified; withdrawal is recorded and disables all stored push-enabled category choices.

This does not yet create in-app notification records, filter at event creation, schedule quiet hours, register device tokens, deliver via FCM, process invalid tokens or create delivery receipts. P2-007 and NTF-001/002/003 remain PARTIAL. Exact-head CI and migration execution evidence are pending.


## Evidence integrity note — 2026-12-12

The six NTF-002 integration cases are assertions in `platform/apps/backend/test/integration/platform.test.ts`; they are not yet counted as passing until the final commit's workflow is green. Migration `0008_notification_preferences.sql` is committed but must be verified by the integration migration job. This evidence remains PARTIAL pending exact-head CI.


## In-app notification records and outbox consumption — 2026-12-12

**Implementation branch:** `project-lead/p2-007-in-app-notification-records`.  
**Status:** PARTIAL — authenticated in-app list/read APIs, recipient ownership, stable cursor pagination, fixed event/type contracts, event-time preference filtering and idempotent outbox consumption are implemented in this batch. Exact-head CI and migration execution evidence are required before these assertions are marked verified.

### Delivered foundation slice
- Migration `0009_notification_records.sql` creates recipient-owned notification records and notification outbox-consumer receipts.
- The server owns a fixed notification type → category/target mapping. Event payloads contain identifiers and an opaque dedupe key only; no message body, price, sensitive financial detail or user-authored notification text is stored.
- The worker consumes `notifications.record.requested` using the notifications module's own PostgreSQL transaction owner. Event receipts make retry/re-delivery idempotent; a recipient+hashed semantic dedupe key prevents duplicate records when different outbox events represent the same action.
- In-app category preferences are evaluated at event processing time; muted categories are recorded as suppressed and do not create an in-app record. Missing/deleted recipients are also suppressed.
- Authenticated `GET /api/v1/notifications?limit=&cursor=` returns only the caller's records, server unread count, actor reference, typed target reference, read state and opaque cursor.
- Authenticated `POST /api/v1/notifications/read` and `POST /api/v1/notifications/read-all` update only records owned by the caller. Read operations are idempotent.
- Cursor ordering is stable on `(created_at DESC, id DESC)`, with full PostgreSQL timestamp precision carried inside the opaque cursor.

### Verification added
- Unit policy tests cover fixed type mapping, rejection of user-authored copy/routing overrides, identity/value validation and bounded unique read-ID input.
- PostgreSQL integration tests exercise unauthenticated denial, outbox-to-notification delivery, recipient isolation, mark-read, read-all, event-time preference suppression, semantic deduplication, stable pagination and malformed read requests.
- Table-ownership tests require notification records and receipts to be accessed only by the notifications module.
- Exact-head backend, migration, worker and full CI results remain pending; no test is claimed passed solely because assertions were committed.

### Remaining NTF acceptance
- NTF-001 native notification-centre screen, badge refresh/resume/offline states and full native UX remain for the product-domain phase.
- NTF-003 route registry/deep-link resolution, authentication-interrupted continuation, target authorization/missing/gated fallbacks, cold/warm push taps and back-stack restoration remain open.
- Device-token register/refresh/revoke, push dispatch, retry/backoff, invalid-token cleanup and provider delivery receipts remain blocked pending verification of the existing Firebase project/configuration/permissions, Android and APNs credentials and environment separation. The provider remains disabled; no push success is represented.
- Quiet-hours scheduling, push permission lifecycle, analytics/event governance and universal-search integration remain open.
- No new provider, SDK, queue, paid service, production resource or live financial capability was introduced.


## First real domain producer — successful identity sign-in — 2026-12-12

The identity login transaction now emits `notifications.record.requested` with the
fixed type `security.sign_in` whenever a new authenticated session is created.
The outbox event is committed atomically with the identity session, last-login update
and successful-login audit event. The payload is limited to recipient/actor/account
references and a session-scoped opaque deduplication key; it excludes email, raw
session token, password, IP address, device fingerprint and other sensitive context.
The notifications module consumes the event through its own transaction and persists
one recipient-owned in-app security notification. Repeat consumption is covered by
the event-receipt and semantic dedupe assertions. The security category stays locked;
push remains disabled pending verification of existing Firebase FCM setup/permissions.
This advances the actual producer integration for NTF-001/NTF-002, but does not close
the notification-centre UX, NTF-003 deep links or device-token/FCM delivery gates.

## Exact-head notification integration verification — 2026-12-12

PR #59 source head 5990b6e341c1d8b7a0ea43bd761762bc9e6b4a8c, run [48984471641](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48984471641), passed all ten jobs. Its ancestry includes the native notification-centre work (#55), recipient-owned in-app records and sign-in producer (#52/#54), then adds ME-021 notification preferences: server contract, category controls, locked mandatory categories, save rollback and explicit quiet-hours settings. PR #61 descendant run [48984987799](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48984987799) also passed all ten jobs and validates shared 401 session invalidation for notification requests.

These passes confirm automated integration tests and native CI launch, not every NTF acceptance case. Quiet-hours schedules are persisted/displayed but are not enforced by a scheduler. FCM and device-token registration remain disabled; no Firebase server credential, Android app identity, APNs configuration or project-owner permissions have been verified. NTF-003 target deep links/back-stack, cold/warm push taps, offline/resume badge behavior, device token lifecycle, invalid-token cleanup and delivery receipts remain NOT RUN/BLOCKED. P2-007 remains PARTIAL.

## P2 completion batch status update — 2026-12-16

Backend implementation batch on `appjet` (PR #75 draft line), including the composition-root `AlertNotifier` startup fix at code commit `8c875d7`, was verified locally with `npm run typecheck && npm run build && npm test -- --runInBand` (25 suites, 174 tests including PostgreSQL integration). GitHub Actions run `49829269125` passed the exact-code-commit backend, live mobile round-trip and secret-scan jobs. See [P2_COMPLETION_BACKEND_REMEDIATION_2026-12-16.md](P2_COMPLETION_BACKEND_REMEDIATION_2026-12-16.md) for file-by-file scope, tests and gates. State remains PARTIAL/HOLD: provider, account-owner, trusted-proxy and live recovery/drill gates are not waived. No deploy, no merge, no P3 work.
