# FYNX 2.0 — Numbered Phase Structure: Repository and Dependency Audit

**Audit ID:** PHASE-AUDIT-001  
**Prepared by:** Project Lead / Control Tower  
**Date:** 2026-12-07  
**Status:** Historical investigation adopted into DEC-029 and superseded for current phase status by the canonical roadmap and DEC-040.  
**Baseline inspected:** `main` at `1a31c6a94ba7ee3063847dd5e86cf57c1f82e337`; active POC branch at `2dfebe0972a9624388050aa0c1311dee48ede24b`; workstream PR heads checked 2026-12-07.

## 1. Why this audit was necessary

The request is not simply to number a list. FYNX has several existing planning structures that overlap but do not use the same sequence:

1. `docs/FYNX_ROADMAP.md` already defines Phase 0–9: product/technical lock, engineering foundation, identity/social, messaging, Marketplace, AI, platform completeness, Wallet foundation, Marketplace transaction release and release hardening.
2. `docs/FYNX_ROADMAP_AND_ACCEPTANCE.md` contains a separate 16-step planning sequence followed by an unnumbered implementation sequence.
3. Product/UX's Phase 0 route proposal groups implementation into seven groups (baseline, account/identity, social, discovery/communication, Marketplace/seller, AI, hardening).
4. Product/UX's screen proposal uses a different seven-group delivery order.
5. DEC-025 authorizes only an isolated technical POC, while the existing roadmap's Phase 0 includes broader product, legal, market and architecture decisions.
6. The current PRs and GitHub Actions do not yet apply one consistent phase/task identifier to every workstream update and workflow run.

Replacing these with a quick new list would create competing roadmaps and risk losing scope. This audit therefore reconciles them into one proposed numbered lifecycle, with explicit task IDs, feature mapping, dependencies and evidence-based gates.

## 2. Repository documents and evidence reviewed

The review covered the current READ FIRST protocol and AGENTS instructions; Master Product Specification; Feature Register; Navigation and Screen Map; Design System; UI/Navigation/Interaction Rules; Engineering and Delivery Rules; Professional Engineering Standard; Security/Privacy/AI Rules; Compliance and Platform Rules; Architecture Decisions; Decision Log; both roadmap documents; Multi-Chat Collaboration Rules; DEC-025 POC Authorization; approved TASK-01–TASK-12 acceptance script; Dashboard Handoff Contract; old-repository audit and adoption register; Product/UX route/journey and screen proposals; Architecture/Security/Compliance investigation; Phase 0 cross-workstream readiness, parity and execution evidence; current POC source, task ledger, workflow definitions, latest PR heads and exact-head CI evidence.

The old FYNX repository remains read-only. Its old UI and code are not the FYNX 2.0 design or implementation baseline. Relevant capabilities must continue to be classified ADOPT / ADAPT / REJECT / INVESTIGATE.

## 3. Important findings that change the phase arrangement

### 3.1 Phase 0 and Phase 1 must be separated

The current Phase 0 combines discovery, comparative POC, final product decisions, architecture lock and launch-market/legal questions. That makes it difficult to tell whether the team is researching a decision or has approved it. The proposed structure separates:

- **Phase 0:** investigate, compare, prototype, test, collect evidence and recommend.
- **Phase 1:** reconcile findings, approve product scope, lock the product blueprint and architecture baseline, and map every feature to a delivery task.

No production application implementation starts before Phase 1 exits.

### 3.2 Wallet and Marketplace transactions must remain separate gates

The Master Specification, Security Rules, Compliance Register, old Marketplace architecture and DEC-020 distinguish Wallet/ledger capability from Marketplace checkout, protected funds, custody, escrow, refunds and seller payouts. These have different legal/provider and operational dependencies. The proposed roadmap therefore retains separate Wallet foundation and Marketplace transaction phases. A mock ledger or sandbox test is never described as live money readiness.

### 3.3 Trust, privacy, accessibility and reliability are not late add-ons

The feature register and engineering/security/compliance standards make these cross-cutting requirements. They must be designed in Phase 1, built into the platform in Phase 2, integrated into each domain phase, and finally audited/closed in the platform-completeness and release gates. A later Trust/Safety phase is the final domain/operations completion point, not permission to postpone privacy, moderation, authorization or accessibility work.

### 3.4 AI must be a product capability, not an optional afterthought

The Master Specification and AI Specification identify AI as a core product domain. The proposed AI phase follows the availability of identity, social, messaging and Marketplace data so contextual assistant, search and seller capabilities can use real authorized data. AI foundations (provider boundary, capability registry, consent, audit, confirmation and safety) begin in Phases 1–2; user-facing capabilities are delivered in Phase 6. The exact AI Studio scope remains an explicit product decision.

### 3.5 Search, notifications, media and observability span domains

These are shared capabilities, not isolated screens. Their platform foundations start in Phase 2; their user journeys are delivered with the relevant domain; their cross-domain completeness is checked in Phase 9 and Phase 10. This avoids both premature overbuilding and accidental omission.

## 4. Proposed single numbered lifecycle

The proposed lifecycle is Phase 0 through Phase 12. It deliberately distinguishes the final app-ready milestone from post-launch operations.

| Phase | Name | Intended outcome |
|---|---|---|
| 0 | Product Discovery and Technical Validation | Evidence-based UX, architecture, platform, security and performance findings; isolated POC accepted or limitations explicitly unresolved. |
| 1 | Product Blueprint and Architecture Lock | One approved product/release blueprint, complete feature and route contracts, dependency map and production architecture decisions. |
| 2 | Core Platform Foundation | Reproducible mobile/backend foundation, identity/session/security primitives, design system, APIs/data, media, telemetry and delivery controls. |
| 3 | Identity, Social and Content Creation | Complete account/profile/social/feed/post/Status/group and creation journeys. |
| 4 | Messaging, Realtime and Notifications | Complete conversation, message, attachment, reconnect, notification and deep-link journeys. |
| 5 | Discovery, Marketplace Core and Seller Operations | Complete discovery, catalogue, product, shop, seller onboarding/listing and seller operations without unapproved live transactions. |
| 6 | AI Assistant and AI Studio | Safe, useful, user-controlled AI capabilities integrated with authorized FYNX domains. |
| 7 | Wallet Foundation and Ledger | Accurate wallet records, ledger, receipts and sandbox/non-live flows; no unapproved customer-fund movement. |
| 8 | Marketplace Transactions and Financial Activation | Full cart/order/payment/protected-funds/fulfillment/refund/dispute/payout lifecycle, only where lawful and provider-approved. |
| 9 | Trust, Safety, Administration and Global Platform Completion | Operational moderation/admin, privacy/compliance controls, localization, universal platform services and growth capabilities. |
| 10 | Cross-Domain Integration and Quality Assurance | All approved cross-domain journeys, security, accessibility, performance, resilience, recovery and regression evidence complete. |
| 11 | Release Candidate, Store Approval and Launch Readiness | Production-ready, store-compliant release candidate with operational, legal/provider, support and rollback gates satisfied. |
| 12 | Official Launch and Live Operations | Controlled rollout, monitoring, support, incident response, feedback and continuous improvement. |

**Final app completion distinction:** Phase 11 is the final pre-launch build-completion and release-readiness gate. Phase 12 is the official public launch and continuing operation; it is not another feature-building phase that must finish before the app can launch.

## 5. Feature-register crosswalk — no feature group silently dropped

Each feature ID has one primary delivery phase. Cross-cutting foundations may begin earlier, and their final integration/operational closure is verified in Phase 9–11.

| Feature IDs | Primary phase | Scope / boundary |
|---|---:|---|
| ID-001, ID-002, ID-003, ID-004 | 3 | Registration, authentication journeys, profiles, verification, privacy, account/device/session controls. Platform primitives begin in 2. |
| SOC-001, SOC-002, SOC-003, SOC-004, SOC-005, SOC-006, SOC-007 | 3 | Feed, posts, comments, reactions, follows/relationships, Status/Stories, groups/communities and social safety. |
| CRT-001, CRT-002, CRT-003, CRT-004 | 3 | Composer, camera/gallery, drafts, image/video creation and media-library journeys. Shared media infrastructure begins in 2. |
| MSG-001, MSG-002, MSG-003, MSG-004, MSG-005, MSG-006 | 4 | One-to-one/group messaging, requests, attachments, voice notes, delivery/read, reconnect, search and group controls. Conventional calls remain separately decision-gated. |
| NTF-001, NTF-002, NTF-003 | 4 | Notification centre, preferences, push/deep-link delivery and deduplicated domain notification types; cross-domain completion in 9–10. |
| MKT-001, MKT-002, MKT-003, MKT-004, MKT-005, MKT-006, MKT-009, MKT-010 | 5 | Marketplace discovery, catalogue/search/detail, variants, shops, wishlist/collections/compare, seller operations, canonical product identity and product-context chat. |
| BIZ-001, BIZ-002 | 5 | Business identity, shop/team roles, seller onboarding and seller operations. |
| SRCH-001, SRCH-002, SRCH-003 | 5 | Permission-aware universal search, results, suggestions, recent searches and filters across available FYNX domains. |
| AI-001, AI-002, AI-003, AI-004, AI-005 | 6 | Assistant, contextual writing, shopping/seller assistance, voice/search/recommendations and AI Studio; scope/provider/cost/privacy decisions must be approved. |
| WAL-001, WAL-002, WAL-003, WAL-004, WAL-005, WAL-006 | 7 | Wallet overview/history/receipts, ledger, limits/risk and money-operation states. Funding, transfers, withdrawals and payouts stay disabled unless Phase 8/legal gates are met. |
| MKT-007, MKT-008, MKT-012, MKT-013, MKT-014, MKT-015, MKT-016 | 8 | Cart, checkout, order lifecycle, fee snapshots, protected-funds state, fulfillment, inventory reservation, provider webhooks, refunds/disputes/payout reconciliation. |
| PAY-001, PAY-002 | 8 | Provider payment abstraction, signed events, idempotency, refunds/chargebacks/transfers and reconciliation. Sandbox only until approved. |
| MKT-011 | 9 | Campaign advertising, promotion review, budgets, targeting, billing classification and analytics; later/decision-gated, not a prerequisite for basic Marketplace. |
| SAF-001, SAF-002, SAF-003 | 9 | Report, block, mute, appeals, moderation cases, abuse/risk controls and operational workflows. Baseline enforcement begins in 2–5. |
| ADM-001, ADM-002, ADM-003 | 9 | Separate role-based admin/support/moderation console, staff permissions, sensitive-action approval and audit. |
| ADM-004 | 9 | Private Project Owner console for platform-wide dashboard, users, sellers, Marketplace, orders/disputes, financial reporting, moderation, announcements, AI/platform controls and analytics. Distinct from Me/Profile and Seller Centre. |
| ADM-005 | 9 | Owner-level authority and delegated staff RBAC, strong authentication, step-up confirmation, privileged-action approval and audit/access history. Financial operations remain legally/provider gated. |
| GLO-001, GLO-002 | 9 | Localization, language, locale/currency/time-zone, country/region and RTL readiness. Framework primitives begin in 2; domain tests throughout. |
| REL-001 | 9 | Weak-network, offline/retry, resumable upload, reconnect and graceful degradation. Reliability foundations begin in 2. |
| OBS-001, OBS-002 | 9 | Logs, metrics, traces, crash/performance monitoring, alerting and service health. Instrumentation begins in 2. |
| CMP-001, CMP-002, CMP-003, CMP-004, CMP-005, CMP-006, CMP-007, CMP-008, CMP-009, CMP-010 | 9 | Compliance governance, privacy, UGC, Marketplace, payments, AI, vendor, operational, accessibility and IP controls. Requirements start in 1; final evidence/release sign-off in 11. |

## 6. Work that must be cross-cutting in every phase

No phase may postpone these controls until the final hardening phase:

- Security, privacy, server-side authorization, tenant/user isolation and safe secrets.
- Accessibility, adaptive layouts, supported platform conventions and responsive behavior.
- Data ownership, retention/deletion, audit and consent.
- Loading, empty, error, retry, offline, stale, permission-denied and success states where applicable.
- Abuse prevention, reporting/blocking/moderation and safe failure.
- Analytics/notifications only with appropriate purpose, consent and privacy.
- Tests, regression coverage, observability, compatibility and documentation.
- Old FYNX evidence classification where a feature has relevant legacy behavior.
- Exact-commit evidence and honest treatment of failed, skipped, missing and untested checks.

## 7. Phase/task ID and GitHub reporting standard

Use stable identifiers:

- Phase: `FYNX-P0`, `FYNX-P1`, … `FYNX-P12`.
- Task: `FYNX-P0-001`, `FYNX-P1-001`, etc.
- Existing approved IDs such as `TASK-01`–`TASK-12`, `POC-PERF-01`, `PUX-P0-04` and `ARCH-001` remain intact and are mapped to the new phase/task register; they are not renamed or reinterpreted.

Every meaningful chat update, GitHub PR comment, issue, work-log entry and handoff starts with:

`FYNX PHASE <n> | FYNX-P<n>-<task> / <existing task ID> | <STATUS>`

Use the same phase/task ID in:
- PR title and first line of PR description;
- commit subject (for example, `FYNX-P0-004: complete TASK-06 reconnect parity`);
- workflow `run-name` (for example, `FYNX PHASE 0 — Isolated Technical POC | branch | SHA`);
- dashboard workstream/task record and evidence path;
- task/defect records and phase-exit report.

The foundation/governance workflow is cross-phase and must be labelled `FYNX GOVERNANCE — ALL PHASES`, not falsely assigned to a feature phase. Each phase-specific workflow must display its phase number.

A workstream cannot independently declare that the project has advanced to another phase. It reports its task evidence; the Project Lead audits it; the Project Owner approves the phase gate.

## 8. Phase completion and reopening rules

A phase is complete only when all mandatory tasks and acceptance criteria assigned to it are complete, all required evidence is attached to the exact tested commit, relevant automated and manual tests pass, dashboard/workstream records are current, no unresolved critical/high-risk blocker remains, all exceptions are explicitly approved and the phase-exit report is reviewed.

Use these statuses:
- `NOT_STARTED`
- `IN_PROGRESS`
- `BLOCKED`
- `IN_REVIEW`
- `DONE`

A phase cannot be marked DONE while any mandatory task is BLOCKED, failed, skipped, missing or untested. A green workflow does not prove the phase is complete. A task cannot be marked DONE because its source file exists.

Phase gate outcomes:
- **GO:** all mandatory exit criteria demonstrated; Project Lead recommends and Project Owner approves.
- **HOLD:** any mandatory criterion, evidence, approval or critical fix is missing; remain in the current phase.
- **NO-GO:** the phase outcome is unsafe, infeasible or no longer justified; stop and re-plan.
- A deferred feature is not silently marked done. It must be explicitly excluded from the current release by the Project Owner, assigned to a future phase/task, kept disabled where necessary and recorded with its dependencies and risk. This is not permission to bypass legal, security or data-integrity gates.

If a later phase reveals a missed requirement belonging to an earlier phase, create a defect/change record, identify the original phase/task, reopen that phase formally, update the affected acceptance tests and re-run the impacted gates. Do not conceal the omission in a later phase.

## 9. Current verified phase status — Phase 0

**Historical phase context:** Phase 0 — Product Discovery and Technical Validation. **Current phase:** Phase 0 closed with bounded GO under DEC-040 on 2026-12-09; Phase 1 — Product Blueprint and Architecture Lock — is active, with P1-001 the current task. The canonical roadmap and decision log govern any later status change.

Verified facts as of this audit:
- DEC-025 authorizes an isolated technical POC only; no production implementation, production services, paid cloud resources, real customer data, live money or merge to `main`.
- The shared Product/UX TASK-01–TASK-12 script is restored and approved for the POC.
- The cross-workstream ledger records completed backend slices for TASK-08 authorization, TASK-09 catalogue/product-context chat and TASK-10 audit-integrity extension. Their mobile journeys are not thereby complete.
- The source-level parity audit explicitly says matching task IDs/titles does not prove equivalent end-to-end behavior; multiple mobile tasks remain local simulations and native device/OS paths remain unverified.
- POC-PERF-01 has an equivalent Feed Performance Lab source implementation, but current-head CI run #189 (`47780783539`) fails two Flutter widget tests. Flutter analysis passes; the widget tests cannot find the destination title and text-scale control. Expo, backend and PostgreSQL/Redis jobs pass. Foundation checks #104 (`47780783637`) pass. This exact run is a failed overall POC workflow, not green.
- Current POC pins Expo SDK 54.0.0 / React Native 0.81.4, Flutter 3.38.1 / Dart 3.10.0 and Node 22.18.0. Official current documentation checked 2026-12-07 lists Expo SDK 58 / React Native 0.88 compatibility, Flutter 3.50 stable, and Node 26 LTS. The Architecture workstream has been asked to assess and pin current mutually compatible stable toolchains; do not blindly use pre-release versions.
- The user's OPPO A5 CPH2727, 6 GB RAM, is the primary Android physical-device validation target. Actual OS/API, logical dp dimensions, density, font scale, navigation mode and refresh rate must be recorded from the device; do not infer them from marketing specifications.
- No native physical-device performance trace or complete TASK-01–TASK-12 Expo/Flutter device journey is claimed by this audit.

**Therefore Phase 0 is not complete and no phase transition is authorized.**

## 10. Evidence-based gate design and references

The proposed gate model follows established lifecycle practice: define transition criteria for each phase, review the deliverables and evidence, record the decision authority and do not proceed when required criteria are unmet. It is tailored to FYNX; it is not a claim of certification.

- NASA Software Engineering Handbook, SWE-019: select and document a lifecycle with phase transition criteria: https://swehb.nasa.gov/spaces/SWEHBVB/pages/32604451/SWE-019%2B-%2BSoftware%2BLife%2BCycle
- NASA Software Engineering Handbook, entrance/exit criteria: https://swehb.nasa.gov/pages/viewpage.action?pageId=198771067
- U.S. HHS Stage Gate Reviews guide: review phase deliverables, exit criteria, known issues and decision outcomes before the next stage: https://www.hhs.gov/sites/default/files/ocio/eplc/EPLC%20Archive%20Documents/56%20-%20Stage%20Gate%20Reviews/eplc_stage_gate_reviews_practices_guide.pdf
- Expo current SDK compatibility: https://docs.expo.dev/versions/latest/
- React Native release support: https://reactnative.dev/releases/overview
- Flutter stable release notes: https://docs.flutter.dev/release/release-notes
- Node.js release/LTS status: https://nodejs.org/en/about/previous-releases

## 11. Project Owner review requested

This is a researched, reconciled proposal, not yet a Project Owner-approved change to the governing roadmap. Review the Phase 0–12 names, ordering, feature crosswalk and completion distinction. Once approved, this structure becomes the single numbered roadmap and all workstreams must use it. Until then, all current work remains explicitly Phase 0 and the interim Phase 0 reporting directive already posted on PRs #1–#4 applies.


### 9.1 Live status recheck after the audit handoff (2026-12-07 08:42 UTC)

- PR #4 advanced to commit `881bfc6743e3f3de03d25eb3f3f96e5af09d5119` (`Fix Flutter feed navigation target and widget interaction`).
- Exact-head POC workflow run #191 (`47782636310`) is running. At this check, Expo and backend jobs have passed; PostgreSQL/Redis and Flutter are still running. No overall pass is claimed.
- The source fix gives the Feed Performance Lab entry action a stable key, pushes through the root navigator and makes the widget tests wait for route transition/fixture loading. The full test result must be inspected before accepting the fix.
- The POC workflow still has no visible `run-name` containing Phase 0; the Architecture workstream has been directed to add `FYNX PHASE 0 — Isolated Technical POC` to the Actions run display.
- The Expo, Flutter and Node pins listed in Section 9 have not yet changed in the fetched current POC files. The requested stable-toolchain assessment remains open.
- These updates do not close Phase 0. Native device validation and complete mobile TASK-01–TASK-12 parity remain outstanding.


### 9.2 Exact-head result for POC run #191 (2026-12-07 08:43 UTC)

- Run #191 (`47782636310`) on `881bfc6743e3f3de03d25eb3f3f96e5af09d5119` completed with the Flutter job failing; Expo and backend passed. PostgreSQL/Redis was still running at the time of this check, so no overall pass is claimed.
- Flutter analysis passed. Three widget tests passed; two Feed Performance Lab widget tests still failed. The route title now appears, but the 300-entry fixture count is absent because the fixture FutureBuilder has not produced data at assertion time; the 200% text test times out in `pumpAndSettle` while the loading indicator continues.
- Architecture has been asked to fix the fixture-loading/test lifecycle deterministically without weakening assertions, rerun focused/full Flutter tests and then rerun the complete POC workflow.
- The POC workflow still lacks the required visible Phase 0 run name, and the stable toolchain assessment remains open.


---

## 12. Governance status reconciliation — 2026-12-07

This audit was written while the phase structure was still awaiting approval. Its historical findings and recommendation are retained, but its old status label must not be treated as the current project decision.

- **DEC-029 has since been approved on the canonical `main` branch.** The project lifecycle is now formally numbered Phase 0 through Phase 12, with explicit phase gates and exit reviews.
- **Phase 0 remains ACTIVE.** Approval of the lifecycle structure does not mean Phase 0 has exited, does not certify the POC, and does not authorize production implementation or deployment.
- The Master Product Specification remains a working foundation document; approval of the phase structure did not approve every product feature, screen, route, market, platform, payment provider or technical framework.
- DEC-025 continues to limit current technical implementation to isolated synthetic experiments. Production code, production credentials, live providers, real customer data, paid infrastructure and deployment remain outside the authorization.
- Current canonical governance is read from `main`; workstream branches and PR evidence are supporting records and must not supersede later approved main-branch decisions.
- Project status should therefore be read as: **Phase lifecycle APPROVED; Phase 0 ACTIVE; product scope and production architecture NOT YET APPROVED; production readiness NOT ESTABLISHED.**

