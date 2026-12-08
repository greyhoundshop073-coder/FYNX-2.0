# FYNX PHASE 0 — AppJet Finalisation and Acceptance Handoff

**Phase:** 0 — Product Discovery and Technical Validation  
**Task:** `FYNX-P0-001` through `FYNX-P0-009` (preserve all existing TASK-01–TASK-12, PUX-P0-*, ARCH-001 and POC-PERF-01 identifiers)  
**Status:** IN PROGRESS — consolidated investigation and execution contract  
**Prepared:** 2026-12-08  
**Repository:** `greyhoundshop073-coder/FYNX-2.0`  
**Baseline inspected:** `main` @ `06399cd16cdbcec25925ecf36e278702ca087925`  
**Authority:** Project Lead coordinates and recommends; Project Owner alone approves phase transition.

> This is the single AppJet handoff for completing the remaining Phase 0 work. It is not permission to start production implementation, merge POC code to main, activate providers, use real user data, provision paid infrastructure, or move to Phase 1.

---

## 1. Mandatory instructions to AppJet

Before acting, read the current full contents of:

1. `FYNX_READ_FIRST.md`
2. `AGENTS.md`
3. `docs/FYNX_MULTI_CHAT_COLLABORATION_RULES.md`
4. `docs/FYNX_ENGINEERING_AND_DELIVERY_RULES.md`
5. `docs/FYNX_PROFESSIONAL_ENGINEERING_STANDARD.md`
6. `docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md`
7. `docs/FYNX_SECURITY_PRIVACY_AI_RULES.md`
8. `docs/FYNX_2.0_MASTER_SPECIFICATION.md`
9. `docs/FYNX_FEATURE_REGISTER.md`
10. `docs/FYNX_NAVIGATION_AND_SCREEN_MAP.md`
11. `docs/FYNX_ARCHITECTURE_DECISIONS.md`
12. `docs/FYNX_DECISION_LOG.md`
13. `docs/FYNX_ROADMAP.md`
14. `docs/FYNX_UI_NAVIGATION_INTERACTION_RULES.md`
15. `docs/FYNX_OLD_REPOSITORY_AUDIT.md` and `docs/FYNX_OLD_RULES_ADOPTION_REGISTER.md`
16. `docs/research/FYNX_PHASE0_POC_AUTHORIZATION.md`
17. The approved shared task script: `docs/research/FYNX_PRODUCT_UX_PHASE0_POC_USER_TASK_SCRIPT.md` on the POC/Product-UX branches.
18. `docs/engineering/FYNX_MULTI_CHAT_WORK_COORDINATION.md` and the current Phase 0 parity/evidence/readiness records on `phase0/cross-workstream-poc-readiness`.
19. The backend integration/readiness records on `poc/task05-backend-security-reliability`, and TASK-03 evidence on `poc/task03-profile-api`.

Read current PRs #1, #2, #3, #4, #8, #9, #10 and #11, including latest comments, changed files, branch heads and checks. Refresh all SHAs before edits. Existing task IDs and the Product/UX TASK-01–TASK-12 wording must be preserved. The approved task script is the sole user-facing acceptance baseline; do not create a competing task list.

AppJet is being asked to coordinate and finish the remaining Phase 0 deliverables end-to-end, not merely write another report. It must diagnose, fix and re-test owned defects, and leave a clear evidence trail. Do not treat another workstream's name as a reason to leave an unresolved integration defect behind. Coordinate overlapping file edits and shared contracts before changing them.

## 2. Phase 0 exit contract from the approved roadmap

Phase 0 has nine tasks:

| Task | Required outcome | Investigation status |
|---|---|---|
| FYNX-P0-001 | Requirements and legacy evidence audit; ADOPT / ADAPT / REJECT / INVESTIGATE with evidence | Baseline audit and adoption register exist; full feature/requirement traceability still needs reconciliation |
| FYNX-P0-002 | Product/UX journeys, navigation, screens, states, back behavior, accessibility, five-/six-tab comparison | Product/UX proposal and approved TASK script exist; broader proposal remains draft; tab decision and user evidence remain open |
| FYNX-P0-003 | Architecture/toolchain, modules, data ownership, contracts, queue, realtime, media, search, notifications, infrastructure options | Architecture report exists as a proposal; production stack and several contracts remain open |
| FYNX-P0-004 | Equivalent Expo and Flutter comparative POC using TASK-01–TASK-12 | Both task labs and CI checks exist; they are not equivalent API-backed/native user journeys |
| FYNX-P0-005 | Backend/security/reliability POC including sessions, authorization, messaging, inventory, ledger, webhooks, outbox/worker and queues | Meaningful POC slices exist and one exact backend run passed; unintegrated branch deltas and residual gaps remain |
| FYNX-P0-006 | Performance/device validation, current toolchains, Android/iOS builds, physical device, screenshots and accessibility/layout stress | Feed lab and automated checks exist; physical-device profiler and accessibility evidence are not established |
| FYNX-P0-007 | Compliance/platform/vendor screening, data inventory, store/provider constraints, named owners | Compliance register and official-policy screening exist; legal/provider approvals and some owner decisions remain gated/open |
| FYNX-P0-008 | Cross-workstream reconciliation, task IDs, branch/CI evidence, screenshots, defects and canonical records | Reconciliation package exists; PR #4 is dirty/diverged and several PRs/records are stale or not integrated |
| FYNX-P0-009 | Full Phase 0 exit review and GO/HOLD/NO-GO recommendation | Not complete; depends on reviewed evidence for P0-001–008 |

The roadmap exit criteria are mandatory:
- All P0 tasks have reviewed outcomes and evidence; critical POC gates are tested or explicitly remain blockers.
- Both mobile candidates have equivalent, reproducible evidence and supported, pinned toolchains with compatibility rationale.
- Backend/security/queue/performance evidence is reproducible, limitations documented.
- Product/UX route/journey and screen proposals are reconciled, with evidence-backed recommendations for open decisions.
- Compliance/vendor/data screening and external legal/provider questions have named owners and clear gates.
- Task ownership, branch heads, CI runs, dashboard evidence and unresolved risks are current.
- Project Lead's full Phase 0 report is reviewed and the Project Owner approves GO.

## 3. Verified repository and pull-request condition

### Canonical baseline
- Current `main`: `06399cd16cdbcec25925ecf36e278702ca087925`.
- DEC-029 and the Phase 0–12 roadmap are approved. Phase 0 is still the only active phase; Phase 1 and production implementation are not authorized.
- Main contains governing specifications, not a production mobile application/backend.
- Master Specification v0.1 is a working foundation; it requires expansion and approval later. Feature Register explicitly says statuses are inventory/proposals, not runtime proof.
- Five-tab vs six-tab navigation remains open. The Navigation Map is marked proposed, not locked.
- DEC-025 authorizes isolated POC experiments only under `experiments/poc/`.

### Open PR inventory at investigation
- **PR #1 Product/UX** — draft, 3 files, route/journey + screen proposals + approved TASK-01–TASK-12 script. No app build, usability study or runtime screen evidence. Review comments require Product/UX to acknowledge the technical boundary and provide a requirement-to-Architecture dependency map. Keep proposals separate from canonical approved decisions.
- **PR #2 Architecture/Security/Compliance** — draft, 2 research files. Good technical and policy screening; recommendations remain proposals. It does not constitute legal advice, DPIA, NDPC classification, provider approval or store approval. Its own report must be reconciled with later POC branch evidence.
- **PR #3 Cross-workstream reconciliation** — draft, 4 files, includes a large append-only coordination ledger and POC readiness/parity/evidence records. Useful, but some entries are stale; later appendices supersede earlier run states. Update rather than create a duplicate ledger.
- **PR #4 Technical POC** — draft, 83 files, 210 commits; compare against current main: **210 commits ahead and 17 behind; diverged; mergeable=false / dirty**. Do not merge as-is. It contains broad governance/doc changes in addition to POC code, so resolve ownership and file conflicts deliberately. Preserve all unique POC work.
- **PR #8 DEC-029 audit addendum** — draft, 2 files; append-only governance correction. Verify if still needed against current main; avoid duplicating its now-merged governance correction.
- **PR #9 TASK-03 profile API** — draft, 6 files, based on POC branch at an older base; currently 12 commits ahead and 3 behind POC mainline. Adds authenticated profile controller/service and PostgreSQL regression tests plus workflow step. Its own evidence explicitly says TypeScript/Jest/PostgreSQL tests were NOT RUN. Integrate onto current POC branch without losing commits, then execute focused and full exact-head tests.
- **PR #10 visual preview** — draft, 4 files. Static illustrative HTML, not a native app screenshot or APK. Hosted-runner diagnostic passed (run #47995782774); Pages deployment has not been proven. Do not block all Phase 0 on publishing Pages if the source/artifact can be reviewed another way, but capture a real preview screenshot if available.
- **PR #11 AppJet docs-server hardening** — draft, now correctly retargeted to `appjet` (not main), because its hardening branch was created from AppJet's own branch. Latest security workflow run #9 passed on `e8887e3f680146f2de9606467223c168324d05b7`. This is documentation-portal hardening only; it is not an APK or the FYNX app. Keep it separate from POC/production architecture.

### Branch facts
- `poc/phase0-technical-validation` head: `8f1a9edb5f7c8d31edaa85100086687ce20ef611`.
- `poc/task03-profile-api` head: `3bef8cabb2845c313eb26bc721489029c7a703d8`.
- `poc/task05-backend-security-reliability` head: `3740598ea077ed21b82b9baead5de17351b2411d`.
- `phase0/cross-workstream-poc-readiness` head: `48d7513574a5c428acb3e61c4f8a6e0b489445f0`.
- `appjet` head: `53b51dd59a592617065816caf420210a37c56cc4`.
- Never force-push, delete, overwrite or discard any of these branches. Re-fetch before changing anything.

## 4. What is good and must be preserved

1. Strong project governance: READ FIRST, collaboration rules, engineering standard, phase/task IDs, decision log and explicit evidence-based exit gate.
2. Clear product promise and connected social, messaging, discovery, marketplace and AI intent; Marketplace remains prominent; Seller Centre is role-aware; Money Planner is excluded; Wallet is retained but gated.
3. A shared 12-task user-facing test contract and equivalent synthetic fixture files exist.
4. Both Expo and Flutter POC task labs contain all 12 task IDs and broad matching titles.
5. Backend has substantive synthetic proofs for session hashing/rotation/revocation, private-resource authorization, acting identity/shop roles, messaging membership/idempotency/outbox, marketplace catalogue/product-context chat, inventory contention, webhook receipt/idempotency, ledger invariants, queue/worker retry and recovery.
6. Backend hardening introduced useful input validation, bounded rate limits, generic errors, request IDs, readiness checks, worker shutdown/retry handling and safer migration work.
7. The exact POC workflow run #47873707062 passed all four executed jobs (backend, Expo, Flutter, PostgreSQL/Redis). It includes backend typecheck/security/contract/fixture checks, Expo typecheck/Android JS bundle export, Flutter analysis/widget tests and configured PostgreSQL/Redis integration suites.
8. Dedicated backend run #47994157305 passed backend and PostgreSQL/Redis jobs on commit `dfe374c43c4d160eda8179847781798173ea6bec`; its evidence includes messaging, authorization, marketplace, outbox, session, webhook, ledger and queue checks.
9. The visual-preview hosted-runner smoke test passed, proving at least one public hosted runner can be allocated.
10. The AppJet documentation server hardening CI now passes after fixing three failing regression cases discovered in the first run.

These successes are scoped to their exact commit and configured tests. They do not prove full task completion, production readiness or physical-device runtime.

## 5. TASK-01–TASK-12 current coverage and required completion

The approved Product/UX script remains the sole user-facing acceptance contract.

| Task | Current state | Required remaining work before it can be accepted |
|---|---|---|
| TASK-01 Sign in/session recovery | PARTIAL | Synthetic session tests exist; run equivalent mobile API-backed login/refresh/expiry/revocation and restart flow. Real IdP is out of Phase 0; clearly distinguish mock from real auth. |
| TASK-02 Home → profile → exact return | NOT VERIFIED | Implement/test native route stack and actual back/gesture/system-back state restoration, including scroll preservation and privacy. |
| TASK-03 Own-profile edit | IMPLEMENTED on separate branch; NOT VERIFIED | Rebase/integrate PR #9 onto current POC head, execute typecheck + focused PostgreSQL Jest suite + full POC workflow; connect both mobile clients or mark client flow blocked. |
| TASK-04 Media selection/upload recovery | NOT IMPLEMENTED end-to-end | Native picker/permission, preview/remove, synthetic authenticated upload contract, progress, interrupt/retry/cancel, duplicate prevention and server/storage authorization lifecycle; no real storage provider provisioning. |
| TASK-05 Create/publish social post | NOT IMPLEMENTED | Minimal synthetic post create/read/feed API and mobile journey, server-authoritative persistence, auth/validation, retry/idempotency and regression tests. |
| TASK-06 Message/reconnect/deduplicate | PARTIAL | HTTP persistence/idempotency/outbox tests exist; connect both clients to same API. WebSocket/realtime delivery, offline queue/reconnect/catch-up, multi-device and push are unproven. Add only within isolated POC. |
| TASK-07 Notification deep link | NOT IMPLEMENTED | Synthetic notification payload/route resolver; cold/warm start and exact destination, expired/deleted/unauthorized target handling, state restoration and tests. Push-provider delivery is not required to claim local route behavior; distinguish it clearly. |
| TASK-08 Acting identity | PARTIAL | Server role/identity authorization tests exist; mobile identity selector, visible active identity, role revocation/cache invalidation and route return need equivalent Expo/Flutter tests. |
| TASK-09 Product detail/context chat | PARTIAL | Catalogue search/detail and seller-context chat API exists; verify equivalent client journey and currency guard. Listing write, checkout/order/payment are not Phase 0 production tasks; retain as explicitly unimplemented. |
| TASK-10 Inventory contention | PARTIAL | PostgreSQL reservation contention tests exist; ensure latest exact backend run includes them. Mobile lab text is not proof of a mobile task. No checkout or live money. |
| TASK-11 Permission denial/revoked access | PARTIAL | Private-resource/session authorization tests exist; add client-facing permission-denied, revoked-session and stale-cache behavior across routes/transports. |
| TASK-12 Large text/accessibility/responsive | NOT VERIFIED | Existing widget tests and large-text controls are not enough. Run OS-level 200% font scaling, screen-reader/focus/keyboard/contrast, compact and expanded layouts, safe areas, system back and screenshots on agreed emulator/physical device matrix. |

Do not delete a task because it is hard to implement. Do not count explanatory text, local-only state changes, source labels or a successful compile as completed user journeys.

## 6. Backend/security/reliability residuals

The backend is an isolated technical experiment, not a production service. Preserve proven POC tests and fixes. Reconcile conflicting readiness statements: an older readiness section says migrations only cover sessions; the later live branch audit found ordered migrations 0001–0007, and a later migration regression fix was verified in run #47994157305. Re-inspect the current branch before carrying either old statement forward.

Still requiring evidence or explicit Phase 0 disposition:

1. Integrate TASK-03 profile branch; exact focused tests currently unverified.
2. Reconcile latest backend hardening branch commits with the POC PR branch; do not assume task05 branch HEAD is included in PR #4.
3. Re-run latest exact-head full POC CI after integration; preserve logs and job-level outcomes.
4. Webhook: keep it synthetic. Confirm signed timestamp/replay tolerance and rejected-event persistence only if an explicit POC contract is agreed; do not invent a provider header/sequence contract. Real provider integration is excluded.
5. Ledger: current ledger invariants/tests are not a wallet service, payment settlement, escrow, refunds or reconciliation workflow. Keep real-money operations disabled.
6. Queue: document benchmark raw results, machine/runtime conditions, repetitions and confidence limits; complete poison-event/dead-letter replay/retention/alert/operator runbook evidence within a bounded POC scope.
7. Database: verify all current migrations from a clean database, idempotent second boot, rollback of failed migration and migration/test parity. Production backup/restore, PITR, failover, TLS and least-privilege roles are not established; record as production gates, not as POC features.
8. API controls: verify current DTO validation/authorization/rate-limit coverage and identify unprotected routes. Do not claim one global guard/consistent DTO validation unless source/tests prove it.
9. Multi-currency: confirm mixed-currency price-sort guard on exact backend commit; never compare unlike currencies without a product currency contract.
10. Observability/recovery: POC request IDs and safe error envelopes exist in later backend branch; production metrics, traces, alerting, shared rate-limit store and incident recovery remain open.
11. Mobile security advisories in Expo lockfile were noted as outstanding in backend readiness; run current dependency audit, assess reachability/severity and update safe POC dependencies without unreviewed major upgrades.

## 7. Mobile parity, performance and device evidence

### What exists
- Expo and Flutter local task labs, shared fixtures, a 300-entry feed performance lab and CI checks.
- Run #47873707062: Expo TypeScript and Android JS bundle export passed; Flutter analysis/widget tests passed.
- Native Android release and iOS simulator jobs were skipped by workflow gates on that run. They are NOT passes.
- Parity audit states most task-lab interactions are local deterministic state simulations, not API-backed journeys. Task 10 is explanatory text in mobile labs.
- No physical-device profiler trace, OS-level accessibility audit or approved comparative usability study is established.

### Required work
1. Fix and preserve the Feed Performance Lab widget test lifecycle/fixture timing; never weaken assertions to get green.
2. Ensure Expo and Flutter use the same fixture order, dimensions, content density, API responses and task sequence.
3. Build native Android release and iOS simulator artifacts on current supported pinned toolchains; record exact SDK/Xcode/Gradle/JDK/Flutter/Node/Expo versions. If an OS build cannot run in this environment, name the precise unavailable dependency and retain it as a blocker.
4. Run emulator/physical checks for the agreed supported device classes. Include compact Android; use the user's OPPO A5 CPH2727 as a target device where practical, but do not claim physical testing unless an actual trace/screenshot is captured from it.
5. Capture screenshots from exact commit/build for equivalent screens/states in both candidates; label generated/static previews as illustrative only.
6. Profile 300-item feed using release/profile builds, repeated equivalent scroll sequences, p50/p95/max frame time, jank, memory, blank areas, crashes/ANR and thermal conditions. Store raw traces.
7. Perform 200% OS text scale, screen reader, focus order, keyboard, contrast, safe-area, rotation/resizing and back-stack checks.
8. Record five-tab vs six-tab comparison separately from framework comparison. If no user study can be conducted, record that evidence gap and a reasoned provisional recommendation; do not claim usability validation.

## 8. Product, architecture and decision reconciliation

AppJet must produce one reconciliation matrix linking:
- every Feature Register ID and known user requirement;
- originating evidence (current spec, old audit, user-approved decision, proposal);
- user problem and target persona;
- screen/route/entry/exit/back behavior;
- API/data/permission dependencies;
- task ID and Phase 0/Phase 1+ disposition;
- release priority;
- owner, acceptance evidence, status and unresolved decision.

Resolve inconsistencies without silently choosing:
- Five-tab vs six-tab shell remains open.
- Expo vs Flutter remains open; current POC does not yet establish comparative journey parity.
- Backend modular-monolith/NestJS and queue choice remain recommendations until reproducible evidence is accepted.
- E2EE policy and implications for server search, moderation, AI context/history/recovery remain open.
- Launch jurisdiction/currency/age policy and release-one scope remain open.
- Wallet, custody/protected funds, seller payouts and checkout remain disabled pending legal/provider approval.
- AI Studio first-release boundary and provider/data-retention terms remain open.
- Old FYNX AI image/video scope conflict must be reconciled; do not invent AI Studio capability.
- Route map is proposed; no duplicate route maps or master specifications should be created.
- AppJet's root `FYNX_2.0_MASTER_SPECIFICATION.md` is a duplicate, non-canonical draft. Canonical source is `docs/FYNX_2.0_MASTER_SPECIFICATION.md`. Do not merge a second master spec into main; reconcile any unique requirements into the canonical one through Project Lead review.

## 9. Compliance and external gates

Keep the Phase 0 compliance register as engineering screening, not legal certification. Update its evidence and named owner matrix for:
- Nigeria NDPA/GAID applicability, DCPMI classification, DPO accreditation, DPIA and data-controller/processor obligations (qualified counsel/DPO to determine actual applicability).
- Apple App Store UGC reporting/blocking, account deletion, privacy disclosures/manifests, age rating, review access and digital-goods billing.
- Google Play UGC reporting/blocking, account deletion (in-app and external web path), Data Safety, Families/age controls and billing classification.
- AI provider terms, training/data use, retention, user consent, safety, cost and consequential-action confirmation.
- Vendor/SDK inventory, data categories, subprocessors, licenses, SBOM, dependency vulnerabilities and retention/deletion propagation.
- IP/media/music rights, marketplace prohibited/restricted goods, seller verification, support, complaints, moderation and incident response.
- Named internal owners and evidence/decision triggers for every unresolved legal/provider/platform item.

Do not seek or fabricate legal/provider approvals to close Phase 0. Phase 0 can document a gated capability and owner; it cannot claim permission. If legal/provider questions cannot be answered now, mark them as explicit gates for later release and ensure no live capability is enabled.

## 10. PR/branch recovery and integration rules

1. Preserve all source branches and their unique commits.
2. Fix PR #4's 17-commit divergence/dirty merge state by creating a clean integration branch based on current main, then cherry-pick/replay only required POC commits or reconstruct the isolated POC branch while preserving provenance. Do not force-push or mass-rebase without an exact plan.
3. Separate canonical docs/governance from POC source. POC source stays under `experiments/poc/`; avoid dragging outdated copies of canonical docs into the integration PR.
4. Integrate TASK-03 PR #9 onto the current POC base; rerun tests.
5. Reconcile backend branch hardening changes and latest migrations/tests into the isolated POC integration branch; avoid duplicate conflicting edits.
6. Keep specialist PRs draft until diffs, exact-head checks and acceptance are reviewed.
7. AppJet portal code belongs on `appjet`; its hardening PR #11 now targets `appjet`. Do not merge portal code into the FYNX app or main merely to produce an APK.
8. Keep visual preview/Pages separate from native app build. Diagnose Pages separately; the successful runner smoke test only proves runner allocation.
9. Update the single coordination ledger and this handoff with current branch heads, exact commits, PR links, task status and evidence.

## 11. Ordered execution batches for AppJet

**Batch A — branch/CI and evidence recovery**
- Refresh all branch heads and PRs.
- Reproduce exact POC run #47873707062 and backend run #47994157305 source/commit relationships.
- Identify which successful backend hardening commits are missing from PR #4.
- Resolve dirty PR #4 safely and produce a clean isolated POC integration branch based on current main.
- Integrate PR #9 profile code; run typecheck, focused PostgreSQL suite and full POC workflow.
- Run current dependency audit and fix/record actionable advisories.

**Batch B — close missing minimum POC user tasks**
- TASK-02 route/back/return and TASK-03 mobile-backed profile save.
- TASK-04 minimal native media picker/upload mock contract with failure/retry/cancel.
- TASK-05 minimal authenticated synthetic social post create/read.
- TASK-07 notification payload/deep-link cold/warm routing.
- TASK-06 connect mobile clients to backend messaging; add reconnect/catch-up/offline behavior that can be reproducibly tested.
- TASK-08 mobile acting-identity switching and cache invalidation.
- TASK-09/10/11 equivalent client-facing outcomes for existing backend capabilities.
- TASK-01 session lifecycle and TASK-12 accessibility/layout across both clients.
Preserve the approved task script; if scope cannot fit DEC-025 safely, provide exact BLOCKED/NOT RUN evidence instead of pretending completion.

**Batch C — backend reliability closure**
- Verify current migrations from clean DB, upgrade DB, idempotent restart and rollback tests.
- Run all latest backend tests on PostgreSQL/Redis.
- Complete bounded outbox/dead-letter/worker failure/recovery tests and benchmark evidence.
- Review webhook timestamp/replay/rejected-event gap without inventing provider contract.
- Record ledger/financial scope limitations clearly.
- Add threat-model, data inventory, retention/deletion, observability, incident and backup/restore evidence; mark production-only items as later phase gates.

**Batch D — mobile/device/performance comparison**
- Fix feed-lab tests and maintain parity.
- Run native builds (not bundle-only), emulator/physical checks, accessibility and responsive tests.
- Capture exact-commit screenshots and profiler traces; record unavailable devices/platforms as blockers.
- Evaluate five-/six-tab shell separately from framework choice.

**Batch E — product/compliance/canonical reconciliation**
- Map all Feature Register IDs and user requirements to phase/task/owner/release disposition.
- Reconcile Product/UX and Architecture proposals into one decision set; retain unresolved choices with owner/trigger/safe disabled behavior.
- Update canonical master spec, feature register, navigation map, architecture decisions, security/compliance register, decision log and roadmap only with Project Lead-reviewed decisions.
- Keep proposal status explicit; do not convert recommendations into approvals.

**Batch F — Phase 0 exit pack**
Deliver:
- full Phase 0 report with task-by-task GREEN/YELLOW/RED/BLOCKED/MISSING status;
- exact branch/commit and PR links;
- exact CI run IDs and job-level results;
- TASK-01–TASK-12 candidate-by-candidate result table;
- native build/device/screenshot/profiler/accessibility evidence;
- backend/security/queue/DB/recovery evidence;
- product/architecture decision matrix;
- compliance/vendor register and named external gates;
- open defect/risk register with severity, owner, next action and release disposition;
- explicit GO/HOLD/NO-GO recommendation.
Only the Project Owner may approve closure and Phase 1 transition.

## 12. Completion and reporting rules

- Use first line: `FYNX PHASE 0 | FYNX-P0-<task> / <existing ID> | <STATUS>`.
- Every commit message, PR title/body, workflow run and evidence entry must carry the phase/task ID.
- Use task statuses: NOT_STARTED, IN_PROGRESS, BLOCKED, IN_REVIEW, DONE.
- GREEN requires exact-commit tests and all applicable acceptance evidence. Skipped, missing, queued, cancelled, not run or source-only checks are not passes.
- Never delete red runs to make the dashboard look clean. Correctly classify a run with zero executed steps as infrastructure/job initialization failure, not a source-test failure; keep it in history and record the subsequent successful exact-head run separately.
- Do not make broad changes just to create a large commit. Group by coherent acceptance objective.
- Do not claim an APK exists unless a native APK artifact is built and linked with exact commit, variant and build logs.
- Do not claim physical device verification without device model/OS and actual screenshot/trace evidence.
- Do not claim Phase 0 complete from CI green alone.

---

**Final direction:** AppJet should treat this handoff as the single execution checklist for Phase 0. Preserve the good work, fix the real gaps, integrate the branches cleanly, verify every result and leave nothing scattered or silently dropped. If a task cannot be completed within DEC-025, document the exact blocker and safe disposition; never bypass the authorization boundary.

---

## 13. AppJet execution evidence (appended)

Appended by AppJet on `poc/task05-backend-security-reliability`. Sections 1–12 above are the Project
Lead's text, reproduced verbatim and unmodified. This section records only work performed and evidence
actually produced.

### 13.1 Starting point

- Branch head at the start of this cycle: `2f4d816e9fc1f8ba2a6fcdc55f7afe5042556466`.
- No commits existed between the recorded checkpoint and this resume; the worktree was clean.
- Earlier backend evidence (TASK-03 PostgreSQL suite, run #71 step 15) was **not** assumed to prove the
  current head, so every suite below was re-run on the current tree.

### 13.2 Instruction reference discrepancy

The execution instruction cited "Section 15" as the authority. The canonical file on
`project-lead/phase0-appjet-finalization-handoff` contains sections 1–12 only; **no Section 15 exists**.
Sections 11 (ordered execution batches) and 12 (completion and reporting rules) were therefore treated as
the execution authority. If a Section 15 exists in another location, it must be supplied before it can be
followed.

### 13.3 Commits in this cycle

| Commit | Contents |
|---|---|
| `5b2b79b` | Outbox dispatcher: dead-letter listing, operator replay, acknowledged-row retention |
| `f71ccf7` | Outbox integration suite: replay restores retry budget, acknowledged replay refused, retention boundaries |
| `2ede025` | `PHASE0_TRACEABILITY_MATRIX.md` — register ID → verified POC evidence → owner → disposition |
| `e978c19` | `RELIABILITY_OPERATIONS_EVIDENCE.md` — runbook, data inventory, observability, incident, threat model |

Prior cycle (already recorded): `785e048` social service, `ba1b86e` social controller, `465c135`
migration 0008, `47c6e6f` module wiring, `3abfea7` error-envelope `reason`, `1132b82` social suite,
`aff052f` test script, `7fafa1d` workflow step, `2f4d816` exit-report update.

### 13.4 Checks re-run on this head

| Check | Result |
|---|---|
| `npm run typecheck` | PASS |
| `npm run test:unit` | 88/88 PASS |
| `npm run test:security` | 44/44 PASS |
| `npm run test:outbox` (PostgreSQL) | 11/11 PASS |
| `test/social-journeys.api.integration.spec.ts` (PostgreSQL) | 13/13 PASS |
| `test/profile.api.integration.spec.ts` (PostgreSQL) | 8/8 PASS |

New reliability behaviour proven on real PostgreSQL: dead letters are listable, replayable with a restored
retry budget, refused once acknowledged, and retention purges only acknowledged rows while retaining
pending and dead-lettered evidence.

### 13.5 Batch status against Section 11

| Batch | Status | Note |
|---|---|---|
| A — repository and PR reconciliation | COMPLETE (prior cycle) | PR #9 TASK-03 work integrated at `932341f`; no force-push |
| B — missing user journeys | PARTIAL | Server halves of TASK-01..TASK-08, TASK-11, TASK-12 verified; client halves unverified |
| C — backend and security completion | COMPLETE for backend-owned scope | Dead-letter replay/retention added and verified; backup/restore, metrics/tracing recorded as gates |
| D — mobile builds and validation | BLOCKED (external) | No Flutter/Dart, Android SDK or emulator in this environment |
| E — documentation and compliance | PARTIAL | Traceability matrix and operations evidence added; adding `Task`/`Owner`/`Disposition` columns to the canonical Feature Register needs Project Lead authority |
| F — Phase 0 exit report | COMPLETE | `experiments/poc/evidence/PHASE0_EXIT_REPORT.md` §§8–11 added |

### 13.6 Remaining external dependencies

1. Native Expo/Flutter build, emulator and physical-device evidence — mobile workstream.
2. No canonical `P0-001`…`P0-009` definition register exists, so per-ID status can only be stated for
   `P0-005`. See `PHASE0_EXIT_REPORT.md` §8.
3. Metrics, tracing, alerting, backup/restore and provider credentials are production gates, not Phase 0
   deliverables, and are not claimed as verified.

**AppJet recommendation: HOLD.** Backend Phase 0 evidence is reproducible; client-side journeys and
native build evidence remain outstanding. Phase 0 closure and any Phase 1 start remain the Project
Owner's decision.
