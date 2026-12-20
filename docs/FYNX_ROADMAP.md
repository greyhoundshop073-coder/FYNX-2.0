# FYNX 2.0 — Master Numbered Delivery Roadmap

**Version:** 1.0 approved  
**Date:** 2026-12-07  
**Status:** APPROVED — Project Owner approval received 2026-12-07  
**Authority:** Project Owner approves phase gates; Project Lead maintains the canonical roadmap, task register and evidence review.

> **AMENDMENT — 2026-12-09 (Phase 1 execution).** The Project Lead's Phase 1 master execution assignment states: *"Phase 0 is CLOSED under DEC-040. Phase 1 is ACTIVE. Phase 2 is NOT authorized."* The phase status column below has been updated to reflect that instruction. **DEC-030 through DEC-040 are now present in `docs/FYNX_DECISION_LOG.md`** (confirmed during the 2026-12-09 baseline reconciliation against canonical `main`, commit `f6bc774`). The earlier note that the log ended at DEC-029 described an outdated baseline and has been corrected; open item OD-G2 in `docs/phase1/P1-001-OPEN-DECISION-REGISTER.md` is therefore closed on evidence. This amendment changes phase status reporting only; it does not close a gate, approve a deliverable or authorize Phase 2.

> **One phase at a time.** The active phase is the only phase the team may claim as current. Workstreams may work in parallel inside that phase when ownership and interfaces are clear, but no workstream may advance the project to a later phase. A phase closes only after every mandatory task, acceptance criterion and evidence requirement has passed review and the Project Owner approves the gate.

The supporting investigation, conflict analysis, feature crosswalk and current status are in `docs/research/FYNX_PHASED_DELIVERY_STRUCTURE_AUDIT.md`. This document is the single authoritative numbered delivery sequence. Every phase must also pass `docs/FYNX_PHASE_READINESS_AND_COMPLETENESS_STANDARD.md` at readiness and exit; use the phase-specific gap review where one exists. The Master Specification and Feature Register remain authoritative for product scope and feature meaning.

## 1. Lifecycle and final completion definition

| Phase | Name | Current status | Gate outcome |
|---|---|---|---|
| 0 | Product Discovery and Technical Validation | CLOSED — DEC-040 (Approved by Project Owner, 2026-12-09); entry verified present in `docs/FYNX_DECISION_LOG.md` | Evidence-backed UX, architecture, platform, security and performance findings; isolated POC accepted or limitations explicitly unresolved. |
| 1 | Product Blueprint and Architecture Lock | CLOSED — OWNER ACCEPTED WITH CARRY-FORWARD GATES (DEC-042–DEC-044, 2026-12-10) | Approved product/release blueprint, complete feature/route contracts, dependencies and architecture decisions. |
| 2 | Core Platform Foundation | CLOSED FOR PHASE PROGRESSION — RESTRICTED CARRY-FORWARD (P2 exit decision, 2026-12-17) | Shared foundation accepted for phase progression; unresolved security, provider, device, governance, legal and operational items remain explicit capability/release gates. |
| 3 | Complete Mobile Application Delivery (DEC-051 expanded) | IN_PROGRESS — ACTIVE | Complete identity, social, creation, core messaging/in-app notifications, discovery/search, Marketplace browsing and Seller Centre journeys while preserving every safety/provider/financial gate. |
| 4 | Messaging, Realtime and Notifications | NOT_STARTED — named core journeys transferred into P3 by DEC-051; no separate P4 activation | Only capabilities not included in the P3 assignment remain future work; conventional calling stays separately gated. |
| 5 | Discovery, Marketplace Core and Seller Operations | NOT_STARTED — named core journeys transferred into P3 by DEC-051; no separate P5 activation | Residual advanced/gated commerce and seller capabilities remain future work; no live transactions are authorized. |
| 6 | AI Assistant and AI Studio | NOT_STARTED | Safe, useful, user-controlled AI capabilities integrated with authorized FYNX domains. |
| 7 | Wallet Foundation and Ledger | NOT_STARTED | Accurate wallet records, ledger, receipts and sandbox/non-live flows; no unapproved customer-fund movement. |
| 8 | Marketplace Transactions and Financial Activation | NOT_STARTED | Full cart/order/payment/protected-funds/fulfillment/refund/dispute/payout lifecycle, only where lawful and provider-approved. |
| 9 | Trust, Safety, Administration and Global Platform Completion | NOT_STARTED | Operational moderation/admin, privacy/compliance controls, localization, universal platform services and growth capabilities. |
| 10 | Cross-Domain Integration and Quality Assurance | NOT_STARTED | Approved cross-domain journeys, security, accessibility, performance, resilience, recovery and regression evidence complete. |
| 11 | Release Candidate, Store Approval and Launch Readiness | NOT_STARTED | Production-ready, store-compliant release candidate with operational, legal/provider, support and rollback gates satisfied. |
| 12 | Official Launch and Live Operations | NOT_STARTED | Controlled rollout, monitoring, support, incident response, feedback and continuous improvement. |

**When is the app completed?** Phase 11 is the final pre-launch build-completion and release-readiness gate. Once Phase 11 is approved, FYNX 2.0 is a release-ready application. Phase 12 is the official public launch and ongoing operation; it is not another feature-building phase that must finish before the app can launch.

The roadmap does not silently remove features. Release placement is tracked separately as CORE, GATED, LATER or EXCLUDED (with a Project Owner decision). A GATED or LATER item remains visible in the Feature Register and cannot be reported as implemented.

## 2. Phase execution rules

1. The Project Lead declares the current phase and assigns task IDs before substantive work. The Project Lead also completes the phase readiness review under `docs/FYNX_PHASE_READINESS_AND_COMPLETENESS_STANDARD.md` before implementation and the independent acceptance review before closure.
2. Every task has one accountable owner, acceptance criteria, dependencies, owned files/modules, evidence and status.
3. Multiple workstreams may operate concurrently only within the active phase and only after non-overlapping ownership/shared contracts are recorded.
4. Future-phase work may be researched only when the Project Lead explicitly assigns it; it must not be represented as the active phase or used to bypass the current gate.
5. Every meaningful update begins with `FYNX PHASE <n> | FYNX-P<n>-<task> / <existing task ID> | <STATUS>`.
6. Phase/task IDs appear in PR titles/descriptions, commit subjects, GitHub Actions run names, dashboard entries, evidence paths and phase-exit reports.
7. A workflow is green only when it completed successfully on the exact commit being reported. Pending, queued, skipped, cancelled, missing or untested checks are not green.
8. Source presence, a mock interaction, a screenshot or a passing build alone does not prove a feature is complete.
9. If a later phase exposes an earlier-phase omission, formally reopen the original phase/task, fix the root cause, update tests and re-run affected gates.
10. No phase is DONE until the Project Lead's evidence review and Project Owner's explicit gate approval are recorded.

## 3. Phase definitions

### Phase 0 — Product Discovery and Technical Validation
**Phase ID:** `FYNX-P0`  
**Current status:** CLOSED — OWNER-AUTHORIZED BOUNDED GO (2026-12-09); see DEC-040 and Phase 0 exit register  
**Purpose:** discover the full FYNX product, inspect old-project lessons, validate the critical user journeys and test technical options before locking the blueprint. DEC-025 authorizes isolated POC experiments only.

**Tasks**
- `FYNX-P0-001` — Requirements and legacy evidence audit: reconcile all known user requirements, inspect relevant old FYNX source/tests and classify ADOPT / ADAPT / REJECT / INVESTIGATE.
- `FYNX-P0-002` — Product/UX journey and navigation investigation: route families, screen hierarchy, all major cross-domain journeys, states, back behavior and accessibility; reconcile the Project Owner-approved five-tab navigation and remove stale six-tab proposal language unless new evidence is explicitly brought back for owner review.
- `FYNX-P0-003` — Architecture/toolchain investigation: mobile candidates, backend/module boundaries, data ownership, API/event contracts, queue, realtime, media, search, notification and infrastructure options.
- `FYNX-P0-004` — Comparative mobile POC: approved TASK-01–TASK-12 against Expo and Flutter with equivalent fixtures, API behavior, navigation and evidence. Preserve the existing TASK IDs.
- `FYNX-P0-005` — Backend/security/reliability POC: session and resource authorization, messaging persistence/idempotency, inventory contention, ledger invariants, webhook behavior, outbox/worker recovery and queue comparison.
- `FYNX-P0-006` — Performance/device validation: equivalent feed benchmark, current stable toolchains, representative Android/iOS builds, real-device checks, screenshot fidelity and accessibility/layout stress.
- `FYNX-P0-007` — Compliance/platform/vendor discovery: feature-to-obligation map, data/vendor inventory, store/provider constraints, market-dependent legal questions and named owners. This is screening, not legal approval.
- `FYNX-P0-008` — Cross-workstream reconciliation and visual evidence: reconcile Product/UX and Architecture findings; maintain phase/task IDs, exact commits, workflow evidence, screenshots and open defects.
- `FYNX-P0-009` — Phase 0 exit review: Project Lead audits every required deliverable and submits the gate recommendation to the Project Owner.

**Phase 0 master tracking register:** [FYNX Phase 0 Master Deliverable and Exit Register](research/FYNX_PHASE0_MASTER_DELIVERABLE_AND_EXIT_REGISTER.md) is the consolidated index for task status, required evidence, owners, open decisions and exit checks. Specialist reports and POC logs remain the detailed evidence sources; the register does not replace them.

**Entry conditions**
- DEC-025 authorization and isolation boundaries are in force.
- READ FIRST and all required governing documents have been read.
- Product/UX and Architecture/Security/Compliance workstream ownership is recorded.
- Approved TASK-01–TASK-12 script is available.

**Exit criteria**
- All required P0 tasks have a reviewed outcome and evidence; critical POC gates are tested or explicitly remain blockers (never passed by assumption).
- Both mobile candidates have equivalent, reproducible technical evidence; toolchains are current stable supported versions with exact pins and compatibility rationale.
- Backend/security/queue/performance evidence is reproducible and limitations are documented.
- Product/UX route/journey and screen proposals are reconciled; navigation and other open decisions have an evidence-backed recommendation.
- Compliance/vendor/data screening and all external legal/provider questions have named owners and clear gating; no legal approval is invented.
- All task ownership, branch heads, CI runs, dashboard evidence and unresolved risks are current.
- Project Lead's full Phase 0 report is reviewed and the Project Owner approves GO.

**Hard boundary:** Phase 0 is not production implementation. No production app, production service, paid/cloud provisioning, real customer data, live payment or merge of the POC branch to `main` under DEC-025.

### Phase 1 — Product Blueprint and Architecture Lock
**Phase ID:** `FYNX-P1`  
**Purpose:** turn Phase 0 evidence into one complete, approved product and technical blueprint before production implementation.

**Tasks**
- `FYNX-P1-001` — Final product scope and release matrix: personas, launch-market sequence, release priorities, exclusions, gated/later capabilities and explicit business decisions.
- `FYNX-P1-002` — Expand every Feature Register entry into the Master Specification template: problem, persona, entry points, full/alternate journeys, UI states, data/API, roles, privacy, analytics, notifications, abuse, dependencies, tests and release placement.
- `FYNX-P1-003` — Final route/navigation contract: canonical route IDs, screen map, entry/exit/back/deep-link rules, auth/role, state restoration and navigation decision.
- `FYNX-P1-004` — Complete screen specifications and design system: all approved screens, responsive states, tokens, components, accessibility, localization and visual acceptance references.
- `FYNX-P1-005` — Architecture decision records: selected mobile/backend stack, module boundaries, data ownership, API/event schemas, migrations, queue, realtime, media, search, notifications and deployment topology.
- `FYNX-P1-006` — Security/privacy/compliance baseline: threat model, data-flow/retention/deletion map, consent, age/UGC approach, staff roles, vendor/SDK due diligence and financial/provider gating.
- `FYNX-P1-007` — Traceability and test blueprint: map every feature, route, user journey, acceptance criterion, risk and test to a stable ID and accountable owner.
- `FYNX-P1-008` — Project Owner blueprint review and production implementation authorization.

**Exit criteria**
- No feature-register ID or agreed user requirement is orphaned; every item has a phase/task, owner, dependency and release disposition.
- No competing route maps, feature catalogues, architecture baselines or decision logs remain.
- All product-critical choices are approved or explicitly gated with owner, trigger and safe disabled behavior.
- Architecture/security/compliance decisions and module contracts are documented and reviewed.
- Project Owner approves the blueprint and separately authorizes Phase 2 production-foundation implementation.

### Phase 2 — Core Platform Foundation
**Phase ID:** `FYNX-P2`  
**Purpose:** build the shared technical foundation on which all product domains depend.

**Tasks**
- `FYNX-P2-001` — Repository, CI/CD, code ownership, dependency/secret scanning, artifact provenance and environment separation.
- `FYNX-P2-002` — Android/iOS app shell, adaptive navigation primitives, safe areas/insets, design tokens, typography, component library, theme and screenshot harness.
- `FYNX-P2-003` — Backend modular monolith, API versioning, database schema/migrations, transaction boundaries, worker/job foundation and contract tests.
- `FYNX-P2-004` — Identity/session security primitives, secure credential storage, authorization middleware, role/ownership policy and audit foundation.
- `FYNX-P2-005` — Media storage/upload/processing primitives, validation, signed authorization, retry/cancel and lifecycle/deletion.
- `FYNX-P2-006` — Observability, health/readiness, structured logs, metrics/traces, alerts, error reporting and operational dashboards.
- `FYNX-P2-007` — Shared notifications, deep-link, search, analytics, feature-flag and configuration foundations.
- `FYNX-P2-008` — Privacy, consent, retention/deletion, rate limiting, moderation/reporting hooks and secure defaults.

**Exit criteria**
- Reproducible Android and iOS development builds and exact-commit CI.
- Secure authenticated API round trip, migrations and automated test pipeline.
- Stable module/API contracts and no cross-module table ownership violations.
- Media authorization and lifecycle primitives tested.
- Observability, security, privacy, rollback and environment controls demonstrably work.
- Adaptive shell and shared components pass representative viewport/text-scale screenshot checks.

### Phase 3 — Complete Mobile Application Delivery (Owner scope amendment DEC-051)
**Phase ID:** `FYNX-P3`  
**Active phase handoff:** [FYNX Phase 3 Readiness Assessment](phase3/FYNX_PHASE3_READINESS_ASSESSMENT.md) and [Independent P3 Completeness Review](phase3/FYNX_P3_INDEPENDENT_COMPLETENESS_REVIEW.md). P3 is ACTIVE under the recorded P2 phase-progression decision dated 2026-12-17. All restricted carry-forward and capability/release gates remain binding.  
**Primary feature IDs:** ID-001–ID-004; SOC-001–SOC-007; CRT-001–CRT-004; MSG-001/002/004–006; NTF-001–003; SRCH-001–003; MKT-001–006; core Seller Centre/listing/inventory sub-scope of MKT-009; MKT-010; BIZ-001–002. DEC-051 and `docs/phase3/FYNX_P3_COMPLETE_MOBILE_APPLICATION_DELIVERY.md` define transferred scope and exclusions.

**Tasks**
- `FYNX-P3-001` — Registration, sign-in, verification, recovery, session/device management and account deletion.
- `FYNX-P3-002` — Personal/business profile foundations, profile editing, privacy, verification and relationship model.
- `FYNX-P3-003` — Feed, post detail, pagination, comments/replies, reactions, saves, shares, mentions, hashtags and follows/connections.
- `FYNX-P3-004` — Status/Stories lifecycle: audience, expiry, viewer, reply/reaction and privacy.
- `FYNX-P3-005` — Groups/communities: discovery, create/join, membership, roles, invitations, feed and moderation.
- `FYNX-P3-006` — Create → Post / Status; camera/gallery, drafts, preview, crop/rotate/basic editing, photo/video upload and publishing.
- `FYNX-P3-007` — End-to-end social privacy, moderation, notification and state-restoration tests.
- `FYNX-P3-008` — Persistent one-to-one/group messaging, requests, history, send/receive, search, delivery/read state where supported, retry/reconnect and in-app notifications.
- `FYNX-P3-009` — Discover/universal search, Marketplace categories/catalogue/product detail/shopfront, basic seller setup, Seller Centre listings and inventory.
- `FYNX-P3-010` — Integrated cross-domain app acceptance and exact Android/iOS release-candidate evidence.

**Exit criteria**
- Complete account/profile/social/content creation journeys with authoritative backend state.
- Privacy/audience/relationship rules enforced server-side across all entry points.
- Media upload/retry and publish idempotency work; no fake success.
- All relevant loading/empty/error/offline/retry/success states and accessibility requirements pass.
- No isolated controls or local-only business state.
- All DEC-051 user journeys, including Messages and core Marketplace/Seller Centre, use authoritative backend state; empty shells do not pass acceptance.
- Messaging authorization, membership, request state, ordering/idempotency, reconnect/retry and notification privacy are tested across accounts.
- Search is permission-aware; product/shop identity, price, stock and seller ownership are authoritative. No fabricated catalogue, reviews or engagement.
- Marketplace browsing and Seller Centre work without activating checkout or money movement.

### Phase 4 — Residual Messaging and Advanced Realtime Extensions
**Phase ID:** `FYNX-P4`

> DEC-051 transfers the core user-facing Messages, persistent conversations, group conversations, reconnect and in-app notification journeys to active P3 tasks P3-008/P3-010. This phase remains NOT_STARTED and is not activated by the P3 assignment. Conventional calling and other residual/gated advanced capabilities remain future work.  
**Primary feature IDs:** MSG-001–MSG-006; NTF-001–NTF-003.

**Tasks**
- `FYNX-P4-001` — Inbox, message requests, request acceptance/decline and privacy.
- `FYNX-P4-002` — Persistent one-to-one conversations, idempotent send, ordering, retries, reconnect/catch-up and delivery/read states.
- `FYNX-P4-003` — Attachments, image/video, voice notes and shared media authorization/lifecycle.
- `FYNX-P4-004` — Group conversations, membership/roles, invitations, mute/leave/report and admin controls.
- `FYNX-P4-005` — Message search, reply/edit/delete/forward/reactions, typing/presence as approved by the blueprint.
- `FYNX-P4-006` — Notification centre, preferences, push routing, deduplication and exact deep links.
- `FYNX-P4-007` — Messaging privacy, abuse, reconnect, offline, multi-device and back-stack regression.

**Exit criteria**
- Server persistence precedes accepted/broadcast state; retries/replay do not duplicate messages.
- Authorization is enforced on HTTP, realtime, attachment and history paths.
- Notification taps reach exact authorized destinations; deleted/private targets fail safely.
- Keyboard, accessibility, offline and device behaviors pass.
- Conventional voice/video calling remains separately decision-gated; AI voice is handled in Phase 6.

### Phase 5 — Residual Marketplace and Seller Extensions
**Phase ID:** `FYNX-P5`

> DEC-051 transfers core Discover/search, Marketplace browsing/catalogue/product detail/shopfront and basic Seller Centre listing/inventory journeys to active P3 tasks P3-009/P3-010. This phase remains NOT_STARTED and is not activated by the P3 assignment. Live transactions, advertising and other advanced/gated capabilities remain outside this scope.  
**Primary feature IDs:** MKT-001–MKT-006, MKT-009–MKT-010; BIZ-001–BIZ-002; SRCH-001–SRCH-003.

**Tasks**
- `FYNX-P5-001` — Discover and universal search across authorized people, posts, groups, products, shops and categories.
- `FYNX-P5-002` — Marketplace landing, category navigation, curated shelves, search, category-aware filters, sorting and result states.
- `FYNX-P5-003` — Canonical product/listing, variants, attributes, stock, product detail, shop storefront and product identity consistency.
- `FYNX-P5-004` — Wishlist, collections, recently viewed and meaningful comparison/alerts where approved.
- `FYNX-P5-005` — Business/shop identity, seller onboarding/verification and role-aware staff membership.
- `FYNX-P5-006` — Seller Centre, listing create/edit/unlist, media, attributes, inventory management and moderation.
- `FYNX-P5-007` — Product-linked buyer/seller chat and canonical product reference across social, shop, chat and search.
- `FYNX-P5-008` — Buyer discovery and seller listing end-to-end acceptance, reporting and state restoration.

**Exit criteria**
- Buyer discovery and seller listing journeys work end to end.
- Product identity, seller identity, variants and stock are authoritative and consistent.
- Unlisted/moderated listings cannot be newly purchased; historical records remain valid.
- Search is permission-aware and preserves query/filter/scroll state.
- Marketplace discovery is useful even when checkout is not enabled; no false payment/escrow claim.

### Phase 6 — AI Assistant and AI Studio
**Phase ID:** `FYNX-P6`  
**Primary feature IDs:** AI-001–AI-005.

**Tasks**
- `FYNX-P6-001` — AI gateway, provider abstraction, task routing, quota/metering, fallback and cost controls.
- `FYNX-P6-002` — User-scoped Assistant conversations, history, attachments, deletion and provider-processing disclosure.
- `FYNX-P6-003` — Contextual writing for posts, listings and approved message fields; drafts remain user-controlled.
- `FYNX-P6-004` — Permission-filtered AI search/shopping and grounded recommendations.
- `FYNX-P6-005` — Seller assistance for listings, product attributes, customer-reply drafts and authorized shop insights.
- `FYNX-P6-006` — AI voice/realtime and AI Studio capabilities only within the explicitly approved scope.
- `FYNX-P6-007` — Safety evaluation, prompt/tool abuse, authorization, confirmation, deletion, privacy and provider outage tests.

**Exit criteria**
- AI uses authenticated, scoped backend capabilities; no direct provider credentials/networking in clients.
- READ/DISCOVER/PREPARE/EXECUTE boundaries are enforced.
- Consequential actions require explicit confirmation and fresh server authorization.
- Generated facts are grounded in authorized data; no fabricated listings, people, orders or analytics.
- Provider terms, retention, cost, regional processing, quotas and fallbacks are approved.
- AI Studio scope is explicit; unapproved capabilities are not represented as available.

### Phase 7 — Wallet Foundation and Ledger
**Phase ID:** `FYNX-P7`  
**Primary feature IDs:** WAL-001–WAL-006.

**Tasks**
- `FYNX-P7-001` — Wallet product definition, jurisdiction-specific capability matrix and provider/legal dependency register.
- `FYNX-P7-002` — Append-only double-entry ledger, currency-specific accounts, immutable posted entries and reversal model.
- `FYNX-P7-003` — Idempotency, concurrency, audit, reconciliation and financial state integrity.
- `FYNX-P7-004` — Read-only wallet overview/history/receipts/statements with authoritative pending/failed/reversed states.
- `FYNX-P7-005` — Sandbox/mock provider and signed test events; no live money.
- `FYNX-P7-006` — Funding, withdrawal, transfer, bill payment and payout flows remain disabled until Phase 8 approval gates are met.

**Exit criteria**
- Ledger invariants, immutable records, reversals, concurrency and reconciliation tests pass.
- UI never fabricates balances or reports a financial success before authoritative confirmation.
- No real customer funds are moved under this phase.
- All regulated activities, provider permissions, market and operational owners are explicitly identified.
- Live operations remain disabled unless separately approved under Phase 8.

### Phase 8 — Marketplace Transactions and Financial Activation
**Phase ID:** `FYNX-P8`  
**Primary feature IDs:** MKT-007–MKT-008, MKT-012–MKT-016; PAY-001–PAY-002; gated WAL operations.

**Tasks**
- `FYNX-P8-001` — Confirm launch jurisdiction, legal model, licensed provider role, storefront billing classification and written provider approval.
- `FYNX-P8-002` — Cart, server-calculated checkout totals, immutable fee/tax snapshots and inventory reservation.
- `FYNX-P8-003` — Separate order, payment, protected-funds/custody, inventory, fulfillment, inspection, dispute/refund and payout state machines.
- `FYNX-P8-004` — Signed provider webhooks, idempotency, delayed/out-of-order replay and settlement reconciliation.
- `FYNX-P8-005` — Delivery/pickup handover, tracking/evidence, returns, complaints, disputes and refunds.
- `FYNX-P8-006` — Seller payout eligibility, reserve/hold logic, provider reconciliation and audit.
- `FYNX-P8-007` — Wallet funding/withdrawal/transfer/bill-payment activation only where lawful and provider-approved.
- `FYNX-P8-008` — Adversarial financial race, fraud, authorization, chargeback, refund/payout conflict and recovery testing.

**Exit criteria**
- Written legal/provider approval for the exact jurisdiction and business model; no inference from a provider's general payment licence or API.
- All payment/order/funds/inventory/fulfillment/dispute/refund/payout states reconcile and pass adversarial tests.
- No duplicate charge/refund/payout, no oversell and no payout during a blocking dispute.
- Operational support, complaints, financial reconciliation, audit and incident runbooks are staffed and tested.
- If the Project Owner explicitly excludes live transactions from the current release, they remain disabled and visibly deferred; they are not marked DONE and the release must not advertise escrow, custody or live wallet functionality.

### Phase 9 — Trust, Safety, Administration and Global Platform Completion
**Phase ID:** `FYNX-P9`  
**Primary feature IDs:** SAF-001–SAF-003; ADM-001–ADM-005; GLO-001–GLO-002; REL-001; OBS-001–OBS-002; CMP-001–CMP-010; MKT-011.

**Tasks**
- `FYNX-P9-001` — Report/block/mute/restrict/appeal and moderation workflows across social, messaging and Marketplace.
- `FYNX-P9-002` — Moderation queues, evidence handling, policy enforcement, escalation and response operations.
- `FYNX-P9-003` — Separate role-based admin/support web console, MFA, least privilege, sensitive-action approvals and audit trails.
- `FYNX-P9-004` — Localization and international readiness: Hausa, Igbo, Yorùbá and approved languages; locale/currency/time-zone/country and RTL support where required.
- `FYNX-P9-005` — Cross-domain notification/search/analytics, preference and privacy completion.
- `FYNX-P9-006` — Weak-network resilience, offline/retry, rate limits, graceful degradation and service reliability.
- `FYNX-P9-007` — Vendor/SDK register, privacy/consent, data-subject requests, retention/deletion, IP/copyright, marketplace restrictions and compliance evidence.
- `FYNX-P9-008` — Advertising/campaign capabilities only after separate product, policy, store-billing and monetization approval.

**Exit criteria**
- Safety/reporting/blocking and appeals work across all applicable product surfaces with operational owners.
- Admin permissions and sensitive actions are scoped, tested and audited.
- Locale/language/currency/time-zone behavior is correct and accessible.
- Data inventory, retention/deletion, vendor, SDK and compliance records match actual implementation.
- Reliability, observability, incident and support processes are operational.
- Ads and other monetized features are correctly classified and approved or remain disabled.

### Phase 10 — Cross-Domain Integration and Quality Assurance
**Phase ID:** `FYNX-P10`

**Tasks**
- `FYNX-P10-001` — Execute all approved Product/UX cross-domain journeys from onboarding through social, messaging, Marketplace, AI, Wallet and settings.
- `FYNX-P10-002` — Full API/UI/data contract, migration, compatibility and backward/forward-version regression.
- `FYNX-P10-003` — Security/privacy/abuse penetration and authorization matrix across all domains and transports.
- `FYNX-P10-004` — Performance/load/soak tests for feed, media, search, messaging, AI, Marketplace and financial paths.
- `FYNX-P10-005` — Android/iOS device matrix, OPPO A5 physical validation, compact/standard/large, keyboard, safe areas, 200% text and accessibility assistive technology.
- `FYNX-P10-006` — Localization stress, offline/partial outage, worker/database/provider recovery, backup/restore and disaster-recovery drills.
- `FYNX-P10-007` — Fix all critical/high-severity defects, add regression tests, re-run exact-commit CI and visual comparison.
- `FYNX-P10-008` — Project-wide dashboard, evidence and release-scope reconciliation.

**Exit criteria**
- Every in-scope feature and critical journey has traceable acceptance evidence.
- No unresolved critical/high security, privacy, data-integrity, crash or accessibility blocker.
- Supported device, performance, reliability and recovery gates pass.
- All regression tests and exact-commit CI checks pass; skipped/unavailable checks remain blockers unless explicitly out of scope and approved.
- All known limitations and accepted risks have an owner and Project Owner decision.

### Phase 11 — Release Candidate, Store Approval and Launch Readiness
**Phase ID:** `FYNX-P11`

**Tasks**
- `FYNX-P11-001` — Production environment, secrets, domains, database/storage, backup, monitoring and least-privilege access readiness.
- `FYNX-P11-002` — Production migration, deployment, rollback/kill-switch and disaster-recovery rehearsal.
- `FYNX-P11-003` — Apple App Store and Google Play policies, SDK/privacy declarations, billing classification, target API and submission requirements.
- `FYNX-P11-004` — Legal/provider approvals, privacy notices, terms, seller/buyer terms, account deletion, data export/retention and age/safety obligations.
- `FYNX-P11-005` — Support/moderation staffing, complaints, incident escalation, vendor contacts and operational runbooks.
- `FYNX-P11-006` — Build signed release candidates for Android/iOS, verify store metadata/reviewer access and perform final smoke/regression tests.
- `FYNX-P11-007` — Staged rollout, monitoring thresholds, rollback criteria and Project Owner launch approval.

**Exit criteria**
- Exact release-candidate commit/artifacts pass all applicable quality, security, privacy, accessibility and store checks.
- Legal/provider and app-store requirements for the selected release scope are satisfied.
- Support, moderation, on-call, backup/restore, incident and rollback are ready.
- No unresolved critical issue; accepted residual risks are explicitly approved.
- Project Owner approves launch. This is the final pre-launch app-completion gate.

### Phase 12 — Official Launch and Live Operations
**Phase ID:** `FYNX-P12`

**Tasks**
- `FYNX-P12-001` — Controlled public rollout by approved cohort/region and store release.
- `FYNX-P12-002` — Monitor crash-free sessions, startup, ANRs, API, feed, messaging, media, Marketplace, AI, financial reconciliation and cost.
- `FYNX-P12-003` — Operate support, moderation, complaints, incident response and provider escalation.
- `FYNX-P12-004` — Collect user feedback and product/quality metrics with appropriate privacy controls.
- `FYNX-P12-005` — Triage defects and deliver safe maintenance/security releases.
- `FYNX-P12-006` — Review feature adoption, cost, reliability and future roadmap priorities.

**Exit criteria**
- Launch monitoring and incident/support operations are active; launch is a milestone, not project termination.
- Every incident and material defect has a tracked corrective action and regression evidence.
- Future enhancements are assigned to a new approved release/phase plan without destabilizing current users.

## 4. Feature-to-phase mapping

The full feature crosswalk is in `docs/research/FYNX_PHASED_DELIVERY_STRUCTURE_AUDIT.md`. Primary mapping:

- Phase 3: ID-001, ID-002, ID-003, ID-004; SOC-001, SOC-002, SOC-003, SOC-004, SOC-005, SOC-006, SOC-007; CRT-001, CRT-002, CRT-003, CRT-004.
- Phase 4: MSG-001, MSG-002, MSG-003, MSG-004, MSG-005, MSG-006; NTF-001, NTF-002, NTF-003.
- Phase 5: MKT-001, MKT-002, MKT-003, MKT-004, MKT-005, MKT-006, MKT-009, MKT-010; BIZ-001, BIZ-002; SRCH-001, SRCH-002, SRCH-003.
- Phase 6: AI-001, AI-002, AI-003, AI-004, AI-005.
- Phase 7: WAL-001, WAL-002, WAL-003, WAL-004, WAL-005, WAL-006.
- Phase 8: MKT-007, MKT-008, MKT-012, MKT-013, MKT-014, MKT-015, MKT-016; PAY-001, PAY-002; legally gated Wallet operations.
- Phase 9: SAF-001, SAF-002, SAF-003; ADM-001, ADM-002, ADM-003, ADM-004, ADM-005; GLO-001, GLO-002; REL-001; OBS-001, OBS-002; CMP-001, CMP-002, CMP-003, CMP-004, CMP-005, CMP-006, CMP-007, CMP-008, CMP-009, CMP-010; MKT-011.

Cross-cutting requirements begin in Phase 1/2 and are tested in every phase; the primary mapping does not mean security, privacy, accessibility, localization, observability or moderation may be postponed.

## 5. Current phase and task status

**Phase 0 — CLOSED** under DEC-040.

**Phase 1 — CLOSED, accepted with carry-forward gates** under DEC-042–DEC-044. P1-001 release scope is approved under DEC-046 (2026-12-11). P1-002, P1-003, P1-006 and P1-007 have completed specification/traceability deliverables. P1-004 and P1-005 remain honestly PARTIAL: native/device/accessibility and visual-reference acceptance, plus the remaining architecture evidence gates, carry forward into Phase 2 and affected release acceptance. P1-008 records the Project Owner's bounded Phase 1 acceptance; it does not relabel those residuals as complete.

**Phase 2 — CLOSED FOR PHASE PROGRESSION WITH RESTRICTED CARRY-FORWARD** under `docs/phase2/P2_EXIT_DECISION_2026-12-17.md`. The accepted baseline is the integrated P2 candidate recorded in that decision. The approved architecture remains Expo + React Native + TypeScript; NestJS 11.1.6 with the tested default Express adapter; PostgreSQL as durable source of truth; Redis only for justified supporting workloads; modular monolith plus worker process roles. DEC-045's reuse-first controls remain binding.

**Current phase: Phase 3 — ACTIVE.** P3 owns identity, profiles, relationships, feed/content, Stories, communities and Create Studio within the approved scope. P2 carry-forward items (including security/privacy review, repository rules, device/accessibility acceptance, reference-asset custody, hosted recovery/alerting and provider/legal decisions) remain explicit gates. This phase progression does not authorize a merge to `main`, live financial activity, Wallet custody/escrow, checkout, funding, withdrawals, transfers, payouts or production deployment.

The Phase 1 handover pack under `docs/phase1/` is supporting evidence; canonical product scope remains in the Master Specification, Feature Register, Decision Log and the linked release matrix. Historical phase-state text is superseded by the dated decisions above.



## 6. Reporting, status and phase gate

Use task status: `NOT_STARTED`, `IN_PROGRESS`, `BLOCKED`, `IN_REVIEW`, `DONE`.

Every meaningful update begins with:
`FYNX PHASE <n> | FYNX-P<n>-<task> / <existing task ID> | <STATUS>`

The same ID is required in PR title/description, commit subject, Actions run name, dashboard entry/evidence path and phase-exit report. The cross-phase foundation workflow is labelled `FYNX GOVERNANCE — ALL PHASES`.

A phase cannot be marked DONE while a mandatory task is blocked, failed, skipped, missing or untested, except where a phase-specific, dated Project Owner decision explicitly accepts a bounded non-critical limitation, records the evidence as NOT RUN (never PASS), assigns a later-phase owner and preserves a hard gate before the affected implementation/release. Critical security/data-integrity failures cannot be waived this way. The Project Lead reviews evidence and recommends GO/HOLD/NO-GO; the Project Owner approves the gate. A later discovery that exposes an earlier-phase omission formally reopens the earlier phase and its affected tasks.

## 7. Release priority and external gates

- Core product scope remains governed by the Master Specification and Feature Register.
- A feature's phase assignment does not automatically make it part of Release 1.
- Real-money Wallet operations, protected funds/escrow, Marketplace checkout, refunds, seller payouts and other regulated activity require jurisdiction-specific legal review and written provider approval.
- If an external approval is unavailable, the capability remains disabled and is not represented as live. The Project Owner must explicitly decide whether it is excluded from the current release and deferred.
- Conventional voice/video calls, advanced AI Studio generation, ads, advanced analytics and other later capabilities remain visible and decision-gated; they are not silently deleted.
- No launch market, payment provider or legal model is assumed by this roadmap.

## 8. Governing references

- Master Product Specification: `docs/FYNX_2.0_MASTER_SPECIFICATION.md`
- Feature Register: `docs/FYNX_FEATURE_REGISTER.md`
- Architecture Decisions: `docs/FYNX_ARCHITECTURE_DECISIONS.md`
- Decision Log: `docs/FYNX_DECISION_LOG.md`
- Engineering/Delivery Rules: `docs/FYNX_ENGINEERING_AND_DELIVERY_RULES.md`
- Professional Engineering Standard: `docs/FYNX_PROFESSIONAL_ENGINEERING_STANDARD.md`
- Compliance and Platform Rules: `docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md`
- Security/Privacy/AI Rules: `docs/FYNX_SECURITY_PRIVACY_AI_RULES.md`
- Phase Structure Audit: `docs/research/FYNX_PHASED_DELIVERY_STRUCTURE_AUDIT.md`
- Mandatory contributor startup: `FYNX_READ_FIRST.md`

**Status: APPROVED — Project Owner approval received 2026-12-07.**

**Historical phase-state snapshot — 2026-12-09 (SUPERSEDED by DEC-042–DEC-044 on 2026-12-10):** At that point Phase 0 was CLOSED, Phase 1 was ACTIVE and Phase 2 was not yet authorized; Phase 1 blueprint work was recorded on `phase1/blueprint-execution`. This paragraph is preserved as dated history only. The current authority is the Owner gate amendment below and §5, which record Phase 1 CLOSED WITH CARRY-FORWARD GATES and Phase 2 ACTIVE / OWNER AUTHORIZED.


> OWNER GATE AMENDMENT — 2026-12-10 (DEC-042–DEC-044). The Project Owner has approved the Phase 1 visual baseline and architecture baseline, accepted Phase 1 with the explicit P1-004/P1-005 residual gates listed in the P1-008 review pack, and authorized Phase 2 — Core Platform Foundation. Phase 1 is therefore CLOSED — ACCEPTED WITH CARRY-FORWARD GATES; Phase 2 is ACTIVE — OWNER AUTHORIZED. The Phase 2 starting architecture is Expo + React Native + TypeScript; NestJS 11.1.6/default Express adapter; PostgreSQL durable source of truth; Redis for justified queue/cache/ephemeral workloads; modular monolith plus worker(s). This does not claim all comparative POC evidence is complete and does not waive engineering/security acceptance gates or any legal/provider/store restrictions. No live money movement is authorized. Phase 2 production foundation work may proceed on appjet/owned feature branches; main remains protected from this authorization.

## Owner gate amendment — reuse-first infrastructure (DEC-045, 2026-12-10)

Phase 2 is Owner-authorized, but the architecture approval is not permission to duplicate existing services or provision new paid infrastructure. FYNX-P2-000 is a mandatory read-only audit/reuse gate. Its inventory records existing Railway, Neon/PostgreSQL, Cloudflare, Gemini and Firebase FCM capabilities; the database endpoint mapping, Cloudflare R2 bucket/usage/billing and active media-provider selection remain unresolved. Preserve existing resources and staged configuration. Do not migrate, delete, deploy or provision until the relevant mapping and approvals are complete.

FYNX-P2-001 remains PARTIAL: the repository now has real Expo mobile and NestJS backend foundations with application CI, but CODEOWNERS, classic branch-protection confirmation, dependency/security/SBOM scanning and artifact provenance remain open. P2-002 and P2-003 implementation evidence is recorded in their task evidence documents; exact-head acceptance and Phase 1 carry-forward gates remain mandatory.



## OWNER/PROJECT-LEAD PHASE TRANSITION AMENDMENT — 2026-12-17

**Authority:** Project Owner's explicit instruction to the Project Lead on 2026-12-17 to close P2 and proceed; conditional transition authority previously recorded under DEC-048.

- **P2 — CLOSED FOR PHASE PROGRESSION WITH RESTRICTED CARRY-FORWARD.** This is a bounded sequencing acceptance, not a declaration that every provider, physical-device, independent-review or production-readiness item is complete.
- **P3 — ACTIVE** as of 2026-12-17. No second routine Owner transition approval is required under DEC-048 after this recorded closeout.
- Accepted P2 baseline: PR #81 source head before this transition record, `53dec5264f2c3bcc359e5e798d2587e377dc2913`; PR validation run #50106357635 completed successfully (14/14 jobs) on the PR merge ref. The decision-record commit itself requires fresh exact-head CI before PR merge.
- Carry-forward gates remain open: independent security/privacy review; GitHub branch protection/review enforcement; physical OPPO A5 and accessibility acceptance; exact original Home/Discover reference binary custody; hosted backup/recovery and incident/SLO evidence; provider-backed email, MFA/passkeys, real media inspection/lifecycle and FCM/APNs; legal/licence and provider ownership decisions.
- P3 may implement against the accepted baseline, but any dependent capability lacking its provider/security gate must remain disabled or clearly unavailable. No fake upload/publish success, no live payment/wallet/custody/escrow/checkout/payout, no production deployment, and no reuse of old-app storage resources without explicit Owner approval.
- This amendment supersedes earlier roadmap/readiness wording that P2 remains ACTIVE/HOLD and P3 is NOT ACTIVE. It does not waive critical security/data-integrity defects or grant release readiness.

**Current phase status: P2 CLOSED FOR PHASE PROGRESSION — RESTRICTED CARRY-FORWARD; P3 ACTIVE; production/release readiness NOT GRANTED.**


## Owner-approved complete mobile application scope amendment — DEC-051 (2026-12-20)

P3 remains the only active phase. The Owner's written assignment transfers the named core Messaging/in-app notification and Discover/search/Marketplace/Seller Centre journeys into P3 tasks P3-008–P3-010. This does not activate P4/P5. Conventional calling, live checkout/payment/orders, protected funds, custody/escrow, Wallet funding/transfers/withdrawals/payouts, seller advertising, advanced analytics and provider-dependent push/media/email/MFA capabilities remain separately gated or later. DEC-046 Release 1 CORE/GATED/LATER dispositions are unchanged. See `docs/phase3/FYNX_P3_COMPLETE_MOBILE_APPLICATION_DELIVERY.md`.
