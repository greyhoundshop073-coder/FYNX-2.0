# FYNX 2.0 — Master Delivery Roadmap
Version 0.1 · 2026-12-06 · Proposed sequencing, not a scope reduction

## Purpose and operating rule
This roadmap converts the master specification and feature register into a dependency-aware delivery sequence. It does not silently remove planned capabilities. A feature is complete only when its whole user journey, connected capability family, backend/data/security behavior, failure recovery, tests and runtime evidence pass the governing engineering rules.

The plan deliberately separates (a) product scope, (b) implementation order and (c) launch eligibility. A capability can remain a core product commitment while its real-money or provider-dependent activation is gated.

## Current verified baseline
- The private repository `greyhoundshop073-coder/FYNX-2.0` exists; default branch is `main`.
- Product specifications, feature register, navigation map, AI specification, Marketplace experience, design system, architecture decisions, decision log, UI/navigation rules and security rules are present.
- The engineering rules include the feature-complete/no-isolated-controls gate.
- No mobile application implementation or APK is claimed by this roadmap.
- The repository's README references this roadmap file; this document supplies that missing referenced artifact.

## Delivery phases

### Phase 0 — Product and technical lock
**Goal:** remove ambiguity that would cause rework before implementation.
- Reconcile every session's requirements into the canonical master specification and feature register.
- Expand all feature groups into user journeys, screen placement, permissions, API/data ownership, dependencies, lifecycle/failure states and acceptance tests.
- Decide the first navigation model after task-based comparison of five-tab and six-tab options.
- Run equivalent mobile framework proof-of-concepts (React Native/Expo and Flutter) covering navigation, safe areas, font scaling, keyboard, scrolling, media, realtime, accessibility, screenshot tests and repeatable builds.
- Define backend framework proof-of-concept and module boundaries; retain modular monolith plus worker as provisional architecture.
- Resolve launch-market sequence and the legal/provider discovery needed for wallet and marketplace payments.
- Complete a feature-to-obligation map using `FYNX_COMPLIANCE_AND_PLATFORM_RULES.md`; inventory data, SDKs, vendors, app-store billing categories and restricted marketplace categories.
- Define age position, moderation operations, privacy/data rights, consent, deletion, incident response and legal review owners before social/UGC pilot.
- Obtain provider due diligence and written approval for the intended business model before payment integration; no production funds flow during discovery.
- Define the minimum AI capability set that makes AI visibly core from the first coherent release; define AI Studio boundaries.
**Exit gate:** approved product/release matrix, navigation decision, framework decision supported by POC evidence, architecture decision record, complete dependency map, compliance applicability matrix, vendor/data inventory and named owners for legal/provider questions. Do not begin production feature implementation while these are unresolved.

### Phase 1 — Engineering foundation
**Goal:** create a reliable, testable application skeleton.
- Repository conventions, branch protection/review, CI, lint/format/type checks, unit tests, integration tests and build artifacts tied to exact commits.
- Mobile shell, design tokens, adaptive layout primitives, safe areas, typography, accessibility foundations, navigation/back restoration and screenshot-test harness.
- Backend skeleton, environment configuration, structured logging, health/readiness checks, API versioning, database migrations and worker/job foundation.
- Authentication/session architecture, authorization middleware, secrets management and audit primitives.
- Media upload architecture with signed/authorized upload, validation, processing, storage lifecycle and retry/resume contracts.
**Exit gate:** reproducible Android and iOS development builds; CI checks; secure authenticated API round trip; migration and test pipeline; representative viewport screenshot tests; no production secrets in clients.

### Phase 2 — Identity, profiles and social foundation
**Goal:** make the account and social graph real end to end.
- Registration/sign-in/recovery/verification/session management/account deletion.
- Personal/business identity, profile editing, privacy and visibility rules.
- Feed and post creation, media attachment, post detail, comments/replies, reactions, saves, sharing, mentions, hashtags and follows/relationships.
- Full reaction lifecycle: toggle/undo, persistence, count/state consistency, concurrency, privacy, notifications, abuse controls and tests.
- Stories/status with audience, expiry, viewer list, replies/reactions and privacy.
- Groups/communities with membership, roles, invitations, group feed/chat, moderation, reporting and leave flows.
**Exit gate:** end-to-end tests for creation, viewing, interaction, privacy, moderation, notification and return-state journeys; no fake/local-only social state.

### Phase 3 — Messaging and shared media
**Goal:** dependable communication, not just a chat screen.
- Inbox, message requests and one-to-one/group conversations.
- Persist-before-broadcast messaging, client-generated idempotency IDs, ordering, retries, reconnect/catch-up and offline states.
- Attachments, image/video, voice notes, shared media, typing/presence, delivery/read states, reply/edit/delete/forward/reactions and search.
- Block/report/mute, group roles and notification preferences/deep links.
- Camera/gallery reused as a shared capability inside post, status, chat and product flows.
- Conventional voice/video calls remain separately staged until product decision and reliability/provider review; AI voice is not blocked by this.
**Exit gate:** message lifecycle and reconnect tests; privacy/authorization tests; upload and playback tests; notification/deep-link tests; real-device smoke tests.

### Phase 4 — Marketplace discovery and seller operations
**Goal:** establish a useful, differentiated marketplace before activating financial risk.
- Canonical product/listing identity and category/attribute model.
- Marketplace landing, categories, search, category-aware filters, sorting, active-filter chips, result counts and state preservation.
- Product detail, variants/specifications, stock, seller/shop identity, save/share/report and product-linked chat.
- Seller onboarding and role-aware Seller Centre; product creation/edit/unlist, media, inventory, moderation and order-operation foundations.
- Wishlist, collections, recently viewed and comparison where category data supports meaningful comparison.
- Product identity shared consistently with social posts, business profiles, chat, orders, reviews and campaign surfaces.
**Exit gate:** buyer discovery and seller listing acceptance journeys pass; unlisted products cannot be newly purchased; product context and stock are authoritative; moderation and reporting work.

### Phase 5 — Core AI experience
**Goal:** deliver useful AI as a first-class FYNX capability, with strict authorization.
- FYNX Assistant, user-scoped persistent conversations, attachments, history and deletion controls.
- Contextual writing for posts and listings; user reviews before publish.
- AI search/shopping against real, permission-filtered catalogue data.
- Seller assistance for listing drafts, missing attributes and customer-reply drafts.
- AI voice/realtime capability as a distinct workstream, subject to provider, latency, cost, privacy and safety validation.
- AI Studio scope decision and implementation plan (writing, image editing/generation, video editing/generation and templates are not assumed to be one indivisible feature).
- Central capability registry, scoped retrieval, PREPARE/EXECUTE confirmation contracts, quotas, metering, safety evaluations and provider fallback.
**Exit gate:** no fabricated data; no unconfirmed send/publish/list/settings/payment actions; tool authorization, privacy, deletion, provider failure and usage tests pass.

### Phase 6 — Platform completeness and trust operations
**Goal:** connect the product domains and make the app supportable.
- Unified notification centre for social, messaging, marketplace, wallet, security and AI; preferences, deduplication and exact deep links.
- Universal search across authorized people, posts, groups, products, shops and categories.
- Reports, blocks, mutes, appeals, moderation queues, seller verification and abuse/rate controls.
- Role-based admin web console, sensitive-action approval, support cases and audit trails.
- Localization, language/locale formats, currency/time-zone handling, country/region configuration and RTL readiness.
- Crash/performance monitoring, structured logs, traces, alerts, service health and incident response.
**Exit gate:** cross-domain notification/search journeys; moderation and admin authorization tests; privacy/locale checks; observability and operational runbooks.

### Phase 7 — Wallet foundation (non-production money movement)
**Goal:** implement accurate financial records without implying live regulated capability.
- Wallet UI, authoritative transaction history, transaction detail, receipts/statements and clear pending/failed/reversed states.
- Append-only double-entry ledger, immutable operation records, idempotency, concurrency controls, reconciliation and audit.
- Provider sandbox integration only after market/provider selection; never simulate successful real money.
- Funding, withdrawals, transfers and bill payments remain disabled until jurisdiction, legal model, licensed provider, risk controls and operational reconciliation are approved.
**Exit gate:** ledger invariants, duplicate/concurrent operation tests, provider sandbox webhook/replay tests, reconciliation tests, security review and legal/provider gate documented.

### Phase 8 — Marketplace transaction release (gated)
**Goal:** enable buying/selling only when the full protected transaction lifecycle is lawful and testable.
- Cart, server-calculated checkout totals and immutable fee snapshots.
- Provider payment authorization, signed webhooks, idempotency and settlement reconciliation.
- Separate order, payment, protected-funds/custody, inventory reservation, fulfillment, inspection, dispute/refund and seller payout state machines.
- Delivery and pickup handover, evidence, order tracking, returns, disputes, refunds and support.
- Buyer protection and seller payout only through a confirmed legal/provider structure.
**Exit gate:** written legal/provider approval for launch market; threat model and adversarial testing; payment/refund/payout race tests; provider certification where required; operational support and reconciliation runbooks. If any gate is unmet, launch marketplace discovery and seller enquiry without live checkout.

### Phase 9 — Release hardening and rollout
**Goal:** release a coherent, observable, recoverable product.
- Full regression across critical user journeys and all feature dependencies.
- Android/iOS representative device matrix; small/standard/large layouts, safe areas, keyboard, font scaling, orientation and supported tablet/foldable states.
- Accessibility review, performance/load tests, media/realtime soak tests, security/privacy review and dependency scanning.
- Backup/restore and disaster-recovery rehearsal; migration rollback plan; support/moderation staffing and incident runbooks.
- Store compliance, privacy disclosures, account deletion, data export/retention and release monitoring.
- Complete all applicable gates in `FYNX_COMPLIANCE_AND_PLATFORM_RULES.md`, including legal/provider sign-offs, app-store metadata, reviewer access, SDK declarations, moderation staffing and incident/support readiness.
- Staged rollout with crash/performance/business metrics and rollback criteria.
**Exit gate:** release candidate passes quality gates on the exact commit; no unresolved critical/high security or data-integrity issues; operational owners and rollback plan exist.

## Parallel work strategy
After Phase 0 decisions and Phase 1 shared contracts are stable, independent workstreams may proceed in parallel:
- Mobile design system/navigation and screen implementation.
- Backend domain modules and API contracts.
- Marketplace catalogue/seller journeys.
- AI gateway and assistant capabilities.
- Messaging/realtime/media.
- Trust, admin, notifications and observability.
Parallelism is allowed only where shared schemas, route contracts and ownership are agreed. Do not parallelize conflicting edits to the same contract or bypass integration testing.

## Release priority policy
- **Core product commitment:** identity, social, messaging, Marketplace, AI, Wallet, media creation, notifications, search, safety/admin and global reliability remain in the master plan.
- **Release 1 candidate:** choose a coherent slice only after capacity and market decisions; do not silently demote AI, stories, groups, notifications, search or Wallet from the plan.
- **Conditional activation:** live wallet/payment/escrow/payout functions depend on market, legal and licensed-provider approval.
- **Later/decision-gated:** conventional voice/video calls, advanced AI Studio generation/editing, advertising, advanced analytics and automation require explicit scope and dependency decisions.

## Open decisions requiring product/business approval
1. First launch market and rollout sequence (Nigeria-first is not assumed).
2. Navigation model: five or six bottom destinations, based on task testing.
3. Mobile framework, selected by comparative POC evidence.
4. AI Studio: exact first-release creative capabilities.
5. Conventional voice/video calls: release placement.
6. Marketplace checkout/protected-funds model and provider for the selected jurisdiction.
7. Wallet provider/legal structure and which operations can be offered.
8. Release 1 scope/capacity and rollout cohort.

Routine engineering choices and investigation remain with the project lead; these are the decisions that materially change product, legal, cost or launch commitments.

## Delivery reporting format
For each coherent batch report: commit and changed scope; exact checks run; CI result; runtime/device evidence; visual review; security/data checks; regressions; known limitations; next dependency. Use GREEN/YELLOW/RED/MISSING as defined in the engineering rules. A pushed commit or green compile alone is never a green feature.
