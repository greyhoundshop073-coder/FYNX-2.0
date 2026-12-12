# FYNX 2.0 — Phase 0 and Phase 1 carry-forward matrix

**Phase:** 2 — Core Platform Foundation  
**Task:** FYNX-P2-001 / cross-phase traceability and acceptance control  
**Status:** ACTIVE — working acceptance register, 2026-12-12  
**Authority:** DEC-040, DEC-041, DEC-042, DEC-043, DEC-044, DEC-045 and DEC-046  
**Use with:** `FYNX_READ_FIRST.md`, `docs/FYNX_ROADMAP.md` and `docs/phase2/FYNX_PHASE2_CORE_PLATFORM_FOUNDATION_EXECUTION_PLAN.md`.

## 1. Current authority and how to use this register

- **Phase 0 is CLOSED** under DEC-040 with a bounded GO. Its discovery and controlled POC purpose is closed; it did not prove every product journey, platform control or device behavior.
- **Phase 1 is CLOSED — ACCEPTED WITH CARRY-FORWARD GATES** under DEC-042–DEC-044. Acceptance did not convert P1-004/P1-005 limitations or unexecuted product tests into passes.
- **Phase 2 is ACTIVE — OWNER AUTHORIZED** under DEC-044. DEC-045 requires reuse-first infrastructure and preserves existing-resource, cost and production-safety boundaries.
- **Release 1 scope is controlled by DEC-046**, not by phase assignment. Keep all 81 Feature Register IDs visible with their approved dispositions (63 CORE, 14 GATED, 3 LATER and AI-005 split CORE/LATER). Money Planner remains EXCLUDED.

This matrix records what earlier phases established, what they did not prove, and which Phase 2 acceptance tasks must close the remaining requirements. It does not reopen a closed phase by default. When new evidence proves an earlier requirement was missed or a critical security/data-integrity defect exists, create a traceable defect/change record, formally reopen the affected task, and rerun impacted acceptance tests.

**Status vocabulary:** CLOSED means the phase/task decision was accepted within its documented boundary; PARTIAL means a carry-forward output or proof remains; NOT RUN means no accepted execution evidence exists; BLOCKED means a named prerequisite prevents safe execution. Never translate these into a blanket project GREEN.

## 2. Phase 0 — closed outcomes and retained limitations

The canonical source is `docs/research/FYNX_PHASE0_MASTER_DELIVERABLE_AND_EXIT_REGISTER.md`, especially the final exit disposition in §28. Historical row snapshots elsewhere in that register must be read in the context of its final 2026-12-09 bounded-GO decision and later DEC-040/DEC-044 approvals.

| Phase 0 task | Accepted outcome | Limitations carried into Phase 2 |
|---|---|---|
| **P0-001 — requirements and legacy evidence** | Discovery inventory and legacy-to-feature traceability established. | Preserve accepted user requirements and legacy ADOPT/ADAPT/REJECT/INVESTIGATE decisions. Do not treat source mentions as working features. Resolve orphan requirements through canonical feature/route/test IDs. |
| **P0-002 — product journeys and navigation** | Owner-approved five-tab model and major connected journeys established. | Preserve `Home | Discover | Create | Messages | Me`; Marketplace remains prominent inside Discover and contextually reachable from Home; Seller Centre remains inside Marketplace. Complete native route, back, restoration and accessibility verification under P2-002. |
| **P0-003 — architecture and toolchain** | Options, trade-offs and POC evidence consolidated; later Owner decisions select the Phase 2 baseline. | Use DEC-041 for Expo/React Native/TypeScript and DEC-043 for NestJS 11.1.6 with the tested Express adapter. Do not claim Flutter, Fastify or Drizzle was selected or benchmarked as the production baseline. Keep runtime and operational gates open. |
| **P0-004 — comparative mobile POC** | Reproducible candidate builds and selected equivalent API slices accepted with limitations. | TASK-01–TASK-12 were not complete end-to-end journeys. POC media was metadata-only; posts were text-only; messaging used authenticated HTTP rather than full realtime delivery; push/OS deep-link and physical accessibility coverage were incomplete. Do not substitute POC evidence for P2 native journeys. |
| **P0-005 — backend/security/reliability POC** | Bounded synthetic backend/security/reliability tests accepted. | POC success is not production security certification, live-service recovery, backup/restore, full migration coverage or operational readiness. Carry regression tests forward and retest against Phase 2 implementation. |
| **P0-006 — performance/device/accessibility** | Hosted candidate compilation accepted with an Owner-accepted limitation. | OPPO A5 CPH2727 physical install/runtime, physical iPhone validation, OS screen-reader, actual system text scaling, keyboard/focus/contrast and profiler/thermal evidence remain NOT RUN. Keep CI/emulator proof separate from Owner-operated physical-device evidence. |
| **P0-007 — compliance/platform/vendor screening** | Engineering screening and data/vendor inventory delivered. | Screening is not Nigerian legal advice, NDPC/DPO determination, DPIA approval, App Store/Google Play approval, licence or written provider approval. Keep affected capabilities disabled until their actual gates are satisfied. |
| **P0-008 — cross-workstream reconciliation** | Consolidated Phase 0 handoff and source-of-truth baseline accepted. | Preserve task IDs, exact-SHA evidence, ownership and POC provenance. Add new discoveries to the proper canonical document and coordination record. |
| **P0-009 — exit review** | Project Owner approved bounded GO and Phase 0 closure. | Do not reopen Phase 0 solely to redo specification work assigned to Phase 1. Reopen only under the roadmap's defect/change rule. |

## 3. Phase 1 — accepted blueprint and explicit carry-forward gates

| Phase 1 task | Accepted outcome/status | What Phase 2 must preserve or close |
|---|---|---|
| **P1-001 — release scope** | Scope approved under DEC-046. | Keep the 81 Feature Register IDs and approved CORE/GATED/LATER dispositions traceable. A CORE feature is not automatically implemented in Phase 2. |
| **P1-002 — feature behavior specifications** | Feature specification and scope blueprint completed. | Use existing feature IDs and full user journeys/contracts. Phase 2 builds shared foundations only; product-domain delivery remains in its assigned later phase. |
| **P1-003 — route/navigation contract** | 143 routes across 11 prefixes, stable route IDs and navigation/deep-link/back/state-restoration contracts specified. | The 38 RT acceptance cases were specified, not passed. P2-002 must link executable route tests to RT IDs; browser previews and source presence are not route acceptance. |
| **P1-004 — visual/screen blueprint** | **PARTIAL.** Screen contracts and a 59-screen browser preview exist; six selected screens have reference-oriented structural compositions. | Supplied compilation claims 27 references but only 18 embedded screenshots were extractable. Original image binaries are not yet repository-hosted. The 59 previews are not pixel-perfect native proof. Complete source-image inventory/mapping and human comparison. Native rendering, screen-reader acceptance and OPPO A5 physical validation remain open. |
| **P1-005 — architecture and ADRs** | **PARTIAL.** DEC-041/DEC-043 approve the starting mobile/backend architecture; DEC-044 authorizes Phase 2 implementation. | Remaining evidence includes real media upload/processing/deletion and storage selection (ADR-008); universal search/cache/push completeness (ADR-009); migration inventory, rollback and backup/restore (ADR-011); non-production environment/secret custody and rotation (ADR-012); metrics/traces/alert delivery and operational evidence (ADR-013); artifact provenance/signing/promotion/rollback (ADR-014). |
| **P1-006 — privacy/security/compliance blueprint** | Blueprint/screening deliverable completed; external obligations are not approvals. | Verify actual data flows, consent, retention/deletion, SDK/vendor terms, UGC moderation and platform rules against implementation. Counsel, DPO, provider and store determinations remain external gates. |
| **P1-007 — traceability/test blueprint** | **DONE as blueprint.** 81 features, 16 threat groups and 38 route cases are mapped. | Feature test inventory contains 50 SPECIFIED and 31 BLOCKED groups; all 38 route tests are NOT RUN. More than 430 product acceptance assertions were specified, with zero Phase 1 product/runtime assertions executed. P2 tests must link to original IDs and prove actual behavior. |
| **P1-008 — blueprint review/phase gate** | Owner accepted Phase 1 with carry-forward gates and authorized Phase 2 under DEC-044. | Preserve bounded acceptance. Do not relabel P1-004 or P1-005 complete, and do not bypass the remaining gates before affected release acceptance. |

### 3.1 Visual reference evidence boundary

The primary reference register is `docs/phase1/P1-004-F-APPROVED-VISUAL-REFERENCE-REGISTER.md`; the side-by-side audit is `P1-004-H-PRIMARY-REFERENCE-SIDE-BY-SIDE-AUDIT.md`; the extracted-image inventory is `P1-004-I-REFERENCE-SCREENSHOT-EXTRACTION-INVENTORY.md`.

The six browser compositions address principal structural mismatches but remain labelled approximations. A successful 59-screen render proves preview rendering and configured browser assertions only. It does not prove pixel fidelity, the missing nine assets, native behavior or accessibility. Never insert reference identities, products, prices, ratings, messages or activity as live FYNX data.

### 3.2 Product test baseline

The authoritative P1-007 sources are `P1-007-A-TRACEABILITY-MATRIX.md`, `P1-007-B-TEST-BLUEPRINT.md` and `P1-007-C-TRACEABILITY-CLOSURE.md`.

At the Phase 1 blueprint close:
- 81 feature IDs were mapped; the product-test inventory was 50 SPECIFIED and 31 BLOCKED.
- 16 threat groups were mapped.
- 38 route-acceptance IDs were mapped and remained NOT RUN.
- More than 430 product acceptance assertions were specified; zero Phase 1 product/runtime assertions executed.

A later P2 test may close an original assertion only when its scope, fixture, environment, exact source SHA and expected behavior genuinely match. Record that link and result; do not blanket-convert the Phase 1 inventory to PASS.

## 4. Phase 2 closure mapping

| Phase 2 task | Earlier-phase requirements it inherits | Minimum acceptance evidence |
|---|---|---|
| **P2-000/P2-001 — reuse, repository, CI and supply chain** | P0-003/P0-007; P1-005/P1-006/P1-007. | Read-only resource inventory; verified environment-to-database identifiers without exposing secrets; select one active media store only after ownership/data/billing verification; governance and branch controls; dependency/security/license/SBOM scanning; exact-SHA build metadata and provenance. |
| **P2-002 — native shell/design system** | P0-002/P0-004/P0-006; P1-003/P1-004/P1-007. | Five-tab navigation; approved pearl-white/mirror-glass hierarchy; route/back/deep-link/restoration coverage; actual Expo Android/iOS builds and simulator launch; responsive/safe-area/text-scale screenshot checks; separate physical OPPO A5 and assistive-technology evidence. |
| **P2-003 — backend/API/database/worker** | P0-003/P0-005; P1-005/P1-007. | NestJS 11.1.6/Express modules, PostgreSQL migrations and ownership boundaries, typed API/contract tests, outbox lease fencing, worker shutdown/retry/idempotency, rollback/backup-restore evidence. |
| **P2-004 — identity/session/authorization** | P0-005/P0-007; P1-005/P1-006/P1-007. | Secure credential/session lifecycle, revocation, protected mobile token storage, server-side role/ownership checks, enumeration resistance, rate/abuse protection, audit and cross-user negative tests. |
| **P2-005 — media lifecycle** | P0-004/P0-005; P1-004/P1-005/P1-006. | Real synthetic file bytes through authenticated upload, content/type/size/hash checks, selected existing store, private signed access, processing/retry, delete/retention/orphan cleanup and tests. No provider selection by inference. |
| **P2-006 — observability/operations** | P0-005/P0-006/P0-007; P1-005/P1-006/P1-007. | Privacy-safe structured logs, correlation IDs, API/worker/auth metrics, health/readiness, trace propagation and actionable alert evidence where implemented. Process-local metrics are not durable or distributed monitoring. Backup/restore and incident drills remain separate. |
| **P2-007 — shared platform services** | P0-002/P0-004/P0-005; P1-002/P1-003/P1-005/P1-007. | Versioned API/event contracts, notification and FCM boundary, deep-link routing, search interfaces, consent-aware analytics, feature flags/configuration, pagination/filter validation and idempotent jobs. |
| **P2-008 — privacy/security defaults** | P0-005/P0-007; P1-005/P1-006/P1-007. | CORS and security headers, rate limits, secure proxy/TLS posture, secret handling, consent/data inventory/deletion hooks, least privilege, safe logs, dependency/security tests and explicit provider/store/legal disabled states. |

## 5. Exact implementation and CI evidence currently available

These are workflow snapshots, not a claim that P2 tasks are complete. A pull-request workflow ran against a synthetic PR merge commit; its result is distinct from the source branch head.

### PR #26 — P2-000/P2-001 governance and reuse

- Source branch head at this register update: `9779b3ba5ef0360f56acf37c943265b694aa6845`.
- Pull-request validation run: [48879819154](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48879819154), synthetic merge SHA `862714a2bd004847be022d5810fe81d55e267a2f`.
- Governance validation, backend/mobile foundation tests, live mobile-to-API health round trip, 59-screen browser rendering, Expo config/native Android project generation and iOS simulator build/install/launch passed.
- Standalone Android APK compilation failed at React Native Gradle plugin setup because Gradle could not resolve `org.jetbrains.kotlin:kotlin-gradle-plugin:2.2.0` from configured Maven/Google/Gradle plugin repositories. Android emulator boot was cancelled; no app launch was verified in that job. Retest this failure against the updated stack; do not attribute it to an application runtime crash.

### PR #35 — P2-004 identity on the P2-003 line

- Source branch head at this register update: `215028ba7c85a7cd10ee52bc3933298b9bc52745`.
- Pull-request validation run: [48879562883](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48879562883), synthetic merge SHA `a4968dbe79fdebfa9519fbac63e85803624bfbf6`.
- Backend/mobile foundation tests, live mobile-to-API health round trip, governance validation, 59-screen browser rendering, Expo config/native Android project generation and standalone Android APK compilation passed.
- iOS simulator and Android emulator jobs were cancelled; cancelled jobs are not passes. Other PRs have separate native histories and must be checked at their current exact heads.

### Current acceptance interpretation

P2-002/P2-003 implementation is present and selected automated/native-build evidence exists, but the full Phase 2 acceptance set is not complete. P2-003/P2-004 integration and exact-head checks remain required. Browser preview is not native UI evidence. Standalone APK compilation is not Android emulator or physical-device acceptance. Physical OPPO A5 and OS accessibility checks remain external/manual gates.

## 6. Change and evidence maintenance rules

1. When a P0/P1 residual is fixed, update the original task's evidence/status and this matrix with the exact Phase 2 task, PR, source SHA, workflow/run, test ID and artifact.
2. Keep historical Phase 0/1 closure decisions intact. Annotate superseding decisions; do not rewrite history to imply the original phase had no bounded limitations.
3. If an implementation changes a shared contract, use the P1-007 change-impact procedure and update affected API, route, feature, security and test records.
4. A test is PASS only when its exact behavior ran at the exact reported source SHA in the relevant environment. Cancelled, skipped, unavailable, mocked or preview-only evidence is classified separately.
5. The Project Lead recommends GO/HOLD/NO-GO. Only the Project Owner approves a phase gate or external/business exception.

**Current disposition:** Phase 0 CLOSED; Phase 1 CLOSED WITH CARRY-FORWARD GATES; Phase 2 ACTIVE. The residual evidence above remains open until individually verified and linked.


### P2-007 / NTF-002 carry-forward update — 2026-12-12

The Phase 2 notification branch adds authenticated per-user preferences, IANA-time-zone quiet-hours persistence, mandatory in-app security/account/financial categories and auditable push-consent withdrawal. Push grant/opt-in is blocked until the existing Firebase FCM provider is verified. This partially advances P1-002-F NTF-002, not a full acceptance pass: NTF-001 notification records/unread/read state, event-time preference filtering, device token registration, FCM delivery, quiet-hours scheduling and NTF-003 notification deep-link routing remain NOT RUN/BLOCKED. Exact-head CI and migration execution remain pending. Phase 0/1 closure decisions are unchanged.


### P2-007 / NTF-001 in-app backend carry-forward update — 2026-12-12

The NTF-001 backend foundation now includes recipient-owned in-app notification records, unread count, cursor pagination, recipient-scoped read/read-all, fixed event contracts, durable outbox consumer receipts, per-recipient semantic dedupe and NTF-002 filter-at-event-time. This advances the Phase 1 P1-002-F NTF-001/002 backend scope only after exact-head CI and PostgreSQL migration/integration tests pass. It does not close the original P1-007 full product test inventory or NTF-003 routing assertions. Native notification-centre UX, badge/offline/resume behavior, exact-target deep links/back-stack, device-token lifecycle, FCM delivery, push payload inspection and quiet-hours scheduling remain NOT RUN/BLOCKED. Firebase stays disabled pending existing-account/configuration and platform credential verification. Phase 0/1 closure decisions remain unchanged.


### P2-004/P2-008 privileged-access carry-forward — 2026-12-12

A review of the system diagnostics routes found that ordinary member authentication
was being treated as an operator session. This contradicted the P1-001 role matrix,
which requires support/admin contexts to use separate, stronger sessions with
step-up authentication and separate audit. The HTTP outbox diagnostics routes have
been removed pending that contract; the synthetic echo probe is test-runtime-only.
The outbox service remains internal and durable. The implementation and regression
tests are recorded in the P2-008 hardening PR. Privileged-session implementation,
provisioning and full privileged-access audit remain open, not passed.


### P2-001/P2-002 chain evidence update — 2026-12-12

**PR #40 — P2-001 supply-chain source head** `ab13807283ea87c6509ccd513bdbadeca69486cb`,
run [48952650585](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48952650585):
all ten jobs passed. Gitleaks, backend/mobile npm audits, CycloneDX SBOMs, backend and
mobile foundation validation, governance, 59-screen preview, live API health
round trip, Expo Android generation, standalone APK compilation, Android emulator
install/launch and iOS simulator build/install/launch were successful.

**PR #41 — P2-002 safe-area source head** `0f41ec15215f6d0a33ca06ab9e8cf090c9090cd7`,
run [48955171518](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48955171518):
all ten jobs passed on its PR validation merge commit, including the P2-001 jobs inherited
from its PR #40 base and the safe-area implementation/regression tests. iOS screenshot
artifact 16602838912 (run 48940031094) was inspected and confirmed the Home header below
the status area/Dynamic Island.

**Current status:** The isolated PR #40/#41 chain has working supply-chain CI and the
safe-area correction. These changes are being carried into the current P2-007/P2-008
integration branch; that new combined source SHA must pass a fresh full workflow before
P2-001/P2-002 can be accepted. Both tasks remain PARTIAL.

**Remaining P2-001 gates:** GitHub classic branch protection, CODEOWNERS owner
confirmation, server-side secret scanning/push protection, native toolchain scanning,
licence policy and artifact provenance/attestation.

**Remaining P2-002/P1 carry-forward gates:** physical OPPO A5 CPH2727 validation,
screen-reader and dynamic text-size/accessibility checks, the 38 P1-003 route
acceptance cases, original 18/27 visual-reference reconciliation and full human/native
reference comparison. A simulator screenshot or 59-screen browser preview is not a
replacement for those checks.


### P2-004 identity session regression evidence — 2026-12-12

The PostgreSQL integration suite
`platform/apps/backend/test/integration/identity-session-lifecycle.test.ts`
covers member-only registration (including attempted self-admin/permission injection),
password/session digest storage, valid protected identity access, two independent
sessions, per-session logout revocation, and missing/malformed/expired token denial.
On prior source head `bdc757014d681affd318bc3a7e6d360a8f0e0e0a`, run
[48975511355](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48975511355)
passed 18 backend suites / 132 tests. The entire workflow was not green: the Android
x86_64 APK compile failed while resolving Kotlin Gradle plugin 2.2.0, before emulator
boot. The branch has been restacked on the updated P2-007 base containing P2-001/P2-002
changes; rerun all exact-head checks before marking the identity tests accepted.


### P2-007 first real producer carry-forward — 2026-12-12

The in-app notification pipeline is no longer exercised only by synthetic test events:
successful identity login now emits a session-scoped `security.sign_in` outbox event
inside the same transaction as session/audit persistence. The notifications module
consumes it and creates a recipient-owned in-app security notification. This advances
the P1-002-F NTF-001/002 backend producer assertion only after exact-head PostgreSQL
integration tests pass. It does not prove all product-domain producers, native UI,
NTF-003 routes, push token/FCM, or quiet-hours scheduler acceptance. The original
P1-007 feature/route inventory remains unchanged; no full feature or phase status is
blanket-converted to PASS.


### P2-007 / NTF-001 GLO-001 native overlay carry-forward — 2026-12-12

Draft PR #55 (`project-lead/p2-007-native-notification-centre`, source HEAD `d00c50d75bde845df7724d2c93dc3beee7079f56`) now implements the initial GLO-001 native overlay from the Home bell and Me entry point, using the existing authenticated notification API and secure token store. It preserves the canonical five tabs and does not add a route. It adds server unread count, grouped notification records, refresh, cursor loading and read/read-all interactions. Exact-head workflow `48980629512` was pending; do not count the UI as accepted until that run completes successfully and the evidence is refreshed to its final SHA. This advances NTF-001 implementation but does not close the full NTF-001 acceptance set or P1-007. Offline cache/stale state, complete app-resume and background behavior, all notification target routing, NTF-003 authorization/auth-continuation/deleted-target handling, device tokens, Firebase/APNs/FCM, quiet-hours scheduling and physical device/accessibility remain PARTIAL / NOT RUN / BLOCKED as applicable. Phase 0 and Phase 1 remain closed with their accepted carry-forward gates; no phase gate is changed by this PR.


### P2-007 / NTF-002 preference UI carry-forward — 2026-12-12

Native ME-021 preferences route and GLO-001 preferences panel are implemented in draft PR branch `project-lead/p2-007-native-notification-preferences`. The UI consumes the existing authenticated preferences API, keeps security/account/financial categories locked, persists in-app category settings, stores quiet-hours schedule/time zone, and keeps push controls disabled when FCM is unavailable. Exact-head CI is pending. NTF-002 remains PARTIAL because offline toggles are not pre-disabled, quiet-hours scheduling is not enforced by a worker, FCM/device-token/OS permission lifecycle is blocked on provider verification, and accessibility/physical-device tests remain open. MSG-002 per-conversation mute is a separate carry-forward.


### P2-004 mobile active-session expiry — 2026-12-12

Draft PR branch `project-lead/p2-004-mobile-session-invalidation` closes the gap where a token could remain in secure storage after a protected API returned 401. The shared invalidation path clears the token, broadcasts to mounted identity-session state, and gates notification screens; cleanup failure is surfaced rather than hidden. Exact-head CI is pending.
