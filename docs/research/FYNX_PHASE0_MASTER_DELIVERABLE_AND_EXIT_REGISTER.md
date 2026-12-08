# FYNX 2.0 — Phase 0 Master Deliverable and Exit Register

**Phase:** FYNX Phase 0 — Product Discovery and Technical Validation  
**Document ID:** P0-EXIT-001  
**Status:** IN PROGRESS — NOT APPROVED TO CLOSE  
**Prepared:** 2026-12-08  
**Authority:** Project Lead integrates evidence; Project Owner alone approves the Phase 0 exit and Phase 1 transition.  
**Purpose:** One auditable index of every Phase 0 task, required deliverable, evidence source, outstanding work and exit condition. This register does not replace specialist reports or authorize production implementation.

## 1. Operating rule

Phase 0 is complete only when all nine tasks below have a reviewed outcome and required evidence, all critical failures are resolved or explicitly accepted by the Project Owner where acceptance is legally and technically permissible, cross-workstream conflicts are reconciled, and the Project Owner records an explicit GO decision.

A document being present, a PR being open, a workflow being green, a native binary compiling, or a feature appearing in a catalogue does not independently prove the relevant product journey or technical capability is complete.

Use these status values consistently:

- **COMPLETE — EVIDENCE REVIEWED:** deliverable and its required evidence exist, are current and have been reviewed.
- **PARTIAL:** useful work exists, but one or more required outputs or evidence are missing.
- **BLOCKED:** work cannot proceed until a named dependency or external decision is resolved.
- **OPEN:** work has not yet been completed or reviewed.
- **NOT APPLICABLE:** only where the Project Lead records the reason and approval.

Unknown, untested, skipped, queued, stale or unavailable evidence must never be reported as PASS.

## 2. Phase 0 task register

| Phase task | Required outcome and documentation | Current evidence | Status | Remaining closure work |
|---|---|---|---|---|
| **FYNX-P0-001 — Requirements and legacy evidence audit** | Reconcile Project Owner requirements, old-project evidence, current product scope, feature IDs and exclusions. Classify relevant legacy behavior ADOPT / ADAPT / REJECT / INVESTIGATE, with evidence and reason. Ensure no agreed requirement is orphaned. | Product/UX proposal PR #1; Feature Register and its legacy traceability appendix on PR #3; connected product/screen specification on PR #18; legacy evidence references in the specialist reports. | **PARTIAL** | Complete a requirement-to-feature-to-route crosswalk; verify every Project Owner correction and retained feature; review all legacy classifications against source/tests where available; identify conflicts and orphan requirements; record explicit exclusions and unresolved questions. |
| **FYNX-P0-002 — Product/UX journey and navigation investigation** | Reconcile route families, screen hierarchy, primary navigation, connected journeys, entry/back/deep-link behavior, screen states, accessibility and the selected visual direction. | Product/UX route/journey proposal PR #1; screen specification proposal PR #1; shared TASK-01–TASK-12 script; 20 visual references and 177-entry working route/surface catalogue in PR #18. | **PARTIAL** | Reconcile PR #1's stale five-versus-six-tab proposal against the Project Owner's later decision: five tabs — Home, Discover, Create, Messages, Me. Confirm route aliases/components/states are not counted as unique destination screens. Complete traceability from all requirements to canonical routes and major journeys. Record any usability research not performed as untested; do not invent participant results. |
| **FYNX-P0-003 — Architecture and toolchain investigation** | Compare mobile and backend candidates; define provisional module boundaries, data ownership, API/event contracts, queue, realtime, media, search, notification and infrastructure options; document trade-offs and decision criteria. | Architecture/Security/Compliance report PR #2; Architecture Decisions; Professional Engineering Standard; DEC-025 POC authorization; technical POC and toolchain evidence PR #4. | **PARTIAL** | Reconcile report recommendations with measured POC evidence; document selected/rejected/deferred options and rationale or leave the decision explicitly open; complete API/event/data ownership contracts and operational trade-offs; identify exact supported toolchain versions and compatibility; do not lock a production stack without evidence and Project Owner approval. |
| **FYNX-P0-004 — Comparative mobile POC** | Run equivalent React Native + Expo and Flutter experiments against the single approved TASK-01–TASK-12 script, synthetic fixtures and equivalent conditions. Record task outcomes, builds, accessibility, navigation, media, messaging and limitations per candidate. | POC PR #4; shared user task script; exact-head run #289 / 48034477813 on POC SHA 8a1dbb49ab8e7bca947a3d4994945b57f5adf465: backend, Expo, Flutter, PostgreSQL/Redis, native Android release and native iOS simulator jobs all completed successfully. | **PARTIAL** | Produce a task-by-task matrix for TASK-01 through TASK-12 for both candidates, with exact build/device/OS/SHA and PASS/FAIL/BLOCKED/NOT RUN. A passing CI build is not proof that all user tasks were completed. Record missing API-backed journeys, real media, deep links, notifications, accessibility and physical-device coverage. |
| **FYNX-P0-005 — Backend, security and reliability POC** | Test server-side authorization, sessions/revocation, private resources, messaging persistence/idempotency, inventory contention, ledger invariants, webhook verification, outbox/worker recovery, queue behavior and failure handling. | POC PR #4 and run log; PR #3 evidence update; integration candidate POC run #291 / 48048253504 and backend run #92 / 48048253515 completed successfully on candidate SHA 95f80c0a8e68bbb994869b1f8838ad3a1d1bda1b. POC run #291's native jobs were intentionally skipped; earlier native proof is run #289. | **PARTIAL** | Reconcile the latest code/test SHA with the candidate evidence; inspect actual job logs and test scope; close or explicitly retain all open security/reliability defects; complete adversarial tests and process/database/queue failure recovery; validate webhook, idempotency and ledger invariants; keep the PR #4 description and POC_RUN_LOG aligned with current evidence. |
| **FYNX-P0-006 — Performance and device validation** | Compare equivalent feed/media workloads, supported toolchains, representative Android/iOS builds, real-device behavior, screenshot fidelity, accessibility and layout stress. | Synthetic 300-entry feed fixture parity; Flutter widget and Expo large-text work; native Android/iOS compilation in POC run #289; Device and Screenshot Validation Standard. | **PARTIAL / DEVICE EVIDENCE OPEN** | Install and run exact candidate builds on representative physical Android and iOS devices where available. Include the Project Owner's OPPO A5 CPH2727 reference device; record actual OS/build, screen dimensions/dp, density, font scale and navigation mode. Capture unaltered screenshots and profiler evidence for frame time/jank, memory, thermal behavior, scrolling, keyboard, safe areas, media and large text. Mark unavailable coverage BLOCKED/UNTESTED. |
| **FYNX-P0-007 — Compliance, platform and vendor discovery** | Map planned features and data flows to app-store, privacy, consumer, payment-provider, AI, messaging and vendor obligations. Inventory data and vendors; identify legal questions, owners and release gates. This is screening, not legal approval. | Architecture/Security/Compliance report PR #2; Phase 0 data/vendor compliance register PR #2; governing Compliance and Platform Rules; current provider constraints already recorded in product decisions. | **PARTIAL — SCREENING DELIVERED** | Reconcile every planned vendor/SDK and data flow; assign accountable owners and due dates to each legal/provider question; obtain qualified Nigerian counsel/accredited DPO review where applicable; determine launch jurisdiction, age policy, E2EE, DPIA/DCPMI applicability, retention/deletion, cross-border transfers and moderation operations. Keep all legal/provider-dependent capabilities gated until written approvals exist. |
| **FYNX-P0-008 — Cross-workstream reconciliation and visual evidence** | Reconcile Product/UX, Architecture/Security/Compliance, POC and dashboard work; maintain one source of truth, exact commits, checks, screenshots, ownership and open defects. | Cross-workstream readiness/parity/evidence docs and coordination ledger PR #3; connected product/screen specification PR #18; PR #18 governance run #185 / 48125370751 passed on documentation head 35fed3e98a1fc385c5ddd419275b4762c5da8e12. | **PARTIAL** | Obtain explicit specialist handoffs/acknowledgments; map every user requirement and TASK ID to technical dependencies and evidence; resolve conflicting or stale documents; update dashboard evidence; refresh all PR descriptions and logs; verify exact-head workflow results and actual job steps; preserve visual/device gaps as open. |
| **FYNX-P0-009 — Phase 0 exit review** | Project Lead checks every P0 task, deliverable, decision, risk, owner, dependency and exact evidence; issues a GO/HOLD recommendation to the Project Owner. Project Owner explicitly approves or rejects the phase transition. | Approved Phase 0–12 roadmap and this register. | **OPEN — MUST BE LAST** | Run the full exit audit only after P0-001–P0-008 are reviewed. Publish a concise evidence-backed exit report, list all residual risks and safe disabled features, recommend GO or HOLD, and wait for the Project Owner's explicit decision. |

## 3. Canonical product and UX records already established

These are Phase 0 inputs and working outcomes; they must be preserved and reconciled, not recreated from scratch.

### 3.1 Product identity and navigation

- Product promise: **Connect. Discover. Trade.**
- FYNX is one connected social, communication, discovery, AI and commerce platform.
- The Project Owner's agreed bottom navigation is **Home | Discover | Create | Messages | Me**.
- Marketplace is prominent inside Discover and accessible contextually from Home product cards, product tags, shop profiles and notifications. It is not a sixth bottom tab.
- Seller Centre is inside Marketplace, not a bottom tab.
- Me is the signed-in user's profile and personal account area.
- Owner Admin is a separate private platform-owner console, distinct from Me, Seller Centre and delegated staff Admin; it is not a consumer bottom tab.
- Money Planner is excluded. Wallet remains planned, but real-money functions remain gated by legal/provider approval.

### 3.2 Visual references and route inventory

- The connected screen specification records 20 selected visual references: Home, Discover, Marketplace Home, Product Details, Create, Messages Inbox, AI Assistant, Seller Centre, Notifications, Me/Profile, Open Chat, Settings, Create Studio/Camera, Media Editing/Post Composer, Cart, Checkout/Payment, Orders/Tracking, Marketplace Shopfront, Groups/Communities, and Search Results/Filters.
- The working catalogue currently lists 177 route/surface entries, including 12 Owner Admin entries (166–177).
- The 177 count is a working inventory, not a verified count of 177 unique destination screens. Canonical routes must be normalized against aliases, nested destinations, modals, reusable components and state variants before a final count is published.
- Generated visual samples are layout references only. Names, people, shops, product identities, prices and other demo content are not FYNX production data.

### 3.3 Detailed specification boundary

Phase 0 must reconcile the product scope, route families, major journeys, visual direction, shared interaction/state vocabulary and technical feasibility. The approved roadmap places the exhaustive feature-by-feature expansion and final detailed specification of every screen, button, API/data contract, permission, notification, analytics event and acceptance test in **Phase 1 tasks FYNX-P1-002, P1-003, P1-004 and P1-007**.

Therefore:
- Do not falsely mark all 177 entries as fully specified during Phase 0.
- Do not use the Phase 1 boundary to omit any known Project Owner requirement from the Phase 0 inventory.
- Carry the complete 177-entry working inventory and 20 visual references into Phase 1 as inputs.
- Phase 0 must leave enough route/journey and technical evidence to make Phase 1 expansion systematic, traceable and free of competing source documents.

## 4. Cross-workstream ownership and source-of-truth rules

| Workstream / PR | Owned contribution | Integration rule |
|---|---|---|
| Product/UX — PR #1 | User goals, route/journey proposal, screen proposal, visual/interaction expectations, TASK-01–TASK-12 user task wording and UX acceptance. | Product/UX does not independently change technical POC code or claim technical tests passed. Its proposals must be reconciled with later Project Owner decisions. |
| Architecture/Security/Compliance — PR #2 | Architecture/toolchain research, technical design options, security/privacy analysis, data/vendor/compliance screening. | Findings are proposals until reconciled; legal/provider approvals are not inferred. |
| Cross-workstream integration — PR #3 | Shared task parity, coordination ledger, POC readiness and dated evidence snapshots. | Keep one shared task script and preserve historical evidence; append corrections rather than rewriting history. |
| Isolated technical POC — PR #4 | Expo/Flutter harnesses, synthetic NestJS/backend/queue experiments, technical tests, CI and POC run evidence. | Remains isolated under DEC-025; no production implementation, production secrets/data, paid cloud provisioning or live financial operations. |
| Connected product blueprint — PR #18 | Project Lead integration of canonical product, screen, route, feature and decision documents. | Keep draft until reconciled and reviewed; do not merge to main or treat a green governance check as Phase 0 completion. |

Shared canonical documents must only be edited by their recorded owner/Project Lead. Specialist handoffs should be made through their owned PRs and coordination ledger; this register records status but does not take ownership of their source files.

## 5. Required consolidated decision register before Phase 0 exit

Every item must end in one of: **DECIDED**, **DEFERRED WITH SAFE BEHAVIOR**, **BLOCKED BY EXTERNAL APPROVAL**, or **OPEN WITH NAMED OWNER AND DEADLINE**.

At minimum reconcile:

1. Five-tab navigation — Project Owner decision is five tabs; update stale proposal language.
2. Production mobile framework — Expo/React Native versus Flutter; recommendation must cite equivalent task and device evidence.
3. Backend framework and module boundaries — evidence-based recommendation; no premature microservices.
4. Queue/worker technology — PostgreSQL/pg-boss versus Redis/BullMQ; repeated controlled reliability/performance evidence required.
5. Data ownership, API contracts, event contracts and realtime boundaries.
6. Media storage, upload authorization, processing, CDN and deletion propagation.
7. Search, notifications, push, deep-link and offline behavior.
8. Messaging E2EE, moderation, search, AI context, history, recovery and multi-device trade-offs.
9. Initial launch jurisdiction, currency, age eligibility and legal entity operating scope.
10. Privacy applicability, DCPMI classification, DPIA, DPO/accountability, lawful basis, data retention, account export/deletion and cross-border transfer.
11. App Store / Google Play UGC, account deletion, privacy disclosure, billing classification and SDK obligations.
12. Vendor/SDK choices, data regions, subprocessors, DPAs, retention and exit paths.
13. Trust & Safety operating owner, moderation staffing, reporting, appeals, escalation and response targets.
14. AI provider, data boundary, tool permissions, user confirmation, retention, safety, quotas and cost controls.
15. Marketplace release scope, seller verification, local delivery/pickup, returns/refunds and buyer-protection state model.
16. Wallet and payment semantics; no custody, escrow, protected-funds holding, delayed/split settlement, funding, withdrawal or payout without written legal/provider approval.
17. Inspection-window duration, marketplace fee and other commercial terms still marked for Project Owner decision.
18. Conventional calls, advertising and any advanced AI Studio scope and release gating.
19. Backup/restore, incident response, observability, support and operational ownership.
20. Release 1 scope and what must be explicitly deferred.

## 6. Evidence format required for every technical result

Each evidence record must include:

- P0 task ID and related TASK/POC test ID.
- Candidate, platform, device model and OS/build where relevant.
- Exact source commit SHA and PR/branch.
- Exact workflow/run ID, attempt, job names and final conclusions.
- Whether jobs actually ran, including step/log availability; skipped jobs are not passes.
- Commands and environment/toolchain versions.
- Test result and measured values with sample size/repetition method.
- Screenshot/video/log/artifact references and capture conditions.
- Known defects, limitations, root cause, fix commit and regression test.
- Reviewer and review date.

Historical green results must remain scoped to their exact SHA. A later commit does not inherit an earlier run's success.

## 7. Phase 0 exit checklist

Phase 0 cannot be recommended GO until all applicable items below are checked with evidence:

- [ ] P0-001 requirements and legacy evidence reconciled; no known owner requirement or feature ID orphaned.
- [ ] P0-002 product routes, 20 visual references, working route inventory and critical user journeys reconciled; stale navigation conflict corrected.
- [ ] TASK-01–TASK-12 baseline confirmed as the sole user-facing POC acceptance script.
- [ ] P0-003 architecture/toolchain options and trade-offs reviewed; production decisions either evidence-backed or explicitly deferred.
- [ ] P0-004 equivalent Expo/Flutter task results recorded per task and candidate; all untested tasks remain visible.
- [ ] P0-005 backend/security/reliability tests reviewed at exact code/test SHA; critical security and data-integrity gates pass or remain explicit blockers.
- [ ] P0-006 target-device, accessibility, visual and performance evidence completed or explicitly blocked with a Project Owner-approved scope decision.
- [ ] P0-007 data/vendor inventory and feature-to-obligation map reviewed; legal/provider questions have named owners and remain gated until approved.
- [ ] P0-008 workstream ownership, dependencies, dashboard, PR descriptions, coordination ledger and exact-head CI evidence reconciled.
- [ ] All decisions are recorded in the canonical Decision Log with owner, evidence, status and safe fallback.
- [ ] Risks, defects, dependencies and residual limitations have named owners and disposition.
- [ ] Project Lead issues a dated Phase 0 exit report with GO or HOLD recommendation.
- [ ] Project Owner explicitly approves Phase 1 commencement. No automatic transition.

## 8. Known current evidence snapshot — 2026-12-08

This snapshot is intentionally conservative and must be refreshed before the exit review.

- PR #1, PR #2, PR #3, PR #4 and PR #18 are open draft PRs; none is merged.
- PR #1 Product/UX foundation workflow completed successfully on its proposal SHA.
- PR #2 Architecture/Security/Compliance governance workflow completed successfully on its proposal SHA.
- PR #3 governance workflow completed successfully on its current head; this does not close the documented open handoffs or physical-device gaps.
- PR #4 POC run #289 / 48034477813 completed successfully with six successful jobs: backend, Expo, Flutter, PostgreSQL/Redis, native Android release builds and native iOS simulator builds. This is exact-head CI/native compilation evidence, not proof of physical-device runtime or all twelve end-to-end user journeys.
- PR #3's integration candidate POC run #291 / 48048253504 and backend run #92 / 48048253515 completed successfully on candidate SHA 95f80c0a8e68bbb994869b1f8838ad3a1d1bda1b. Native jobs in run #291 were intentionally skipped; run #289 remains the referenced native build evidence.
- PR #18 governance workflow run #185 / 48125370751 completed successfully on the prior documentation head 35fed3e98a1fc385c5ddd419275b4762c5da8e12. The new exit-register commit 908bc8c73b8b156b950b6077d086815b37321293 was created after that run and has not yet received its own exact-head workflow result. Do not carry run #185 forward to the new commit.
- Physical-device installation/runtime and profiler evidence, full TASK-01–TASK-12 execution parity, legal determinations, written provider permissions and several product decisions remain outstanding.
- The current Phase 0 status is **HOLD / IN PROGRESS**. No Phase 1 or production implementation authorization is implied.

## 9. Governing sources

- `FYNX_READ_FIRST.md` and `AGENTS.md`
- `docs/FYNX_MULTI_CHAT_COLLABORATION_RULES.md`
- `docs/FYNX_ENGINEERING_AND_DELIVERY_RULES.md`
- `docs/FYNX_PROFESSIONAL_ENGINEERING_STANDARD.md`
- `docs/FYNX_2.0_MASTER_SPECIFICATION.md`
- `docs/FYNX_FEATURE_REGISTER.md`
- `docs/FYNX_NAVIGATION_AND_SCREEN_MAP.md`
- `docs/FYNX_ARCHITECTURE_DECISIONS.md`
- `docs/FYNX_DECISION_LOG.md`
- `docs/FYNX_SECURITY_PRIVACY_AI_RULES.md`
- `docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md`
- `docs/FYNX_ROADMAP.md`
- `docs/FYNX_2.0_CONNECTED_PRODUCT_AND_SCREEN_SPECIFICATION.md`
- `docs/research/FYNX_PHASE0_POC_AUTHORIZATION.md` (DEC-025)
- Product/UX PR #1, Architecture/Security/Compliance PR #2, integration PR #3 and isolated POC PR #4.

**Final status: Phase 0 remains IN PROGRESS. This register makes the remaining work explicit; it does not declare the phase complete.**
