# FYNX 2.0 — Architecture Decisions
Status: Owner-approved Phase 2 starting baseline (DEC-041 and DEC-043); technical acceptance gates remain open.

## Repository boundary
Preserve old `greyhoundshop073-coder/FYNX` as reference. Do not build FYNX 2.0 inside it. New private repository: `greyhoundshop073-coder/FYNX-2.0`.

## Mobile stack — selected direction (DEC-041)
Expo + React Native + TypeScript is the Owner-selected FYNX 2.0 mobile direction. Flutter is not the production direction. The old Kotlin/Jetpack Compose app remains read-only reference material. Phase 2 acceptance still requires reproducible native builds, rendering/accessibility checks and Android/iOS runtime validation.

## Backend
Owner-approved Phase 2 starting baseline: NestJS 11.1.6 with the tested default Express adapter; PostgreSQL as durable source of truth; Redis for justified queue/cache/ephemeral or derived workloads; modular monolith plus separately deployed worker(s), not premature microservices. Do not claim Fastify/Drizzle was validated. Modules: identity/access, profiles/social, feed/content/media, messaging, marketplace/orders, wallet/ledger/payments, AI, notifications, trust/safety and admin/audit.

## Infrastructure responsibilities
- GitHub: source, review and CI.
- Railway: API and worker hosting/deployment.
- Neon: existing managed PostgreSQL service.
- Cloudflare R2 or Neon Object Storage: select one suitable active object/media store; do not run both as duplicate active providers.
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
Launch market/currency, payment provider/compliance, realtime/push/AI provider activation and data terms, deployment environments and secret ownership.


## Owner-approved Phase 2 starting baseline — 2026-12-10 (DEC-043)

The Project Owner approved the following starting architecture for Phase 2:
- Mobile: Expo + React Native + TypeScript; custom Expo development builds and React Native New Architecture. Flutter is not the selected production client.
- Backend: NestJS 11.1.6 using the default Express adapter actually exercised in the POC. Do not claim Fastify or Drizzle was validated.
- Data: PostgreSQL is the authoritative durable system of record.
- Redis: use for justified queue/cache/rate-limit/presence or other ephemeral/derived workloads; never make it the durable source of truth. Confirm the exact worker/queue pattern through Phase 2 acceptance tests.
- Topology: modular monolith with separately deployed worker process(es); avoid premature microservices.

This is the approved Phase 2 starting baseline, not a claim of completed technical validation. P1-005 remains PARTIAL and its remaining evidence gaps are Phase 2 gates. Verify native dependency compatibility, Android/iOS reproducible builds, API/contract tests, media lifecycle, migration/backup/restore, secrets, metrics/traces/alerts, security and performance before declaring the foundation complete. Existing legal, privacy, provider, store and financial restrictions remain unchanged.

## Reuse-first infrastructure and existing FYNX capability — DEC-045

The Owner's 2026-12-10 clarification constrains this architecture. The stack above defines logical application responsibilities; it does **not** authorize duplicating providers, creating new paid resources or replacing usable old FYNX infrastructure.

### Existing capabilities and mandatory disposition

- **Hosting:** Reuse the existing Railway projects/services where suitability, health and capacity are verified. Do not add another hosting provider or operate Render as a second live backend by default.
- **Database:** Existing Neon-managed PostgreSQL projects/branches must be mapped safely to existing Railway environments. PostgreSQL is the engine; Neon is the managed service, not a second database provider to buy.
- **Media:** Existing Neon Object Storage and Cloudflare R2 are alternative object-store providers. Select one active provider after verifying current use, data, region and billing. Do not operate both as duplicate active stores or create another bucket.
- **AI:** Reuse the existing Gemini integration unless a documented capability, resilience or cost case justifies a different provider and the Owner approves it.
- **Push notifications:** Reuse the existing Firebase FCM integration; do not add a second push provider for the same delivery role.
- **Jobs/worker:** Old FYNX already has PostgreSQL-backed background jobs. Reuse/adapt and benchmark before adding Redis or another queue. A separate worker process may use existing Railway capacity; it does not imply a new paid host.
- **Backend framework:** Assess the approved NestJS-with-Express direction as an adaptation path. Preserve sound old Node/Express modules, data contracts and working behavior where appropriate; do not perform a wholesale rewrite merely to change framework.
- **Redis:** Optional only. Add it only when measurements show an unmet ephemeral/derived workload and the Owner approves any new cost.

No new paid service, duplicate provider, database, bucket, Redis instance or hosting platform may be created or activated without evidence of a genuine gap, reuse/adaptation alternatives, expected cost and explicit Project Owner approval. Never place credentials or secret values in GitHub or reports. See the Phase 2 existing-resource inventory for point-in-time evidence and unresolved checks.



## Phase 2 durable queue selection — DEC-047 (2026-12-12)

The Phase 2 durable event queue is the PostgreSQL transactional outbox implemented by `OutboxService` / `OutboxDispatcher`. Domain writes and outbox events commit in the same PostgreSQL transaction; worker delivery is at-least-once with consumer deduplication and per-claim lease fencing.

The current 250-event / eight-worker / batch-8 synthetic no-op benchmark on hosted CI measured 3,206.07 jobs/s, claim p50/p95 9.39/27.35 ms and acknowledgement p50/p95 7.35/11.15 ms, with 250/250 events delivered once and zero failures. This is a smoke result, not a production capacity guarantee. Historical pg-boss/BullMQ Phase 0 figures use different semantics and are not directly comparable.

**Do not add Redis/BullMQ for the Phase 2 durable outbox now.** Keep Redis deferred until representative workload, sustained-load, retry/dead-letter, outage-recovery and operational-cost evidence demonstrates a real gap. This avoids adding another service, secret set, failure mode and cost while PostgreSQL remains authoritative. Any new paid Redis service still requires explicit Project Owner approval under DEC-045. This is a reversible Phase 2 technical decision, not a prohibition on future justified ephemeral/derived workloads.
