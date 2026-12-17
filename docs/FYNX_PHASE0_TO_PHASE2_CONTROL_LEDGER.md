# FYNX 2.0 — Consolidated Phase 0–2 Control Ledger

**Document ID:** FYNX-CONTROL-LEDGER-001  
**Status:** ACTIVE — single navigation and control index for Phase 0, Phase 1 and Phase 2  
**Owner:** Project Lead / Control Tower  
**Canonical integration line:** `appjet`  
**Baseline integrated commit:** `1aa89b0339d308a01a627c2b513e938bf16c1159`  
**Default/release branch:** `main` (not a working integration branch)  
**Last reconciled:** 2026-12-17

## 1. Why this ledger exists

This file is the one starting point for locating and controlling all approved FYNX 2.0 work from Phase 0 through Phase 2. It prevents requirements, decisions, evidence, fixes and carry-forwards from becoming disconnected across chats, pull requests or temporary task branches.

It is an index and status-control record. It does **not** replace detailed specifications, ADRs, phase evidence, source code or test reports. Those remain in their canonical locations and are linked below. When a status changes, update this ledger and the owning evidence record in the same grouped delivery.

## 2. One integration line — mandatory operating rule

1. All accepted Phase 0, Phase 1 and Phase 2 implementation is integrated on **`appjet`**. The current integrated candidate is the exact HEAD recorded above until a newer verified commit replaces it.
2. New work must be based on the current `appjet` HEAD and returned to that same integration line through one coherent, reviewable delivery. Do not create parallel long-lived feature branches or independent APK lines.
3. Temporary branches are permitted only for a bounded task with a named owner, task ID, file boundary and acceptance evidence. They are not alternate sources of truth. Integrate promptly; do not continue separate development on stale branches.
4. No branch is a release candidate merely because it builds. No APK is authoritative unless produced by the canonical workflow from the recorded integrated SHA and identified with that SHA, workflow run and build variant.
5. `main` remains untouched until the required Project Lead review and the separate merge/release authorization. Never merge directly to `main` to tidy branches.
6. Do not delete historical branches or PRs as a cleanup shortcut. Preserve traceability; mark superseded work as historical after verifying its content is represented on `appjet`.
7. Every grouped delivery updates this ledger, the relevant detailed evidence document, and the PR/workflow evidence. The ledger must not become a second, conflicting feature specification.

## 3. Canonical document map

| Concern | Canonical source |
|---|---|
| Contributor startup and stop-before-work gate | `FYNX_READ_FIRST.md`, `AGENTS.md` |
| Collaboration, ownership and branch discipline | `docs/FYNX_MULTI_CHAT_COLLABORATION_RULES.md`, `docs/FYNX_ENGINEERING_AND_DELIVERY_RULES.md` |
| Product promise, approved product scope and decisions | `docs/FYNX_2.0_MASTER_SPECIFICATION.md`, `docs/FYNX_DECISION_LOG.md` |
| Feature inventory and traceability | `docs/FYNX_FEATURE_REGISTER.md`, `docs/phase1/P1-007-A-TRACEABILITY-MATRIX.md` |
| Navigation, routes and screen journeys | `docs/FYNX_NAVIGATION_AND_SCREEN_MAP.md`, `docs/phase1/P1-003-ROUTE-REGISTRY.md` |
| Product/screen specification | `docs/FYNX_2.0_CONNECTED_PRODUCT_AND_SCREEN_SPECIFICATION.md`, `docs/phase1/P1-004-B-SCREEN-SPECIFICATIONS.md` |
| Visual authority and design acceptance | `docs/FYNX_DESIGN_SYSTEM.md`, `docs/FYNX_VISUAL_REFERENCE_AUTHORITY_AND_ACCEPTANCE.md`, `docs/phase1/P1-004-F-APPROVED-VISUAL-REFERENCE-REGISTER.md` |
| Architecture and data contracts | `docs/FYNX_ARCHITECTURE_DECISIONS.md`, `docs/phase1/P1-005-A-ARCHITECTURE-AND-ADRS.md`, `docs/phase1/P1-005-B-DATA-AND-API-CONTRACTS.md` |
| Security, privacy, AI and compliance | `docs/FYNX_SECURITY_PRIVACY_AI_RULES.md`, `docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md`, `docs/phase1/P1-006-SECURITY-PRIVACY-COMPLIANCE.md` |
| Phase lifecycle and acceptance standard | `docs/FYNX_PHASE_READINESS_AND_COMPLETENESS_STANDARD.md`, `docs/FYNX_ROADMAP.md` |
| Phase 0/1 carry-forward into P2 | `docs/phase2/FYNX_PHASE0_PHASE1_CARRY_FORWARD_MATRIX.md` |
| P2 integrated implementation and reconciliation | `docs/phase2/FYNX_P2_W0_W7_COMBINED_INTEGRATION_RECORD.md`, `docs/phase2/APPJET_P2_COMPLETION_AND_INTEGRATION_REPORT.md` |
| P2 acceptance and closeout | `docs/phase2/P2-002_P2-003_ACCEPTANCE_CLOSEOUT_EVIDENCE.md`, `docs/phase2/FYNX_P2_COMPLETION_WAVE_PLAN.md` |
| Operations and recovery | `docs/phase2/FYNX_PHASE2_OPERATIONS_RUNBOOK.md`, `docs/phase2/FYNX_EXISTING_INFRASTRUCTURE_REUSE_INVENTORY.md` |
| CI and repository audit | `docs/phase2/FYNX_PHASE2_REPOSITORY_CI_AUDIT.md` |
| P2-002 app shell | `docs/phase2/P2-002_APP_SHELL_AND_DESIGN_SYSTEM_EVIDENCE.md` |
| P2-003 backend foundation | `docs/phase2/P2-003_BACKEND_MODULAR_FOUNDATION_EVIDENCE.md`, `docs/phase2/P2-003_OUTBOX_LEASE_SAFETY.md` |
| P2-004 identity | `docs/phase2/P2-004_IDENTITY_SESSION_FOUNDATION_EVIDENCE.md`, `docs/phase2/P2-004_MOBILE_IDENTITY_INTEGRATION.md` |
| P2-005 media | `docs/phase2/P2-005_MEDIA_LIFECYCLE_FOUNDATION.md` |
| P2-006 operations/observability | `docs/phase2/P2-006_OBSERVABILITY_AND_OPERATIONAL_READINESS_EVIDENCE.md` |
| P2-007 notifications/shared services | `docs/phase2/P2-007_SHARED_PLATFORM_SERVICES_EVIDENCE.md` |
| P2-008 API security | `docs/phase2/P2-008_API_SECURITY_DEFAULTS.md` |
| Visual screenshots and capture records | `docs/phase2/evidence/` and the Phase 1 visual evidence records |

## 4. Phase history and current disposition

### Phase 0 — CLOSED

Phase 0 product discovery, governance and technical validation are closed under the recorded Project Owner decisions. Its accepted decisions, POC findings and deferred requirements remain part of the product/architecture history. Phase 0 artifacts are not disposable and must not be recreated in separate workspaces. Use the carry-forward matrix for anything that remained relevant to later phases.

### Phase 1 — CLOSED, accepted with carry-forward gates

Phase 1 product, feature, route, screen, architecture, security/compliance and traceability specifications remain canonical. Its accepted scope is not silently reduced by P2 implementation convenience. Open legal/provider/device/product decisions remain explicit gates in their owning registers and the carry-forward matrix.

### Phase 2 — ACTIVE, P2 exit not yet accepted

P2 is the integrated technical foundation phase, not a production launch and not a claim that every future product feature is implemented.

The latest previously verified full integrated application workflow is run **#874**, on the exact integrated appjet candidate, with **12/12 jobs passing**. This includes backend/mobile validation, 59-screen preview rendering, Android APK/emulator, iOS simulator and mobile-to-backend health round trip. Recheck the latest workflow on the current exact HEAD before treating it as current acceptance evidence.

The later documentation-only PR #72 workflow #876 is not a replacement for full application validation: application-specific jobs were skipped. PR #72 remains draft/unmerged unless its status has since changed.

### P2-004 active-session management addition

The consolidated candidate now includes authenticated account-scoped active-session listing and remote revocation. The Me screen exposes the active-session view; the API never returns bearer tokens or device fingerprints, only session identifiers and lifecycle timestamps. The current authorizing session and sessions owned by other accounts cannot be revoked through this endpoint. The PostgreSQL integration suite and mobile API tests cover these boundaries. See `docs/phase2/P2-004_IDENTITY_SESSION_FOUNDATION_EVIDENCE.md` for the implementation and remaining acceptance limits. P2-004 remains PARTIAL.

### Current consolidated review candidate — PR #75

The combined PR #75 branch `project-lead/p2-integrated-closeout-ci-reconcile` has its own full workflow evidence. Candidate source HEAD: `e26ff98032ba3e0a1cd9e9d2bf91ff510c54ef5c`. Workflow [run #893](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49685355302) completed successfully with **14/14 jobs passing**, including governance, secret scan, P2-002/P2-003 foundation validation, 59-screen preview, live mobile/backend health round trip, Expo native generation, standalone Android APK, Android emulator install/launch, iOS simulator build/launch, supply-chain/SBOM and required-result summary. This is the first successful full run on the combined PR #75 candidate after correcting the classifier integration defects found in runs #890–#892.

Run #893's artifact set was confirmed present and unexpired: Android preview, APK manifest, emulator launch evidence, standalone APK, Android native supply-chain report, iOS simulator app and launch evidence, mobile shell preview, 59-screen preview, iOS native SBOM and Phase 2 supply-chain SBOM. The workflow's visual evidence/gallery job also passed. The artifact suffix identifies the workflow's synthetic merge build; the PR source HEAD remains the SHA above.

**Important limitation:** PR #75 is still a draft review branch, not the canonical `appjet` integration line. Run #893 validates the PR candidate, not an accepted `appjet` SHA. Physical OPPO A5 validation, owner visual/accessibility acceptance and every external/provider/live-infrastructure P2 gate remain open. P2 remains **HOLD** and P3 is not active.

### Latest consolidated candidate verification — 2026-12-16

PR #75 source HEAD `b2bc7b9b5394c8723e0dd2ab5ad5e9130fb9fcb0` is validated by [workflow run #906](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49701211759): **14/14 jobs passed**. This run includes repository-history secret scanning, dependency/SBOM audit, product/phase governance, P2-003 backend and P2-002 mobile foundation checks, live mobile/backend health round trip, 59-screen and Home/Discover preview rendering, Expo native generation, standalone Android APK compilation, Android emulator install/launch, iOS simulator build/launch, visual evidence publication and required-result summary. All 14 jobs completed successfully on the exact source HEAD. Artifacts are present and unexpired: Android preview/APK/manifest/emulator evidence, iOS simulator app/launch, 59-screen preview, Home/Discover preview, Android/iOS native SBOMs and Phase 2 SBOM.

The candidate also includes P2-004 owner-scoped active-session management (list active sessions, identify current session, revoke another session belonging to the same account) with backend ownership tests and mobile API contract tests. An integration failure on run #901 was fixed by awaiting the session-list query in the controller; run #902 passed on the corrected candidate head.

This remains a PR-branch validation, not a merge or accepted `appjet` validation. P2 remains **HOLD** pending all external, physical-device, owner-approval and environment-dependent exit gates below.

## 5. Consolidated P2 closeout register

Statuses use PASS / PARTIAL / BLOCKED / NOT RUN. A passing unit suite or earlier PR workflow is historical evidence unless it is on the exact integrated candidate and satisfies the relevant acceptance.

| Work package | Integrated foundation present | Remaining acceptance / action | Current status |
|---|---|---|---|
| P2-000 — environment and provider mapping | Existing infrastructure inventory and reuse-first decisions are documented. | Establish a safe isolated FYNX 2.0 database target. Confirm correct Neon branch lineage/data boundary and a working non-production backend target. Do not restore, create from, or attach to an archived branch without explicit target approval. | BLOCKED |
| P2-001 — repository, supply chain and governance | CI workflow, security/dependency checks and licence inventory are present. | Verify repository rules/required reviews/security settings and record owner/legal disposition for review-required licences. | PARTIAL |
| P2-002 — mobile shell and visual acceptance | Integrated app shell, 59-screen preview, responsive screenshots and automated Android/iOS validation are present. | Physical OPPO A5 acceptance; text scaling/accessibility checks; Project Owner visual-reference approval and any resulting grouped fixes. | PARTIAL |
| P2-003 — backend and data foundation | NestJS modular API, PostgreSQL migrations, outbox/worker safety and synthetic migration/restore tests are integrated. | Execute an owner-approved isolated live database migration/restore/rollback drill; verify integrity, restart/recovery and measured RPO/RTO. | PARTIAL / BLOCKED BY P2-000 |
| P2-004 — identity and sessions | Registration/login, bearer sessions, logout/revocation, protected-by-default routes, keyed registration throttling, owner-scoped active-session listing and remote revocation UI/API, and integration/API regression tests are integrated. | Email verification, account/password recovery, MFA/passkeys decision/implementation, privileged step-up sessions, physical-device identity/trust metadata, production secret/proxy controls, physical secure-storage verification and focused security review. | PARTIAL |
| P2-005 — media lifecycle | Authenticated ownership, upload intent/checksum contracts, fail-closed provider boundary and server-side inspector port are integrated. | Select and verify one existing provider; private bucket policy; real byte transfer; trusted scanner/processor; retry/cleanup/retention; owner-isolation and physical end-to-end evidence. Keep uploads unavailable until complete. | BLOCKED / FAIL-CLOSED |
| P2-006 — operations and observability | Privacy-safe request/database/worker telemetry, metrics guard, recovery runbook and synthetic restore tooling are integrated. | Live backup/restore evidence, measured RPO/RTO, distributed traces, durable metrics, approved alert channel/fire drill, measured workload SLOs and incident exercise. | PARTIAL |
| P2-007 — notifications/shared services | Authenticated in-app records, read state, preferences, outbox consumption and native notification-centre foundation are integrated. | Device-token lifecycle, verified FCM/APNs identities/credentials, push delivery/retry/invalid-token handling, quiet-hours enforcement, deep-link authorization and cold/warm navigation acceptance. Keep push disabled until verified. | PARTIAL |
| P2-008 — API security defaults | Protected-by-default routing, exact-origin CORS, security headers, registration throttling and diagnostics containment are integrated. | Trusted proxy/TLS/client-IP semantics, production origin allowlist and secrets, privacy retention/export/deletion, privileged admin controls and independent threat-model review. | PARTIAL |

## 6. P2 exact integrated-candidate acceptance protocol

Before P2 closure, the Project Lead must:

1. Record the exact `appjet` SHA and verify the full required workflow on that SHA. All mandatory jobs must PASS; skipped, cancelled, pending or absent jobs are not passes.
2. Confirm P2-000 environment mapping and the isolated database target without using legacy production data or an unapproved archived branch.
3. Complete the required P2-001 repository/licence dispositions.
4. Complete physical-device and visual/accessibility acceptance for P2-002.
5. Execute and retain the approved isolated database migration, backup/restore, rollback and integrity evidence for P2-003/P2-006.
6. Review P2-004 identity/security and P2-008 API security hard gates.
7. Either complete P2-005 real provider/inspection acceptance or formally keep the media capability disabled and determine whether the approved P2 exit criteria permit that bounded deferral.
8. Either complete P2-007 provider/deep-link acceptance or keep external push disabled and record the exact allowed in-app scope.
9. Reconcile every Phase 0/1 carry-forward and every P2 work package; no orphaned task, undocumented waiver or contradictory status.
10. Publish one grouped closeout report tied to the exact candidate SHA. Only then may the Project Lead apply DEC-048 and activate P3.

## 7. Explicitly deferred beyond P2

Unless an approved decision changes scope, do not hold P2 open for full marketplace commercial launch, real payment processing, wallet funding/withdrawal/escrow, production push rollout, advanced paid AI, broad production-scale cloud expansion or every future product feature.

These are not deleted requirements. Keep them in the Master Specification, Feature Register, release-scope matrix and relevant dependency records with their legal/provider/security gates. Money Planner remains excluded as previously decided.

## 8. Evidence and APK identity rules

Every distributable test APK or preview must be traceable to:
- repository and branch;
- full source commit SHA;
- workflow run URL and result;
- build variant/environment;
- application version/build number;
- device/emulator model, OS and screen configuration;
- test purpose and whether the artifact is debug, internal test or release-signed.

Never label different builds simply “latest APK”. Keep one canonical workflow/artifact source for the integrated `appjet` candidate. Retain older artifacts as historical evidence, not as competing installation candidates. No APK is a release build without the separately approved signing/release process.

## 9. Grouped delivery and update discipline

- Group related fixes by dependency and acceptance outcome; avoid a series of tiny commits for one logical task.
- Each delivery must state original task IDs, changed paths, exact base/head SHAs, test commands/results, workflow run, screenshots/artifacts and remaining blockers.
- Update this ledger and the detailed owning evidence file together.
- A defect discovered in P2 that belongs to P0 or P1 reopens the original task in the carry-forward matrix; do not hide it under a generic P2 item.
- Keep one canonical integration branch. Close or mark superseded PRs/branches only after confirming their changes are either integrated or explicitly rejected; preserve historical evidence.
- Do not remove, rewrite or discard old decision records, accepted specifications, POC evidence or screenshots as part of consolidation.

## 10. P3 activation

P3 is conditionally authorized under DEC-048, but is not active until the Project Lead records P2 acceptance against one exact integrated candidate. P3 intake must start from this ledger, the Master Specification, Feature Register, roadmap and the complete Phase 0/1 carry-forward matrix. No separate chat or branch may redefine the starting baseline.

**Current decision: P2 HOLD — consolidate and close the mandatory gates above before P3 activation.**


### 2026-12-16 grouped recheck — P2-000 and P2-001

The latest owner-safe inventory is recorded in:
- `docs/phase2/FYNX_EXISTING_INFRASTRUCTURE_REUSE_INVENTORY.md` — all six branches in Neon project `patient-lab-43403708` are archived; Railway testing still targets the old FYNX repository with seven staged changes and a failed deployment; Railway production still targets the old repository and is CRASHED; the duplicate testing project is empty. No infrastructure was modified.
- `docs/phase2/FYNX_PHASE2_REPOSITORY_CI_AUDIT.md` — workflow run #902 on source HEAD `823f5d824d6290b9857555956f10b6bf6072ee5f` passed dependency audit, licence audit tests and SBOM generation. Licence audit found 1,099 package records: 1,084 allowed, 15 review-required and zero blocked. All 15 remain for owner/legal disposition; they are not silently approved. GitHub rulesets list is empty; classic branch-protection reads returned 403, so `appjet` and `main` protection is unverified.

**Disposition:** P2-000 remains BLOCKED pending an explicitly approved isolated FYNX 2.0 environment target/lineage and any required resource action. P2-001 remains PARTIAL pending branch-protection/secret-scanning verification and legal/owner disposition of review-required licences. P2-003 remains blocked by P2-000 for live migration/restore/rollback and measured RPO/RTO evidence. No paid provisioning, branch restoration/unarchiving, Railway staged-patch acceptance, production deployment, or secret change was performed.



### Exact-head full validation refresh — 2026-12-16 (run #920)

PR #75 source HEAD `922fb4cfe90fe1399c319c16c60c8a43fdc3e476` completed [workflow run #920](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49748964485) with **14/14 mandatory jobs passing**. The final retry completed the Android emulator job successfully after the initial attempt encountered Maven Central HTTP 429 rate limiting while resolving Kotlin Gradle Plugin 2.2.0. The retry did not change application code or weaken checks.

The passing matrix includes Android APK compilation and emulator install/launch, iOS simulator build/launch, 59-screen and Home/Discover preview rendering, Expo native generation, backend/mobile foundation tests, live mobile/backend health round trip, dependency/SBOM audit, repository-history secret scan, visual-evidence publication, governance and required-result summary. Run #920 artifacts were confirmed present and unexpired at inspection: Android preview APK, APK manifest, Android emulator launch evidence, iOS simulator app and launch evidence, Home/Discover shell preview, 59-screen preview, Android native SBOM and Phase 2 SBOM. The workflow validates the PR candidate only; it does not equal accepted `appjet` integration, physical-device acceptance, or P2 phase closure.

**Current status remains P2 HOLD.** P2-000 environment mapping, P2-001 owner/legal/repository-admin gates, P2-002 owner visual/accessibility and physical-device acceptance, P2-003/P2-006 isolated live recovery evidence, and the remaining P2-004/P2-005/P2-007/P2-008 external security/provider gates remain as listed in the closeout register. No gate is waived by run #920.

### Latest exact-source documentation validation — 2026-12-16

PR #75 source HEAD `311fa2ad2c3b04ca362df8a48f8fb1c038a4e407` passed [workflow run #49759592622](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49759592622): **14/14 mandatory jobs passed**. The run includes repository-history secret scanning, dependency/SBOM audit, product/phase governance, P2-002 mobile-shell and P2-003 backend validation, live mobile-to-backend health round trip, 59-screen and Home/Discover preview rendering, Expo native generation, standalone Android APK compilation, Android emulator install/launch, iOS simulator build/launch, visual-evidence publication and final required-result summary.

Artifacts from this exact run were present and unexpired when checked: Android preview APK, APK manifest, Android emulator launch evidence, iOS simulator app and launch evidence, Home/Discover mobile-shell preview, 59-screen preview, Android native SBOM, iOS native SBOM and Phase 2 SBOM. The artifact build suffix identifies the workflow's synthetic PR merge build; the validated source branch HEAD is the SHA above.

**Acceptance boundary:** this is a successful full PR-candidate workflow, not acceptance of an `appjet` integration SHA and not P2 phase closure. P2 remains HOLD until the external/environment/owner gates in section 5 and protocol in section 6 are individually dispositioned. PR #75 remains draft and unmerged.


### P2-006 trace propagation implementation update — 2026-12-16

Candidate source commit `59f49cf44a89567ce294d1a099e4b5ea052748e5` contains the grouped W3C trace-context wiring and PostgreSQL integration regression test. It also corrects the request-ID format regression found in run [#49786321799](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49786321799): the trace primitives had replaced the established UUID request-ID generator with a 32-character hex value, while the existing health contract requires `req_<UUID>`. The implementation now uses `node:crypto.randomUUID()`, preserving the established contract. New exact-source workflow [#49795316351](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49795316351) was queued when this entry was prepared; no pass is claimed until it completes. See the P2-006 evidence file for behavior and remaining observability limits.


**Regression correction — run #932 (2026-12-16):** The first exact-head validation after trace propagation exposed an outdated P2-004 identity integration assertion. Notification outbox headers now correctly include server-owned `x-fynx-request-id` and child W3C `traceparent` alongside the existing `fynx-module`; the identity lifecycle test now asserts this complete metadata contract and the expected formats. This corrects the test to match the new cross-cutting trace propagation behavior; it does not weaken production assertions. Run #932 otherwise passed mobile builds/emulator/simulator, visual preview, SBOM/dependency audit and governance jobs. Backend total: 136 passed, 1 failed before this test correction. The duplicate-email database constraint logs came from the dedicated concurrent registration-throttling test's expected six-way race (one creation, conflicts and one rate-limit); that test itself passed. Revalidation of the new source head is pending.

## Owner priority and current-baseline reconciliation — 2026-12-16

**Current phase:** Phase 2 (P2) remains ACTIVE. P3 is conditionally authorized under DEC-048 but is NOT ACTIVE until the Project Lead verifies and records P2 closeout on one exact integrated candidate. This section supersedes earlier status notes that treated provider activation as the immediate next action.

**Owner's revised sequencing:** finish the visible mobile application foundation first. Preserve existing backend code and tests, but keep Railway/Neon source connections, hosted deployments, payment/custody, email sending, FCM/APNs, media-provider/scanner activation and other external-provider wiring dormant until their actual implementation phase. Do not recreate or modify the Owner's existing Cloudflare setup or email-receiving setup. Local and synthetic tests remain allowed. Dormant integrations are not deleted and must have an explicit future owner, dependency and release gate.

**DEC-050 Home/Discover split:** Home is the user's personal social space (For You/Following, Stories and ordinary posts). A Home post is shoppable only when its creator explicitly attaches a product or collection. Home must not contain generic Marketplace category shelves, generic business carousels or generic product-recommendation shelves. Discover owns broad exploration: Marketplace and categories, trends, creators, Reels/Live, nearby businesses/shops and curated collections. Marketplace remains prominent in Discover and reachable contextually from Home. Seller Centre remains inside Marketplace, not a bottom tab. The five destinations remain Home | Discover | Create | Messages | Me.

**Current P2 candidate:** draft PR #81, project-lead/p2-visible-shell-completion-2026-12-16, based on the live appjet baseline. It consolidates the current Home/Discover shell work, visible Create/Messages/Marketplace/Seller Centre surfaces, P2-004 session-management UI and server-side current-session protection, P2-006 W3C trace propagation, and the PR visual-preview publisher. Do not merge while draft or while any exact-head validation is pending or red.

| Work package | Current disposition | Evidence / remaining acceptance |
|---|---|---|
| P2-000 — environment and integration readiness | PARTIAL / OWNER-DEFERRED | Preserve Owner-created staging resources and existing Cloudflare/email receiving. No new Railway/Neon connection, deployment, secret or provider activation is authorized. Hosted migrations, provider credentials and service-source mapping remain future gates. |
| P2-001 — repository governance and CI | PARTIAL | Full-validation workflow and visual gallery are being added to the candidate. Repository ruleset/branch protection, permissions, license review and exact final-head CI acceptance still require verification. |
| P2-002 — mobile shell and visual foundation | CANDIDATE IMPLEMENTED / ACCEPTANCE PENDING | Home, Discover, Create Studio, Messages, Me, Marketplace and Seller Centre have structured surfaces and honest empty/gated states; no fabricated posts, shops, products, sales, orders or messages. Browser runtime captures and 59 specification wireframes are distinct. Android/iOS builds and physical OPPO A5 acceptance must be evidenced separately. Original Owner reference images are verified in Library by their recorded hashes but are not yet committed as repository binaries. |
| P2-003 — backend foundation and data integrity | PARTIAL | Current AppJet backend modules, local health round-trip and synthetic PostgreSQL backup/restore tests exist. No hosted database connection, live migration, restore drill or production deployment is performed. PR #75 is divergent/non-mergeable and must not be merged wholesale; current AppJet code is the base. |
| P2-004 — identity and sessions | PARTIAL | Signed-in Me screen now includes active-session management. Session records expose only ID, user-supplied device label, lifecycle timestamps and current marker; no bearer token, token hash, IP, user-agent or device fingerprint. Current-session revocation is rejected (409), foreign IDs return 404 and malformed IDs return 422. Email delivery/verification, recovery, MFA/passkey and physical-device/security review remain open. |
| P2-005 — media and object storage | PARTIAL / PROVIDER-DEFERRED | Keep media provider, object-byte transfer, scanner and processing activation disabled. Preserve fail-closed contracts and tests. Any media-dependent P3 feature remains disabled until provider, scanning, retention and deletion gates pass. |
| P2-006 — observability and operations | PARTIAL | Validated W3C Trace Context v00, request-ID propagation, transactional outbox trace headers and privacy-safe request telemetry are included in the candidate. Durable metrics/tracing backend, alert delivery/SLOs, live backup/restore and incident drill remain open. |
| P2-007 — notifications and push | PARTIAL / PROVIDER-DEFERRED | Preserve in-app notification APIs/preferences and outbox foundations. FCM/APNs, device-token lifecycle, OS permission, push delivery, quiet-hours enforcement and cold/warm push deep links remain disabled or unaccepted. |
| P2-008 — security, privacy and compliance | PARTIAL | Preserve server-side authorization, ownership checks, rate limits and secure defaults. Trusted-proxy edge configuration, full retention/export/deletion workflows, admin/step-up review, threat review and release compliance remain open. |

**P2 exit decision: HOLD.** No work package is marked fully accepted solely because its route, code or test exists. All mandatory code-level gates, exact-head CI, security review, repository governance, owner-only device acceptance and documented carry-forward dispositions must be reconciled. Provider-dependent features may remain dormant only where the affected capability is explicitly gated and the Project Owner accepts the phase-exit disposition.

**P3 decision: NOT READY / NOT ACTIVE.** Do not start production P3 implementation until the Project Lead records P2 GO on one exact integrated SHA and all Owner-only/legal/provider gates are dispositioned. The P3 handoff must identify that accepted SHA, screenshots, completed/deferred task register, defects, dependencies and owners.

## 2026-12-17 grouped closeout candidate — PR #81

PR #81 (`project-lead/p2-visible-shell-completion-2026-12-16`) is the single active P2 closeout candidate against `appjet`. Before this grouped closeout commit its source head was `7ae0238e0f212ba14e273abe96578b7624ec267c`; its exact-head merge-test workflow [#50042610743](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/50042610743), attempt 2, completed with **14/14 jobs successful**, including Android APK build/emulator launch, iOS simulator build/launch, backend/mobile validation, live client-to-backend health round trip, 59-screen and Home/Discover previews, secret-history scan, dependency/SBOM audit and visual evidence publication. The grouped closeout commit must receive its own full exact-head workflow; the prior run is not inherited as evidence for a new SHA.

PR #81 remains open/draft/unmerged. This candidate does not authorize production deployment, provider activation, customer data, live financial operations, a merge to `main`, or P3 activation. PR #78's two governance documents and PR #75's pull-request template are reconciled in this grouped delivery; PR #75's divergent implementation history is not merged. P2 remains HOLD pending exact-head validation, repository-admin/legal/security and owner acceptance gates.
