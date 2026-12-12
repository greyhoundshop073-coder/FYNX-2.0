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
- No notification record/event producer, device-token registration, FCM delivery, quiet-hours scheduler or delivery worker is implemented.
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
