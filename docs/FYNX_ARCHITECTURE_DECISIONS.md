# FYNX 2.0 — Architecture Decisions
Status: Owner-approved Phase 2 starting baseline (DEC-041 and DEC-043); technical acceptance gates remain open.

## Repository boundary
Preserve old `greyhoundshop073-coder/FYNX` as reference. Do not build FYNX 2.0 inside it. New private repository: `greyhoundshop073-coder/FYNX-2.0`.

## Mobile stack
Blueprints disagree: React Native + Expo versus Flutter; old app is Kotlin/Jetpack Compose. Run a proof of concept with equivalent navigation, safe-area, font-scale, keyboard, responsive, media, chat/realtime, accessibility, UI/screenshot tests, build reliability and maintenance criteria. Do not choose based on popularity alone.

## Backend
Owner-approved Phase 2 starting baseline: NestJS 11.1.6 with the tested default Express adapter; PostgreSQL as durable source of truth; Redis for justified queue/cache/ephemeral or derived workloads; modular monolith plus separately deployed worker(s), not premature microservices. Do not claim Fastify/Drizzle was validated. Modules: identity/access, profiles/social, feed/content/media, messaging, marketplace/orders, wallet/ledger/payments, AI, notifications, trust/safety and admin/audit.

## Infrastructure responsibilities
- GitHub: source, review and CI.
- Railway: API and worker hosting/deployment.
- Neon: PostgreSQL.
- Cloudflare R2: object/media storage.
These are distinct roles.

## Reliability/security
PostgreSQL authoritative for durable state. Wallet uses append-only double-entry ledger, idempotency and server authority. Messages persist before broadcast and deduplicate. Media uses authorized uploads and size/type validation. Jobs retry idempotently. Use least privilege, server-side ownership checks, secret rotation, rate limits, audit logs, privacy-aware retention and observability. Region/locale/currency must be explicit. Add Redis or multi-region only for measured needs.

## Compliance architecture
- `docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md` is a governing register alongside security and engineering rules.
- Build consent/policy versioning, data inventory/deletion orchestration, age/region capability policy, UGC moderation, marketplace policy engine, payment/store-billing separation, vendor/SDK registry, AI governance, compliance evidence, support/complaints and incident response into the architecture.
- Separate Apple/Google digital-goods billing from external physical-goods payments; classify every SKU and storefront before enabling purchase.
- No live wallet, custody/escrow, payout or regulated financial capability without jurisdiction-specific legal review and written provider approval.
- No third-party SDK/provider is adopted without terms, data processing, security, privacy, retention, transfer and exit review.

## CI/release
PR checks: formatting, lint, type checks, unit/integration/security/build. UI/E2E and screenshot checks protect critical journeys. Artifacts must identify exact commits. Green compilation alone is not completion; real-device smoke tests are required.

## Open decisions
Mobile/backend framework, launch market/currency, payment provider/compliance, realtime and push providers, AI provider/data terms, deployment environments and secret ownership.


## Owner-approved Phase 2 starting baseline — 2026-12-10 (DEC-043)

The Project Owner approved the following starting architecture for Phase 2:
- Mobile: Expo + React Native + TypeScript; custom Expo development builds and React Native New Architecture. Flutter is not the selected production client.
- Backend: NestJS 11.1.6 using the default Express adapter actually exercised in the POC. Do not claim Fastify or Drizzle was validated.
- Data: PostgreSQL is the authoritative durable system of record.
- Redis: use for justified queue/cache/rate-limit/presence or other ephemeral/derived workloads; never make it the durable source of truth. Confirm the exact worker/queue pattern through Phase 2 acceptance tests.
- Topology: modular monolith with separately deployed worker process(es); avoid premature microservices.

This is the approved Phase 2 starting baseline, not a claim of completed technical validation. P1-005 remains PARTIAL and its remaining evidence gaps are Phase 2 gates. Verify native dependency compatibility, Android/iOS reproducible builds, API/contract tests, media lifecycle, migration/backup/restore, secrets, metrics/traces/alerts, security and performance before declaring the foundation complete. Existing legal, privacy, provider, store and financial restrictions remain unchanged.