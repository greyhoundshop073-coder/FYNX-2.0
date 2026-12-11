# FYNX 2.0 — Phase 0 Master Deliverable and Exit Register

**Phase:** FYNX Phase 0 — Product Discovery and Technical Validation  
**Document ID:** P0-EXIT-001  
**Status:** CLOSED — OWNER-AUTHORIZED BOUNDED GO (2026-12-09); residual gates transferred to Phase 1  
**Prepared:** 2026-12-08; final closure disposition: 2026-12-09  
**Authority:** Project Lead integrates evidence; Project Owner alone approves the Phase 0 exit and Phase 1 transition.  
**Purpose:** One auditable index of every Phase 0 task, required deliverable, evidence source, outstanding work and exit condition. This register does not replace specialist reports or authorize production implementation.

## 1. Operating rule

Phase 0's normal completion standard is that all nine tasks below have a reviewed outcome and required evidence, all critical failures are resolved or explicitly accepted by the Project Owner where acceptance is legally and technically permissible, cross-workstream conflicts are reconciled, and the Project Owner records an explicit GO decision.

**Bounded-transition clarification:** DEC-040 records the Project Owner's 2026-12-09 authorization of a bounded GO despite residual PARTIAL/NOT RUN evidence. This closed Phase 0 as a governance transition; it did **not** convert P0-001–P0-007 partial work into completed or passed evidence. P0-008 is separately recorded as CLOSED — CONSOLIDATED HANDOFF ACCEPTED in Section 28. Residual P0-001–P0-007 evidence and hard gates remain open, are carried into the named Phase 1 tasks, and must not be reported as PASS or implementation-ready.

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
| **FYNX-P0-002 — Product/UX journey and navigation investigation** | Reconcile route families, screen hierarchy, primary navigation, connected journeys, entry/back/deep-link behavior, screen states, accessibility and the selected visual direction. | Product/UX route/journey proposal PR #1; screen specification proposal PR #1; shared TASK-01–TASK-12 script; 20 visual references and 177-entry working route/surface catalogue in PR #18. | **PARTIAL** | The Project Owner's five-tab decision is the current baseline: Home, Discover, Create, Messages, Me. PR #1's five- and six-tab comparison remains historical, unapproved research; it does not reopen the decision or override the canonical Navigation and Screen Map. Product/UX must acknowledge this baseline and reconcile route aliases/components/states so they are not counted as unique destination screens. Complete requirement-to-canonical-route and major-journey traceability. Record usability research not performed as untested; do not invent participant results. |
| **FYNX-P0-003 — Architecture and toolchain investigation** | Compare mobile and backend candidates; define provisional module boundaries, data ownership, API/event contracts, queue, realtime, media, search, notification and infrastructure options; document trade-offs and decision criteria. | Architecture/Security/Compliance report PR #2; Architecture Decisions; Professional Engineering Standard; DEC-025 POC authorization; technical POC and toolchain evidence PR #4. | **PARTIAL** | Reconcile report recommendations with measured POC evidence; document selected/rejected/deferred options and rationale or leave the decision explicitly open; complete API/event/data ownership contracts and operational trade-offs; identify exact supported toolchain versions and compatibility; do not lock a production stack without evidence and Project Owner approval. |
| **FYNX-P0-004 — Comparative mobile POC** | Run equivalent React Native + Expo and Flutter experiments against the single approved TASK-01–TASK-12 script, synthetic fixtures and equivalent conditions. Record task outcomes, builds, accessibility, navigation, media, messaging and limitations per candidate. | POC PR #4; shared user task script; exact-head run #289 / 48034477813 on POC SHA 8a1dbb49ab8e7bca947a3d4994945b57f5adf465: backend, Expo, Flutter, PostgreSQL/Redis, native Android release and native iOS simulator jobs all completed successfully. | **PARTIAL** | Produce a task-by-task matrix for TASK-01 through TASK-12 for both candidates, with exact build/device/OS/SHA and PASS/FAIL/BLOCKED/NOT RUN. A passing CI build is not proof that all user tasks were completed. Record missing API-backed journeys, real media, deep links, notifications, accessibility and physical-device coverage. |
| **FYNX-P0-005 — Backend, security and reliability POC** | Test server-side authorization, sessions/revocation, private resources, messaging persistence/idempotency, inventory contention, ledger invariants, webhook verification, outbox/worker recovery, queue behavior and failure handling. | POC PR #4 and run log; PR #3 evidence update; integration candidate POC run #291 / 48048253504 and backend run #92 / 48048253515 completed successfully on candidate SHA 95f80c0a8e68bbb994869b1f8838ad3a1d1bda1b. POC run #291's native jobs were intentionally skipped; earlier native proof is run #289. | **PARTIAL** | Reconcile the latest code/test SHA with the candidate evidence; inspect actual job logs and test scope; close or explicitly retain all open security/reliability defects; complete adversarial tests and process/database/queue failure recovery; validate webhook, idempotency and ledger invariants; keep the PR #4 description and POC_RUN_LOG aligned with current evidence. |
| **FYNX-P0-006 — Performance and device validation** | Compare equivalent feed/media workloads, supported toolchains, representative Android/iOS builds, real-device behavior, screenshot fidelity, accessibility and layout stress. | Synthetic 300-entry feed fixture parity; Flutter widget and Expo large-text work; native Android/iOS compilation in POC run #289; Device and Screenshot Validation Standard. | **PARTIAL / DEVICE EVIDENCE OPEN** | Install and run exact candidate builds on representative physical Android and iOS devices where available. Include the Project Owner's OPPO A5 CPH2727 reference device; record actual OS/build, screen dimensions/dp, density, font scale and navigation mode. Capture unaltered screenshots and profiler evidence for frame time/jank, memory, thermal behavior, scrolling, keyboard, safe areas, media and large text. Mark unavailable coverage BLOCKED/UNTESTED. |
| **FYNX-P0-007 — Compliance, platform and vendor discovery** | Map planned features and data flows to app-store, privacy, consumer, payment-provider, AI, messaging and vendor obligations. Inventory data and vendors; identify legal questions, owners and release gates. This is screening, not legal approval. | Architecture/Security/Compliance report PR #2; Phase 0 data/vendor compliance register PR #2; governing Compliance and Platform Rules; current provider constraints already recorded in product decisions. | **PARTIAL — SCREENING DELIVERED** | Reconcile every planned vendor/SDK and data flow; assign accountable owners and due dates to each legal/provider question; obtain qualified Nigerian counsel/accredited DPO review where applicable; determine launch jurisdiction, age policy, E2EE, DPIA/DCPMI applicability, retention/deletion, cross-border transfers and moderation operations. Keep all legal/provider-dependent capabilities gated until written approvals exist. |
| **FYNX-P0-008 — Cross-workstream reconciliation and visual evidence** | Reconcile Product/UX, Architecture/Security/Compliance, POC and dashboard work; maintain one source of truth, exact commits, checks, screenshots, ownership and open defects. | Cross-workstream readiness/parity/evidence docs and coordination ledger PR #3; connected product/screen specification PR #18; PR #18 governance run #185 / 48125370751 passed on documentation head 35fed3e98a1fc385c5ddd419275b4762c5da8e12. | **CLOSED — CONSOLIDATED HANDOFF ACCEPTED FOR PHASE 1** | P0-008's integrated source-of-truth handoff is accepted under Section 28. P1-001–P1-007 own the remaining detailed blueprint outputs; specialist acknowledgments are not treated as approvals. Raise any contradictory specialist finding against the canonical blueprint before P1-008 approval. |
| **FYNX-P0-009 — Phase 0 exit review** | Project Lead checks every P0 task, deliverable, decision, risk, owner, dependency and exact evidence; issues a GO/HOLD recommendation to the Project Owner. Project Owner explicitly approves or rejects the phase transition. | Approved Phase 0–12 roadmap and this register. | **CLOSED — BOUNDED GO (DEC-040)** | Exit review completed; the Project Owner explicitly authorized Phase 0 closure and Phase 1 commencement on 2026-12-09. Residual NOT RUN/PARTIAL items and hard gates are recorded in Section 28 and transferred to the named Phase 1 tasks; Phase 2 remains unauthorized. |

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

## 7. Phase 0 exit checklist — original unqualified-GO criteria

> This is the pre-closure checklist. DEC-040 later authorized a bounded GO with explicit limitations; unchecked items remain evidence gaps and are not passes. Section 28 records the final disposition.

The original unqualified-GO recommendation required all applicable items below to be checked with evidence:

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

## 8. Historical evidence snapshot — 2026-12-08

> This dated snapshot records what was known before the final exit decision. Its HOLD/IN PROGRESS wording is historical and is superseded by Section 28 and DEC-040 (2026-12-09).

This snapshot is intentionally conservative and must be refreshed before the exit review.

- PR #1, PR #2, PR #3, PR #4 and PR #18 are open draft PRs; none is merged.
- PR #1 Product/UX foundation workflow completed successfully on its proposal SHA.
- PR #2 Architecture/Security/Compliance governance workflow completed successfully on its proposal SHA.
- PR #3 governance workflow completed successfully on its current head; this does not close the documented open handoffs or physical-device gaps.
- PR #4 POC run #289 / 48034477813 completed successfully with six successful jobs: backend, Expo, Flutter, PostgreSQL/Redis, native Android release builds and native iOS simulator builds. This is exact-head CI/native compilation evidence, not proof of physical-device runtime or all twelve end-to-end user journeys.
- PR #3's integration candidate POC run #291 / 48048253504 and backend run #92 / 48048253515 completed successfully on candidate SHA 95f80c0a8e68bbb994869b1f8838ad3a1d1bda1b. Native jobs in run #291 were intentionally skipped; run #289 remains the referenced native build evidence.
- PR #18 governance workflow run #185 / 48125370751 completed successfully on the prior documentation head 35fed3e98a1fc385c5ddd419275b4762c5da8e12. The new exit-register commit 908bc8c73b8b156b950b6077d086815b37321293 was created after that run and has not yet received its own exact-head workflow result. Do not carry run #185 forward to the new commit.
- Physical-device installation/runtime and profiler evidence, full TASK-01–TASK-12 execution parity, legal determinations, written provider permissions and several product decisions remain outstanding.
- At the time of this 2026-12-08 snapshot, Phase 0 was **HOLD / IN PROGRESS** and no Phase 1 or production implementation authorization had yet been recorded. This historical status was superseded by DEC-040 and Section 28.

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

**Historical snapshot status (2026-12-08): Phase 0 was IN PROGRESS at that time. This snapshot was superseded by the final Project Owner decision in Section 28 and DEC-040 on 2026-12-09: Phase 0 is CLOSED with bounded limitations and Phase 1 is active.**

---

## 10. Historical live-repository evidence refresh — 2026-12-08 21:xx WAT

> This refresh is a historical snapshot. Section 28 records the final 2026-12-09 closure disposition and supersedes any earlier current-phase or P0-009 status shown below.

This section supersedes stale branch/run snapshots in Section 8 where the exact source SHA or workflow run differs. Historical evidence remains in place for provenance. Statuses below are intentionally conservative: passing CI validates only the named code/tests and never substitutes for the user-visible acceptance criteria.

### 10.1 Current PR and branch disposition

| PR | Current head / target | Verified disposition |
|---|---|---|
| #1 Product/UX | `workstream/product-ux-phase0-route-journeys` @ `6eff20ea9e92c51111e66a828cb6b6f43c4441fb` → `main` | OPEN / DRAFT. Product/UX proposal remains unaccepted wholesale. The latest Project Lead review still requests the Product/UX owner's explicit ownership-boundary acknowledgment and requirement-to-Architecture dependency mapping. The shared task script is the agreed baseline, but its own header still says “proposed / awaiting approval” and needs an owner-authored status correction. |
| #2 Architecture/Security/Compliance | `research/architecture-security-compliance-phase0` @ `9ef3088c268936917d1c489cafa056740cb73b9b` → `main` | OPEN / DRAFT. The report now maps technical instrumentation to the approved TASK-01–TASK-12 script; its data/vendor register is engineering screening, not legal approval. Production stack and multiple architecture/legal/vendor decisions remain open. |
| #3 Cross-workstream reconciliation | `phase0/cross-workstream-poc-readiness` @ `ebd736a696368af52fe539c8c06dd538ec25b025` → `main` | OPEN / DRAFT. Existing readiness/parity/evidence documents and coordination ledger remain the cross-workstream record. Governance check PR-event Run #130 / ID `48048671844` completed SUCCESS on merge ref `f6e7821e8d6e861acacbd8c90d91092afa388656`; this validates governance checks, not task closure. |
| #4 Isolated technical POC | `poc/phase0-technical-validation` @ `8a1dbb49ab8e7bca947a3d4994945b57f5adf465` → `main` | OPEN / DRAFT. Exact-head Run #289 / ID `48034477813` completed SUCCESS: backend, PostgreSQL/Redis, Expo, Flutter, Android native release and iOS simulator jobs all ran successfully. This is one clean exact-head run; DEC-025's three-consecutive-build requirement is not established. Physical device and API-backed mobile journeys are not proven. The PR remains divergent and must not be merged wholesale. |
| #8 Governance/read-first link correction | `project-lead/phase0-governance-audit-reconciliation` @ `4918a5c8758671139c19bb82e521917090720846` → `main` | OPEN / DRAFT. Its verified diff fixes broken relative links in `FYNX_READ_FIRST.md` and appends the DEC-029 status reconciliation to the historical phased-delivery audit. The current `main` version still contains the broken links until this PR is reviewed and merged. |
| #9 TASK-03 profile API | `poc/task03-profile-api` @ `3bef8cabb2845c313eb26bc721489029c7a703d8` → POC branch | OPEN / DRAFT. Its implementation has already been integrated into the AppJet/backend line through merge commit `932341ff30932a8b2f89958c9101a652e4b1d8cb`; do not integrate the same commits a second time. Owner should mark its provenance/disposition and close or retain it explicitly. |
| #10 Visual preview | `poc/fynx-visual-preview` @ `c99a4b72b0ec5f9d796e3e7acf98579de3e74391` → POC branch | OPEN / DRAFT. Visual preview is an illustrative design/dashboard artifact, not native app runtime, physical-device or accessibility evidence. |
| #11 AppJet documentation hardening | `hardening/appjet-docs-security` @ `e8887e3f680146f2de9606467223c168324d05b7` → `appjet` | OPEN / DRAFT. Keep separate from the single canonical Project Lead handoff in PR #12; owner must state whether the hardening handoff remains required and whether any content has since been superseded. |
| #12 AppJet canonical handoff | `project-lead/phase0-appjet-finalization-handoff` @ `a532bc4b20c7de36d820950bc83ed7ab00f30f46` → `main` | OPEN / DRAFT and remains the sole canonical AppJet handoff. Section 16.7 records PR #17 exact-head PR-event runs #291/#92. AppJet source head `47f15c652d9273eb29faef4162aeebdc5a1b12f8` passed Run #90 / ID `48045898999` (backend and PostgreSQL/Redis jobs). |
| #14 Native/device evidence handoff | `project-lead/phase0-mobile-native-device-handoff` @ `b3196d6a97f6df203c499beed86c1dbe0f37596e` → `main` | OPEN / DRAFT. Native CI builds are proven by POC Run #289; no physical-device installation/runtime, task-by-task device record, screen-reader/OS 200% text, focus/keyboard/contrast or profiler evidence is present. |
| #15 Superseded iOS simulator proposal | `fix/phase0-native-ios-simulator-target` @ `0f63bf5b5078fa13d426b90dec4e96f816d2adde` → `main` | OPEN / DRAFT (reverted to draft on 2026-12-08). Its Flutter iOS simulator Release-mode proposal is superseded; do not merge or copy the obsolete Release command. The corrected Debug simulator build passed as part of POC Run #289. Retain PR #15 as provenance until its owner closes it. |
| #16 Phase 1 planning artifact | `project-lead/phase1-blueprint-planning` @ `1c6c36566222ca13f00fcf3b9ef263b70b4c9e9f` → `main` | OPEN / DRAFT planning artifact only. It does not activate Phase 1, amend the active phase or authorize production work. |
| #17 Selective integration candidate | `integration/phase0-selective-2026-12-08` @ `95f80c0a8e68bbb994869b1f8838ad3a1d1bda1b` → `poc/phase0-technical-validation` | OPEN / DRAFT, mergeable at metadata level, **not merged**. Two-parent provenance preserves POC head `8a1dbb49ab8e7bca947a3d4994945b57f5adf465` and AppJet head `47f15c652d9273eb29faef4162aeebdc5a1b12f8`. Push POC/backend Runs #290/#91 (IDs `48047402112` / `48047402273`) and PR-event Runs #291/#92 (IDs `48048253504` / `48048253515`) all completed SUCCESS on the candidate. Native jobs were intentionally skipped on candidate PR-event Run #291; native proof remains Run #289. Candidate CI does not turn the local-only mobile UI into an API-connected client. |
| #18 Connected product / screen / exit register | `docs/phase0-connected-product-blueprint` → `main` | OPEN / DRAFT. Current documented head before this refresh: `2950fd4d3044afde9685e1ceaa87976567766ccc`. Governance PR-event Run #190 / ID `48129158914` completed SUCCESS on merge ref `72f47015d748899649f958038264864c4421be2c`; all five governance steps passed, including required-document and phase-traceability validation. This verifies the documentation gate only, not UX, architecture, device or product functionality. The Feature Register merge from PR #3 and this register refresh are being committed to this same PR branch and require new exact-head CI checks. |

### 10.2 Reconciliation of overlapping Feature Register work

- PR #3's existing Feature Register contained the Phase 0 legacy-to-feature traceability appendix. PR #18's later Feature Register added ADM-004/ADM-005 and the feature-to-route crosswalk but did not contain that legacy appendix.
- To prevent P0-001 evidence from being lost when PR #18 is reviewed, the appendix has been integrated into the Feature Register on the existing PR #18 branch, preserving the newer ADM-004/ADM-005 and route mapping.
- The legacy-navigation row has been corrected to record that the old Home/Chat/Friends/Marketplace/More navigation is not the new navigation baseline. The five-tab Home/Discover/Create/Messages/Me model is agreed under DEC-010/DEC-030; Marketplace stays prominent inside Discover and Seller Centre remains within Marketplace.
- The administration traceability row now includes ADM-001–ADM-005, including the separate Owner Admin requirements under DEC-039.
- This file-level integration does **not** close P0-001: Product/UX and Architecture confirmation, owner requirement crosswalk completeness and Project Owner acceptance remain outstanding.

### 10.3 Exact POC/backend workflow evidence and limits

- POC/native source head `8a1dbb49ab8e7bca947a3d4994945b57f5adf465`: Run #289 / `48034477813`, six of six jobs successful. The native Android job built Expo and Flutter release APKs; native iOS job built both simulator apps without signing.
- AppJet/backend head `47f15c652d9273eb29faef4162aeebdc5a1b12f8`: Run #90 / `48045898999`, both backend and PostgreSQL/Redis jobs successful.
- Selective candidate `95f80c0a8e68bbb994869b1f8838ad3a1d1bda1b`: POC Run #291 / `48048253504` and backend Run #92 / `48048253515` on PR event both successful. Inspection of actual job steps confirms execution of transactional/idempotency, durable messaging/outbox/reconnect, acting identity/shop role, Marketplace catalogue/product-context chat, session revocation/rotation/reuse, Redis rate limiting, TASK-03 authenticated profile API, TASK-04/05/07 synthetic media/post/notification API contract tests, webhook idempotency, ledger integrity and queue retry/worker recovery tests. Expo typecheck/Android JS export and Flutter analysis/widget tests passed in their respective jobs.
- On Runs #291/#92, native Android/iOS jobs did not run by branch policy; they are not counted as passes for those runs. The earlier exact POC Run #289 is the native-build evidence.
- The Expo and Flutter client application source remains a local deterministic mock with no backend API/network connection. Therefore the server-side TASK evidence does not prove connected mobile journeys. TASK-01–TASK-12 task parity and completion remain PARTIAL.
- CI history includes prior attempts which failed before runner allocation; the successful runs above supersede those for the exact SHA(s) shown only. Do not carry a green result to another SHA.

### 10.4 Updated P0 task disposition after live checks

| Task | Current status | Verified progress | Exact remaining acceptance / accountable owner |
|---|---|---|---|
| **P0-001 Requirements and legacy evidence** | **PARTIAL** | Legacy-to-feature appendix exists on PR #3 and has now been integrated into PR #18's Feature Register, including current nav and ADM-004/ADM-005 reconciliation. | Product/UX must confirm user-visible requirements and Architecture dependencies; all owner corrections need requirement-to-feature-to-route linkage; old-repo classifications need evidence review; Project Owner must accept the scope. Owners: Project Lead (integration), Product/UX, Architecture/Security, Project Owner for scope decisions. |
| **P0-002 Product/UX journeys and navigation** | **PARTIAL** | Five-tab navigation agreed and recorded in PR #18 DEC-010/DEC-030; 20 selected reference screens and 177-entry working route/surface catalogue recorded; common journeys and back/entry contracts documented. | Product/UX owner acknowledgment and complete UX dependency mapping remain pending; route aliases/components must be normalized; user research is not evidenced; real-device screenshots/accessibility/task runs remain incomplete. Owner: Product/UX; native/device executor for actual-device acceptance. |
| **P0-003 Architecture/toolchain** | **PARTIAL** | Architecture report and corrected TASK-01–12 instrumentation map exist in PR #2; backend/API and queue POC evidence is available through AppJet/PR #17. | Comparative toolchain/stack recommendation, exact current stable pins and compatibility rationale, module/data ownership, API/event evolution, media/search/realtime/notification contracts and operational/recovery trade-offs require an explicit reviewed outcome. Owner: Architecture/Security/Compliance. No production stack decision is inferred. |
| **P0-004 Comparative mobile POC** | **PARTIAL** | Expo/Flutter source/fixture parity checks; analysis/typecheck/widget and JS bundle steps; native Android/iOS simulator build artifacts on Run #289. | Both clients are local mock-only, not API-connected. TASK-01–12 equivalent results need per-task candidate/device outcome matrix and proof; authentication/recovery, profile API, media, post, messaging, push/deep links and permissions are not complete client journeys. Physical-device and three-consecutive-build requirements remain open. Owner: Architecture mobile POC owner + Product/UX + native/device executor. |
| **P0-005 Backend/security/reliability POC** | **BACKEND CI VERIFIED; TASK ACCEPTANCE PARTIAL** | AppJet Run #90 and candidate PR-event Run #92 pass actual backend/PostgreSQL/Redis steps, including profile/media/post/notification API contracts, sessions/acting identity, access control, messaging/outbox/reconnect, Marketplace, webhook, ledger, rate-limit and queue checks. | Review full test assertions and remaining untested DEC-025 gates; verify timeout/dependency outage, Redis/PostgreSQL failure, actual process-kill/restart, dead-letter alert/replay/retention, backup/restore, WebSocket lifecycle, and any open findings from the Architecture report. The client layer is not connected. Owner: Architecture/Backend (AppJet); separate operational/legal gates remain outside POC CI. |
| **P0-006 Performance/device/accessibility** | **PARTIAL / PHYSICAL DEVICE OPEN** | Equivalent 300-entry synthetic feed fixture and static/widget large-text coverage; native Android/iOS simulator build outputs on #289. | Actual install and task execution on physical OPPO A5 CPH2727 (record exact Android version/build, dimensions/dp, density, font scale, navigation mode); physical or approved iOS device where available; frame/jank, memory/thermal, scroll, media, keyboard/safe-area, screen-reader, 200% OS text, focus order, target size, contrast and exact-SHA screenshots. Owner: native mobile verification executor; Project Owner/device holder must provide access to device or supply a real handoff. |
| **P0-007 Compliance/platform/vendor discovery** | **SCREENING DELIVERED; EXTERNAL GATES OPEN** | PR #2 report and data/vendor screening register identify actual synthetic POC data vs product-planned categories, proposed vendors and store/provider/legal control questions. | Assign accountable named person/role and target date for every COM/CMP question; qualified Nigerian counsel and appropriately accredited DPO must determine NDPA/NDPC/DCPMI/DPIA applicability, age policy, E2EE, data retention/deletion and cross-border processing. Project Owner must decide launch market/legal entity/audience. Obtain provider/store/vendor written terms/permissions and operational moderation ownership before enabling gated functions. Owners: Project Owner, qualified counsel/DPO, compliance lead, provider/store/vendor contacts. This chat cannot provide those approvals. |
| **P0-008 Cross-workstream reconciliation/visual evidence** | **PARTIAL** | PR #3 ledger/readiness and PR #18 consolidated product/exit record exist; PR #17 preserves backend+POC provenance with exact CI; Feature Register conflict is being reconciled on PR #18. | Obtain Product/UX acknowledgment and Architecture final handoff; review PR #17 source/provenance and dependencies; resolve PR #8 review; remove or disposition duplicate/superseded PR #9/#15 evidence; reconcile dashboard/visual artifacts against real screenshots; exact-head checks must run for all new documentation commits. Owner: Project Lead, with Product/UX, Architecture, AppJet and native executor. |
| **P0-009 Phase 0 exit review** | **CLOSED — BOUNDED GO (DEC-040)** | The Project Owner explicitly authorized Phase 0 closure and Phase 1 commencement on 2026-12-09; see Section 28. | Residual P0-001–P0-008 limitations were accepted only within the bounded Phase 1 transition and are assigned to Phase 1 tasks. Phase 2 remains locked pending P1-001–P1-008 review and separate Project Owner authorization. |

### 10.5 Cross-workstream action register (no ownership transfer)

1. **Product/UX owner — PR #1 / P0-002:** acknowledge the existing ownership boundary; map each user-facing TASK-01–TASK-12 to the proposed route/screen/state and identify API/auth/security mechanisms as Architecture dependencies. Update the task script header to show that the shared baseline has Project Lead approval while retaining the distinct draft status of the broader route/screen proposal. Provide a task/route crosswalk and explicit open UX decisions; do not edit Project Lead or Architecture files.
2. **Architecture/Security/Compliance owner — PR #2 / P0-003 and P0-007:** publish one final handoff from the existing report/register: comparative framework/toolchain results, architecture option disposition (decided vs deferred), module/data ownership, contract gaps, exact CI-tested backend scope, untested POC gates, and an owner/due-date/evidence table for every remaining compliance item. Do not select production vendors, markets or legal/financial models without Project Owner and external approval.
3. **AppJet/backend owner — PR #12 / P0-005:** preserve exact branch/run evidence; verify any remaining test assertions and failure/recovery gates listed in the Architecture report; maintain one canonical handoff. No duplicate implementation is requested for already-passing TASK-03/API work.
4. **Native/mobile verification owner — PR #14 / P0-004/P0-006:** install the exact Run #289 artifacts and test supported implemented flows on actual devices; capture raw screenshot/profiler/accessibility evidence with task ID, build SHA, device and OS. The Project Owner's OPPO A5 CPH2727 is a reference device, not a claim of access. If device access is unavailable, mark BLOCKED and name the person who can provide the device/build result.
5. **Project Lead — PR #3/#8/#17/#18 / P0-008:** review and reconcile the PR #17 two-parent provenance candidate against both source branches; review PR #8's corrected read-first links; resolve Feature Register conflicts on PR #18; update exact-head run pointers and retain draft/unmerged state until acceptance. No POC-to-main merge is authorized under DEC-025.
6. **Project Owner plus qualified external advisers/providers — P0-007/P0-009:** decide launch jurisdiction/legal entity/audience and commercial choices; commission qualified legal/DPO review; obtain written provider/store approvals where required. Project Owner alone approves Phase 0 closure and transition.

### 10.6 Current Phase 0 recommendation

**HOLD — Phase 0 is not complete and Phase 1 has not started.**

The strongest verified areas are backend synthetic security/reliability CI, native compilation of both candidate clients, the connected product/screen and route specification, feature traceability integration underway, and governance traceability checks. The missing requirements are substantive: equivalent user-task results across Expo and Flutter, client-to-backend connected journeys, real device/performance/OS accessibility, reviewed architecture decisions and operational recovery coverage, accountable compliance/legal/provider dispositions, specialist acknowledgment and final Project Lead/Project Owner gate.

No P0 task is promoted to COMPLETE solely because a document exists or a workflow passes. The next acceptance decision must be based on new evidence at exact commits, not a copied checklist.

**Phase authority remains unchanged:** DEC-029 approves the lifecycle only. DEC-025 continues to restrict POC activity. The Project Owner has not approved Phase 0 closure or Phase 1 commencement.

---

## 11. TASK-01–TASK-12 evidence split by layer — 2026-12-08

**Source records:** Approved Product/UX task script blob `e768dc87e1db117bb2aa67743e7e1d83df01ce76`; parity audit `docs/research/FYNX_PHASE0_EXPO_FLUTTER_TASK_PARITY_AUDIT_2026-12-07.md` (blob `015fda19f69b36f779b44772aa6148d573fcb855`); Expo source blob `ab623771589c36634892d38d97cd88937aa32095`; Flutter source blob `48b23e5b34745189d1fdd5d17efe2b627a9289a6`; backend/POC exact PR-event runs #291/#92.

The two mobile task labs contain all twelve IDs and matching task titles. The parity audit explicitly warns that this is task-ID/title parity, not equal task completion. The source itself states “local deterministic mock only; no network or provider is connected.” The outcome column therefore separates local harness simulation, server-side test evidence and missing client/device proof.

| Shared task | Expo + Flutter client evidence | Backend/technical POC evidence | Acceptance status and remaining proof |
|---|---|---|---|
| **TASK-01 Sign in/session recovery** | Local session enum/actions for signed-out, active, expired and revoked; no authenticated API call or secure token lifecycle. | PostgreSQL session persistence, revocation, rotation/expiry/reuse tests passed in candidate Run #291/#92. | **PARTIAL.** Connect both clients to the same mock API; prove restart/resume, expiry, revocation, private-cache clearing and no token leakage on installed builds. |
| **TASK-02 Profile navigation and return** | Local routeStack push/pop and a hard-coded feed marker; no framework-native nested tab/OS-back/deep-state/process-recreation proof. | No server dependency for route restoration. | **UNTESTED for end-to-end UX.** Verify in-app and system/gesture back, source-route restoration, scroll/filter state and process recreation on each candidate/device. |
| **TASK-03 Edit own profile** | Local bio state and simulated save/failure. | Authenticated PostgreSQL profile API persistence/authorization test ran successfully in candidate Run #291/#92; TASK-03 integration commit `932341ff30932a8b2f89958c9101a652e4b1d8cb` is on AppJet line. | **PARTIAL.** Mobile candidates must call the same profile API, test validation/failure/retry and persistence after navigation/restart; prove other-user edit denied on client flow. |
| **TASK-04 Media selection/upload recovery** | In-memory selection/preview/upload/network state; no OS picker, camera permission, signed upload, object store or resumable transfer. | Backend synthetic media/upload contract test ran in the TASK-04/05/07 PostgreSQL integration step in candidate Run #291/#92. | **PARTIAL.** Run real OS picker/permission-denial UX and both clients against the synthetic upload contract; prove progress, retry/resume/cancel and no duplicate/orphan attachment. No production R2 claim. |
| **TASK-05 Create/publish post** | Local post text/audience and synthetic idempotency flag; no remote post persistence from either mobile client. | Backend synthetic post publication contract test ran in the TASK-04/05/07 PostgreSQL integration step in candidate Run #291/#92. | **PARTIAL.** Connect both clients; test real API acknowledgement, audience enforcement, repeated/late response behavior and authoritative post visibility across restart. |
| **TASK-06 Message/reconnect/deduplicate** | Local message list, pending-message state and in-memory duplicate suppression only. | Durable messaging, membership, outbox/retry/reconnect and messaging HTTP API test steps passed in candidate Run #291/#92. | **PARTIAL.** Client API/realtime connection, multi-device delivery, offline retry, server catch-up, duplicate replay and OS notification behavior remain unverified. |
| **TASK-07 Notification deep link** | In-memory route stack simulates a destination. | Backend notification target resolver/contract test ran in the TASK-04/05/07 PostgreSQL integration step in candidate Run #291/#92. | **PARTIAL.** Native Android intent/iOS universal-link and push configuration, cold/warm OS delivery, invalid/deleted target fallback and safe back stack are untested. |
| **TASK-08 Acting identity / shop role** | Local identity and restricted-role state, not server-authoritative. | PostgreSQL server-side acting-identity and shop-role authorization tests passed in candidate Run #291/#92. | **PARTIAL.** Both clients must request authoritative identity/role state, invalidate role-scoped caches on switch and show safe denied/recovery behavior on installed builds. |
| **TASK-09 Product detail/contextual seller chat** | Local variant and product chat context state; no canonical server fetch or live conversation handoff. | PostgreSQL canonical Marketplace catalogue/product-context chat tests passed in candidate Run #291/#92. | **PARTIAL.** Connect both clients to server catalogue/chat contract; verify price/stock remain server-authoritative and search/variant/back state is preserved. |
| **TASK-10 Final-unit inventory contention** | Mobile task lab only displays an explanatory note; no inventory reservation action is exercised in either UI. | Backend PostgreSQL transactional/idempotency and inventory concurrency tests passed in candidate Run #291/#92. | **BACKEND TEST PASS; MOBILE TASK NOT APPLICABLE AS AN INTERACTION.** Preserve it as a backend acceptance task; capture the actual assertion/output and verify reservation rollback/audit/idempotent retry. |
| **TASK-11 Permission denial and revoked access** | Local boolean toggles simulate private access/revocation; no server request or realtime subscription is made. | Private-resource and session/resource authorization/revocation checks passed within the backend/PostgreSQL coverage in candidate Run #291/#92. | **PARTIAL.** Verify both client HTTP/cache/realtime paths against server revocation, including stale content cleanup, deep links and post-revocation reconnect. |
| **TASK-12 Large text/accessibility/responsive navigation** | Local large-text toggle and source-level accessibility labels/roles. Flutter widget tests/Expo typecheck/export pass; these are not OS assistive-technology evidence. | Not a backend requirement. | **PARTIAL.** Perform OS-level 200% text, TalkBack/VoiceOver, focus order, keyboard, contrast, touch targets, compact/expanded layouts and native system-back checks on representative devices. |

### 11.1 Verified CI steps to which this matrix refers

- POC source/native proof: Run #289 / `48034477813`, exact source SHA `8a1dbb49ab8e7bca947a3d4994945b57f5adf465`; all six jobs passed. This proves the configured builds/tests, not TASK end-to-end completion.
- AppJet backend: Run #90 / `48045898999`, exact source SHA `47f15c652d9273eb29faef4162aeebdc5a1b12f8`; backend + PostgreSQL/Redis jobs passed.
- Selective candidate PR-event: POC Run #291 / `48048253504` and backend Run #92 / `48048253515`, candidate SHA `95f80c0a8e68bbb994869b1f8838ad3a1d1bda1b`; actual job-step inspection confirmed the named backend assertions. Native jobs were skipped on Run #291 and are not counted there.
- No PR-level green result converts the local mock clients into API-backed applications; no physical-device, native push or OS accessibility proof is contained in these runs.

**Task conclusion:** No TASK-01–TASK-12 is marked fully accepted end-to-end across Expo and Flutter. TASK-10 has meaningful backend proof but no mobile interaction by design. For the other tasks, the distinction between the local task-lab simulation and backend contract coverage must remain visible until cross-layer runs are completed.

---

## 12. Latest exact-head verification of this exit package — 2026-12-08

The following Project Lead documentation updates are on the existing PR #18 branch, with this evidence recorded before the present append:

| Document | Commit | Result |
|---|---|---|
| Feature Register: PR #3 legacy appendix reconciled with PR #18 route crosswalk, ADM-004/ADM-005 and DEC-010/030 navigation | `c79c740af0d14634d442b0b79f58a3a6426e684c` | File-level integration committed on PR #18 branch; no change to main. |
| Phase 0 Master Deliverable and Exit Register: live PR/task/evidence/owner refresh | `17f39ee2bce3c7157996d0e000e316bf5e9b2ec3` | Updated P0-001–P0-009 register and owner-specific gates. |
| Phase 0 Master Deliverable and Exit Register: TASK-01–TASK-12 layer-by-layer evidence split | `a10c55ca380ecf6c60ccdb417e30f90e563f728b` | Added exact task-level distinction between local mobile simulations, backend CI coverage and unverified client/device outcomes. |

**Exact-head governance check for the third commit:** PR-event Run #194 / ID `48157748127` was triggered for PR #18 at head SHA `a10c55ca380ecf6c60ccdb417e30f90e563f728b`. Job “Validate product and phase governance” completed **SUCCESS**; all five job steps passed, including “Verify required FYNX planning documents and phase traceability”. Its merge ref was `837c5625129ec62224a2117bc2741bccf901d122`. This is a governance/documentation check, not an application, API, user-task, physical-device or legal approval test.

The next commit containing this Section 12 requires its own exact-head PR check. Keep that distinction explicit. PR #18 remains DRAFT/OPEN, base `main`; no merge or Phase 0 closure is requested by this evidence update.

---

## 13. Backend integrity red-finding recheck against the current selective candidate — 2026-12-08

This section checks the nine earlier findings in Architecture PR #2, Section 22, against the actual backend code and regression tests on PR #17's selected integration candidate `95f80c0a8e68bbb994869b1f8838ad3a1d1bda1b`. It supersedes the older **source status** only where the current source proves a correction. It does not supersede or invent runtime test evidence beyond the exact workflow steps below.

| Earlier finding | Current source disposition | Executed proof / residual status |
|---|---|---|
| Message idempotency key whitespace canonicalization and membership-revocation race | **SOURCE FIX PRESENT.** Messaging service blob `d8ad217680406581a826913bdef1c228b500be72` trims key at the service boundary, rejects blank/over-128, uses canonical key for insert/replay; membership query now uses `FOR SHARE`; message/outbox remain in one transaction. | HTTP/PostgreSQL messaging test blob `b071f339fe634c7d1019fbf70d5c86accd1a5690` contains whitespace-equivalent replay, concurrent duplicate submissions and an actual lock-wait/revocation race. Exact backend Run #92 / `48048253515` step “NestJS messaging HTTP API integration tests” SUCCESS; helper messaging Run #92 step also SUCCESS. Unit suite passed. |
| Ledger Number aggregate precision and canonical idempotency key | **SOURCE FIX PRESENT IN LEDGER POC HELPER.** Test blob `1690987fc562d6e442a92a2f509018e9767cb476` sums using BigInt, trims key before insert/lookup, and has imbalance above Number precision and whitespace-normalization checks. | Run #92 step “PostgreSQL double-entry ledger integrity integration tests” SUCCESS. This runs the helper's own isolated schema/trigger. |
| Ledger database trigger currency must equal journal currency | **MIGRATION SOURCE FIX PRESENT; MIGRATION RUNTIME TEST NOT IN THE VALIDATED WORKFLOW.** Current `migrations.ts` blob `2a0e54846021ad6b807d021d66e8f646ec7b799a` loads `journal_currency`, counts mismatched entry currencies and raises `ledger entry currency must match journal currency`. | `test:ledger` passed, but it creates a separate schema and defines its own trigger. The current PR #17 workflow does not run the `test:migrations` script. Therefore the exact migrated trigger must still be tested through the migration integration suite; source inspection alone is not completion. |
| Ledger idempotency canonicalization | **SOURCE FIX PRESENT** in `postgres-ledger-integration.mjs`: normalized idempotency key is used for inserts and duplicate reads. | Same Run #92 ledger test passed; this is synthetic helper verification, not a production ledger service. |
| Personal acting-identity session race | **REMAINS YELLOW / SOURCE GAP.** Controller blob `09eb9d02314e52a73119524ede98714b28e27e67` still uses standalone `SessionService.authenticate` before returning the personal identity. Shop context uses transaction-scoped authentication. The personal response is read-only and contains no persistent mutation, so this is not a demonstrated privilege-write bypass, but revocation can race with the selection response. | Run #92 server-side acting-identity step passed its existing tests; those tests prove role, membership, session boundaries for shop context, but do not force the personal-selection/revocation race. Architecture/Backend must either switch this branch to transaction-scoped authentication or document a bounded read-only decision with a concurrency regression. |
| Durable session test USER-A fixture isolation | **SOURCE FIX PRESENT.** Test blob `b29cd75775be5e12068807d052e87c50b3101943` resets only the synthetic active USER-A fixture in `beforeEach`, leaving expired/revoked fixtures intact. | Run #92 step “PostgreSQL durable session revocation and restart integration tests” SUCCESS; session rotation suite also SUCCESS. |
| Concurrent webhook idempotency | **REGRESSION COVERAGE EXECUTED.** Current HTTP test blob in the candidate contains eight concurrent identical deliveries (one receipt/seven duplicates) and concurrent conflicting payloads (one accepted/one 409), plus timestamp/signature/replay cases. | Run #92 step “Signed synthetic payment webhook and durable idempotency integration tests” SUCCESS. This is a synthetic receipt only; no provider settlement, order transition or ledger posting occurs. |
| Private-resource “subscription” transport | **STILL PARTIAL / NOT A WEBSOCKET.** Current private-resource service blob `1f3a0b70c991868ef80824fe18162341545ca541` returns `transport: authorization-check-only`. It does not hold active authenticated WebSocket sessions, close live subscriptions after revocation, or prove reconnect reauthorization. | Backend authorization/revocation HTTP evidence passed; it is not a realtime transport test. Keep the capability marked NOT IMPLEMENTED/NOT VERIFIED in POC. |
| Outbox delivery external side effect and exactly-once claim | **RETRY/RECOVERY SLICE VERIFIED; EXTERNAL DELIVERY NOT IMPLEMENTED.** Current dispatcher has per-event claims, lease/heartbeat, bounded attempts, dead-letter visibility/replay and a durable synthetic inbox. Its semantics are at-least-once; consumers need idempotency by event key. | Run #92 outbox claim/retry/crash recovery and queue recovery steps SUCCESS. No APNs/FCM, external WebSocket push, provider-side effect or exactly-once guarantee is claimed. |

### 13.1 Exact workflow boundary for the recheck

The backend workflow at candidate commit `95f80c0a8e68bbb994869b1f8838ad3a1d1bda1b` was inspected at job-step level:

- **Run #92 / `48048253515`**: backend and postgres-redis jobs both SUCCESS. Backend job steps: checkout, Node setup, toolchain capture, npm install, TypeScript typecheck, unit tests, security tests, domain contracts and Expo/Flutter fixture parity all SUCCESS. Postgres/Redis job: transactional/inventory, messaging/outbox/reconnect helper, HTTP messaging, acting identity, Marketplace, outbox retry/crash recovery, durable sessions, session rotation, Redis rate limits, TASK-03 profile API, TASK-04/05/07 social API contracts, signed synthetic webhook, ledger test and queue recovery all SUCCESS.
- **POC Run #291 / `48048253504`**: backend, Expo, Flutter and postgres-redis executed jobs SUCCESS; native Android/iOS jobs were intentionally SKIPPED on this PR-event run. The separate POC exact source Run #289 / `48034477813` is the native compilation evidence.
- The backend validation workflow has a `test:migrations` package script, but its current postgres-redis job does not invoke it. The current workflow therefore does not establish that the actual migration's currency constraint trigger and isolated migration-upgrade/rollback cases passed on this candidate.
- These CI runs prove the executed POC checks on the candidate SHA only. They do not prove mobile apps are connected to backend APIs, real platform push/realtime, a complete order/payment-to-ledger flow, production deployment or compliance.

### 13.2 Owner actions remaining in the existing workstreams

1. **Architecture/Backend owner — PR #2 and canonical backend handoff PR #12:** add `npm run test:migrations` to the owned Postgres/Redis validation workflow and obtain green exact-head CI; add a regression for personal acting-identity selection concurrent with session revocation (or make the operation transaction-scoped); update PR #2 Section 22 with the current-source dispositions above rather than leaving its 2026-12-07 red findings un-reconciled. Preserve one canonical AppJet handoff.
2. **Architecture/Security owner — PR #2:** confirm the actual decision/defer matrix for queue and module/API/event boundaries. This backend audit does not close P0-003.
3. **Project Lead — PR #17 / #18:** maintain POC candidate-only status, verify the source owner’s test-migration and personal-selection corrections at exact commit, and never merge POC to `main` under DEC-025.

**P0-005 disposition after this recheck: BACKEND CI VERIFIED FOR THE EXECUTED SYNTHETIC TEST SCOPE; BACKEND ACCEPTANCE STILL PARTIAL.** The previously identified message/ledger/session-isolation/webhook source fixes now have current-source and executed-run evidence as specified above. Migration-trigger execution, personal-selection race handling, live WebSocket subscription lifecycle, external delivery and complete financial/order business effects remain open. Do not mark P0-005 COMPLETE.

---

## 14. Queue benchmark artifact review — P0-003 / P0-005 — 2026-12-08

The queue comparison was checked from the actual downloaded Actions artifacts rather than inferring performance from a successful workflow status.

| Exact source/run | Adapter | Jobs / concurrency | Enqueue | End-to-end | Throughput | Latency p50 / p95 / max |
|---|---|---:|---:|---:|---:|---:|
| POC SHA `8a1dbb49ab8e7bca947a3d4994945b57f5adf465`, Run #289 / `48034477813`, artifact `16154299317` | PostgreSQL + pg-boss | 250 / 8 | 248 ms | 16,012 ms | 15.61 jobs/s | 7,872 / 14,770 / 15,755 ms |
| Same | Redis + BullMQ | 250 / 8 | 143 ms | 168 ms | 1,488.10 jobs/s | 2 / 4 / 5 ms |
| Candidate SHA `95f80c0a8e68bbb994869b1f8838ad3a1d1bda1b`, Run #291 / `48048253504`, artifact `16160633879` | PostgreSQL + pg-boss | 250 / 8 | 260 ms | 16,006 ms | 15.62 jobs/s | 7,865 / 14,757 / 15,740 ms |
| Same | Redis + BullMQ | 250 / 8 | 142 ms | 167 ms | 1,497.01 jobs/s | 1 / 4 / 5 ms |

Both artifact payloads label this as a “synthetic no-op jobs” smoke comparison and explicitly warn it is **not** a durability, retry, outage-recovery or production capacity test. The benchmark source uses eight pg-boss polling workers with a 0.5-second minimum polling interval for the pinned version, while BullMQ uses a worker configured with concurrency 8. Consequently the measured result is meaningful as an initial comparison of these exact implementations/configurations, but it is not a neutral benchmark of the underlying databases or queue products.

**P0-003 interpretation:** Redis/BullMQ showed about 95.7–95.8 times the measured throughput and materially lower latency in these two smoke runs. This is evidence to investigate further, not a production queue decision. Required before selection: realistic job payload/service time and batch patterns; multiple independent repetitions with variance; enqueue/ack durability under process kill; PostgreSQL/Redis outage and restart; bounded retry/dead-letter/replay; workload isolation/backpressure; operational alerting, data-loss/recovery behavior and service/cost/security assessment. The queue decision remains **DEFERRED / OPEN**, with PostgreSQL persistence as the authoritative business store.

The POC validation job ran its queue comparison at candidate PR-event Run #291. Backend Run #92 separately passed the queue retry and worker-recovery test step. Neither result supplies a real external notification consumer or a production service recovery guarantee. No paid Redis/managed queue or cloud service is selected or provisioned under DEC-025.

---

## 15. Exact-head validation of the expanded exit register — 2026-12-08

- PR #18 remains DRAFT/OPEN, targeting `main`. At the exit-register revision `b06cc8a094284fb872ba07f34cdb9fd6f1d91016`, the exact PR-event governance workflow completed as **Run #197 / `48158783029` — SUCCESS**.
- Its only job, “Validate product and phase governance”, succeeded. All five recorded steps succeeded, including “Verify required FYNX planning documents and phase traceability”.
- The check validates required-document presence and DEC-029 phase traceability for that exact PR head. It does not execute application builds, API/mobile user journeys, physical-device tests, accessibility/performance tests, migration tests or legal/provider acceptance.
- The current PR #18 branch at the time of this addendum is `b06cc8a094284fb872ba07f34cdb9fd6f1d91016`. This addendum itself will trigger a newer exact-head governance check; that result must be reported separately and must not be inferred from Run #197.
- PR #3 coordination-ledger refresh is committed at `48e2192189e5c6f4f15c4e2db32bf4920439596f`; no matching push or pull-request workflow run was returned for that exact head at this check. Do not claim CI on the new PR #3 head. Its previous governance run #130 relates to its earlier merge ref only.
- PR #8 read-first link correction head `4918a5c8758671139c19bb82e521917090720846` has governance PR-event Run #140 / `47830391642` SUCCESS (merge ref `4069b309ad90a4e034cc94d0c5992996d4e9d85a`). The patch fixes the relative links on its branch; it is still open/draft, so main is not fixed until reviewed and merged.



---

## 16. P0-005 remediation update — 2026-12-08 21:14 UTC

Project Lead remediation has been committed to the existing selective integration candidate branch `integration/phase0-selective-2026-12-08`. This is an evidence update, not a claim of acceptance.

| Change | Exact commit | Current evidence |
|---|---|---|
| Add `npm run test:migrations` to the dedicated P0-005 PostgreSQL/Redis CI job, before the separate ledger helper suite | `239bb2cabb3c43153cddcded79d6cc4d7fbf7759` | Workflow source now includes a named migration-upgrade/idempotency/rollback/constraint step. Push run #102 / `48162685219` completed with both `backend` and `postgres-redis` jobs SUCCESS; the new migration integration step #20 also completed SUCCESS. |
| Replace standalone personal-session authentication with transaction-scoped authentication for personal identity selection | `b4385e6b1d4dbdde162206fe50f3338542676c3a`, `e11fccfd6122d5f64929ee9e10d88abb6f8df85a`, `21ba0e3860bafd07fd57f158f7f189d1e75db462` | The identity service now locks/validates the session in a transaction through response preparation and commit; the controller no longer performs the earlier standalone check. |
| Add concurrent personal-selection/session-revocation regression | `b39a57bfb57eb4a269c39719bf21f5d23c6bf789` | Test forces a revocation transaction to hold the session row, confirms personal selection waits on `FOR SHARE`, commits revocation, and expects HTTP 401. The push run #102 backend and PostgreSQL/Redis jobs both completed SUCCESS, including the acting-identity test step. PR-event run #103 / `48162697786` also completed SUCCESS in both backend and PostgreSQL/Redis jobs; its migration and acting-identity test steps passed. The accompanying POC PR-event run #300 / `48162697869` completed SUCCESS for its executed backend, PostgreSQL/Redis, Expo and Flutter jobs; native Android/iOS jobs were skipped by the workflow condition and are not counted as new native proof. Existing native build proof remains Run #289 on the original POC source SHA. |

**Acceptance boundary:** push CI now verifies both corrections on the candidate head: the new migration integration step and the acting-identity regression suite both passed in run #102. PR-event run #103 is retained as a second exact-head confirmation while it completes. The fixes are CI-verified for this synthetic POC scope; specialist owner review and overall P0-005 acceptance remain separate. The POC candidate remains isolated and unmerged.

Other P0-005 residuals remain unchanged: real WebSocket subscription lifecycle, external push delivery, complete payment-to-order/ledger effects and production operational guarantees are not implemented by these changes. No real payment or production integration is authorised.


---

## 17. P0-004 mobile-to-backend integration progress — 2026-12-09

The Project Lead has authorised autonomous day-to-day execution of the remaining Phase 0 work. Routine engineering and coordination steps should proceed without waiting for a separate approval at every step; DEC-025 isolation and production/financial safeguards remain in force.

### TASK-01 and TASK-03 Expo vertical slice

The existing Expo POC harness now has an initial real API-connected slice against the existing synthetic NestJS/PostgreSQL backend:

| Change | Commit | Scope |
|---|---|---|
| Add typed authenticated profile API client | `33feb3183f7073975877a1bfd71a030eb412dbe4` | GET/PATCH `/poc/profile/me`, bearer header, structured API errors, request ID, response validation |
| Connect TASK-03 profile load/save controls | `d3b4f5ea82360e34a85b786c240ddb3a31fd82ed` | Loads and saves through backend; updates authoritative UI state only after server response/read-back |
| Add setup and safe network guidance | `2d1cd296bbda4784d8157ad3a80f5d667874fe5b` | Android emulator, iOS simulator and guarded physical-device connection notes |
| Correct URL validation regex found by CI | `3ecc461f870f7534cc0bc8e5cc10b7b891d82fca` | Initial Run #305 exposed TypeScript parse errors; corrected source now passes Expo typecheck and Android JS export |
| Exercise Expo API client against live NestJS/PostgreSQL test server | `6f6e923caa7a38434ec7b9b8ab9a649d41b578a8` | Extends existing TASK-03 integration suite with authenticated GET/PATCH/GET persistence and expired-token 401 checks |
| Add real TASK-01 synthetic session validation control | `2e0080b99ffc81f2bc246da047a47c638d25484f` | Validates configured synthetic bearer token against backend; local session simulations are relabelled explicitly |

The bearer token is entered in the POC UI and held in memory only; it is not persisted or logged. This is not production login, secure token storage, or a final authentication UX.

### Exact-head CI status

- Expo push Run #311 / `48232837626` and PR-event Run #312 / `48232845423` include the current TASK-01/TASK-03 client changes. Their Expo jobs completed SUCCESS, including TypeScript typecheck and Android JavaScript bundle export. In PR-event Run #312, the backend, Flutter, Expo and PostgreSQL/Redis jobs all completed SUCCESS. Native Android/iOS build jobs were skipped by the normal PR-event workflow condition and are not claimed as new native proof.
- Backend push Run #108 / `48232702409` and PR-event Run #110 / `48232845427` were triggered for the client integration regression additions. In PR-event Run #110, the exact step “PostgreSQL authenticated TASK-03 profile API persistence and authorization tests” completed SUCCESS. That suite includes the new Expo client GET/PATCH/GET persistence test and expired-token typed-401 test. Run #110's later unrelated backend checks were still in progress when this update was prepared; no overall workflow PASS is claimed yet.
- The earlier Expo Run #305 / `48232437378` failed at typecheck because the first URL-regex edit was incorrectly escaped. The defect was fixed in commit `3ecc461f870f7534cc0bc8e5cc10b7b891d82fca`; current-head Expo typecheck and export are green in Runs #311/#312.

### Acceptance boundary

TASK-01/TASK-03 are now **API-connected in the Expo POC source**, with Expo typecheck/export verified. The cross-layer Jest test remains CI-pending at the time of this entry. Physical-device execution, screenshot evidence, secure production authentication, and equivalent Flutter API integration remain open. TASK-04 onward remains local/mock or server-contract-only until separately integrated and tested. This does not close P0-004 or P0-009, and does not authorise production work.


---

## 18. P0-004 follow-on social API integration — 2026-12-09

The existing Expo POC now also connects TASK-05 post publication and TASK-07 notification target resolution to the existing authenticated NestJS/PostgreSQL endpoints.

| Change | Commit | Evidence/scope |
|---|---|---|
| Add typed Expo social API client | `49afeaa862f783d3be4804acdd0e663feaec751c` | Authenticated post publish/read-back and recipient-scoped notification target lookup |
| Connect TASK-05 and TASK-07 UI journeys | `c0595df67a80b1f6efdec3cceeda2b5da4fa6a27` | Text-only post, idempotency replay, server read-back, server-supplied notification route |
| Add cross-layer client integration tests | `66ac3a2769e2f2f099576670fa7486fe595d2b37`, `1e4fa2f24d31541d45a1b7cdf254148816357129` | Exercises Expo client against real NestJS/PostgreSQL test server; verifies canonical post replay/read-back and recipient authorization |
| Document media-upload boundary and connected journeys | `31aa5bc1b733efc4f8b20ef8254be34f3bb8b396` | Explicitly states no actual binary media transfer/object storage is present |

### Exact-head evidence

- Expo push Run #321 / `48233338617` and PR-event Run #322 / `48233343137`: all executed jobs completed SUCCESS, including Expo TypeScript typecheck and Android JavaScript bundle export, Flutter static analysis/widget tests, backend checks and PostgreSQL/Redis checks. Native Android/iOS jobs were skipped under the PR-event condition and are not counted as new native proof.
- P0-005 backend PR-event Run #117 / `48233343257`: the entire workflow completed SUCCESS in both `backend` and `postgres-redis` jobs. PostgreSQL TASK-03 profile API integration step #17 passed, including Expo client GET/PATCH/GET and expired-session handling. TASK-04/05/07 social API integration step #18 passed, including Expo post-publish/replay/read-back and notification-target client tests. The same run also passed the remaining session, Redis rate-limit, migration, ledger, outbox and queue-reliability steps.

### Remaining mobile boundary

- TASK-01, TASK-03, TASK-05 and TASK-07 have an initial API-connected Expo POC slice with the stated CI evidence.
- TASK-04 remains partial: actual picker/permissions, binary upload, object storage, media processing/preview and interrupted-upload recovery are not implemented. Synthetic media metadata completion is not treated as a real upload.
- TASK-06 messaging remains local in the Expo UI despite the server-side messaging API tests; client send/history/reconnect integration remains open.
- Equivalent Flutter API-connected journeys, physical OPPO A5 execution, screenshots, OS accessibility and performance evidence remain open.

This is meaningful P0-004 progress, not P0-004 completion and not Phase 0 exit.


---

## 19. P0-004 TASK-06 Expo messaging and runnable synthetic demo fixtures — 2026-12-09

### TASK-06 client integration

The Expo POC now connects authenticated text-message send, idempotent replay and conversation history read to the PostgreSQL-backed HTTP messaging API.

| Change | Commit | Scope |
|---|---|---|
| Add typed Expo messaging API client | `81ffc71d96eefe7fa5c8d0007ca765dc9a61e9f3` | Authenticated send/read, canonical conversation id, idempotency payload and structured errors |
| Connect TASK-06 UI to API | `9632844dafa85de366f689d77f26022a8088ac0e` | Send, replay, load history; merges server messages while keeping local simulation labels distinct |
| Add cross-layer client tests | `ae0b33aff5131d3f068a62e6fa54847a8b07c20a` | Real NestJS/PostgreSQL test server; message send, idempotent replay, history, non-member 403 and expired-session 401 |
| Document remaining realtime boundary | `791c3e977e67ff78d7cf51ca0e6e4bd0afb423aa` | HTTP persistence only; no WebSocket, receipts, presence, media or complete offline recovery |

P0-005 backend PR-event Run #122 / `48233838886` completed SUCCESS in both jobs. Its NestJS messaging API test step passed with the Expo client cross-layer tests. The POC push Run #329 / `48233832560` and PR-event Run #330 / `48233838764` also completed SUCCESS for all executed jobs, including Expo typecheck/export, Flutter tests, backend and PostgreSQL/Redis tests.

### Guarded synthetic mobile demo seed

Added an idempotent local POC seed script:
- Script: `experiments/poc/backend/scripts/seed-mobile-demo.ts`
- Command: `POC_MODE=true POC_ALLOW_DEMO_SEED=true DATABASE_URL=... npm run seed:mobile-demo`
- Creates only synthetic `CONVO-A`, USER-A/USER-B membership, SHOP-A owner membership, PRODUCT-A and one synthetic NGN variant.
- Refuses to run unless both POC flags and a database URL are present.
- Added the script directory to backend TypeScript checking.

Seed-script/package/tsconfig commits: `3241ba484b02c6bfc9abdc3b7087144c9f7d1a72`, `224174ab1d9e6f82775f529207fca2fae9e68632`, `f66efef0c7df9d132cf360ba56820108440d31d7`; setup documentation commit `7eaf27b39dc95b02e9a350ce9302269cd0108927`.

Current-head POC push Run #337 / `48234253801`: all executed jobs completed SUCCESS, including Expo typecheck/export, backend typecheck (including the seed script), Flutter static analysis/widget tests and PostgreSQL/Redis validation. Native Android/iOS build jobs were skipped by workflow conditions. P0-005 PR-event Run #129 / `48234259630` also completed SUCCESS in both backend and PostgreSQL/Redis jobs, including TASK-03 and TASK-04/05/07 client integration steps, migration tests, ledger, session, Redis, outbox and queue reliability.

### Acceptance boundary

Expo now has initial API-connected POC slices for TASK-01, TASK-03, TASK-05, TASK-06 and TASK-07. TASK-04 remains partial: actual picker/permissions, binary media transfer, object storage, media processing/preview and upload recovery remain unimplemented. TASK-06 remains partial: live WebSocket delivery, read receipts, typing/presence, attachments/voice/video and full offline reconnect/resubscription are not implemented. Equivalent Flutter API integration and physical OPPO A5 device execution remain open. P0-004 and Phase 0 remain open.


---

## 20. P0-004 comparative Flutter API-connected slice — 2026-12-09

### Flutter client and UI integration

The comparative Flutter candidate now has a native Dart `HttpClient` API wrapper and UI controls for the same initial synthetic journeys as Expo:

- TASK-01: validate the synthetic bearer session.
- TASK-03: load and update the authenticated user's own profile.
- TASK-05: publish a text-only post, replay the same idempotency key and read it back.
- TASK-06: send a text message, replay idempotently and load conversation history.
- TASK-07: resolve the recipient-scoped notification target.

The API client validates the base URL and token before allocating the HTTP client, sends bearer authorization, handles request IDs and typed errors, and is closed after each action. The token field is obscured and memory-only. Local simulation controls are explicitly labelled as mocks.

Key commits on `integration/phase0-selective-2026-12-08`:
- API client: `1ffcc7dd0c652da67f3353321388f22f1044b10c`
- API client tests: `da0e7a1edd98c4df7d591350b9cceda499065797`
- Flutter TASK-01/03/05/06/07 UI: `50198af5d3288d1e7a7cc7da98346901139fe88e`
- widget-test updates: `9f1089179cce95c02a2166b0cc1f3fcb54709d95`, `07f1b86786f8b508b6229f9bcda5e2c111a7f005`
- API config refresh and client lifecycle correction: `057015826f4dae199a109ae4dabe5da98bb94cf4`, `dea3febd3ed1fcd524a175d995d5ea1fdbc696c0`
- Flutter README/setup: `87855caccb6ad41883cecd2c74d6fd850389db46`
- local/mock wording and corresponding widget assertions: `3c6cd56897566860a1d42c5594424ce3ec949944`, `2f8640a9d3c316952f6b23c70b3b89b952851226`, `90b158ef6fdec472d588fc09424aec9753fcf07d`

### Exact-head CI

- Push Run #359 / `48235651331`: all executed jobs SUCCESS. Flutter analysis reported no issues and all 8 Flutter API/widget tests passed. Expo typecheck/export, backend checks and PostgreSQL/Redis checks also passed. Native Android/iOS build jobs were skipped by workflow conditions.
- PR-event Run #360 / `48235656481`: all executed jobs SUCCESS, including Flutter, Expo, backend and PostgreSQL/Redis suites. Native Android/iOS build jobs were skipped by workflow conditions.
- P0-005 backend PR-event Run #140 / `48235656336`: both backend and PostgreSQL/Redis jobs completed SUCCESS, including TASK-03 profile, TASK-04/05/07 social, migration, ledger, session, Redis, outbox and queue reliability steps.

Flutter's tests use a local HTTP server to verify API request contracts, bearer headers, typed authorization errors and configuration validation. They are client contract tests, not a physical-device or full live-server UI test.

### Repository branch hygiene correction

Two initial GitHub file-create operations omitted the target branch and briefly placed the Flutter API client and Flutter README on default `main`. This was caught immediately. The two files were deleted from `main` in cleanup commits `8da55acac03fef9cec0fc35fc48c13b63d5fb26e` and `6671ca6c960d975b382d451224a4b1c8f93002d4`; both paths were re-fetched and verified absent from `main`. The intended copies were then created on the existing isolated integration branch. The add/delete commits remain in `main` history as an audit trail; no POC feature merge or production code was retained there. All future file creation must specify and verify the intended branch.

### Acceptance boundary

The Expo and Flutter POC candidates now both have initial API-connected TASK-01/03/05/06/07 slices. This does not complete the full user journeys: TASK-04 actual media transfer, TASK-06 realtime/presence/receipts/attachments/offline recovery, TASK-05 audience semantics, Flutter live-server/device execution, secure production auth, physical OPPO A5 testing, accessibility and performance evidence remain open. P0-004 and Phase 0 remain open.


---

## 21. P0-004 Expo identity, marketplace, media-metadata and private-access API slice — 2026-12-09

> Historical progress snapshot from before the final DEC-040 exit decision. Its PARTIAL/HOLD statements describe the POC at that time; Section 28 records the later bounded Phase 0 closure and carry-forward.

The existing Expo candidate branch now connects TASK-04, TASK-08, TASK-09 and TASK-11 to their current synthetic backend contracts.

- **TASK-04:** register, complete and read back synthetic media metadata using the idempotency key. The UI explicitly says no file bytes or object-storage transfer occurs.
- **TASK-08:** list the session-authorized identities, select personal or SHOP-A identity, and read owner-only SHOP-A settings. Server-side session, membership and role remain authoritative.
- **TASK-09:** fetch canonical PRODUCT-A details, variants, prices and stock from the marketplace API. The demo seed provides synthetic PRODUCT-A and SHOP-A fixtures for this POC.
- **TASK-11:** read PRIVATE-B as an authorised viewer, request the subscription authorization check, revoke USER-A's grant as USER-B owner, and re-check access. The UI labels the subscription response as authorization-check-only; no live WebSocket is claimed.

Cross-layer tests were added to the existing media/social, acting-identity, marketplace and private-resource integration suites. A previously missing CI gate was also corrected: `test:private-resource` now runs explicitly in both `.github/workflows/fynx-poc-validation.yml` and `.github/workflows/fynx-p0-005-backend-validation.yml`.

### Exact-head CI

- POC push Run #378 / `48236832481`: all executed jobs SUCCESS, including Expo typecheck/export, Flutter analysis/tests, backend checks and PostgreSQL/Redis integration. PostgreSQL media/social, acting identity, private-resource and marketplace test steps passed. Native Android/iOS jobs were skipped by workflow conditions.
- POC PR-event Run #379 / `48236838009`: all executed jobs SUCCESS, including the new private-resource regression step and the same mobile/backend/database checks. Native Android/iOS jobs were skipped by workflow conditions.
- P0-005 backend push Run #156 / `48236849627`: both backend and PostgreSQL/Redis jobs SUCCESS, including the new private-resource suite, profile/social tests, migration tests, ledger, session rotation/revocation, Redis rate limiting, outbox and queue reliability.

The current selective integration PR head at this checkpoint is `e974790a46b8fcb7ff047d6cc48d589021b6a3ca` (PR #17, still draft and unmerged).

### Remaining acceptance boundary

- TASK-04 is still not a real media upload: picker/permissions, binary transfer, object storage, processing/preview and upload recovery remain open.
- TASK-10 has canonical product stock data, but there is no mobile inventory reservation endpoint/flow in this POC; reservation/concurrency acceptance remains open.
- TASK-11 subscription is authorization-check-only, not a live subscription lifecycle or revocation-driven socket close.
- Flutter parity for these newer TASK-04/08/09/11 API journeys is still outstanding.
- Physical-device, screenshot, accessibility and performance evidence remain outstanding.

P0-004 was partial at the time of this POC snapshot; the later DEC-040 bounded closure did not mark the task complete. Its remaining evidence is carried forward under Section 28.


---

## 22. Consolidated Phase 0 completion package and Phase 1 carry-forward — 2026-12-09

> Pre-exit planning snapshot. The final Project Owner decision in Section 28 supersedes any earlier statement below that Phase 1 was inactive or that Phase 0 remained on HOLD.

**Purpose:** Gather the remaining work into one finite completion package. This section distinguishes what Phase 0 must prove to make an informed next-phase decision from product implementation and operational capabilities that should remain explicitly open for later phases. It does not create a new phase, restart the project, or authorize Phase 1/production work.

### 22.1 Navigation baseline reconciliation

The canonical Navigation and Screen Map on this documentation branch already states that the Project Owner-approved navigation is **Home | Discover | Create | Messages | Me**. Marketplace remains prominent within Discover and contextual Home/shop/product entry points; Seller Centre remains within Marketplace. The five/six-tab comparison in PR #1 is historical research only and is not an unresolved decision.

The same baseline was synchronized in the selective integration branch by commit `df9b4827ec0d74ac8e8c8ab23ec9c14c2c64676d`. Keep both records aligned when the documentation and integration PRs are reconciled. Do not create a competing navigation document.

### 22.2 Finite Phase 0 completion package

| Work package | Required before a Phase 0 GO recommendation | Evidence / acceptance rule | Disposition |
|---|---|---|---|
| **A. Product and requirements baseline (P0-001/P0-002)** | Reconcile Project Owner requirements and retained legacy behavior to Feature IDs, canonical routes and the 12 shared tasks. Normalize aliases/components versus true destinations. Confirm the 20 visual references and five-tab shell are linked from the canonical records. | Updated traceability matrix; no known owner requirement orphaned; conflicts and unknowns explicitly listed. No claim that all 177 inventory entries are fully designed. | **PHASE 0 MUST CLOSE** |
| **B. Architecture and technical recommendation (P0-003)** | Produce evidence-backed recommendations for mobile framework, backend/module boundaries, database, queue, media, realtime, search and notifications. Define provisional API/data/event ownership and the trade-offs. Record production choices that lack evidence as deferred, not silently selected. | Decision Log entries with evidence, rationale, owner, status and safe fallback. Queue benchmark limitations remain visible; synthetic one-run results are not capacity proof. | **PHASE 0 MUST CLOSE AT DISCOVERY/RECOMMENDATION LEVEL** |
| **C. Comparative mobile POC and native builds (P0-004)** | Complete an equivalent TASK-01–TASK-12 result matrix for Expo and Flutter. Re-run Android native release and iOS simulator builds on the latest integrated candidate SHA with native jobs explicitly enabled. Resolve build failures. Demonstrate the API-connected slices and identify each mock, partial and unimplemented control. | Exact candidate SHA, workflow run/job conclusions, build artifacts, commands/toolchain versions, task-by-task result and limitations. Historical Run #289 is valid only for its original SHA; it does not validate later integrated code. | **PHASE 0 MUST CLOSE** |
| **D. Backend/security/reliability POC (P0-005)** | Verify all critical synthetic authorization, session/revocation, migration, persistence, idempotency, inventory/ledger invariants, webhook validation, outbox and worker failure tests at the exact candidate SHA. Resolve critical defects. | Green exact-head tests and reviewed logs. The migration suite and personal-identity race fixes have prior green evidence, but refresh after integration. Explicitly record any missing or skipped test. | **PHASE 0 MUST CLOSE FOR POC SCOPE** |
| **E. Device/accessibility/performance feasibility (P0-006)** | Run a bounded representative device check on the available target Android device, prioritizing the Project Owner's OPPO A5 CPH2727 if it can be physically connected. Verify install/launch, primary navigation, key API journeys, overflow, scrolling, keyboard/safe areas and large text. Record iOS physical-device coverage as unavailable if no device exists. | Device/OS/build/SHA, screenshots, test steps, defects and measurements. Screen-reader, font scaling, focus, contrast and performance items not actually executed remain NOT RUN/BLOCKED, not PASS. | **PHASE 0 MUST CLOSE WITH EVIDENCE OR EXPLICITLY BOUNDED LIMITATION** |
| **F. Compliance/platform screening (P0-007)** | Complete the data/vendor/feature-to-obligation inventory; assign owners to open Nigerian legal, DPO, privacy, Apple, Google Play and payment-provider questions. Record which features must remain disabled pending written approvals. | Current source links, applicability questions, owner and due date, gated feature list. Phase 0 is an engineering discovery exercise, not legal certification or provider approval. | **PHASE 0 MUST CLOSE AT SCREENING/GATE DEFINITION LEVEL; EXTERNAL APPROVALS CARRY FORWARD** |
| **G. Cross-workstream integration and evidence (P0-008)** | Reconcile PR #1/#2/#3/#4/#17/#18 and specialist handoffs; ensure no conflicting source of truth. Refresh the coordination ledger, PR descriptions, task matrix, defect/decision ownership and exact-head CI evidence. | Named owner and acceptance for each handoff; source SHA/run IDs; open issues with disposition. Draft PRs remain unmerged until reviewed under repository governance. | **PHASE 0 MUST CLOSE** |
| **H. Exit review (P0-009)** | Verify A–G, list residual risks and deferred work, publish GO/HOLD recommendation, and present it to Project Owner. | Signed evidence-based exit report; Project Owner's explicit decision. | **PHASE 0 MUST CLOSE LAST** |

### 22.3 Explicitly defer to later delivery phases — do not expand the POC into a production rebuild

The following capabilities are important product requirements, but their full production implementation is not a prerequisite for completing Phase 0 discovery. Phase 0 must define their contracts, risks, architecture options, acceptance criteria and safe fallback; implementation can remain open for the appropriate later phase.

| Capability | What Phase 0 must leave behind | What remains for later implementation |
|---|---|---|
| **Full real-time messaging** | Choose/compare transport options; document message ordering, authorization, reconnect, delivery/read semantics, presence privacy, moderation and offline expectations. The current HTTP send/history API is not realtime. | WebSocket/live delivery, typing, read receipts, presence, multi-device synchronization, reconnect/resubscription, voice/video and production push. |
| **Actual media pipeline** | Define picker/permission, upload authorization, object storage, processing, CDN, access control, deletion and retry contracts. Clearly label metadata-only POC paths. | Binary uploads, resumable transfers, media processing/transcoding, previews, moderation, CDN and deletion propagation. |
| **Full commerce/payment operations** | Validate catalogue and inventory domain contracts, order state model, seller/buyer journeys, payment-provider boundaries, refund/dispute model and prohibited custody behaviors. | Full cart/checkout, provider live integration, settlement/refunds/payouts and any protected-funds/escrow-like model only after legal/provider approval. |
| **Account/data deletion execution** | Define account deletion/export, identity verification, retention exceptions, propagation to media/backups/third parties and audit evidence; keep account deletion as an explicit route and policy requirement. | Production deletion orchestration, verified store-policy flow, vendor deletion propagation and auditable operational execution. |
| **Backup, restore and disaster recovery** | Define data classification, backup scope, RPO/RTO proposals, encryption/access, retention, restore procedure, ownership and acceptance tests. | Production backup schedules, immutable/off-site copies, automated alerts, restore drills and disaster recovery exercises. No production backup is claimed in the synthetic POC. |
| **Production observability and operations** | Define service-level indicators, logs/metrics/traces, alert severity, incident roles, support escalation and runbook requirements. | Production monitoring/alert integrations, on-call rotation, incident exercises, capacity/load tests and service-level commitments. |
| **Production authentication and privacy controls** | Document auth architecture, token/session lifecycle, account recovery, abuse controls, privacy boundaries and threat model. | Production identity provider, secure device storage, MFA/step-up, rate/abuse operations and external security assessment. |
| **AI, advanced calls, ads and gated wallet features** | Maintain scope, data boundaries, permissions, user consent, safety/cost gates and dependencies in the feature register. | Provider-connected AI tools, conventional calls, advertising and wallet money movement when the applicable phase and approvals permit. |

### 22.4 Current mobile journey truth table

This table is a planning snapshot based on the recorded POC work. Refresh it against the latest branch source and exact-head CI before exit.

| Shared task | Expo POC | Flutter POC | Phase 0 acceptance still needed |
|---|---|---|---|
| TASK-01 session | Synthetic bearer validation API-connected | Synthetic bearer validation API-connected | Compare outcomes, expiry/error UX, no production auth claim |
| TASK-02 navigation/restoration | Not evidenced as fully API-backed | Not evidenced as fully equivalent | Back/deep link/state restoration task evidence |
| TASK-03 profile | Authenticated GET/PATCH and read-back | Authenticated GET/PATCH path and client tests | Equivalent full journey and UI failure/draft behavior |
| TASK-04 media | Metadata contract only; no file bytes | Backend contract only; no demonstrated binary upload | Explicitly accept as deferred implementation after defining contracts |
| TASK-05 post | Text-only publish/replay/read-back API-connected | Text-only publish/replay/read-back API-connected | Audience/visibility, attachment and full compose behavior remain |
| TASK-06 messages | HTTP send/replay/history API-connected | HTTP send/replay/history API-connected | Realtime features deferred; verify current HTTP journey on both |
| TASK-07 notifications | Recipient-scoped target resolution API-connected | Recipient-scoped target resolution API-connected | Push delivery, cold/warm deep links and client notification UX |
| TASK-08 identity | API-connected identity selection and shop settings | Parity not evidenced | Flutter parity or documented comparative limitation |
| TASK-09 Marketplace | Product/variant/price/stock read API-connected | Parity not evidenced | Full browse/product UI and journey evidence |
| TASK-10 inventory/order | No mobile reservation flow evidenced | No mobile reservation flow evidenced | Define and test concurrency contract; full commerce implementation later |
| TASK-11 private access | Authorization and revoke checks; subscription is check-only | Parity not evidenced | Live subscription lifecycle deferred; authorization regression remains required |
| TASK-12 accessibility/layout | Partial harness-level checks only | Partial widget checks only | Physical device and OS-level accessibility evidence or bounded explicit limitation |

"API-connected" means a client request is wired to a synthetic POC backend contract; it does not mean the complete production user journey is finished. "Not evidenced" means no claim is made until source and test evidence are checked.

### 22.5 Phase 0 close versus Phase 1 carry-forward rule

Phase 0 may recommend GO without implementing every feature in the product catalogue. It may not recommend GO while the project lacks enough evidence to choose a credible product/technical direction, compare the mobile candidates, identify critical backend/security risks, reconcile requirements, or define safe boundaries for external/legal dependencies.

A capability may be carried forward only when all of the following are recorded:
1. The user/product requirement and Feature ID remain in the canonical Feature Register.
2. The intended journey and route remain in the Navigation/Screen Map.
3. The architectural dependency and API/data/event contract are documented to the level needed for the next phase.
4. The current POC limitation and why it is deferred are explicit.
5. The safe interim behavior is defined (disabled, read-only, simulation clearly labelled, or unavailable).
6. The future phase/task owner and acceptance criteria are assigned in the roadmap or task register.
7. Any external legal/provider approval is a hard gate, not assumed.

Do not carry forward a critical security/data-integrity defect as an ordinary feature enhancement. Critical defects must be fixed or remain a Phase 0 HOLD. Do not treat the lack of a physical iOS device as a passed test; record it as a bounded evidence limitation and have the Project Owner decide whether the remaining comparison is sufficient.

### 22.6 Immediate execution order

Proceed in grouped work, reusing existing branches and evidence:

1. **Reconcile canonical docs:** confirm this disposition table and navigation baseline are aligned across PR #18 and integration PR #17; update only existing canonical records.
2. **Refresh exact-head build/test evidence:** fetch latest PR #17 head, run Android release and iOS simulator jobs explicitly, and run all POC/backend suites on that exact SHA.
3. **Finish task parity audit:** inspect Expo and Flutter source/screens, execute or test the API-connected slices, produce the TASK-01–TASK-12 comparison, and fix genuine in-scope POC defects.
4. **Close P0-005 critical gates:** verify migrations, auth/session/revocation, private-resource authorization, message persistence/idempotency, inventory/ledger and failure/retry tests. Do not expand into production realtime/payment infrastructure.
5. **Bound P0-006:** run the available physical Android checks and record genuine limitations; do not fabricate iOS or OS accessibility results.
6. **Finish P0-007/008 handoffs:** complete compliance screening, assign external gates, reconcile specialist owners and all PR descriptions/evidence.
7. **Perform P0-009 exit audit:** only after the above, issue GO or HOLD. At the time of this pre-exit plan, Phase 1 remained inactive; DEC-040 later authorized the bounded Phase 0 transition and activated Phase 1. See Section 28.

**Current recommendation remains HOLD pending completion of the finite package above.** The purpose of this consolidation is to prevent Phase 0 from expanding into implementation of every future product capability while also preventing genuinely critical discovery, comparison or security work from being deferred without a safe decision.


---

## 22. P0-004 Flutter parity for TASK-04/08/09/11 — 2026-12-09

The Flutter candidate now matches the Expo candidate's initial API-connected task set for TASK-01/03/04/05/06/07/08/09/11.

Additional Flutter methods/UI now cover:
- TASK-04: synthetic media metadata register, complete and read-back; no file bytes or object-storage transfer.
- TASK-08: list identities, select personal/SHOP-A, and read owner-only settings.
- TASK-09: canonical PRODUCT-A listing detail and server variant/price/stock display.
- TASK-11: private-resource read, authorization-check-only subscription response, and owner grant revocation.
- TASK-10 UI reads the stock values returned by TASK-09 but explicitly states there is no mobile reservation endpoint in this POC.

Flutter's local HTTP-server contract tests were expanded to cover bearer headers, identity and owner settings routes, product details, private access/revocation, media metadata lifecycle, notification, post and messaging methods. These are client contract tests; they do not replace the separate backend PostgreSQL integration suites or a physical-device end-to-end test.

### Exact-head CI

- POC push Run #387 / `48237518526`: all executed jobs SUCCESS, including Flutter analysis and tests, Expo typecheck/export, backend checks and PostgreSQL/Redis suites. Native Android/iOS jobs were skipped.
- POC PR-event Run #388 / `48237526448`: all executed jobs SUCCESS, including Flutter, Expo, backend and PostgreSQL/Redis suites. Native Android/iOS jobs were skipped.
- Backend P0-005 push Run #156 / `48236849627` remains green for the backend source/test/workflow scope, including the new private-resource step, profile/social, migration, ledger, session, Redis, outbox and queue checks.

Current PR #17 head at this checkpoint: `cb0b24720cdfb04a2fb62c0879e5d97d476e995c`, still draft and unmerged.

### Acceptance boundary

Expo and Flutter now have API-connected POC source paths for the same initial task set, but their API contract tests and CI builds do not prove physical-device behavior. TASK-04 still lacks actual file upload/storage; TASK-06 lacks live WebSocket delivery, presence, receipts, attachments and complete offline recovery; TASK-05 audience semantics remain local; TASK-10 has no mobile reservation endpoint; TASK-11 has no live subscription lifecycle. Physical OPPO A5 execution, screenshots, accessibility and performance evidence remain open. P0-004 and Phase 0 remain open.


---

## 23. TASK-10 evidence correction — 2026-12-09

A review of the actual backend test files and workflow steps found that the mobile TASK-10 cards previously described a “40 concurrent attempts against one unit” reservation test, but no corresponding inventory-reservation test or mobile reservation endpoint exists in the current POC source. That statement was unsupported and has been removed from both Expo and Flutter task UIs.

Current verified boundary:
- TASK-09 exposes canonical product variants and current stock.
- The mobile clients can read and display that stock.
- No API currently reserves/decrements inventory or releases a reservation.
- The existing PostgreSQL concurrency, idempotency, ledger and queue tests are not evidence of inventory reservation.

TASK-10 remains open until an explicit POC reservation contract, transaction/locking behavior, idempotency semantics, rollback/release behavior and a real concurrent regression suite are implemented and run. Do not mark inventory reservation complete based on the current catalogue read API.


---

## 24. P0-004 Flutter parity and TASK-10 correction — 2026-12-09

> Historical POC evidence snapshot; the Phase 0 HOLD wording in this section predates and is superseded by the final DEC-040 disposition in Section 28.

Flutter's API client and task UI have now been extended to match Expo for:
- TASK-04 synthetic media metadata registration/completion/read-back only.
- TASK-08 server-authorized identity listing, personal/shop selection and owner-only setting reads.
- TASK-09 canonical marketplace product detail, variants, prices and stock.
- TASK-11 private-resource read, subscription authorization check and owner grant revocation.

Flutter API contract tests now exercise those routes through a local HTTP server, including bearer authorization and response/error handling. This remains client contract coverage, not a real backend/device run.

Exact-head CI:
- POC push Run #391 / `48237882502`: all executed jobs SUCCESS, including Flutter analyze/tests, Expo typecheck/export, backend and PostgreSQL/Redis.
- POC PR-event Run #392 / `48237890006`: all executed jobs SUCCESS, including Flutter, Expo, backend and PostgreSQL/Redis.
- The PostgreSQL/Redis jobs executed and passed the media/social, acting-identity, private-resource, marketplace, profile, messaging, migration, ledger, session, outbox and queue tests.
- Native Android/iOS builds were skipped by the workflow conditions; current API-connected source has not yet had a new native APK/iOS simulator build.

TASK-10 correction: both mobile task cards no longer claim a 40-attempt reservation regression. No inventory reservation endpoint or corresponding test exists in the current backend. The clients show canonical stock only. Reservation, idempotency, rollback/release and concurrency semantics remain an open POC requirement.

The selective integration candidate head recorded at this snapshot was `b190a54fd35b8064bb651f02990d6c62df780911` on PR #17, still draft and unmerged at that time. The Phase 0 HOLD status was superseded by the bounded closure recorded in Section 28.


---

## 25. TASK-10 evidence correction — exact-head CI — 2026-12-09

The correction removing the unsupported inventory reservation claim from both mobile task UIs passed exact-head CI at candidate SHA `b190a54fd35b8064bb651f02990d6c62df780911`:
- POC push Run #395 / `48238197987`: all executed jobs SUCCESS (Expo, Flutter, backend, PostgreSQL/Redis).
- POC PR-event Run #396 / `48238204028`: all executed jobs SUCCESS (Expo, Flutter, backend, PostgreSQL/Redis).
- P0-005 PR-event Run #165 / `48238203911`: both backend and PostgreSQL/Redis jobs SUCCESS.

This confirms the corrected UI and tests, not inventory reservation functionality. TASK-10 remains open until a POC reservation/release contract, transaction/locking/idempotency semantics and concurrent regression are implemented and tested.


---

## 26. TASK-10 reservation implementation — current-source correction — 2026-12-09

The earlier Sections 22.4, 23, 24 and 25 recorded TASK-10 as unimplemented. That snapshot is superseded by the current integration-branch source and exact-head CI inspected on 2026-12-09. Do not repeat the earlier absence claim.

Verified current POC implementation on `integration/phase0-selective-2026-12-08`:
- `POST /poc/marketplace/reservations` creates an authenticated synthetic inventory hold with a bounded quantity and idempotency key.
- `POST /poc/marketplace/reservations/:reservationId/release` releases the buyer-owned hold.
- The service locks the product variant row, checks canonical active listing and stock, rejects seller-shop members reserving their own listing, restores expired holds under the same lock, and uses a request fingerprint to reject an idempotency key reused for a different request.
- Expo and Flutter have API client methods and TASK-10 UI actions for reserve, replay and release. Flutter's local HTTP client contract test covers reserve/release route and idempotency-header behavior.
- The PostgreSQL marketplace API suite covers 40 concurrent attempts against one remaining unit, exactly one winning reservation, idempotent replay, seller rejection, buyer-only release, repeat release without double restoration, insufficient-stock rollback and expiry restoration.

Exact-head evidence:
- POC push Run #437 / `48286563194` on `02c5a188d048f0f76f3cea260b193dde31973004`: PostgreSQL/Redis job SUCCESS, including the marketplace API suite; Flutter analyze/widget-test job SUCCESS; Expo typecheck/export and backend checks SUCCESS. Native Android/iOS jobs were still running at the time of this register correction and are recorded separately when complete.
- P0-005 push Run #201 / `48286740723` on `2a5a79fb9fdfa1648612f385435dd84cfcad737f`: both jobs SUCCESS, including marketplace, session rotation/expiry/reuse, Redis rate limiting, profile/social API tests, migration upgrade/idempotency/rollback/constraints, ledger and queue reliability.

**TASK-10 POC inventory reservation is implemented and its backend concurrency, expiry, idempotency and release regression is green.** This does not implement full cart/checkout/order/payment, buyer protection or production stock operations. Those remain later-phase work under DEC-025 and applicable legal/provider gates. Physical-device interaction with the reserve/release UI is still part of P0-006 and must not be inferred from CI.


---

## 27. Current integrated native build matrix — exact-source evidence — 2026-12-09

The native build gate was executed on the existing isolated integration branch using the workflow's opt-in `[native-build]` push path. No workflow or application source was changed for this trigger, and no change was pushed to `main`.

**Exact build run:** POC push Run #437 / `48286563194`, candidate source SHA `02c5a188d048f0f76f3cea260b193dde31973004`. Overall workflow conclusion: **SUCCESS**. All six jobs completed successfully:
- Expo JS typecheck and Android bundle export — SUCCESS.
- Flutter static analysis and widget/API-client tests — SUCCESS.
- Backend typecheck, security, domain contracts and fixture parity — SUCCESS.
- PostgreSQL/Redis integration and queue benchmark — SUCCESS.
- Native Android release builds (Expo + Flutter) — SUCCESS.
- Native iOS simulator builds (Expo + Flutter) — SUCCESS.

Native build outputs:
- Android artifact `fynx-poc-native-android-48286563194`, artifact ID `16274587599`, SHA-256 `4ab805136edae6d0f4f78029d9d397c229df3b92820ed86fdcb732273a506ea1`.
- Extracted Expo Android APK SHA-256: `6ae3b4dea0e1be8e7b413ad303bbd579806d1db8fd6312f9878435e1a7b6f142`.
- Extracted Flutter Android APK SHA-256: `8548385885a844f096f361377123e084cfda3bd7a543f8cd2fcc58237494a915`.
- iOS simulator artifact `fynx-poc-native-ios-48286563194`, artifact ID `16275915517`, SHA-256 `1076008b194f8decbf223f2cecf899258ead51b480b89a3083df7066bc928e42`.
- Queue benchmark artifact `fynx-poc-queue-benchmark-48286563194`, artifact ID `16274711109`, SHA-256 `72b13ecf000e065fbbbf067d32b7d960b3b061228256cc604633f9c348fb34de`.
- Artifacts expire 2026-12-16; preserve them before expiry if longer-term evidence retention is required.

Recorded hosted toolchains include Node.js 22.18.0, Flutter 3.38.1, Java 17.0.21.1, Xcode 26.6 (build 17F113), Swift 6.3.3 and macOS 26.7.2. Android SDK components were installed by the workflow at platform 36/build-tools 36.0.0/NDK 27.1.12297006.

The current PR #17 head subsequently advanced to `2a5a79fb9fdfa1648612f385435dd84cfcad737f`. A GitHub compare confirms the only commit after the native-build SHA adds `experiments/poc/evidence/PHASE0_EXACT_HEAD_BACKEND_ACCEPTANCE.md`; no application source, mobile manifest, native configuration or workflow changed between the native build SHA and the current PR head. The P0-005 push Run #201 / `48286740723` and PR Run #202 / `48286748497` both passed on the later candidate state. The POC PR-event Run #439 / `48286748440` also passed all executed jobs; native jobs are intentionally skipped on PR events because the successful native push run supplies that evidence.

**Acceptance boundary:** These results close the hosted native compilation gate for both frameworks on the integrated POC source. They do not constitute installation on the Project Owner's OPPO A5 CPH2727, a physical iPhone test, or OS-level screen-reader/200% text/focus/keyboard/contrast/performance evidence. P0-006 remains PARTIAL until real-device evidence is supplied or the unavailable checks are formally accepted as bounded limitations by the Project Owner. Do not describe CI compilation as physical-device acceptance.


---

## 28. Final Phase 0 exit disposition — 2026-12-09 13:01 UTC

**Decision:** **GO — Phase 0 CLOSED WITH EXPLICIT, BOUNDED LIMITATIONS. Phase 1 is now active.**

**Owner authority:** At 2026-12-09 13:01:29 UTC, the Project Owner explicitly instructed the Project Lead to finish closing the existing Phase 0 and commence Phase 1. This is recorded as the Project Owner's approval of the Phase 0 transition with the limitations and hard gates below. It is not approval of a production stack, Phase 2 implementation, a public pilot, legal compliance, provider access or financial operations.

**Scope of this decision:** Phase 0 has completed its discovery and controlled technical-validation purpose sufficiently to begin the product blueprint. It has not proved every eventual product journey or every device behavior. The missing evidence is now bounded and assigned to Phase 1 or a later release gate rather than repeatedly reopening Phase 0 for product-specification work that the approved roadmap assigns to Phase 1.

### 28.1 Final task outcomes

| Task | Final Phase 0 disposition | Evidence reviewed / closure boundary | Carry-forward |
|---|---|---|---|
| **P0-001 — Requirements and legacy audit** | **CLOSED — discovery inventory and traceability established** | The integrated Feature Register retains the legacy-to-feature mapping, route links and current owner decisions; the connected product/screen specification records the agreed product promise, feature domains, exclusions, 20 reference screens and 177-entry route/surface inventory. No claim is made that every feature has its final implementation-level specification. | P1-001 and P1-002 expand every feature, resolve remaining product terms and maintain requirement-to-feature-to-route/test traceability. |
| **P0-002 — Product/UX journeys and navigation** | **CLOSED — baseline established** | Owner-approved navigation is Home | Discover | Create | Messages | Me. Marketplace is prominent within Discover and contextual entry points; Seller Centre remains within Marketplace. The 20 selected visual references and major connected journeys are recorded. User research and exhaustive route-state normalization are not claimed complete. | P1-003 and P1-004 finalize canonical route IDs, back/deep-link/restoration rules, every screen and responsive/accessibility state. |
| **P0-003 — Architecture/toolchain investigation** | **CLOSED — options and boundaries documented; production choices intentionally deferred** | Architecture/Security report, decision records, DEC-025 POC, and integrated backend/mobile evidence establish the modular-monolith/API/worker, data ownership and technology options to take into blueprint review. The POC is not sufficient to claim a final Expo-versus-Flutter winner or lock every production vendor/queue. | P1-005 makes explicit, evidence-backed architecture decisions and records any remaining choice as deferred with criteria and owner. No production framework is approved by this closure. |
| **P0-004 — Comparative mobile POC** | **CLOSED WITH LIMITATIONS — reproducible candidate builds and comparable API slices established** | PR #17 current head `2a5a79fb9fdfa1648612f385435dd84cfcad737f`; POC PR-event Run #439 / `48286748440` passed all executed backend, Expo, Flutter and PostgreSQL/Redis jobs. Native Android and iOS simulator builds passed on source SHA `02c5a188d048f0f76f3cea260b193dde31973004` in Run #437 / `48286563194`. Current client parity is partial, not complete end-to-end acceptance. | P1-005 selects the production mobile approach only after reviewing remaining comparative gaps. P1-003/004 own native navigation, deep links, screen states and accessible UI acceptance. |
| **P0-005 — Backend/security/reliability POC** | **CLOSED — defined automated synthetic POC gates green** | P0-005 push Run #201 / `48286740723` and PR-event Run #202 / `48286748497` passed both backend and PostgreSQL/Redis jobs on the integrated candidate line. POC Run #439 passed all executed jobs. This includes the current TASK-10 reservation, expiry, idempotency, release and concurrent-stock regression recorded in Sections 26–27. | Production hardening, external security review, live-service recovery/DR and production operational controls are later implementation/release gates; no production security certification is claimed. |
| **P0-006 — Device/performance/accessibility** | **CLOSED WITH OWNER-ACCEPTED LIMITATION — hosted build gate passed; physical-device evidence NOT RUN** | Run #437 proves hosted Expo and Flutter Android release compilation and iOS simulator compilation. It does not prove installation/runtime on OPPO A5 CPH2727 or any physical iPhone, OS screen reader, actual 200% system text scaling, keyboard/focus/contrast, profiler or thermal behavior. Those tests remain NOT RUN, not PASS. | P1-004 records the real OPPO device baseline and runs the accessible/responsive screen review when APK/device access is available. Physical-device and OS accessibility checks remain mandatory before Phase 2 UI acceptance and any public pilot/release; no design measurement may be invented. |
| **P0-007 — Compliance/platform/vendor discovery** | **CLOSED — engineering screening delivered; external determinations remain gated** | PR #2's data/vendor register distinguishes synthetic POC data, planned product data and proposed vendors, and records Nigeria, app-store and provider questions. It is screening only—not counsel/DPO advice, NDPC classification, DPIA, licence, payment-provider or app-store approval. | P1-006 assigns each data/vendor obligation, accountable owner, target date, evidence and safe disabled behavior. Counsel/accredited DPO and provider/store approvals remain required before affected processing or features are enabled. |
| **P0-008 — Cross-workstream reconciliation and visual evidence** | **CLOSED — consolidated source-of-truth handoff accepted for Phase 1** | PR #18 is the Project Lead's integrated product/screen/feature/decision/exit baseline; PR #17 records exact integrated POC provenance; PR #1–#4 and specialist reports remain supporting evidence/provenance. Exact current PR #18 governance workflow is checked on its final head before merge. Unreceived specialist acknowledgments are not represented as approvals. | P1-001–P1-007 assign the next detailed outputs and preserve Product/UX, Architecture, Engineering and Compliance ownership. Any contradictory specialist finding must be raised against the canonical blueprint before P1-008 approval. |
| **P0-009 — Phase 0 exit review** | **CLOSED — GO authorized by Project Owner** | This final disposition records the Project Lead's evidence review and the Project Owner's explicit 2026-12-09 direction to close Phase 0 and start Phase 1. | Phase 1 begins under the existing approved roadmap. Phase 2 remains inactive until P1-001–P1-008 and a separate Project Owner blueprint/implementation authorization are complete. |

### 28.2 Current Expo / Flutter task outcome matrix

This matrix supersedes the stale task-parity snapshots in Sections 22.4, 23, 24 and 25 where they conflict with the current integrated source. It distinguishes an API-connected slice from a complete user journey.

| Shared task | Expo candidate | Flutter candidate | Remaining limitation (not a Phase 0 blocker to blueprint work) |
|---|---|---|---|
| TASK-01 session | Synthetic authenticated session API slice | Synthetic authenticated session API slice | No production identity provider, secure credential storage or full account recovery. |
| TASK-02 navigation/restoration | Local task-harness navigation/back behavior | Local task-harness navigation/back behavior | Native OS deep links, nested-tab restoration and process-death restoration are not proven. |
| TASK-03 profile | Authenticated profile read/update/read-back | Authenticated profile read/update/read-back | Full profile UX, privacy states and physical-device journey remain. |
| TASK-04 media | Synthetic media metadata lifecycle only | Synthetic media metadata lifecycle only | No actual picker/camera flow, file bytes, object storage, resumable transfer or processing. |
| TASK-05 post | Text-only publish, idempotent replay and read-back | Text-only publish, idempotent replay and read-back | Audience/visibility and media-complete publishing are not established. |
| TASK-06 messaging | Authenticated HTTP send/replay/history | Authenticated HTTP send/replay/history | No live WebSocket delivery, typing/presence, receipts, attachments, voice/video or full offline multi-device recovery. |
| TASK-07 notifications | Recipient-scoped target resolution | Recipient-scoped target resolution | No APNs/FCM delivery or verified cold/warm OS deep-link journey. |
| TASK-08 identity | Server-backed identity selection and owner settings | Server-backed identity selection and owner settings | Full role-scoped cache invalidation and complete device journey remain. |
| TASK-09 Marketplace | Canonical product/variant/price/stock detail | Canonical product/variant/price/stock detail | Not full catalogue discovery, cart, checkout or purchase. |
| TASK-10 inventory reservation | Reserve/replay/release API actions | Reserve/replay/release API actions | Backend PostgreSQL concurrency/expiry/idempotency/release regression is green; this is synthetic POC inventory, not production commerce. |
| TASK-11 private access | Private read, access/revocation and authorization-check subscription | Matching private read, access/revocation and authorization-check subscription | No live realtime subscription lifecycle. |
| TASK-12 accessibility/layout | Harness-level responsive/large-text checks | Widget-level lazy-list/large-text checks | OS-level accessibility, physical-device layout and profiler checks are NOT RUN. |

### 28.3 Exact verification record

- Integrated candidate PR #17 head: `2a5a79fb9fdfa1648612f385435dd84cfcad737f`.
- POC PR-event Run #439 / `48286748440`: backend, Expo, Flutter and PostgreSQL/Redis jobs SUCCESS; native jobs SKIPPED by the PR-event workflow condition and are not counted as passes in this run.
- P0-005 Run #201 / `48286740723` and PR-event Run #202 / `48286748497`: backend and PostgreSQL/Redis jobs SUCCESS.
- Native build Run #437 / `48286563194` on source SHA `02c5a188d048f0f76f3cea260b193dde31973004`: all six jobs SUCCESS, including Expo and Flutter Android release builds and iOS simulator builds. Section 27 records artifact IDs, hashes and toolchains. The only later source-head difference to PR #17 is the backend acceptance evidence document; no app/native/workflow source changed.
- Master blueprint PR #18 head before this closure update: `9d618ba18098ab12dde7bc53d22bbb3f9b71ae83`. Governance Run #191 / `48289291844` completed SUCCESS on the preceding PR merge ref. A new exact-head governance run is required after this update; earlier results will not be carried forward.

### 28.4 Hard gates carried forward

1. **No Phase 2 implementation yet.** Phase 1 is blueprint/specification and architecture decision work. No production app code, production database/service, paid infrastructure, production credentials, real customer data, live payments, or merge of DEC-025 POC source to `main`.
2. **Device and accessibility:** OPPO A5 CPH2727 installation/runtime, iOS physical-device availability, OS screen-reader, actual system font scaling, focus/keyboard/contrast, screenshots and profiling remain NOT RUN. P1-004 must capture them or explicitly report device unavailability; they remain mandatory before Phase 2 UI acceptance/public pilot.
3. **Architecture:** no Expo/Flutter production winner, backend hosting, database vendor, queue, realtime, media, search, notification or deployment provider is silently selected. P1-005 owns the decision record and evidence.
4. **Legal/provider:** no Nigerian legal conclusion, DPO determination, NDPC registration/classification, DPIA approval, app-store approval, Paystack/provider approval or licence is implied. Wallet custody/escrow/protected-funds holding, funding, withdrawal, payout, checkout settlement and buyer-protection money flows remain disabled until applicable written legal/provider approval.
5. **Product decisions:** inspection duration, marketplace fee and payer, Create-flow consolidation, demo persona fixture policy, conventional calls, advertising and advanced AI Studio remain explicit decisions for P1-001/P1-002/P1-006 review. Money Planner remains excluded.
6. **Phase gate:** Phase 1 does not authorize Phase 2. P1-008 requires the Project Owner to approve the completed blueprint and separately authorize Phase 2 implementation.

### 28.5 Phase 1 activation and first execution order

**Active phase:** Phase 1 — Product Blueprint and Architecture Lock.

The existing roadmap's eight Phase 1 task IDs remain canonical. No duplicate Phase 1 plan is created.

- **Start with P1-001:** finalize personas, launch-market sequence, Release 1 scope, priorities, exclusions, business terms and gated/later capabilities.
- **Run P1-002 in grouped domain batches:** expand every Feature Register ID into the approved feature specification template and cross-link to routes, states, data/API, roles, privacy, notifications, abuse, dependencies, tests and release placement.
- **Then reconcile P1-003 and P1-004:** normalize the route catalogue and complete screen/design specifications using the 20 visual references; capture OPPO device dimensions/OS settings only from actual device evidence.
- **P1-005/P1-006:** close architecture, security, privacy, compliance and vendor decisions with explicit evidence and safe fallbacks.
- **P1-007:** maintain end-to-end feature/route/decision/risk/test/owner traceability.
- **P1-008:** present the complete blueprint for the Project Owner's review. Phase 2 remains locked until separate approval.

**Final Project Lead recommendation:** GO to Phase 1 only, with the exact limitations and downstream hard gates above. Phase 0 is closed; do not restart it for detailed product-specification work assigned to Phase 1. Formally reopen Phase 0 only if a new finding exposes a missing prior-phase requirement or a critical security/data-integrity defect.
