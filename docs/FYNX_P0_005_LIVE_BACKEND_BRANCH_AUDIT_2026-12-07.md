# FYNX-P0-005 — Live Backend Branch Audit

**Date:** 2026-12-07  
**Workstream:** FYNX-P0-005 — Backend, Data and Infrastructure  
**Phase:** 0 — Product Discovery and Technical Validation  
**Branch reviewed:** `poc/task05-backend-security-reliability`  
**Scope:** Read-only audit of the existing isolated POC. No production implementation, deployment, credential, payment-provider or shared-branch changes were made.

## Executive result

The existing backend readiness report is stale in at least two important areas. The current source defines a complete ordered POC migration set (including messaging, ledger and marketplace) and the API invokes that set through `SessionService.onModuleInit()`. The server also already supports a configurable bind address through `POC_BIND_HOST`. These findings mean G-4 and the bind-address part of G-2 must not continue to be reported as wholly unimplemented.

This audit does **not** certify the code as passing: GitHub Actions run #40, latest attempt 3, is still red and has no executable step details or log URL exposed by the GitHub jobs endpoint.

## Verified source findings

### 1. Migration coverage — readiness report needs correction

Inspected `experiments/poc/backend/src/migrations.ts` (blob SHA `c7246c65a11fa00990489a2ba799c690c5c802ce`).

The exported `POC_MIGRATIONS` list includes these ordered migrations:

- `0001_session_store`
- `0002_session_rotation`
- `0003_authorization`
- `0004_payment_webhook`
- `0005_messaging_and_outbox`
- `0006_ledger_integrity`
- `0007_marketplace_catalogue`

The migration runner creates domain schemas, uses a migration ledger, serializes startup with a PostgreSQL advisory lock, applies each migration transactionally, and records applied IDs.

Inspected `experiments/poc/backend/src/session.service.ts`: its `onModuleInit()` calls `applyMigrations(this.database.pool)` when persistent POC mode is enabled. The API's `AppModule` provides `SessionService`, so the migration runner is part of the application lifecycle.

**Correction:** the old readiness statement that only the session store is covered and that messaging/ledger DDL exists only in test harnesses does not match the current source. G-4 should be re-verified against a clean database and the migration integration tests, then marked closed for POC only if those checks pass. The source inspection alone is not a substitute for that execution evidence.

### 2. Bind address — partially implemented already

Inspected `experiments/poc/backend/src/main.ts` (blob SHA `792cad8d6ae2c6a5147c9d0634ffc6f30e87a46f`).

The server binds to `process.env.POC_BIND_HOST ?? '127.0.0.1'`. This preserves loopback as the safe default while permitting an explicitly configured host for isolated container/device testing.

**Correction:** configurable host binding already exists. Do not change the default to `0.0.0.0` automatically. Any device-test exposure should be explicitly configured for the isolated POC environment. CORS configuration was not present in the inspected bootstrap file and needs a separate, narrowly scoped decision if a browser-based client requires it; native React Native networking is not governed by browser CORS.

### 3. Webhook hardening — schema groundwork exists, enforcement remains incomplete

Inspected `experiments/poc/backend/src/migrations.ts` and `experiments/poc/backend/src/payment-webhook.service.ts` (blob SHA `ac6ed3a1a4e0f370c2751b0d73f492c417bb1852`).

The migration defines `signed_at_ms`, `applied`, a reference-state table, and a durable webhook rejection table with fixed reason codes and payload hashes. However, the current `receive()` implementation verifies the raw-body HMAC, records accepted event IDs, detects conflicting duplicates, serializes by payment reference, and rejects stale sequence numbers; it does not yet parse/enforce a signed timestamp tolerance or persist rejected deliveries into the rejection table.

**Correction:** G-7 is not closed by the schema alone. Do not invent a timestamp header or sequence contract: that must match an approved provider contract. Keep real provider integration and all real-money behaviour out of this Phase 0 POC.

### 4. CI — still an external validation blocker

GitHub Actions run #40:
- Run ID: `47909453536`
- Workflow: `FYNX P0-005 backend validation`
- Branch: `poc/task05-backend-security-reliability`
- Head SHA: `f6a38890e7c4daf0981f725234a0011324dc0ab7`
- Latest attempt: 3
- Latest attempt started: `2026-12-07T20:46:06Z`
- Run conclusion: `failure`

The GitHub jobs endpoint reports both `backend` and `postgres-redis` as completed failures, with `steps: null` and `logs_url: null`. This proves the workflow did not provide test-step evidence. It does **not** prove that application tests failed, nor does the available job response establish the precise runner-initialization cause.

Run URL: https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47909453536

## Remaining work and acceptance evidence

1. Re-run the dedicated workflow after GitHub Actions can provision runners. Require both jobs to execute all configured steps and retain logs.
2. Run migration tests against a brand-new empty PostgreSQL database; assert all seven migration IDs are recorded, all four domain schemas/tables exist, a second boot is a no-op, and a deliberately failed migration rolls back without recording its ID.
3. Confirm the test harnesses no longer create schema objects that are absent from application migrations.
4. Update the main readiness report to align with the actual source and executed evidence; do not mark an item verified solely because a migration definition exists.
5. Keep G-7 open until an explicit signed timestamp/header contract is approved and rejection persistence is implemented and tested.
6. Keep bind host loopback by default. Test device reachability only with an explicit isolated POC host setting; decide CORS only if a browser client needs it.

## Change and verification record

- This audit file is documentation only.
- No application source, workflow, production configuration, shared POC branch, or main branch was changed.
- No tests are claimed as run in this audit.
- CI remains **RED / unverified** until GitHub Actions executes the test steps and returns logs.
