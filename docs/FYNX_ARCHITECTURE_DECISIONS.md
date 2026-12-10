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

## Reuse-first infrastructure and existing FYNX capability — controlling amendment (DEC-045)

The Owner's 2026-12-10 clarification constrains this architecture. The stack above defines logical application responsibilities; it does **not** authorize duplicating providers, creating new paid resources or replacing usable old FYNX infrastructure.

### Existing old-app evidence reviewed

The old repository `greyhoundshop073-coder/FYNX` contains:
- A Node.js backend using Express and the `pg` PostgreSQL client.
- A shared PostgreSQL connection pool and a PostgreSQL-backed background-job queue/table (`fynx_background_jobs`); the worker/job capability therefore already exists in the old backend.
- A Google Gemini provider implementation.
- Firebase Cloud Messaging (FCM) server integration.
- A media adapter that can read PostgreSQL, Neon Object Storage and Cloudflare R2 objects by provider marker. Its rollout document says PostgreSQL is the default, Neon Object Storage was enabled on named Neon branches but had no bucket in the recorded 2026-11-08 snapshot, and Cloudflare R2 is an optional later provider.
- A documented Railway primary-host direction and Render fallback direction. Do not operate both as active production writers/duplicate hosts.

The Owner confirms existing Cloudflare, Railway, Neon, PostgreSQL, Google Gemini and Firebase FCM resources. Repository evidence describes integrations/configuration; it does not by itself prove current account billing, live health, credentials or active production traffic. Verify those before migration or activation.

### Provider overlap and reuse rules

| Responsibility | Existing resource/capability | Phase 2 rule |
|---|---|---|
| Hosting | Railway (existing); Render is documented as fallback | Reuse Railway where suitable. Do not add another host or activate Render as a second live backend without explicit migration approval. |
| Durable database | PostgreSQL through existing Neon | Treat PostgreSQL as the database engine and Neon as its managed service. Reuse the existing Neon project/appropriate branch; do not add a second PostgreSQL provider/database by default. |
| Object/media storage | Owner has Cloudflare; old adapter supports R2; old docs also describe Neon Object Storage | Choose one existing suitable active object store. Do not operate Cloudflare R2 and Neon Object Storage as duplicate active stores. Keep PostgreSQL BYTEA compatibility where required. |
| AI | Existing Gemini integration | Reuse Gemini. Do not add a second model provider unless a documented capability, resilience or cost case is approved. |
| Push notifications | Existing Firebase FCM integration | Reuse FCM. Do not add another push provider for the same delivery role without an approved gap. |
| Background jobs | Existing PostgreSQL-backed job queue/worker code | Reuse/adapt and test it first. A separate worker process may run on existing Railway capacity; it does not imply another hosting vendor. |
| Backend framework | Existing Node.js/Express backend; approved target direction names NestJS with Express adapter | Assess incremental NestJS integration/adaptation and reuse of existing modules/contracts/data. Do not assume a wholesale rewrite is required. |
| Cache/ephemeral data | Redis was proposed as optional supporting infrastructure | Redis is not a mandatory dependency. Add only after measurements show a real need that existing facilities cannot suitably meet, and only after Owner approval of any new cost. |

### Mandatory pre-implementation audit

Before provisioning, migrating or replacing anything, create a verified inventory recording resource/provider, account/project/environment, exact resource identifier (never secrets), current status/health, data ownership, region, billing/cost, backups/recovery, current consumers and suitability. Classify each as **REUSE**, **ADAPT**, **REPLACE** (with demonstrated technical/security/reliability reason) or **NOT USED**.

No new paid service, duplicate provider, database, bucket, Redis instance or hosting platform may be created or activated without: (1) evidence of a genuine gap, (2) alternatives including reuse/adaptation, (3) expected cost, and (4) explicit Project Owner approval. Never copy secrets into GitHub or reports.
