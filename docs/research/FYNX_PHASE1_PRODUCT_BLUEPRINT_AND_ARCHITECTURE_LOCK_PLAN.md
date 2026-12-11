# FYNX 2.0 — Phase 1 Product Blueprint and Architecture Lock Plan

**Phase:** 1 — Product Blueprint and Architecture Lock  
**Phase ID:** `FYNX-P1`  
**Status:** ACTIVE — Phase 1 Product Blueprint and Architecture Lock (activated 2026-12-09 under DEC-040)  
**Authority:** `docs/FYNX_ROADMAP.md` (DEC-029); Project Owner approves phase gates and implementation authorization  
**Planning branch:** `project-lead/phase1-blueprint-planning`  
**Scope:** planning and blueprint preparation only; no production implementation

> This document expands the already-approved Phase 1 definition in the master numbered roadmap. It does not replace the roadmap, Master Specification, Feature Register, Navigation and Screen Map, Architecture Decisions, Security/Privacy/AI Rules, Compliance Rules or Decision Log. If a conflict exists, the canonical governing document and recorded decision take precedence. Phase 0 closed on 2026-12-09 under DEC-040; this document is now the active Phase 1 execution guide. Phase 2 remains inactive pending the separate P1-008 authorization gate.

---

## 1. Purpose and outcome

Phase 1 converts reviewed Phase 0 findings into one complete, internally consistent, approved product and technical blueprint. It answers, before production implementation begins:

- What exactly is in the first FYNX release, for which users and launch markets?
- Which features are CORE, GATED, LATER or EXCLUDED, and why?
- How does every feature work from the user's entry point through UI, API, authorization, data, notifications and recovery?
- What are the canonical routes, screen hierarchy, navigation and return-state rules?
- What is the approved visual system and how will screen quality be measured?
- Which mobile and backend architecture, module boundaries, data ownership, API/event contracts and infrastructure topology are selected?
- What security, privacy, safety, compliance and vendor controls must exist by design?
- How will every requirement be traced to implementation tasks and test evidence?
- What is still undecided, who owns it, and what evidence or approval resolves it?

**Phase 1 deliverable:** an approved blueprint pack that can be handed to Phase 2 implementation teams without requiring them to guess product intent, screen placement, contracts, architecture, security rules or acceptance criteria.

Phase 1 is a planning, specification and architecture-lock phase. Production application implementation belongs to Phase 2, after a separate Project Owner authorization.

## 2. Governing inputs and order of authority

Before Phase 1 execution begins, refresh and read the current versions of:

1. `FYNX_READ_FIRST.md` and `AGENTS.md`.
2. `docs/FYNX_ROADMAP.md` and `docs/FYNX_DECISION_LOG.md`.
3. `docs/FYNX_2.0_MASTER_SPECIFICATION.md` and `docs/FYNX_FEATURE_REGISTER.md`.
4. `docs/FYNX_NAVIGATION_AND_SCREEN_MAP.md`, `docs/FYNX_DESIGN_SYSTEM.md` and `docs/FYNX_UI_NAVIGATION_INTERACTION_RULES.md`.
5. `docs/FYNX_ARCHITECTURE_DECISIONS.md` and `docs/FYNX_PROFESSIONAL_ENGINEERING_STANDARD.md`.
6. `docs/FYNX_SECURITY_PRIVACY_AI_RULES.md` and `docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md`.
7. `docs/FYNX_ENGINEERING_AND_DELIVERY_RULES.md` and `docs/FYNX_MULTI_CHAT_COLLABORATION_RULES.md`.
8. The approved Phase 0 task script, Phase 0 exit report, old-repository audit/adoption register, architecture/security/compliance findings, mobile parity/device evidence, backend handoff and cross-workstream coordination ledger.
9. Current open PRs, branch heads, CI evidence, review comments, known defects and decisions.

Phase 0 findings are inputs, not automatic approvals. POC code is evidence and reference only; it is not automatically the production design. Conflicting findings must be reconciled and recorded before a decision is locked.

## 3. Phase 1 execution principles

- One source of truth for each artifact. Update canonical documents; do not create competing feature catalogues, route maps, architecture baselines or decision logs.
- Preserve all existing feature IDs, task IDs and user requirements. Do not silently remove or rename scope.
- Every feature has one accountable owner, dependencies, acceptance criteria, release disposition and evidence links.
- Design complete user journeys, not isolated screens or buttons.
- Design the full failure lifecycle: loading, empty, validation, permission denied, offline, timeout, retry, duplicate action, stale data, recovery and success.
- Backend authorization and durable state are authoritative; hiding a client control is not security.
- No mock, local-only state, screenshot or source file is represented as proof of a working end-to-end capability.
- No technology is selected because it is fashionable. Decisions must compare evidence, lifecycle cost, maintainability, accessibility, team capability, security and support.
- No regulated money movement, custody/escrow, wallet funding/withdrawal or payout is enabled without the required legal, regulatory and written provider approvals.
- Phase 1 may research later-phase capabilities to define boundaries and dependencies, but it must not implement them.
- Every meaningful update starts with `FYNX PHASE 1 | FYNX-P1-00X | STATUS`.
- Phase 1 cannot authorize Phase 2 implementation. The Project Owner approves the blueprint and separately authorizes Phase 2.

## 4. Workstream and task plan

### FYNX-P1-001 — Final product scope and release matrix

**Status:** IN_REVIEW — all P1-001 preparation deliverables are recorded: the 81-ID release matrix (81/81 IDs exactly once), persona/role model, launch-market/currency baseline, age recommendation, dependency map, role-based operational ownership and initial risk register. Release dispositions and the 18+ age recommendation remain proposals pending the Project Owner's explicit acceptance or amendment.

**Purpose:** turn the complete product inventory into an explicit release plan without losing agreed features.

**Required work**
1. Reconcile every existing Feature Register ID, all user requirements, old-app adoption findings and Phase 0 discoveries.
2. Define primary personas and role combinations: visitor, personal member, business owner, seller/staff, buyer, moderator/support and administrator as applicable.
3. Define launch-market sequence and market-dependent capability rules. Do not assume country, currency, legal classification or provider approval.
4. Assign every feature one disposition: CORE, GATED, LATER or EXCLUDED. EXCLUDED requires an explicit decision and rationale; GATED requires trigger, owner, evidence and safe disabled behavior.
5. Define release slices and dependency order across social, messaging, Marketplace, AI, Wallet, safety and platform services.
6. Preserve Marketplace prominence and the connected product identity across Discover, Home cards, shop/business profiles, contextual chat, notifications and later orders.
7. Keep Money Planner excluded from initial scope. Keep Wallet visible in the product plan while separating non-regulated display/history capabilities from gated funding, withdrawal, custody, transfer and payout.
8. Record unresolved commercial/product decisions rather than inventing answers.

**Deliverables**
- Updated release disposition for every Feature Register ID.
- Persona and role matrix.
- Launch-market/currency decision record with unresolved items clearly marked.
- Release dependency map and explicit exclusions/gates.

**Acceptance**
- No feature ID is missing, duplicated or silently discarded.
- Every disposition has rationale, owner, dependency and acceptance implications.
- Gated capabilities cannot appear enabled in UI or API without their approval gates.

### FYNX-P1-002 — Expand the complete feature specification

**Purpose:** make every feature buildable and testable as a connected capability.

For each Feature Register entry, complete the Master Specification template with:

1. Stable ID, name, problem, user value and target personas.
2. Entry points, screen placement and related feature links.
3. Primary journey and meaningful alternate journeys.
4. Screen content, controls, actions and visible feedback.
5. Loading, empty, validation, success, failure, offline, retry, permission-denied and disabled states.
6. Client state, API endpoints, request/response/error contracts and realtime events.
7. Data entities, ownership, relationships, constraints and lifecycle.
8. Authentication, role, resource authorization, privacy and consent requirements.
9. Notifications, deep links, analytics, moderation, reporting and audit requirements where applicable.
10. Idempotency, concurrency, abuse controls, rate limits and failure recovery.
11. Dependencies, external services, operational ownership and release disposition.
12. Unit, API/database, integration, UI, accessibility, security and end-to-end acceptance tests.
13. Evidence required to call the feature complete.

**Feature coverage must include, at minimum:** identity and profiles; feed, posts, reactions, follows, Status/Stories and groups; Create/media; one-to-one and group messaging; notifications and deep links; Discover and universal search; Marketplace catalogue, product detail, shops, seller onboarding and Seller Centre; AI Assistant and AI Studio; Wallet gates and ledger; trust/safety/moderation/admin; localization; accessibility; privacy/deletion; analytics and observability.

**Acceptance**
- Every feature has a complete contract or an explicitly recorded unresolved decision.
- Shared entities and capabilities are reused rather than duplicated.
- No feature is called ready when its essential journey, state, API, permission or failure path is missing.

### FYNX-P1-003 — Final route and navigation contract

**Purpose:** ensure the whole app feels like one connected product and users never get lost.

**Required work**
1. Treat the Project Owner-approved five-tab navigation as fixed: Home | Discover | Create | Messages | Me. The five-versus-six-tab decision is already closed; do not reopen it without a new Project Owner decision.
2. Validate canonical route mechanics, tab retention, compact-width ergonomics and cross-domain discoverability against the approved five-tab structure; Marketplace remains prominent inside Discover and via contextual Home/shop/product/notification entry points.
3. Define canonical route IDs, screen names, parent routes, entry points, exit paths, deep links, authentication and role requirements.
4. Define system back, gesture/predictive back, close, tab reselect, nested navigation and state restoration.
5. Specify return behavior for drafts, scroll position, search filters, product context and active conversation.
6. Define notification-to-route and shared-link behavior, including deleted, private, unauthorized and stale targets.
7. Define global overlays, sheets, dialogs, search and AI entry points without creating duplicate destinations.
8. Map all consumer and role-specific routes, including Seller Centre and any separate admin surface.

**Deliverables**
- One canonical route registry and screen tree.
- Route transition/back/deep-link matrix.
- Navigation decision record with evidence and approved choice.
- Route-level UI/E2E acceptance cases.

**Acceptance**
- No duplicate route or dead-end.
- Every route has an authorized entry, exit/back path and failure behavior.
- Deep links open the exact authorized destination.
- Main navigation remains usable at compact widths and supported larger window sizes.

### FYNX-P1-004 — Complete screen specifications and design system

**Purpose:** define how FYNX should look and behave before production screens are implemented.

#### A. Visual identity and design tokens

Use the approved clean premium mirror-glass direction: silver/white/soft metallic surfaces, restrained translucency, subtle highlights and borders, controlled shadows, readable contrast and strong content hierarchy. Glass is a material treatment, not a requirement for every surface. Use opaque surfaces when clarity, accessibility or performance requires it.

Define and document:
- Semantic color tokens for surfaces, text, borders, actions, states and themes.
- Typography families, scale, weights, line heights, truncation and text scaling.
- Spacing/grid rhythm, responsive gutters and section spacing.
- Radii, borders, elevation, blur and shadow limits.
- Icon family, size, stroke and alignment rules.
- Button, input, chip, tab, card, sheet, dialog, list, avatar, badge and navigation components.
- Touch target, focus, pressed, selected, disabled, loading and error states.
- Motion durations/easing and reduced-motion behavior.
- Light/dark theme policy and contrast requirements.
- Compact, medium and expanded layout behavior.

Token values must be measured and approved using real screen content; do not choose arbitrary values and force every screen to fit them.

#### B. Screen-by-screen design specification

For every screen, document:
- Screen ID, purpose, user/role and entry route.
- Header/title ownership and hierarchy.
- Every visible section and its order.
- Exact content/data source and component type.
- Primary and secondary actions and their destinations.
- Fixed, sticky and scrollable regions.
- Loading, empty, error, offline, permission and success states.
- Keyboard, safe-area, back, gesture and overlay behavior.
- Compact/standard/large layouts and font-scale behavior.
- Accessibility labels, focus order and semantics.
- Screenshot reference and visual acceptance checklist.

#### C. Critical visual journeys

Produce connected screen sequences, not disconnected mockups, for:
- Onboarding, registration, login, recovery and session return.
- Home feed → post detail → profile → return to the exact feed position.
- Discover → people/content/products/shops results.
- Marketplace home → category → product card → product detail → shop → contextual seller chat.
- Create → Post / Status / Marketplace listing entry, respecting the approved Create placement rules.
- Messages → inbox → request/conversation → attachment → return.
- Profile → edit → save/failure/retry → return.
- Me/settings → privacy/security/notifications.
- Seller identity → Seller Centre → listing/inventory/order operations (with transaction gates respected).
- AI entry → contextual assistance → user review/confirmation.

#### D. Marketplace visual quality requirements

Marketplace must be prominent and commercially useful. Define:
- A consistent, responsive product-card system with deliberate image ratio, readable product name, price, seller/shop identity and relevant availability/delivery context.
- Clear hierarchy between product image, price, title, seller identity and secondary metadata.
- Compact cards that support browsing many items without oversized wasted space.
- Product detail with well-ordered gallery, title, price, variants/specifications, stock/availability, seller/shop trust information and clear next action.
- Distinct buyer and seller actions; no misleading purchase controls before checkout is authorized.
- Consistent listing appearance across Marketplace, Home cards, shop profiles, shared links and contextual chat.
- Loading, no-results, unavailable, removed listing, network failure and stale-stock states.

#### E. Responsive and device verification

Use available window dimensions, density, font scale and safe areas—not device-brand-specific layout hacks. Validate compact, standard and large Android/iOS viewports; rotation and resizing where supported; keyboard; system navigation; large text; screen reader; contrast; focus; long translations; and RTL where required.

Use the OPPO A5 CPH2727 as a representative real-device target when available, but do not hardcode its dimensions or claim physical testing without evidence. Use approved screenshot references, emulator profiles and representative real-device runs.

**Acceptance**
- One design system, no competing theme/token systems.
- Every approved screen has complete content, action and state specifications.
- Screen hierarchy is clear, spacing intentional and no duplicated headers, clipping, overlap, hidden actions or unexplained blank space.
- Critical journey references are reviewed at target viewport sizes.
- Accessibility and localization requirements are explicit, not postponed as cosmetic polish.

### FYNX-P1-005 — Architecture decision records and contracts

**Purpose:** select a maintainable, secure, supportable architecture based on Phase 0 evidence.

**Required decisions**
1. Mobile framework/toolchain and rationale from equivalent Expo/Flutter/native POC evidence.
2. Backend framework/runtime and modular-monolith boundaries; worker separation only where justified.
3. Module ownership and dependency rules for identity, profiles/social, feed/content/media, messaging, Marketplace, orders, wallet/ledger, AI, notifications, trust/safety and admin.
4. Canonical data ownership, entity relationships, ERD/data dictionary and cross-module access rules.
5. API versioning, request/response/error conventions, pagination, validation, authorization and idempotency.
6. Realtime/event contracts, message ordering, reconnect/catch-up and notification delivery.
7. Database migration, transaction isolation, constraints, indexing, backup/restore and recovery strategy.
8. Media upload, storage, processing, authorization, retention and deletion.
9. Search, cache and queue selection with measurable justification.
10. Deployment topology, environments, secrets, network boundaries, health checks, scaling and rollback.
11. Observability: structured logs, metrics, traces, audit, crash reporting, alerting and operational dashboards.
12. CI/CD, artifact provenance, dependency policy, code ownership and release controls.

**Deliverables**
- Approved architecture overview and module/dependency map.
- ERD/data dictionary and data ownership matrix.
- API contract catalogue and event schemas.
- Architecture Decision Records with alternatives, evidence, consequences and owner.
- Environment/deployment topology and migration/recovery plan.

**Acceptance**
- No ambiguous ownership of critical entities or cross-module write access.
- API and event contracts are versioned and testable.
- Migration, rollback, idempotency, concurrency and failure behavior are specified.
- Selected stack is supported by reproducible Phase 0 evidence and lifecycle rationale.

### FYNX-P1-006 — Security, privacy, safety and compliance baseline

**Purpose:** ensure trust and compliance shape the architecture and journeys from the beginning.

**Required work**
- Threat model and trust boundaries for mobile, API, workers, database, storage, realtime, AI, admin and external providers.
- Data inventory, purpose, sensitivity, access roles, retention, deletion/export and audit mapping.
- Authentication, session lifecycle, authorization matrix, staff/admin privilege boundaries and sensitive-action controls.
- Consent and policy versioning; privacy settings mapped to real server-side behavior.
- UGC, marketplace listing, reporting, blocking, appeals, moderation and escalation design.
- Age/region/country policy and prohibited/restricted category controls where applicable.
- AI provider/model governance, data-use boundaries, tool permissions, user confirmation, safety evaluation and audit.
- Vendor/SDK inventory, permissions, data flows, processor terms, security review, transfer/retention and exit strategy.
- App Store / Google Play classification, digital-goods versus physical-goods payment rules, privacy manifests and review obligations.
- Nigeria and other proposed launch-market legal questions with qualified owner/advisor and evidence gates; no invented legal conclusions.
- Payment, wallet, custody/escrow, payout and financial activation gates with written provider/legal approvals.

**Deliverables**
- Threat model and security control matrix.
- Data-flow, retention and deletion map.
- Consent/privacy/UGC/AI design requirements.
- Compliance applicability register, named owners and evidence gates.
- Vendor/SDK decision register.
- Financial capability activation matrix.

**Acceptance**
- Every sensitive data flow and privileged action has an owner, purpose, authorization and retention/deletion rule.
- No legal, store or provider approval is assumed.
- Gated financial features have safe disabled states and explicit approval conditions.

### FYNX-P1-007 — Traceability and test blueprint

**Purpose:** connect requirements to implementation and prove nothing is forgotten.

Create a traceability chain:

`USER REQUIREMENT → FEATURE ID → PERSONA/JOURNEY → ROUTE/SCREEN ID → API/EVENT → DATA OWNER → SECURITY/PRIVACY CONTROL → IMPLEMENTATION TASK → TEST CASE → EVIDENCE`

**Required work**
- Map every user requirement and Feature Register ID.
- Map every route/screen and cross-domain journey.
- Map every API/event and owning module.
- Map every permission, privacy rule, abuse control and compliance gate.
- Define unit, contract, API, database, integration, UI, screenshot, accessibility, security, performance and end-to-end tests according to risk.
- Define exact evidence required for PASS and how BLOCKED/NOT RUN/WAIVED states are represented.
- Assign accountable owner, reviewers, dependencies and phase task for every item.
- Establish a change-impact procedure so a changed feature or contract updates dependent screens, APIs and tests.

**Acceptance**
- No orphaned requirement, feature, route, contract, risk or test.
- Every task has one accountable owner and measurable acceptance criteria.
- Evidence rules distinguish source presence, mock behavior, CI, native builds, device behavior and production readiness.

### FYNX-P1-008 — Project Owner blueprint review and Phase 2 authorization

**Purpose:** formally approve the blueprint and decide whether the project is ready to begin implementation.

**Review pack**
1. Product scope and release matrix.
2. Expanded Master Specification and Feature Register.
3. Route/navigation contract and complete screen map.
4. Design system and screen specifications.
5. Architecture decisions, ERD, API/event contracts and deployment topology.
6. Security/privacy/AI/compliance baseline.
7. Traceability and test blueprint.
8. Dependency schedule, ownership, risks, open decisions and budget/provider assumptions.
9. Phase 0 evidence references and any reopened Phase 0 defects.
10. Phase 1 exit checklist and Phase 2 proposed entry plan.

**Gate rules**
- Project Lead performs the evidence and consistency review and recommends GO / HOLD / NO-GO.
- Project Owner reviews and explicitly approves or rejects the blueprint.
- Approval of Phase 1 does not automatically authorize Phase 2.
- Phase 2 production foundation work begins only after a separate explicit Project Owner authorization and agreed scope, owners, environments and safeguards.

## 5. Recommended execution sequence and review milestones

| Milestone | Tasks | Review output |
|---|---|---|
| P1-M0 — Evidence intake | Phase 0 exit evidence, open decisions and requirements | Evidence index and conflict list |
| P1-M1 — Product scope | P1-001 | Approved personas, release matrix and gates |
| P1-M2 — Feature contracts | P1-002 | Complete feature specifications |
| P1-M3 — Journey and route lock | P1-003 | Canonical route map and navigation decision |
| P1-M4 — Visual blueprint | P1-004 | Design tokens, screen specs and reference journeys |
| P1-M5 — Architecture lock | P1-005 | ADRs, module map, ERD, API/event contracts |
| P1-M6 — Trust and compliance | P1-006 | Threat/data/vendor/compliance baselines |
| P1-M7 — Verification blueprint | P1-007 | Traceability matrix and test plan |
| P1-M8 — Owner gate | P1-008 | Signed Phase 1 decision and Phase 2 authorization decision |

Workstreams may run in parallel only after file ownership, shared interfaces and decision dependencies are recorded. Product, UX, architecture, security, compliance and mobile design must review shared contracts together before they are locked.

## 6. Required screen and feature review method

For every screen or capability, use this review sequence:

1. Confirm the user problem, persona and feature ID.
2. Inspect the existing FYNX 2.0 specification and relevant old-project evidence; classify ADOPT / ADAPT / REJECT / INVESTIGATE.
3. Research established interaction conventions for the same use case and record what FYNX will adopt or adapt.
4. Map entry point, primary task, alternate paths and return behavior.
5. Specify all visible content and controls, including what each control does.
6. Define UI state, API/data contract, permission and server-side authorization.
7. Define loading, empty, error, retry, offline, success and disabled behavior.
8. Check privacy, abuse, moderation, notification, analytics and accessibility implications.
9. Produce compact, standard and expanded visual references where layout materially changes.
10. Review spacing, alignment, typography, contrast, touch targets, safe areas, keyboard, scroll and back behavior.
11. Define functional, visual, accessibility and security acceptance tests.
12. Obtain Product Owner/Project Owner approval where the decision affects product scope or visual direction.

A screen is not approved because a mockup looks attractive. It must also be usable, accessible, responsive, connected to real contracts and consistent with the complete journey.

## 7. Initial decisions that must remain open until evidence/review

These are not silently decided by this planning document:

- Five-tab navigation is DECIDED: Home | Discover | Create | Messages | Me. P1-003 validates route mechanics and screen hierarchy; it does not reopen tab count.
- Final mobile framework and supported toolchain.
- Final backend framework/runtime and hosting topology.
- Nigeria first / NGN initial currency is agreed under DEC-014. Age eligibility, localization rollout and any later-market sequence remain to be confirmed.
- Final CORE/GATED/LATER/EXCLUDED disposition for each feature.
- Search, realtime, push, media processing and AI provider choices.
- Final design-token values, typography and motion system.
- Wallet and payment-provider capabilities, legal structure and approval gates.
- Any advanced capability whose cost, safety or support burden has not been validated.

Each open decision must have a stable DEC identifier, options, evidence, consequences, accountable owner, decision deadline/trigger and safe interim behavior.

## 8. Phase 1 exit checklist

Phase 1 may be recommended for closure only when all are true:

- [ ] Every user requirement and Feature Register ID has a reviewed release disposition.
- [ ] Every feature has a complete, buildable specification or an explicitly owned decision gate.
- [ ] One canonical navigation and route contract is approved.
- [ ] Every approved screen has a complete specification and visual acceptance reference.
- [ ] One coherent design system covers responsive layouts, accessibility and localization.
- [ ] Mobile/backend architecture and toolchains are selected with evidence and ADRs.
- [ ] Module/data ownership, ERD, migrations and API/event contracts are reviewed.
- [ ] Security, privacy, AI, trust/safety, compliance and vendor controls are specified.
- [ ] All requirements, routes, APIs, controls, risks, owners and tests are traceable.
- [ ] No competing source-of-truth documents or unresolved ownership conflicts remain.
- [ ] Risks, external approvals, dependencies, owners and safe disabled behavior are explicit.
- [ ] Project Lead's consistency review is complete.
- [ ] Project Owner explicitly approves Phase 1 closure.
- [ ] Project Owner separately decides whether to authorize Phase 2 production foundation implementation.

## 9. Phase boundary and prohibited work

Until the Project Owner authorizes the relevant later phase:

- Do not build production mobile screens, backend services or production database migrations under Phase 1.
- Do not merge isolated Phase 0 POC code into production/main as a shortcut.
- Do not activate live payments, wallet custody, escrow, payouts or provider transactions.
- Do not provision paid infrastructure or use real customer data without explicit authorization.
- Do not claim a feature, screen, native build, device journey, legal approval or provider approval is complete without the required evidence.
- Do not alter the approved Phase 0 task script or silently change DEC-029.

## 10. Change control

Any scope, navigation, visual, architecture, data, security or compliance change must:
1. Identify affected feature IDs, routes, contracts, tests and documents.
2. Explain user value, risk, dependencies and alternatives.
3. Update the canonical artifact and decision log.
4. Obtain the correct owner approval.
5. Update the traceability matrix and downstream acceptance tests.
6. Preserve previous decision history and supersession rationale.

---

**Planning status:** Active Phase 1 execution guide under DEC-040. P1-001 is IN_REVIEW. Phase 0 is closed; Phase 2 production implementation remains unauthorized until P1-001–P1-008 pass and the Project Owner grants separate authorization.


---

## 11. Phase 1 activation and P1-001 starting baseline — 2026-12-09

**Phase gate:** Phase 0 is closed under DEC-040. Phase 1 is active. This document is now the active execution guide; the canonical roadmap remains the authority for phase/task IDs.

### P1-001 baseline already decided

| Area | Current baseline | P1-001 action |
|---|---|---|
| Product identity | Connect. Discover. Trade. One connected social, communication, discovery, AI and commerce product. | Preserve this promise across all release slices and journeys. |
| Main navigation | Home | Discover | Create | Messages | Me | Fixed under DEC-010; P1-003 defines routes and mechanics, not a new tab-count decision. |
| Marketplace | First-class within Discover; contextual entry from Home product cards, product tags, shop/business profiles and notifications. Proposed Marketplace Home order: search → category shortcuts → one restrained curated/seasonal feature → featured and nearby shops → curated collections/deals/new arrivals/best sellers → compact product grid → Seller Centre shortcut. | Preserve visibility and define CORE discovery/listing journeys separately from gated checkout/payment. Use compact, consistent product cards with clear image, title, price, seller and meaningful availability/delivery cues; avoid oversized banners, duplicated search/title controls and clipped actions. Detailed screen contract belongs in P1-004. |
| Marketplace product video | Project Owner direction (2026-12-11): a seller listing may contain product photos plus an optional short product video; that same canonical listing video should be eligible for shoppable placement in Discover and remain available in the product gallery. | Carry through MKT-001/MKT-003/MKT-010 and CRT-003 scope mapping. Keep listing identity, seller, price and stock canonical; the Discover action must open the exact listing. Define eligibility, moderation, media lifecycle, captions/accessibility, low-bandwidth behavior and stale/unlisted handling in P1-002/P1-004. No implementation or release disposition is implied here. |
| Home and Discover separation | Home remains the personal connected feed; Discover remains exploration. Proposed Home order: app header/search → stories → AI entry → shortcuts (including Marketplace) → featured local businesses → shoppable social feed → handpicked product cards. Proposed Discover order: header/search → prominent Marketplace entry → trending topics → short-video/Reels and Live discovery → creators/people → nearby shops → curated products/collections. | Preserve separate user intent, ranking context and scroll state while reusing canonical posts/products. Home product cards and Discover shoppable product videos open the same authoritative Product Details route; back restores the exact source position. Detailed screen/state contracts belong in P1-003/P1-004. |
| Status / Stories (SOC-005) | The Feature Register already includes Status/Stories as a planned feature; the old FYNX repository provides reference evidence for text, photo, video and voice updates; audience choices (Everyone/Friends/Only Me); 24-hour expiry; viewer list; likes/reactions; replies that open private chat; owner archive and deletion. | Preserve SOC-005; do not create a duplicate feature ID. Carry these capabilities into the release matrix without assuming all are CORE or launch-enabled. Treat the old 24-hour lifetime and media/text limits as legacy reference values, not locked FYNX 2.0 decisions. In P1-002/P1-004 specify composer, viewer sequencing/progress, audience selection, expiry/archive, owner-only viewer list, reactions/replies, media processing, accessibility/captions, upload/retry/offline and empty/error states. P1-006 must define server-side audience/block enforcement, media authorization, viewer-list privacy, retention/deletion and abuse/reporting controls. Keep Status video separate from Marketplace listing video and ordinary feed/Reels video. Detailed Status work remains subject to its roadmap task and phase sequence; no implementation is authorized here. |
| Conventional voice/video calling | `MSG-003` and DEC-037 record calling as LATER / GATED. Calling is distinct from voice notes, AI voice and product/Status videos. | Keep it visible in the feature/release matrix as LATER / GATED. Do not expose active call controls until service, permissions, privacy, abuse handling, reliability, operating cost and end-to-end tests are approved. Product-listing video is a separate media capability. |
| Seller Centre | Located inside Marketplace, not a bottom tab. | Map seller onboarding, shop management and role-specific staff journeys. |
| Money Planner | EXCLUDED. | Retain exclusion; do not reintroduce through adjacent features. |
| Wallet | Product capability remains in the feature plan; real-money funding, withdrawal, custody, escrow/protected-funds, transfers and payouts are gated. | Separate harmless display/history design from legally/provider-gated money movement. |
| AI | FYNX Assistant remains part of product direction; AI Studio generation scope is not assumed. | Classify assistant tasks, data boundaries, user confirmation and provider gates. |
| Buyer protection / fulfillment | Seller-arranged local delivery and seller/customer pickup are the initial product model (DEC-032). The proposed inspection window is 24 hours after buyer-confirmed receipt; seller/rider evidence does not start it and an active dispute pauses automatic completion (DEC-033). Seller-paid platform fee direction is selected without a percentage (DEC-036). Paystack is a preferred candidate only (DEC-017). | Specify exact state transitions, evidence, dispute rules, fee calculation and provider/legal constraints. Do not implement custody, escrow, delayed settlement or payout without DEC-020 approval gates. |
| Visual direction | Premium clean mirror-glass / pearl-white direction from selected references. | Convert references into measured design tokens and accessibility-safe components in P1-004. |

### P1-001 decisions and confirmations still required

- Nigeria is the agreed first launch market and NGN the initial currency under DEC-014. Confirm launch age eligibility, localization rollout and any later market sequence; do not reopen the agreed Nigeria-first baseline without a new Project Owner decision.
- Assign CORE / GATED / LATER / EXCLUDED to every existing Feature Register ID, with rationale, dependencies, accountable owner, gate trigger and safe disabled behavior. This release matrix remains outstanding.
- DEC-033 records the 24-hour inspection product direction; DEC-034 records the consolidated Create Studio flow; DEC-036 records the seller-paid platform-fee direction; DEC-037 and DEC-038 record later/gated calling and advertising. These are not unresolved/open decisions, but their detailed release and activation conditions still need specification.
- DEC-035 remains RECOMMENDED, not approved; obtain the Project Owner's confirmation before treating the demo-persona assignment as binding.
- Confirm release dependency order across Identity, Social/Content, Messaging, Discover/Marketplace, AI, Wallet and Trust/Safety.
- Assign operational ownership and define user-support/moderation response expectations.

**P1-001 acceptance output:** a feature-ID-complete release matrix, persona/role matrix, launch-market/currency decision record, dependency map and explicit owner-gated decisions. The task is not DONE until these are reviewed and approved by the Project Owner.



---

## 12. Project Owner-approved cross-domain product requirements — 2026-12-11

**Phase:** 1 — Product Blueprint and Architecture Lock  
**Task:** `FYNX-P1-001` — Final product scope and release matrix  
**Status:** Owner-approved product direction; detailed feature contracts are inputs to P1-002, route details to P1-003 and screen/design details to P1-004.

On 2026-12-11, the Project Owner reviewed the cross-domain recommendations presented by the Project Lead and approved the recommendations the Project Lead had endorsed. The following records that agreement so the accepted requirements are not lost between workstreams.

**Interpretation and limits**
- These are approved product requirements and design principles for blueprint expansion. They are not, by themselves, CORE/Release 1 decisions, technical architecture selections, legal conclusions, provider approvals or implementation authorization.
- Preserve existing feature IDs. Expand these requirements under the existing IDs in P1-002; do not create duplicate features or a parallel feature catalogue.
- The formal Decision Log is authoritative for decision status. DEC-034 is now AGREED and DEC-037 is LATER / GATED; this section records their product direction but does not imply that release placement, technical design, legal/provider approval or implementation is complete. Any decision still marked OPEN or PROPOSED must remain so until the Project Owner changes its status through the Decision Log.
- Existing phase order, feature ownership, privacy/security rules and financial activation gates remain in force.

### 12.1 Identity, personal profiles and business identity

**Approved direction**
- Use one FYNX account with a linked personal identity and, where the person owns or is authorized to represent a business, one or more linked business/shop identities. Do not force a person to maintain unrelated login accounts merely to use personal and business features.
- Make the active identity/context clear when acting as a person versus representing a shop. Business actions must be authorized by the server against the user's current role and the specific business.
- Keep personal profile and public shop identity distinct in presentation while linking them through an explicit ownership/authorized-staff relationship.
- Reuse the canonical identity across profile, posts, follows/connections, Marketplace, seller tools, chat, orders, reviews and notifications. Profile sections may surface the person's permitted posts/videos and linked business/shop content without exposing private content.
- Define consistent follow, message, visibility, verification and block/restrict rules across personal and business surfaces.

**Existing IDs:** ID-001–ID-004, BIZ-001–BIZ-002, SOC-003, SAF-001–SAF-003.

### 12.2 One connected Create Studio

**Approved direction**
- Provide one canonical Create Studio and shared camera/gallery/media pipeline, with clear destinations for Post, Status and Marketplace Listing.
- Prefer choosing the destination before capture or gallery selection so the composer can request the right fields and editing tools. Allow the user to change destination before publishing, with a clear warning or preservation behavior if destination-specific content would be lost.
- Keep destination-specific publishing rules: a normal post is not a product listing; Status has its own audience/expiry; a Marketplace listing has structured product, seller, price, variant, stock and listing-media data.
- Support drafts, preview, upload progress, retry/resume and recovery without silently losing user work. Do not create separate competing camera systems or duplicate composer implementations.

**Existing IDs:** CRT-001–CRT-004, SOC-004–SOC-005, MKT-003–MKT-004, BIZ-002. **Decision status:** DEC-034 is AGREED. The detailed screen, data, permissions, failure and acceptance contracts remain to be completed under P1-002/P1-004.

### 12.3 Messages, groups and communities

**Approved direction**
- Keep direct conversations, small/medium groups and larger communities as related but distinct concepts.
- A group is primarily a bounded conversation space for its members. A community is a broader public or private interest/business space that may contain announcements, feeds and one or more related discussion groups or subgroups.
- Specify discovery, joining, invitation, membership approval, roles, moderation, mute/leave/report and member privacy separately for groups and communities.
- Build the messaging experience around reliable conversation tasks: requests, replies/threads, reactions, edit/delete policy, forwarding, pinning, media/document sharing, voice notes, search, delivery/read state and reconnect/retry.
- Allow canonical product, shop and order context to be shared in chat, with access checked against the viewer's current permissions and the listing/order state.
- Treat conventional voice/video calling as a separate capability from voice notes, AI voice and product/Status videos. Keep active calling controls gated because MSG-003 / DEC-037 are LATER / GATED, not because the decision remains OPEN.

**Existing IDs:** MSG-001–MSG-006, SOC-006, MKT-006, NTF-002–NTF-003, SAF-001–SAF-003.

### 12.4 Unified Activity and Notifications Centre

**Approved direction**
- Use one Activity/Notifications Centre with filters or grouped views rather than separate notification destinations for each product area.
- Cover relevant social, follow/connection, Status, group/community, message, Marketplace/order, wallet/security and AI task events according to enabled capabilities.
- Prioritize security and important order/account events without allowing low-value repeated events to overwhelm the user. Deduplicate grouped activity and respect per-category preferences and quiet controls.
- Every notification must resolve to the exact authorized destination. Deleted, private, blocked, expired or otherwise unavailable targets must fail safely and explain the outcome without leaking protected content.

**Existing IDs:** NTF-001–NTF-003, MSG-002, SOC-005–SOC-007, MKT-007–MKT-008, WAL-006, SAF-003.

### 12.5 Universal and natural-language search

**Approved direction**
- Provide one permission-aware search experience across people, posts, videos, groups/communities, products, shops and categories, with relevant filters and result-specific actions.
- Support natural-language intent such as finding affordable products or shops near a stated area. AI may interpret the query and refine filters, but results must come from authorized, current FYNX records and clearly distinguish verified listing facts from inferred relevance.
- Provide suggestions and user-controlled recent-search history, including deletion. Respect private profiles, blocked users, group membership, location consent and listing visibility; do not expose restricted records through search snippets or AI summaries.

**Existing IDs:** SRCH-001–SRCH-003, MKT-001–MKT-004, SOC-001–SOC-007, AI-003–AI-004, SAF-001–SAF-003.

### 12.6 Contextual FYNX Assistant and AI research

**Approved direction**
- Make the Assistant available in context—such as profile, Create, chat, product detail, Marketplace and Seller Centre—without creating duplicate assistants or confusing AI entry points.
- Support useful research beyond FYNX when enabled: retrieve external information, summarize findings, provide source links, and distinguish external claims from FYNX's own catalogue or account data.
- For shopping assistance, compare actual current FYNX listings and their canonical product details; do not invent products, prices, stock, sellers, reviews or availability.
- Allow the Assistant to prepare a seller/customer message or another consequential draft, but require the user to review and explicitly confirm before sending. The AI must not silently send, purchase, transfer, change settings, publish or perform another consequential action.
- Keep conversations and personal prompts user-scoped. Admin/product analytics should use aggregated and de-identified trends by default; do not expose individual private prompts, message contents or conversation histories to administrators as a routine analytics feature.
- Continue the agreed language direction for English, Nigerian Pidgin, Hausa, Igbo and Yorùbá across applicable Assistant and translation journeys. Language quality, user choice and safe handling of dialect/translation uncertainty must be specified.
- AI image/video generation and other advanced AI Studio capabilities are not automatically included by this approval; retain their existing open/gated status pending a separate scope decision.

**Existing IDs:** AI-001–AI-005, CMP-006, SRCH-001–SRCH-003, MKT-002–MKT-006, BIZ-001–BIZ-002, NTF-003.

### 12.7 Wallet information and financial boundaries

**Approved direction**
- Design the permitted read-only Wallet information experience around authoritative records: available/pending/failed/reversed status where legally and contractually appropriate, transaction history, detail, receipts and statements.
- Clearly distinguish order/payment status from Wallet ledger entries. Never invent a balance or imply funds are withdrawable, held by FYNX or protected by escrow unless the underlying approved legal/provider arrangement supports that exact representation.
- Funding, withdrawal, transfer, custody, escrow/protected funds, payout and bill payment remain disabled until the required jurisdiction-specific legal, regulatory and written provider approvals and Project Owner authorization are recorded. A read-only product design does not imply that any real-money capability is approved.

**Existing IDs:** WAL-001–WAL-006, PAY-001–PAY-002, MKT-007–MKT-008, MKT-012–MKT-016, CMP-005. **Governing boundary:** DEC-020 and the Phase 7/8 roadmap gates.

### 12.8 Central Privacy and Security controls

**Approved direction**
- Give users one discoverable Privacy & Security area rather than scattering important controls without a clear home.
- Cover profile/content visibility, blocked/restricted accounts, message/contact permissions, active sessions/devices, sign-out of other sessions, available stronger authentication, recovery, consent/policy controls, data export and account deletion.
- Use clear explanations and safe defaults. Each control must map to real server-side enforcement across every relevant entry point; a client toggle alone is not a privacy guarantee.
- Make settings searchable where useful, while preserving a coherent canonical settings hierarchy.

**Existing IDs:** ID-001–ID-004, SAF-001–SAF-003, CMP-001–CMP-003, CMP-008.

### 12.9 One Support & Safety Centre

**Approved direction**
- Provide one user-facing place to reach help and safety workflows, including report submission, block/restrict guidance, support requests, report/case status where safe to disclose, and appeals where available.
- Allow reporting from the relevant context (profile, post/video, message, group/community, shop or listing) and preserve the exact reported target and evidence under access controls.
- Keep staff case handling, moderation queues and private Owner Admin authority separate from the user's support interface. Staff must receive only the least privilege needed for their assigned role; sensitive actions require audit and appropriate approval.

**Existing IDs:** SAF-001–SAF-003, ADM-001–ADM-005, CMP-003, CMP-008.

### 12.10 Seller Centre, business teams and delegated roles

**Approved direction**
- Keep Seller Centre inside Marketplace and make it a practical daily business workspace, not a separate bottom tab.
- Organize core seller work around shop/profile management, product/listing management, inventory and order handling, with relevant customer conversations and support context.
- Permit a business owner to invite staff and grant limited, revocable roles such as product/listing manager, order manager or customer-support staff. Do not assume every staff member can access payments, financial reports, identity/security settings or Owner Admin.
- Apply business-scoped authorization on every API and action, record who performed material changes and provide a clear way to review/revoke staff access.
- Keep Project Owner Owner Admin distinct from business-owner tools and delegated operational staff administration.

**Existing IDs:** BIZ-001–BIZ-002, MKT-004, MKT-009, MKT-010, ADM-001–ADM-005.

### 12.11 Localization, accessibility and weak-network behavior

**Approved direction**
- Treat language, accessibility and unreliable connectivity as shared platform requirements, not optional visual polish.
- Carry English, Nigerian Pidgin, Hausa, Igbo and Yorùbá into the relevant high-value journeys, with consistent locale-aware currency/date/time formatting and a clear user language preference. Do not assume one currency or launch market until the P1-001 market decision is made.
- Provide a Data Saver mode or equivalent user control to reduce autoplay, media quality and unnecessary background loading while preserving user choice.
- Preserve drafts and unsent messages; make uploads resumable where technically supported; show clear queued, retrying, failed and completed states without claiming success before server confirmation.
- Specify screen-reader labels/semantics, focus order, text scaling, contrast, touch-target reachability, reduced motion and keyboard/safe-area behavior across compact devices.

**Existing IDs:** GLO-001–GLO-002, REL-001, CMP-009, CRT-001–CRT-004, MSG-001–MSG-006, NTF-001–NTF-003.

### 12.12 Optional contact sync and conversation personalization

**Approved direction**
- Contact discovery/sync must be optional, purpose-specific and preceded by clear consent. Do not silently upload an address book or use contacts for unrelated recommendations, advertising or AI.
- Retain useful chat personalization such as conversation backgrounds only where it does not reduce readability, accessibility, security or performance. Provide sensible defaults and user control.
- Keep contact permissions and chat appearance as separate settings and data purposes.

**Existing IDs:** ID-003, MSG-001–MSG-006, CMP-002, CMP-007, CMP-009.

### 12.13 Legacy capabilities not approved for automatic restoration

The following remain investigations or separate decisions; the 2026-12-11 agreement does not silently add them to the release scope:
- Calendar, reminders, to-do and personal planning: investigate only if a distinct FYNX user need is demonstrated; Money Planner, budget calendars and duplicate personal task-management tools remain excluded by the existing scope guardrail.
- Gifts: investigate purpose, recipient controls, funding model, abuse, refunds and store/provider treatment before proposing any feature.
- Invite-friends/referrals: retain as a possible lightweight growth capability for later review; define consent, spam prevention, attribution and incentives before approval.
- Live video: distinguish creator broadcasting from product listing video, Status video and conventional calls; keep separate until product, moderation, privacy, infrastructure and release decisions are made.
- Advertising and sponsored placement: remain separate, reviewable and gated by DEC-038, policy, billing classification, targeting/privacy and monetization approval.
- Advanced seller analytics, advertising automation and scheduling: remain deferred until core seller workflows and reliable measurement are established.
- Any additional legacy feature not explicitly approved: classify ADOPT / ADAPT / REJECT / INVESTIGATE from inspected evidence; do not restore it by assumption.

### 12.14 Shared visual and interaction quality

All screens covered by these requirements must use the existing FYNX 2.0 clean premium mirror-glass / pearl-white visual direction: restrained translucent or metallic surfaces, calm hierarchy, readable contrast and deliberate spacing. Keep layouts compact and polished on real phone viewports; avoid heavy saturated color blocks, oversized banners/cards, duplicate headings/search bars, clipped or hidden actions, cramped controls and unnecessary decoration. Use opaque surfaces wherever transparency harms clarity, accessibility or performance. The existing design system and UI rules remain authoritative; this section does not create a second theme or prescribe unmeasured token values.

### 12.15 P1-002/P1-003/P1-004 handoff checklist

Carry the approved requirements into the canonical artifacts as follows:
- **P1-002:** expand the existing feature IDs and full connected journeys, data/permission boundaries, failure states, notifications, abuse controls and test acceptance; update the Feature Register and Master Specification without duplicate IDs.
- **P1-003:** map the canonical routes, entry points, deep links, back/return behavior and state restoration while preserving Home | Discover | Create | Messages | Me.
- **P1-004:** specify each affected screen and interaction in the existing mirror-glass design system, including compact-device, accessibility, localization and Data Saver states.
- **P1-006:** validate identity delegation, contact consent, AI privacy, admin aggregation, moderation/support, staff privilege and financial restrictions in the security/privacy/compliance baseline.
- **P1-007:** trace every approved requirement to its feature ID, route/screen, API/event, data owner, control, implementation task, test and evidence.
- Keep all release dispositions and legal/provider/market decisions open until the applicable P1-001 evidence and explicit Project Owner decisions are complete.

### 12.16 Trust, order, discovery and operational quality

The following seven capabilities are approved product-planning directions. They extend existing feature areas and must be specified through the existing Feature Register IDs; they do not create duplicate modules or authorize implementation.

#### A. Trust, seller reputation and buyer confidence
- Distinguish identity/business verification from seller performance or reputation. A verification indicator must state what was actually checked; it must not imply a guarantee of product quality or transaction safety.
- Define useful, abuse-resistant seller context such as completed-order history, review quality and response behavior, subject to privacy, minimum-sample and anti-manipulation rules.
- Give buyers clear access to relevant return, complaint and dispute information before committing to an order, where those policies and processes are actually supported.
- Allow sellers to respond to reviews under a transparent policy; detect and investigate fake, coerced, retaliatory or manipulated reviews without silently suppressing legitimate criticism.
- Never invent a seller score, verification status, completed-order count or buyer-protection promise.

**Existing IDs:** MKT-004, MKT-009–MKT-016, BIZ-001–BIZ-002, SAF-001–SAF-003, CMP-003.

#### B. Connected order tracking and lifecycle
- Define one canonical order lifecycle shared by buyer and seller views, with permitted states such as received, confirmed, preparing, dispatched, ready for pickup, delivered/collected, completed, cancelled, disputed and refunded as applicable to the actual fulfilment model.
- Define who may cause each transition, required evidence, timestamps, immutable history/audit needs, correction paths and invalid-transition handling.
- Link order state to relevant Activity/Notifications and contextual buyer/seller conversations without duplicating or contradicting the authoritative order record.
- Handle delivery, pickup, partial fulfilment, failed delivery, cancellation, dispute and refund as explicit variants rather than assuming every order follows one linear path.
- Do not claim live carrier tracking or guaranteed delivery unless an approved provider integration supplies that data.

**Existing IDs:** MKT-007–MKT-008, MKT-012–MKT-016, NTF-001–NTF-003, MSG-001–MSG-006, SAF-001–SAF-003.

#### C. User-controlled recommendations
- Give users understandable controls to express interests, request more/less of a topic or item, mark content not relevant, adjust recommendation preferences and reset relevant personalization where appropriate.
- Explain recommendation reasons in plain language where practical, distinguishing followed accounts, stated interests, contextual relevance, popularity and paid placement.
- Respect blocks, privacy settings, age/market restrictions, content eligibility, consent and Data Saver preferences throughout recommendation generation.
- Label sponsored or paid placement clearly and keep it distinguishable from organic recommendations; advertising remains subject to DEC-038 and all applicable policy, privacy, billing and owner-approval gates.
- Specify safeguards against repetitive, manipulative or engagement-only ranking and provide a meaningful non-personalized or less-personalized experience where feasible.

**Existing IDs:** SOC-001–SOC-007, SRCH-001–SRCH-003, MKT-001–MKT-004, CMP-002, CMP-007–CMP-009; advertising boundary DEC-038.

#### D. Account protection and recovery
- Specify suspicious sign-in and important account-change alerts, session/device review and revocation, secure recovery and step-up verification for sensitive actions where supported.
- Define risk-based controls for changes to credentials, recovery channels, business ownership/staff access and other high-impact settings, with accessible fallback and recovery paths.
- Warn clearly before irreversible or high-impact actions such as account deletion, explaining consequences, waiting periods and recovery limits where applicable.
- Make security events auditable and user-visible without exposing sensitive detection signals that would help attackers bypass controls.
- Apply controls server-side across sessions, APIs and connected devices; a client-only warning is not account protection.

**Existing IDs:** ID-001–ID-004, SAF-001–SAF-003, CMP-001–CMP-003, CMP-008.

#### E. FYNX Help and Learning Centre
- Provide one searchable Help and Learning Centre covering account setup/protection, safe buying and selling, shop setup, listings, inventory, orders, messaging, AI, privacy, reporting and support.
- Surface relevant help contextually from the screen or task where a user may need it, while retaining one canonical help destination and avoiding repetitive intrusive prompts.
- Keep instructions aligned with actual released functionality, market/provider limitations and current policies; clearly label unavailable or planned features.
- Include accessible, localized content and a route to human support or reporting where that service is available. Do not promise response times or support channels that have not been staffed and approved.

**Existing IDs:** SAF-001–SAF-003, CMP-003, CMP-009, NTF-001–NTF-003; coordinate with the support and moderation work in P1-002/P1-006.

#### F. Product and media quality safeguards
- Define validation for required product fields, price/variant/stock consistency, category fit, image/video format and size, duplicate or misleading listings, stale availability and prohibited/restricted content.
- Detect upload failures, incomplete processing and unsupported media explicitly; do not publish a listing or media asset as available until the authoritative processing and moderation states permit it.
- AI may suggest corrections, category choices, clearer descriptions or possible policy issues, but the seller must review and confirm material listing changes. AI suggestions must not silently alter price, stock, claims or policy outcomes.
- Provide correction and appeal paths for legitimate sellers, and retain auditable moderation outcomes with least-privilege access.
- Distinguish automated flags from confirmed violations and avoid presenting probabilistic detection as certainty.

**Existing IDs:** MKT-001–MKT-006, MKT-009–MKT-011, CRT-001–CRT-004, AI-001–AI-005, SAF-001–SAF-003, CMP-003.

#### G. Consistent failure, retry and recovery experience
- Define consistent, truthful states for message sending (queued/sending/sent/delivered/read where supported/failed), content publishing, listing creation, media upload and order/payment actions.
- A post, message, listing or payment must not be shown as successful solely because an animation completed or a client request was attempted; success requires authoritative server/provider confirmation appropriate to that action.
- Preserve drafts and unsent messages across navigation, app closure and recoverable failures. Use idempotency and duplicate-action protection for retries and consequential requests.
- Support resumable uploads where technically supported, with clear queued, retrying, paused, failed and completed states and user control over retry/cancel.
- Make offline, timeout, conflict, stale-state and partial-failure behavior explicit, including what has and has not been saved or submitted. Never imply a payment succeeded when provider confirmation is absent or ambiguous.
- Apply these principles consistently rather than inventing separate status semantics in each feature.

**Existing IDs:** REL-001, CRT-001–CRT-004, MSG-001–MSG-006, MKT-003–MKT-016, PAY-001–PAY-002, WAL-001–WAL-006, NTF-001–NTF-003, CMP-009.

### 12.17 Handoff for the seven additional capabilities

- **P1-002:** expand the existing feature specifications for seller trust/reviews, canonical order states, recommendation controls, account security/recovery, help content, listing/media validation and action-state/retry contracts. Reuse the existing feature IDs above.
- **P1-003:** define routes and deep links for seller reputation, order detail/tracking, recommendation preferences, security/session management and Help Centre; preserve safe return state and authorization checks.
- **P1-004:** design buyer/seller order timelines, trust disclosures, recommendation controls, security/recovery flows, contextual help and consistent queued/sending/failed/retry feedback in the approved mirror-glass system.
- **P1-006:** threat-model reputation manipulation, review abuse, account takeover, staff privileges, moderation decisions, recommendation privacy and AI-assisted listing validation; define retention, appeals and audit requirements.
- **P1-007:** trace each requirement to feature ID, route/screen, API/event, data owner, policy/control, implementation task, test and evidence.
- All seven remain product-planning requirements. Their release disposition, technical design and any legal/provider dependencies remain subject to P1-001 evidence and the applicable owner/approval gates.


### 12.18 Final cross-domain trust, policy and operational gap checks

The following eight areas were checked against the existing Feature Register, Master Specification, Navigation and Screen Map, Security/Privacy/AI Rules and Compliance Rules. They are **not eight new standalone features**: the requirements below deepen existing feature IDs and must be traced through P1-002, P1-003, P1-006 and P1-007. Existing legal, policy, release and provider gates remain authoritative.

#### A. Age assurance and child safety
- Define the minimum-age and age-assurance approach for each launch market and feature, based on qualified legal/policy review; do not assume one global age rule or collect identity documents without a justified, approved need.
- Specify age-appropriate defaults, access restrictions and safeguards for messaging, public discovery, user-generated content, recommendations, AI interactions, marketplace access and any future live features.
- Define grooming, exploitation, sexual-content, self-harm and other child-safety reporting/escalation pathways, evidence preservation, trained reviewer access and urgent handling responsibilities.
- Prevent adults from bypassing age-related restrictions through alternate accounts or business profiles; define proportionate detection, enforcement, appeal and false-positive correction.
- Minimize children's data, restrict profiling/targeted advertising as required, and define retention/deletion and guardian involvement only where legally appropriate.
- **Existing IDs:** CMP-003, CMP-001–CMP-002, SAF-001–SAF-003, ID-001–ID-004, SOC-001–SOC-007, MSG-001–MSG-006, AI-001–AI-005, MKT-001–MKT-016.

#### B. Fraud, scams and marketplace abuse
- Threat-model buyer and seller scams including fake shops/identities, counterfeit or misrepresented goods, off-platform payment pressure, phishing, impersonation, review manipulation, account takeover, refund abuse, delivery/pickup disputes and collusion.
- Define risk signals, user warnings, reporting routes, investigation queues, proportionate restrictions and appeal/recovery paths; distinguish a risk signal from a confirmed violation.
- Protect sensitive actions with server-side authorization, rate limits, step-up checks where appropriate, idempotency and auditable state transitions.
- Make payment instructions explicit and consistent with the approved provider flow; warn users against unofficial payment destinations and never imply FYNX protection for off-platform transactions.
- Define incident patterns and aggregate abuse metrics without exposing private user conversations to routine admin analytics.
- **Existing IDs:** SAF-001–SAF-003, CMP-003–CMP-005, MKT-004, MKT-007–MKT-016, ID-001–ID-003, PAY-001–PAY-002, WAL-001–WAL-006, NTF-001–NTF-003.

#### C. Buyer/seller policies and transaction clarity
- Specify buyer and seller terms, listing rules, prohibited/restricted goods, eligibility, fees, fulfilment, delivery/pickup, cancellations, returns, refunds, complaints and dispute handling for each approved market.
- Present material terms, total price/fees, seller identity and relevant fulfilment/return information before the buyer commits; avoid hidden charges and ambiguous responsibility.
- Define evidence requirements, timelines, decision authority, communication, escalation and appeal for complaints and disputes; do not invent response deadlines or guarantee outcomes before operational approval.
- Keep order, payment-provider status, refund status and any Wallet ledger record distinct and reconciled; no user-facing state may overstate what the provider or fulfilment evidence confirms.
- Require policy versioning, acceptance records, effective dates and controlled policy updates; obtain qualified legal review before launch in each market.
- **Existing IDs:** MKT-007–MKT-016, PAY-001–PAY-002, WAL-001–WAL-006, CMP-001, CMP-004–CMP-005, SAF-001–SAF-003. **Governing gates:** DEC-020 and relevant payment/provider approvals.

#### D. Business verification and staff accountability
- Define what business verification proves, which evidence is required, who reviews it, expiry/reverification rules and how corrections or appeals work; do not equate verification with a guarantee of seller conduct.
- Define business ownership and authorized-representative changes, including secure transfer, dispute handling and protection against unauthorized takeover.
- Specify staff invitations, role grants, scope, expiry/revocation and approval for sensitive actions; apply least privilege to products, orders, customer support, financial visibility and account administration.
- Attribute material actions to the individual staff identity and business context; keep tamper-evident audit history and alert owners to sensitive changes.
- Prevent delegated business staff from acquiring Project Owner privileges or unrestricted access to unrelated businesses, private user data or regulated financial controls.
- **Existing IDs:** ID-001–ID-004, BIZ-001–BIZ-002, MKT-004, MKT-009–MKT-010, ADM-001–ADM-005, CMP-004, CMP-007–CMP-008.

#### E. Copyright, intellectual property and content ownership
- Define user rights and responsibilities for uploaded photos, videos, audio, text, product images, logos and other media, including the limited licence FYNX needs to host, process, display and distribute content for the selected feature.
- Specify music/audio licensing boundaries for posts, Status, listing videos, creator content and any future live or AI-generated media; do not assume a track is licensed merely because it is available on a device or another platform.
- Provide accessible copyright/IP complaint and counter-notice processes where legally required, repeat-infringer handling, evidence retention and proportionate appeal.
- Define provenance and usage rights for platform assets, fonts, icons, stock media, generated assets and third-party SDK materials; retain licence records and attribution obligations.
- Ensure content removal, account deletion and retention exceptions respect legal holds and documented rights obligations without retaining data indefinitely by default.
- **Existing IDs:** CMP-010, CMP-002, CMP-007, CMP-003, CRT-001–CRT-004, SOC-001–SOC-007, MKT-001–MKT-006, AI-001–AI-005.

#### F. User data rights, consent and lifecycle control
- Create a data inventory linking each data category to purpose, lawful basis/consent where applicable, source, recipients/processors, storage region, retention period and deletion owner.
- Define user journeys for access, correction, export, deletion, consent withdrawal and privacy complaints, including identity verification, status updates, exceptions and completion evidence.
- Specify what happens to related data across posts, messages, media, orders, reviews, business records, AI conversations, analytics, backups and third-party processors when an account is closed or a request is made.
- Distinguish deletion, deactivation, archival and legally required retention; explain limits to users before confirmation and avoid promising immediate erasure where backups or lawful retention apply.
- Require purpose limitation and data minimization for contacts, location, device signals, AI prompts, recommendation profiles and analytics; prohibit secondary use without a valid documented basis.
- **Existing IDs:** CMP-001–CMP-002, CMP-007–CMP-008, ID-001–ID-004, AI-001–AI-005, SRCH-001–SRCH-003, SAF-001–SAF-003.

#### G. Support, moderation and operational readiness
- Define support ownership, staffed hours, escalation paths, severity levels and realistic service expectations before publishing support promises; distinguish automated acknowledgements from human review.
- Specify operational queues and runbooks for account recovery, fraud, child safety, content reports, marketplace complaints, payment reconciliation, privacy requests, security incidents and appeals.
- Define incident response roles, evidence handling, communications, regulator/provider notification assessment, service restoration and post-incident review.
- Establish operational monitoring and alerts for failed payments/webhooks, stuck orders, media-processing failures, message delivery problems, abusive activity and data export/deletion backlogs.
- Define safe degraded-mode behavior and user communication when support, moderation, payment providers or other critical dependencies are unavailable.
- **Existing IDs:** SAF-001–SAF-003, ADM-001–ADM-005, CMP-003, CMP-005, CMP-008, OBS-001–OBS-002, PAY-001–PAY-002, MKT-007–MKT-016, REL-001.

#### H. AI boundaries, accountability and user control
- Specify allowed AI capabilities, prohibited actions, data access scopes, model/provider boundaries, retention settings and evaluation requirements for each AI feature; AI must not gain broad access merely because the user is signed in.
- Require user review and explicit confirmation before AI sends messages, publishes content, changes listings/settings, places orders or performs any consequential action.
- Clearly label generated or AI-assisted content where appropriate, distinguish suggestions from verified facts and provide source links for external research; do not fabricate FYNX listings, prices, stock, reviews, policies or transaction states.
- Keep private prompts and conversations confidential from routine admin access; default product analytics to aggregated/de-identified trends with tightly controlled, audited exceptional access.
- Define prompt-injection and untrusted-content defenses, tool allowlists, authorization checks at execution time, rate/cost controls, abuse monitoring, fallback behavior and user reporting/correction.
- Preserve user choice over AI use and language, and define safe behavior when confidence, translation quality or external source reliability is insufficient.
- **Existing IDs:** AI-001–AI-005, CMP-006, CMP-007–CMP-008, SRCH-001–SRCH-003, ID-001–ID-004, SAF-001–SAF-003.

### 12.19 Handoff and closure criteria for the eight checks

- **P1-001:** identify market-dependent requirements, accountable decision owners, evidence gates and any CORE/GATED/LATER/EXCLUDED implications. Do not infer launch-market legal conclusions or release dispositions from this checklist.
- **P1-002:** expand the existing IDs with complete user/staff journeys, roles, data, policy rules, states, escalation, recovery and acceptance criteria.
- **P1-003:** define canonical entry points and safe routes for age-related controls, reports/appeals, business verification/staff management, data requests, support cases and AI controls; preserve authorization and return state.
- **P1-006:** complete threat models, data/consent maps, child-safety and moderation procedures, IP/licensing controls, business/staff privilege matrix, incident runbooks and AI governance; record qualified legal/provider review evidence where required.
- **P1-007:** trace every requirement to its existing feature ID, route/screen, API/event, data owner, policy/control, implementation task, test and evidence.
- Treat each area as **specified only when** its owner, applicable markets, user/staff journey, authority, data handling, failure/appeal path and measurable acceptance evidence are explicit. Unresolved items must remain visible in the decision log with an owner and required evidence.
- This checklist does not create new feature IDs, approve a launch market, establish legal compliance, authorize financial functionality, settle DEC-020/DEC-034/DEC-036/DEC-037/DEC-038, or authorize Phase 2 implementation.

## 13. Project Lead recommended Release 1 disposition — for Project Owner review

**Status: PROPOSED, NOT APPROVED.** This recommendation is prepared to make release scope concrete and prevent developers from guessing. Coverage check: all 81 current Feature Register IDs are mapped exactly once. The proposed distribution is 63 CORE, 14 GATED, 3 LATER and 1 split CORE/LATER row (AI-005). No item is marked EXCLUDED without a separate Project Owner decision; Money Planner remains excluded under DEC-004. It is not an implementation authorization, provider approval, legal conclusion or substitute for the Project Owner's P1-001 gate. The Feature Register remains the canonical feature-ID inventory; this table is the release-disposition view and must be updated in place when approved.

**Disposition meanings**
- **CORE:** required for a coherent first public product release, subject to its own complete requirements, security, QA and operational gates.
- **GATED:** specify and design now, but keep disabled until the named legal/provider/security/operational trigger is met. A disabled or sandbox-only route must not imply a live capability.
- **LATER:** intentionally deferred from the first public release; retain the feature and its ID for a later phase/release.
- **EXCLUDED:** removed from the product scope only by an explicit Project Owner decision. No Feature Register item below is silently excluded. Money Planner remains explicitly excluded under DEC-004.

**Important split-scope rule:** where an existing feature ID combines multiple capabilities, the table states which part is CORE and which part is deferred/gated. P1-002 must split these into atomic requirements without creating duplicate feature IDs. CORE does not mean every sub-capability under that ID ships on day one.

| Feature ID | Domain | Feature group | Recommended disposition | Release boundary / rationale |
|---|---|---|---|---|
| ID-001 | Identity | Registration, login, recovery, sessions | **CORE** | Account creation, sign-in and recovery are foundational. |
| ID-002 | Identity | Personal/business profiles, verification, privacy | **CORE** | Personal/business identity and privacy are needed across all journeys; verification must be evidence-backed. |
| SOC-001 | Social | Feed, posts, media, comments, reactions, follows | **CORE** | The connected social feed is a primary product surface. |
| SOC-002 | Social | Stories, groups, saves, sharing, discovery | **CORE** | Status, groups, saves and sharing are core social journeys; each capability still needs its own acceptance contract. |
| MKT-001 | Marketplace | Home, curated shelves, campaigns, categories | **CORE** | Marketplace discovery and browse are core; paid campaigns/sponsored shelves are excluded from this CORE scope. |
| MKT-002 | Marketplace | Search, filters, sort, recommendations | **CORE** | Search, filters and sorting are needed to find products and shops. |
| MKT-003 | Marketplace | Product details, variants, stock, specifications | **CORE** | Canonical product detail, variants and specifications are core catalogue requirements. |
| MKT-004 | Marketplace | Shops, seller onboarding, seller verification | **CORE** | Seller onboarding and shop identity are required for a multi-vendor marketplace; verification is shown only when approved evidence exists. |
| MKT-005 | Marketplace | Wishlist, collections, recently viewed, compare, price alerts | **LATER** | Wishlist, compare, price alerts and advanced collections can follow the core browse/listing journey. |
| MKT-006 | Marketplace | Product-context buyer/seller messaging | **CORE** | Product-context buyer/seller enquiries connect commerce and messaging without making chat authoritative for price or order state. |
| MKT-007 | Marketplace | Cart, checkout, payment, order confirmation | **GATED** | Specify the full cart/checkout journey now; live payment and order acceptance remain disabled until DEC-017/019/020 and provider/legal gates are satisfied. |
| MKT-008 | Marketplace | Fulfilment, tracking, returns, refunds, disputes | **GATED** | Specify order tracking, returns, refunds and disputes; activate live transaction handling only after provider/legal and operational approval. |
| MKT-009 | Marketplace | Verified reviews, seller centre, inventory, promotions, analytics | **CORE** | Seller Centre, product/inventory and order workspace are core; promotions and advanced analytics are deferred until real data and release need exist. |
| MKT-010 | Marketplace | Canonical product identity shared across Marketplace, Home, business profile, ads, chat, orders and reviews | **CORE** | Canonical product identity is a cross-domain integrity requirement. |
| MKT-011 | Marketplace | Campaign advertising with review, budgets, targeting, payment and metrics | **LATER** | Advertising is later/gated under DEC-038; no ads in private chats, Groups/Communities, Orders/Shop Chats, checkout or payment confirmation. |
| MKT-012 | Marketplace | Fee breakdown, immutable order fee snapshot and seller net accounting | **GATED** | Record the seller-paid fee direction, but do not charge until the rate, tax, provider fee treatment, disclosure and settlement model are approved. |
| MKT-013 | Marketplace | Protected order lifecycle, escrow state machine and dispute-safe release/refund | **GATED** | Specify the protected-order state machine; do not hold, custody, delay or release customer funds without DEC-020 legal/provider approval. |
| MKT-014 | Marketplace | Delivery vs pickup handover, evidence, inspection and completion | **CORE** | Seller-arranged delivery and pickup, evidence and buyer receipt are core product journeys; any funds-release effect remains gated. |
| MKT-015 | Marketplace | Inventory reservation, expiry, cancellation and concurrency protection | **CORE** | Catalogue stock integrity is core; reservation/expiry enforcement must be activated with the approved checkout transaction model. |
| MKT-016 | Marketplace | Provider webhook, verification, refund, transfer and reconciliation | **GATED** | Provider webhooks, refunds, transfers and reconciliation are activated only with the selected and approved provider flow. |
| MSG-001 | Messaging | Canonical one-to-one and group conversations, message requests, attachments, voice notes and conversation membership | **CORE** | Direct/group conversations, requests, attachments and voice notes are core messaging. |
| MSG-002 | Messaging | Delivery/read status, retries, reconnect, search | **CORE** | Delivery/read state, retry, reconnect and search are required for reliable messaging. |
| MSG-003 | Messaging | Voice/video calling | **LATER** | Conventional calling is later/gated under DEC-037; do not expose active call controls. |
| AI-001 | AI | FYNX Assistant, persistent conversations, attachments | **CORE** | FYNX Assistant is a core product domain, subject to privacy, authorization and user-confirmation rules. |
| AI-002 | AI | Contextual writing, captions, product descriptions | **CORE** | Contextual writing and captions are useful core assistance; user reviews before publishing. |
| AI-003 | AI | Shopping and seller assistant | **CORE** | Shopping and seller assistance connects AI to Marketplace; external research must cite sources and actions require confirmation. |
| AI-004 | AI | Voice, AI search, recommendations | **CORE** | AI search and recommendations are core assistance; voice interaction is separately gated by safety, privacy and operating-cost review. |
| AI-005 | AI | AI Studio, history, privacy, usage controls and safety | **CORE / LATER** | History, privacy, usage and safety controls are CORE whenever AI is available; advanced AI Studio/generation capabilities are LATER and require separate scope/provider/IP review. |
| WAL-001 | Wallet | Wallet home, ledger history, receipts | **GATED** | Wallet information/history must not show invented balances; expose only accurate, legally permitted records after ledger/provider design approval. |
| WAL-002 | Wallet | Internal transfers, limits, risk controls | **GATED** | Internal transfers and stored-value movement require legal classification, provider approval, ledger controls and fraud operations. |
| WAL-003 | Wallet | External funding/payouts, disputes, reconciliation | **GATED** | Funding, withdrawal, payout and reconciliation require written provider/legal approval and tested financial controls. |
| CRT-001 | Create | Composer, camera/gallery, drafts, media editing | **CORE** | One Create Studio supports drafts, camera/gallery and destination-specific composition. |
| NTF-001 | Platform | Notifications, preferences, device routing | **CORE** | Notifications and device routing are shared product infrastructure. |
| SRCH-001 | Platform | Universal search across permitted entities | **CORE** | One permission-aware search entry spans supported FYNX entities. |
| SAF-001 | Safety | Report, block, appeal, moderation | **CORE** | Report, block, appeal and moderation are launch safety controls. |
| ADM-001 | Admin | Admin console, roles, audit trail | **CORE** | Role-based administration and audit are required for safe operation. |
| GLO-001 | Platform | Locale, language, currency, timezone | **CORE** | Locale-safe currency/date/time/language behavior is required from the first market. |
| OBS-001 | Platform | Logs, metrics, traces, crash and service health | **CORE** | Logs, metrics, traces and service health are required for safe operation. |
| ID-003 | Identity | Email/phone verification, device/session management, trusted devices, logout all sessions, account recovery and deletion | **CORE** | Verification, sessions, recovery and deletion are account-safety requirements. |
| ID-004 | Profiles | Profile photo/cover, bio, links, privacy, profile completeness, personal/business mode and verification badges | **CORE** | Profiles and personal/business context support social and commerce identity. |
| SOC-003 | Social | Home feed ranking, following/follower lists, friend requests/relationships, profile activity and suggested connections | **CORE** | Following, relationships and feed controls support the Home experience. |
| SOC-004 | Social | Post detail, threaded comments/replies, reactions, saves, reshares, mentions, hashtags and post privacy/audience | **CORE** | Post detail, comments, reactions, mentions and audience controls are core social interactions. |
| SOC-005 | Stories/status | Create/view stories, expiry, audience controls, reactions/replies, viewer list and story privacy | **CORE** | Status is a distinct social format with audience, expiry and privacy controls. |
| SOC-006 | Groups/communities | Create/join groups, public/private membership, roles, invite links, group feed, group chat, moderation and leave/report | **CORE** | Groups and Communities are separate connected destinations; community features require moderation and membership controls. |
| SOC-007 | Social safety | Block/mute/restrict, hide content, comment controls, report posts/profiles and appeals | **CORE** | Blocking, muting, privacy and reporting are launch safety requirements. |
| CRT-002 | Create/media | Camera/gallery permissions, capture, upload progress, drafts, crop, rotate, text overlays and basic image editing | **CORE** | Capture, permissions, upload and editing must use one shared media pipeline. |
| CRT-003 | Create/media | Video capture/upload, trimming, captions, thumbnail selection, playback, compression and upload recovery | **CORE** | Video capture/upload, captions, thumbnails and recovery are core media capabilities; listing videos remain canonical product media. |
| CRT-004 | Create/media | Media library, reuse existing uploads, content processing, transcoding, thumbnails and storage lifecycle | **CORE** | Media reuse, processing, thumbnails and lifecycle are shared platform foundations. |
| MSG-004 | Messaging | Unified Messages Inbox with distinct Chats, Groups, Communities and Orders / Shop Chats destinations; shared permission-aware search, new-message entry, attachments, image/video messages, voice notes and shared media | **CORE** | The Messages inbox must keep Chats, Groups, Communities and Orders/Shop Chats distinct. |
| MSG-005 | Messaging | Group membership/roles, invite/remove, admin controls, mute, pin, search, report and leave; community membership/moderation remains a distinct entity and permission model | **CORE** | Group roles and controls are core; community membership/moderation remains a distinct permission model. |
| MSG-006 | Messaging | Message edit/delete policy, reply/thread, reactions, forwarding, typing/presence and delivery/read receipts | **CORE** | Message edit/delete, reply, reactions, forwarding and receipts require explicit policy and abuse controls. |
| NTF-002 | Notifications | In-app notification centre, unread state, preferences, quiet controls, push delivery and deep-link routing | **CORE** | A unified Activity/Notifications Centre with preferences and authorized deep links is core. |
| NTF-003 | Notifications | Social, chat, marketplace/order, wallet/security and AI task notification types with deduplication | **CORE** | Notification types and deduplication support enabled product areas; wallet events appear only when wallet capability is enabled. |
| SRCH-002 | Search | Global search for people, posts, groups, products, shops and categories with permission-aware results | **CORE** | People, posts, groups, products and shops need unified permission-aware results. |
| SRCH-003 | Search | Search suggestions, recent searches, filters, ranking, typo handling and empty/error states | **CORE** | Suggestions, filters, ranking and safe empty/error states are required for usable search. |
| WAL-004 | Wallet | Wallet onboarding, balance display, currency, transaction detail, receipts and downloadable statements | **GATED** | Wallet onboarding and statements depend on the approved wallet/legal model; no simulated live balance. |
| WAL-005 | Wallet | Deposits/funding, withdrawals/payouts, internal transfers, bill payments where supported, limits and fees | **GATED** | Deposits, withdrawals, transfers and bill payments remain disabled until each supported service is approved. |
| WAL-006 | Wallet | Payment status, reversals, failed/pending states, reconciliation, fraud checks, disputes and support cases | **GATED** | Financial reversals, disputes and reconciliation are required before any live payment capability is activated. |
| SAF-002 | Trust & safety | Complaints/cases, evidence, moderation queues, policy enforcement, appeals and escalation | **CORE** | Case handling, evidence, queues and appeals require staffed operational processes. |
| SAF-003 | Trust & safety | Spam/abuse detection, rate limits, device/session risk, suspicious activity alerts and account protection | **CORE** | Abuse prevention, account protection and suspicious-activity handling are baseline safety controls. |
| ADM-002 | Admin | Admin dashboard, user/profile controls, seller verification, listing moderation and order/dispute support | **CORE** | Staff tools for user/seller/listing/order support require least privilege and audit. |
| ADM-003 | Admin | Announcements, reports, support tooling, role-based access, staff audit logs and sensitive-action approval | **CORE** | Support, announcements and staff controls are core operational capabilities with approval boundaries. |
| ADM-004 | Owner Admin | Private Project Owner console: platform dashboard, user/seller/marketplace/order oversight, financial reporting, moderation, announcements, AI/platform controls and analytics | **CORE** | Private Owner Admin is required for platform oversight; it is not part of consumer navigation. |
| ADM-005 | Owner Admin Security | Owner-level authority, delegated staff RBAC, step-up confirmation, privileged-action approval and immutable audit/access history | **CORE** | Owner authority, delegated staff RBAC, step-up confirmation and immutable audit are security requirements. |
| BIZ-001 | Business | Business profiles, shop identity, staff roles/permissions, shop settings and customer contact channels | **CORE** | Business identity and delegated shop staff roles connect personal and seller activity. |
| BIZ-002 | Business | Seller onboarding, seller centre, product/inventory/order operations and seller support | **CORE** | Seller onboarding and seller operations are central to a multi-vendor marketplace. |
| GLO-002 | Platform | Multiple languages, locale formats, currency display, time zones, country/region settings and RTL readiness | **CORE** | Plan English, Nigerian Pidgin, Hausa, Igbo and Yorùbá with staged translation quality and locale handling; RTL readiness is not a launch promise. |
| REL-001 | Platform | Weak-network behavior, offline/retry queues, upload resume, reconnect and graceful service degradation | **CORE** | Weak-network, offline, retry, resumable upload and reconnect behavior are essential for Nigerian mobile conditions. |
| OBS-002 | Platform | Crash reporting, performance monitoring, logs/traces, alerting, service health and incident audit | **CORE** | Crash/performance monitoring, alerts and incident audit are operational release requirements. |
| PAY-001 | Payments | Payment-provider abstraction, checkout authorization, signed webhooks, idempotency and settlement reconciliation | **GATED** | Provider abstraction, signed webhooks and idempotency are designed before integration; live checkout remains gated. |
| PAY-002 | Payments | Refunds, chargebacks/disputes, transfer reversals, payout reconciliation and financial audit | **GATED** | Refunds, chargebacks, reversals and payout reconciliation must be approved and tested before live transactions. |
| CMP-001 | Compliance | Policy register, jurisdiction/storefront applicability, owners, version monitoring and evidence | **CORE** | Applicable obligations, ownership and evidence must be mapped before release. |
| CMP-002 | Privacy | Consent/policy versioning, data inventory, data-subject requests, deletion orchestration and retention | **CORE** | Consent, data inventory, user rights, deletion and retention must be designed before collecting real user data. |
| CMP-003 | Trust & safety | UGC moderation, report/block, appeals, child-safety escalation and prohibited-content controls | **CORE** | UGC moderation, child-safety escalation and prohibited-content controls are release requirements. |
| CMP-004 | Marketplace compliance | Seller verification, prohibited/restricted product taxonomy, buyer/seller terms, complaints and takedowns | **CORE** | Seller verification, restricted products, buyer/seller terms and takedowns are marketplace release requirements. |
| CMP-005 | Payments compliance | Store billing classification, provider approval, KYC/AML partner controls, webhook audit and reconciliation | **GATED** | Payment compliance controls are mandatory before payment activation; do not enable financial flows until applicability and provider approvals are documented. |
| CMP-006 | AI governance | Provider terms, data-use consent, model registry, safety evaluation, user confirmation and audit | **CORE** | AI provider terms, data-use consent, safety evaluation and user confirmation are required for any AI release. |
| CMP-007 | Vendor governance | SDK/API inventory, privacy manifests, data processing terms, sub-processors, SBOM and risk review | **CORE** | Vendor/SDK inventory, data-processing terms and security/privacy review are required before adoption. |
| CMP-008 | Operational compliance | Incident response, breach notification, support cases, regulator requests and release evidence | **CORE** | Incident response, breach handling, support and regulator-request processes must be ready before launch. |
| CMP-009 | Accessibility | WCAG/platform accessibility targets, audits and assistive-technology regression | **CORE** | Accessibility targets and assistive-technology regression are release requirements. |
| CMP-010 | IP & licensing | Copyright complaints, counter-notices, media/music licences and asset provenance | **CORE** | Copyright/IP complaints, music/media licensing and asset provenance controls are required for UGC/media release. |

**Coverage check:** 81 of 81 current Feature Register IDs are mapped exactly once. The matrix is a Project Lead recommendation pending Project Owner review. All supporting P1-001 artifacts (persona/role matrix, Nigeria/NGN baseline, age recommendation, dependency map, operational ownership and risk/gate register) are complete; P1-001 is IN_REVIEW pending the Project Owner's acceptance or amendment.

## 14. P1-001 persona, permission and release-dependency baseline — 2026-12-11

**Status:** Project Lead recommendation for Project Owner review. This section defines product roles and dependency boundaries for the blueprint; it does not grant technical permissions or close CDEC-003/CDEC-012.

### 14.1 Personas and operating contexts

| Persona/context | Primary goals | Main destinations | Important boundaries |
|---|---|---|---|
| Visitor / signed-out | Understand FYNX and inspect permitted public information | Welcome, public shop/product/profile previews where enabled | No private content, messaging, purchase, posting or account data. |
| Registered personal user | Connect, publish, discover, message and manage their account | Home, Discover, Create, Messages, Me | Server-enforced audience, block, privacy, age and account-state rules. |
| Buyer | Find products, contact sellers and manage purchases | Discover/Marketplace, Product Details, Messages, My Orders | Can see only their own order/payment data; financial actions remain gated. |
| Seller / shop owner | Establish a shop, publish listings and operate orders | Shopfront, Seller Centre, Messages/Orders | Can manage only shops they own or are explicitly authorized to represent. Verification labels require approved evidence. |
| Creator | Publish social content and manage audience | Create Studio, Home, Discover, Profile | Creator status does not grant seller, moderator or admin permissions. |
| Group member | Participate in a bounded group conversation | Messages → Groups → Group Chat/Info | Membership-scoped content; group roles do not grant community or platform authority. |
| Community member | Discover and participate in a broader interest/business community | Messages → Communities → Community Detail | Community membership, feed and subgroup access are separate from group-chat membership. |
| Group owner/moderator | Manage the specific group | Group Info, member controls, report queue | Permissions are scoped to that group and audited. |
| Community owner/moderator | Manage the specific community and its discussion spaces | Community Detail, rules, moderation and linked groups | Cannot manage unrelated communities, private user accounts or financial records. |
| Shop staff | Perform delegated shop tasks | Seller Centre, assigned orders/listings/messages | Permission is granted per shop and task; no implicit owner access or personal-account takeover. |
| Support agent | Resolve user-submitted support cases | Support & Safety Centre / assigned case queue | Case-scoped, minimum necessary data; no general message browsing or financial execution. |
| Content moderator | Review reports and enforce content/community rules | Moderation queue, evidence and appeal views | No wallet, payment, seller-payout or Owner Admin authority unless separately assigned and justified. |
| Platform administrator | Operate assigned platform systems | Staff Admin and assigned operational tools | Least privilege, separation of duties, step-up for sensitive actions and immutable audit. |
| Project Owner | Govern the platform and review high-impact operations | Private Owner Admin | Highest authority, strong authentication, step-up confirmation and audit; financial execution remains gated. |
| Service identity | Perform a specific backend integration or scheduled task | Server-to-server only | Non-human identity, narrowly scoped credentials, rotation and audit; never treated as a user or staff role. |

**Identity rule:** one person may be a buyer, creator and seller. These are capabilities/contexts, not separate accounts. The active personal or business context must be visible, and every business action must be authorized against the specific shop and assigned role. A user role is not inferred from profile text, badges or client-side state.

### 14.2 Recommended first-release age position — owner and counsel gate

**Project Lead recommendation:** launch the first public FYNX release as **18+ only**, unless the Project Owner explicitly chooses a minors-inclusive launch and the child-safety, age-assurance, parental-consent, moderation and legal work is completed before release. This is a conservative product-risk recommendation, not a statement that Nigerian law universally requires every social app to be 18+.

Reasoning and limits:
- Nigeria's Data Protection Act 2023 section 31 requires parent/guardian consent where a data subject is a child and consent is the lawful basis, and requires appropriate age/consent verification mechanisms. The Act uses the Child's Rights Act meaning of “child”; the Child's Rights Act defines a child as a person under 18. Applicability and state-level legal position must be confirmed by qualified Nigerian counsel for FYNX's actual launch footprint.
- The NDPA section 31 reference to electronic services requested by a child aged 13+ does not itself establish a blanket independent-consent rule or a general minimum age for all social apps. Do not infer that 13+ is automatically sufficient.
- Google Play requires social apps/features that include children in their target audience to implement child-safety requirements; its child-safety standards include published standards, in-app feedback/reporting, CSAM response, legal compliance and a child-safety point of contact. Apple's UGC guidance requires filtering, reporting with timely response, blocking and published contact information; App Store age ratings must accurately reflect the actual content and capabilities.
- An 18+ product position reduces initial child-account exposure but does not remove the need for reporting, moderation, age-appropriate content controls or accurate store ratings. FYNX must not knowingly collect or retain a minor's data contrary to applicable law or policy.

**Decision status:** CDEC-003 (age floor/minors) and CDEC-012 (child-safety/moderation operations) remain OPEN in the Compliance Register. The Project Owner must accept or amend the 18+ recommendation, and qualified counsel must validate the launch policy before registration/UGC release. If minors are later admitted, create an approved child-safety capability plan before enabling accounts or social features for them.

**Primary research checked 2026-12-11:**
- Nigeria Data Protection Act 2023, section 31: https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf
- Child's Rights Act, 2003: https://www.nigeriarights.gov.ng/files/childrightact.pdf
- Apple App Review Guidelines (UGC): https://developer.apple.com/app-store/review/guidelines/
- Apple age-rating definitions: https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions
- Google Play Child Endangerment / Child Safety Standards: https://support.google.com/googleplay/android-developer/answer/9878809

### 14.3 Cross-domain release dependency map

| Capability | Must exist first | Depends on / enables | Hard gate or sequencing rule |
|---|---|---|---|
| Identity and account lifecycle (ID-001–ID-004) | Registration/recovery/security policy, role model, data inventory | Every authenticated social, messaging, seller, buyer, AI and admin journey | No client-only authorization; account recovery and deletion are designed before launch. |
| Shared media pipeline (CRT-001–CRT-004) | Identity, permission UX, upload authorization, storage lifecycle, moderation | Posts, Status, listing photos/videos, chat attachments and AI-approved media workflows | One reusable pipeline; no duplicate camera/editor systems; rights/moderation and resumable upload required. |
| Social and Status (SOC-001–SOC-007) | Identity, media, feed/content data, privacy/audience and moderation | Home, Discover, profiles, reactions, groups and communities | Audience/block checks server-side; child-safety and UGC operations before public release. |
| Groups and Communities (SOC-006, MSG-005) | Identity, membership model, roles, reporting and moderation | Group chats, community feeds, announcements and subgroups | Keep group and community entities/permissions distinct. |
| Messaging (MSG-001/002/004/005/006) | Identity, conversation membership, media, notification routing, abuse controls | Direct chat, group chat, shop/order context, shared content | Persist before broadcast; enforce membership and object authorization; calling is not part of this dependency chain. |
| Marketplace discovery/catalogue (MKT-001–006, MKT-009/010) | Identity/business profile, seller onboarding, canonical product model, media, search | Discover shelves, shopfront, product details, product-context chat, seller centre | Browse/listing can ship separately from live checkout; canonical product identity is mandatory. |
| Cart, checkout and transaction lifecycle (MKT-007/008/012/013/016, PAY-001/002) | Approved provider flow, fee model, order/ledger state machine, inventory concurrency, seller terms, fraud and support operations | Payment, order acceptance, fulfilment, refund, dispute and settlement | GATED by DEC-017/020 and written provider/legal approval. Sandbox success is not live approval. |
| Fulfilment and buyer protection (MKT-014/015) | Seller-configured delivery/pickup, evidence rules, order state machine, buyer receipt confirmation | Inspection timer, disputes, order completion and reviews | Proposed 24-hour window starts only after buyer-confirmed receipt; dispute pauses auto-completion; no unsupported custody promise. |
| AI Assistant (AI-001–AI-004) | Identity, scoped tool registry, privacy notice/consent, provider review, source/citation policy, safety evaluation | Contextual writing, shopping/seller assistance, search/research and translation | User confirmation before consequential actions; private data is not sent without feature-specific authorization. AI voice remains separately gated. |
| AI Studio (AI-005) | Media pipeline, IP rights, provider terms, safety evaluation and usage controls | Advanced creative tools | Advanced generation/editing scope remains staged; no assumption of image/video generation approval. |
| Notifications/search (NTF-001–003, SRCH-001–003) | Identity, canonical entity IDs, permissions, deep-link registry and preference model | Cross-domain discovery and return-to-task journeys | Every result/notification rechecks access at open time; deduplicate and avoid private-content leakage. |
| Wallet and financial records (WAL-001–006) | Legal classification, provider approval, ledger, reconciliation, fraud/risk and support | Read-only wallet information and any permitted money movement | GATED; no fabricated balance or enabled funding/transfer/payout without DEC-020 evidence. |
| Trust, compliance and administration (SAF-001–003, CMP-001–010, ADM-001–005) | Role separation, policy, reporting, case workflow, audit and staffing | Safe public launch and ongoing operations | Moderation, child safety, support, privacy requests and incident response must be operational, not merely documented in UI. |
| Localization, reliability and observability (GLO-001/002, REL-001, OBS-001/002) | Locale model, device/network matrix, privacy-safe telemetry and operational ownership | All product domains | Cross-cutting requirements apply from first release; no later phase may ignore them. |
| Advertising (MKT-011) | Approved ad policy, consent/targeting controls, seller/advertiser verification, billing and review operations | Sponsored Discover/Marketplace placements | LATER / GATED under DEC-038; no ads in private chat, Groups/Communities, Orders/Shop Chats, checkout or payment confirmation. |
| Conventional calls (MSG-003) | Realtime media service, consent/permissions, abuse handling, reliability, support and cost model | Voice/video calls | LATER / GATED under DEC-037; voice notes remain separate. |

**P1-001 completion status:** this section supplies the proposed persona/role model, recommended age position and dependency map. The operational ownership and risk records are now complete in Section 15. P1-001 is IN_REVIEW pending the Project Owner's acceptance or amendment of the release matrix, age recommendation and proposed operating-risk assumptions. P1-002 through P1-007 must expand the referenced contracts without changing these approved boundaries silently.

## 15. P1-001 operational ownership and release-risk register — 2026-12-11

**Status:** Initial role-based ownership and risk baseline for Project Owner review. Named individuals, response-time targets and service-level objectives must be assigned from the actual team and operating budget; none are invented here.

### 15.1 Accountability model

| Work / decision | Accountable role | Responsible contributors | Required evidence / boundary |
|---|---|---|---|
| Product scope, release disposition and phase gates | Project Owner | Project Lead, Product/UX | Written decision in the Decision Log; P1-001/P1-008 approval. |
| Cross-document consistency, task IDs and handoffs | Project Lead | All workstream leads | Canonical docs updated in place; ownership ledger; exact PR/commit/CI evidence. |
| User journeys, product rules and screen acceptance | Product/UX Lead | Design, research, Project Lead | Feature/route/screen contracts; approved reference mapping; usability/accessibility evidence. |
| Mobile architecture and client implementation | Mobile Lead | Mobile engineers, Design, QA | Supported toolchain, typed route/state contracts, device and runtime evidence. |
| Backend architecture, APIs, data integrity and integrations | Backend Lead | Backend engineers, Database/Platform | API/event contracts, ERD, migrations, authorization and concurrency tests. |
| Security, privacy and threat management | Security/Privacy Lead | Backend, Mobile, Compliance | Threat model, data-flow inventory, permission matrix, remediation and security test evidence. |
| Legal/regulatory applicability and provider permissions | Compliance/Legal Owner | Qualified Nigerian counsel, provider contacts, Project Owner | Written advice/approval for exact product flow; register with jurisdiction and review date. No engineering assumption substitutes. |
| Payments, fee model and reconciliation | Finance/Payments Owner | Backend, Compliance, provider | Approved fee schedule, provider flow, ledger/reconciliation model, refund/dispute rules and written provider approval. |
| UGC, child safety and moderation operations | Trust & Safety Owner | Moderators, Support, Compliance | Published policies, reporting/appeals process, escalation coverage, child-safety contact and staffing readiness. |
| Buyer/seller support and complaints | Support Operations Owner | Marketplace Operations, Trust & Safety | Case categories, evidence handling, escalation, response commitments and closure reporting. |
| Quality, accessibility and release verification | QA Lead | Mobile, Backend, Design, Security | Traceability matrix, test plans/results, device matrix, defect disposition and exact-head CI. |
| Hosting, observability, backup and incident recovery | Platform/SRE Owner | Backend, Security, Support | Environments, alerts, backup/restore evidence, incident and rollback runbooks. |
| AI behavior, provider governance and evaluations | AI Product/Engineering Owner | Security, Compliance, Product/UX | Model/provider register, prompt/tool permissions, source policy, evaluations, privacy and confirmation rules. |

### 15.2 Initial risk and gate register

| Risk ID | Risk / failure mode | Initial level | Owner role | Required mitigation / release gate |
|---|---|---|---|---|
| RSK-001 | Underage accounts or child-safety incidents in social, messaging, UGC or AI features | Critical | Trust & Safety + Compliance | Resolve CDEC-003/CDEC-012; age assurance, child-safety policy, reporting/escalation and counsel review before social release. Recommended 18+ initial position remains a proposal. |
| RSK-002 | Payment-provider flow does not support the intended marketplace settlement or protected-funds promise | Critical | Compliance + Finance/Payments | Written approval for exact flow; keep custody, delayed settlement, payout and wallet movement disabled under DEC-020 until proven lawful and provider-approved. |
| RSK-003 | Buyer/seller disputes, delivery evidence or receipt state incorrectly triggers completion/release | Critical | Marketplace Product + Backend + Support | Canonical order state machine, seller evidence vs buyer receipt separation, 24-hour proposed inspection start, dispute freeze, adversarial tests; no financial release without gate. |
| RSK-004 | Seller impersonation, fake verification, prohibited goods or fraudulent listings | High | Marketplace Operations + Trust & Safety | Evidence-backed seller verification, restricted-product taxonomy, listing review/report/takedown and audit. |
| RSK-005 | Inventory oversell or inconsistent stock during concurrent checkout | High | Backend + QA | Database constraints, reservation/expiry semantics, idempotency and concurrent integration tests before checkout activation. |
| RSK-006 | Private messages, contacts, location or identity evidence exposed to AI, staff or analytics | Critical | Security/Privacy + AI Owner | Data-flow map, purpose/consent, scoped tool registry, staff access audit, aggregation/de-identification and deletion controls. |
| RSK-007 | Prompt/tool injection or AI performs an unapproved consequential action | High | AI Owner + Security | Read/prepare/execute capability separation, server authorization, explicit user confirmation, adversarial evaluation and audit. |
| RSK-008 | Copyright/music/media rights infringement or non-consensual/unsafe media | High | Trust & Safety + Compliance + Product | Rights/provenance register, moderation, takedown/appeal workflow, licensed assets only and media safety controls. |
| RSK-009 | UGC harassment, scams, spam, impersonation or inadequate moderation response | High | Trust & Safety + Support | In-app report/block, queue ownership, severity triage, appeals, staffing and escalation before public release. |
| RSK-010 | Weak-network conditions cause lost drafts, duplicate sends/orders or failed uploads | High | Mobile + Backend + QA | Idempotency, resumable uploads, local draft recovery, retry/backoff and representative low-bandwidth tests. |
| RSK-011 | Unauthorized staff/owner actions or cross-shop data access | Critical | Security + Backend + Platform Admin Owner | Role matrix, shop-scoped authorization, step-up authentication, separation of duties and immutable audit tests. |
| RSK-012 | Accessibility, localization or device layout prevents users from completing critical tasks | High | Product/UX + Mobile + QA | WCAG/platform accessibility target, Hausa/Igbo/Yorùbá/Pidgin translation plan, font scaling, screen-reader and representative-device testing. |
| RSK-013 | Vendor/SDK policy, data-transfer or service outage creates legal/security/availability exposure | High | Compliance + Platform/SRE | Vendor/SDK register, contract/DPA review, subprocessor/region review, exit plan, timeouts and degraded-mode behavior. |
| RSK-014 | Incident, data loss or account compromise cannot be detected or recovered | Critical | Platform/SRE + Security | Privacy-safe observability, incident ownership, tested backup/restore, account recovery, containment and rollback runbooks. |
| RSK-015 | Advertising or monetization harms trust or violates consent/store/provider rules | High | Product + Compliance + Finance | Keep ads LATER/GATED under DEC-038; no prohibited placements; approve targeting, disclosures, advertiser checks and billing before activation. |

**Risk scale:** Critical = must be mitigated and verified before the affected capability or release can proceed; High = owner-approved mitigation and test evidence required before affected capability release; Medium/Low must be recorded with owner and review trigger. This is a qualitative initial screen, not a quantified risk assessment. Security, privacy, legal and financial critical risks cannot be waived by a schedule decision.

### 15.3 P1-001 remaining acceptance items

The P1-001 preparation work is complete and ready for Project Owner review. Coverage was checked against the current Feature Register: all 81 feature IDs appear exactly once in the matrix, with 63 CORE, 14 GATED, 3 LATER and 1 explicitly split CORE/LATER disposition (AI-005). The persona/role model, Nigeria/NGN baseline, 18+ recommendation, cross-domain dependency map, role-based operational ownership and 15-risk register are also recorded. P1-001 is therefore IN_REVIEW, not DONE: the Project Owner must accept or amend the release dispositions and age recommendation and confirm the proposed operating-risk assumptions. No legal/provider approval, live financial activation or Phase 2 implementation is implied. Once the Project Owner responds, reconcile only the changed decisions in the Decision Log, Master Specification, Feature Register and roadmap, then close P1-001 and start P1-002.
