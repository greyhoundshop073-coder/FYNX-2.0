# Phase 0 exact-head backend acceptance scope

This is an execution checklist for the isolated integration candidate. It is not a test-pass statement. CI results must be linked against the commit that actually ran each suite.

## Backend unit and contract gates
- Typecheck and complete unit suite (`npm run test:unit`).
- Security suite (`npm run test:security`).
- Domain contract and shared Expo/Flutter fixture parity suites.

## PostgreSQL / Redis gates
- Transactional persistence and idempotency.
- Durable messaging/outbox and HTTP messaging API.
- Acting identity, shop-role authorization, and private-resource authorization/revocation.
- Marketplace catalogue/product-context chat.
- Outbox retry/crash recovery and durable session persistence/rotation/expiry/reuse detection.
- Redis-backed distributed rate limiting.
- TASK-03 profile persistence; TASK-04 media metadata and TASK-05/07 social API contracts.
- Signed synthetic payment webhook; migration upgrade/idempotency/rollback/constraints; double-entry ledger; queue retry/worker recovery.

## Acceptance rule
A suite is complete only when the named CI step ran and passed on the exact candidate SHA. Missing, skipped, queued, or cancelled steps are not passes. All data and payment scenarios remain synthetic; this does not authorize live payment or production operations.
