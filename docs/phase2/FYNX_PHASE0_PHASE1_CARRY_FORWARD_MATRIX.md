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

### Exact-head implementation and CI reconciliation — 2026-12-12

This snapshot supersedes earlier statements in this register that the following draft-branch exact-head workflows were pending or queued. Each run was checked against its matching source branch SHA; all ten required jobs completed successfully. The PRs remain drafts and task statuses remain PARTIAL where external, manual or product-domain gates remain outstanding.

| Task / PR | Exact source branch HEAD | Exact workflow | Verified result and remaining boundary |
|---|---|---|---|
| P2-006 worker observability / PR #56 | 041088125c7baef4fad5eff775e06d32a2fc9c18 | [48982317239](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48982317239) | 10/10 jobs passed, including 18 backend suites / 135 tests, Android APK compile/emulator launch, iOS simulator build/launch, 59 previews and live mobile/API health. Worker summaries are process-local logs, not distributed metrics/traces/alerts. |
| P2-000 provider reuse / PR #57 | 8f49670cef9f8a4f53b411fc8df54f0081ce36b0 | [48981880272](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48981880272) | 10/10 jobs passed. Evidence remains read-only: Neon test object bucket has seven pre-existing objects; active R2/Neon selector, bucket purpose/ownership, mapping and credentials remain unverified. FCM remains disabled. |
| P2-001 supply chain / PR #58 | f1db94fc03cf9d4dadcd9a7277425be090abc3c3 | [48986054953](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48986054953) | 10/10 jobs passed, including license/SBOM audit and provenance attestations. 1,099 package entries: 1,084 allowed, 15 review-required, zero blocked. CC-BY attribution, MPL obligations and node-forge BSD/GPL choice remain Owner/legal review items. Native toolchain scan and repository-admin controls remain open. |
| P2-007 notification centre/preferences / PR #59 (stack includes #54–#55) | 5990b6e341c1d8b7a0ea43bd761762bc9e6b4a8c | [48984471641](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48984471641) | 10/10 jobs passed, including notification preference/client tests and Android/iOS launch jobs. Quiet-hours are stored but not scheduled; device-token registration and FCM delivery remain disabled; physical/accessibility checks remain open. |
| P2-008 cross-instance registration limiter / PR #60 | 019bf2eea0baddacb707f6f038b87bd48b12fb15 | [48984369940](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48984369940) | 10/10 jobs passed, including PostgreSQL integration across two independent Nest instances sharing one database; 19 suites / 133 backend tests passed. It is per-normalized-email defence-in-depth, not IP/device/adaptive abuse protection. |
| P2-004 mobile 401 session invalidation / PR #61 | bc2a4cac55c620a579eec6b030afb1aefae588dc | [48984987799](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48984987799) | 10/10 jobs passed, including authenticated 401 token-store/session invalidation and secure-store failure behavior. Email verification, account recovery, MFA/passkeys, device/session management and physical-device acceptance remain open. |
| P2-006 operations/recovery runbook / PR #62 | 0342c1a616be4fcd02698fd5c3bd9d6b18755c6f | [48985418299](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48985418299) | 10/10 jobs passed. Documentation and checklist are present, but no backup restore, RPO/RTO, object recovery, rollback or incident drill was run; those are NOT VERIFIED. |
| P2-005 signed access/deletion tests / PR #63 | a6845b97c4607d9d3c5fce6db012d7706c8bf6f4 | [48985797373](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48985797373) | 10/10 jobs passed for fake-provider lifecycle/authorization tests. Real synthetic bytes, provider adapter, malware/content inspection, worker processing to ready/rejected, retention and orphan cleanup remain NOT RUN/BLOCKED. |

### Current task disposition after exact-head reconciliation

- **P2-000 — PARTIAL/BLOCKED:** existing-resource inventory is documented; safe Railway DATABASE_URL-to-Neon branch mapping, active media bucket/provider ownership and billing/policy, and Firebase project/app/server credential ownership remain unresolved. No resource was changed.
- **P2-001 — PARTIAL:** CI, Gitleaks history scan, npm audits, CycloneDX SBOM, license policy and artifact attestations have passing automation. Repository rules/classic branch protection, independent CODEOWNERS/review enforcement, GitHub server-side secret scanning/push protection, native Gradle/CocoaPods toolchain scans and Owner/legal license disposition remain outstanding.
- **P2-002 — PARTIAL:** CI has built, installed and launched the app on Android emulator and iOS simulator on the listed source heads; 59 browser previews also render. This is not Owner-operated OPPO A5 CPH2727 evidence, screen-reader/dynamic text-size acceptance, full route suite, or original visual-reference comparison.
- **P2-003 — PARTIAL:** modular backend, PostgreSQL migrations, live mobile/API round trip and worker/outbox tests are present and validated on the listed source heads. Backup/restore, sustained-load and performance baselines, production-equivalent migration rollback and alert/recovery evidence remain open.
- **P2-004 — PARTIAL:** sessions/revocation, mobile 401 invalidation and cross-instance email registration throttling have passing automation. Account recovery, verified email, MFA/passkeys, privileged session/step-up model and independent security review remain open.
- **P2-005 — PARTIAL/BLOCKED:** owner isolation, checksum contract, signed grant policy and deletion failure/retry have passing fake-provider tests. Provider selection, private-bucket policy, actual bytes, content scanning/transformation, uploaded → processing → ready/rejected, retry/cancel worker, retention and orphan recovery remain blocked/not run. A valid uploaded object remains unavailable for download until a real, approved processor makes it ready.
- **P2-006 — PARTIAL:** privacy-safe worker batch summaries and recovery runbook have passing code/CI checks. Distributed traces, centralized durable metrics, actionable alerts, measured SLOs, tested backups/restores and incident drills remain NOT VERIFIED.
- **P2-007 — PARTIAL:** notification records, unread/read APIs, cursor pagination, event-time preferences, security sign-in producer, native centre/preferences and session invalidation have passing automated checks on descendants. Quiet-hours scheduling, all product-domain producers, NTF-003 deep links, device-token lifecycle, FCM delivery/receipts, offline/resume acceptance and push permission lifecycle remain open/disabled.
- **P2-008 — PARTIAL:** CORS/security headers, diagnostics containment and cross-instance registration throttle have passing automated checks. Trusted Railway proxy/client-IP/TLS semantics, production CORS origins and secrets, retention/deletion, privileged admin/support sessions, and independent threat-model/security review remain open.

**Integration rule:** these results are branch-local evidence on separate draft PRs. They do not make all PRs a single integrated appjet head, do not authorize flattening/merging the stack, and do not approve production rollout. Preserve the explicit PR dependency graph and rerun full CI after any future integration change. Historical Phase 0/1 decisions and the original P1-007 test inventory are unchanged.


## 15. Latest P2 workstream disposition — 2026-12-12

The authoritative current branch/PR/run reconciliation is maintained in `FYNX_PHASE2_CORE_PLATFORM_FOUNDATION_EXECUTION_PLAN.md`, section **Latest exact-head P2 workstream reconciliation — 2026-12-12**. That section supersedes earlier PR56–PR63 snapshots and records exact source heads, current workflow runs, specialist acceptance results and external blockers.

Key cross-phase gates:
- P2-002 Android emulator and standalone ARM APK pass on PR #68 head `949af038e908077a08c10088974c823044cc8928`; iOS is still running and OPPO A5 physical/accessibility checks remain.
- Repository task P2-003 is backend (4 suites / 51 tests and 3,261.54 jobs/s outbox smoke pass); its standalone ARM APK check needs a rerun after a Kotlin plugin 2.2.0 resolution failure. iOS validation is part of P2-002.
- P2-006 synthetic PostgreSQL 17 backup/restore passes, but live Neon/Railway recovery remains blocked by production-derived database lineage and legacy Railway source mapping.
- P2-001 current npm lockfiles report zero moderate+ vulnerabilities, but 15 third-party licences remain for Owner/legal review; GitHub Dependabot alerts and branch protection are not accessible to this integration.
- DEC-047 records PostgreSQL transactional outbox as the Phase 2 durable queue; Redis/BullMQ deferred.
- No P2 branch has been merged to `main` or `appjet`; branch-stack reconciliation and Owner gates remain.

Authority now includes DEC-047 in addition to DEC-044/045/046.


### P1-007 trace-context carry-forward implementation — 2026-12-16

The P2 integrated candidate now propagates validated W3C Trace Context v00 from incoming HTTP requests through privacy-safe request telemetry into transactional outbox metadata. The PostgreSQL integration test checks server-generated child span and request ID persistence. Source commit `59f49cf44a89567ce294d1a099e4b5ea052748e5`; exact-head full CI run `49795316351` was queued at the time of this record. This advances application-level trace propagation only. It does not close P2-006/P1-007 distributed collection, durable trace storage, alerting, measured SLO or incident-response gates.


## 2026-12-16 carry-forward disposition

- Owner-only: physical acceptance on OPPO A5 CPH2727, review of the final APK/screenshots, and any legal/provider approval.
- P2-001: repository ruleset/branch protection and license review remain open until verified from the current repository settings.
- P2-002: current candidate provides Home/Discover, Create Studio, Messages, Me, Marketplace and Seller Centre structures with honest empty/gated states. Browser screenshots, Android emulator/APK, iOS simulator and physical-device evidence are separate. The original reference binaries are verified in the Owner's Library but still need repository custody.
- P2-003: local health and synthetic PostgreSQL backup/restore are test evidence only; no hosted database is connected or restored.
- P2-004: active-session UI and server-side revocation protection are being integrated; email delivery/verification, recovery and MFA/passkey acceptance remain open.
- P2-005/P2-007: media and push providers remain intentionally dormant; affected capabilities must remain disabled.
- P2-006/P2-008: trace propagation is being integrated; durable operations, trusted-proxy, retention/deletion and security-review gates remain open.

These are carry-forward items, not silent waivers. Each must retain an owner, target phase, dependency and acceptance test. P2 remains HOLD until the Project Lead records a complete disposition and exact-SHA GO; P3 is not active.
