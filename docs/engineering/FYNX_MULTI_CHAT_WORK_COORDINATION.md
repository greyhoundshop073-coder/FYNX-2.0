# FYNX 2.0 — Multi-Chat Engineering Coordination Rules

**Status:** Active coordination protocol for all FYNX 2.0 engineering chats and contributors.

## Mandatory first step before work

Every chat/contributor must read this document and inspect the latest repository state before proposing or editing implementation.

1. Read all four active workstream PRs and their latest comments/status:
   - Product/UX: PR #1
   - Architecture, Security and Compliance: PR #2
   - Cross-workstream reconciliation: PR #3
   - Technical POC: PR #4
2. Inspect the latest commit on the intended branch and any commits pushed since the previous session.
3. Inspect changed files and open PRs for overlapping work. Search the repository for an existing implementation, test, decision or document before creating another.
4. Check this coordination ledger and current claims before taking a task.

## One shared task ledger

Use this document as the shared work register. Before starting a non-trivial task, add a **CLAIMED** entry under the ledger with:
- unique task ID;
- exact scope and files/feature area;
- owning workstream/chat;
- branch and starting commit SHA;
- acceptance criteria;
- date/time claimed.

A task is not available if another active claim overlaps its scope or files. Coordinate with that owner instead of duplicating it. If the task is already implemented, tested, or documented, extend or fix the existing work rather than creating a second version.

After work:
- mark the claim **DONE** only after commit SHA and verification evidence are recorded;
- mark **BLOCKED** with the reason and next action if unable to finish;
- mark **RELEASED** if work is abandoned or handed over;
- never erase history; append a status update.

## Safe collaboration and concurrent edits

- Never assume a chat is the only contributor.
- Re-fetch the latest branch/file immediately before each edit. Use the latest blob SHA for updates.
- If a branch head or file SHA changes during work, stop, fetch the new version, reconcile, and reapply only the intended change.
- Do not overwrite, revert, or force-push another contributor's work.
- Prefer separate, clearly scoped branches/PRs for independent work. Do not have two chats editing the same file or feature simultaneously without explicit coordination.
- Keep commits small and descriptive. Include the task ID in commit messages when available.
- Before pushing, compare the proposed diff with current branch changes and active PR diffs to detect duplicate files, duplicate tests, or competing implementations.

## Duplicate prevention for product behaviour

Every state-changing operation must define its idempotency boundary:
- stable idempotency key and its scope;
- payload/operation fingerprint or equivalent conflict check;
- same key + same operation returns the original result safely;
- same key + different operation/data is rejected;
- database uniqueness/transaction guarantees protect concurrent requests;
- regression tests cover concurrent duplicates, retries, conflicting reuse, and restart/recovery where relevant.

Do not claim “exactly once” unless the full side-effect boundary is proven. Prefer accurately documented at-least-once delivery plus idempotent effects.

## Verification and reporting

- Run the narrow regression test, then the relevant full CI checks.
- Do not report a task as green while checks are queued, running, cancelled, skipped, or missing.
- Distinguish code changes, local tests, CI results, merged code, and production deployment.
- Do not merge or deploy production under DEC-025 restrictions.
- Report exact task ID, branch, commit SHA, files changed, test/CI evidence, and remaining limitations.

## Shared task ledger

| Task ID | Scope / files | Owner | Branch / starting SHA | Status | Completion evidence |
|---|---|---|---|---|---|
| POC-TASK08-AUTHZ-01 | TASK-08 server-authoritative acting identity and shop-role authorization API; synthetic membership persistence, owner-only settings denial, role revocation/cache-version evidence | Architecture / Security / Compliance POC owner | poc/phase0-technical-validation @ `279e9837494918cd3b97f02cbe8829bf8059539c` | DONE (backend slice) | Completion commit `fbc9bdcf0c72c8545364b044b1891826092f61f9`; POC workflow run #165 / `47761249907`: backend typecheck, security tests, contracts, fixture parity and PostgreSQL TASK-08 integration step passed. Mobile client wiring/cache invalidation and full TASK-08 device journey remain outside this backend slice and UNTESTED. |
| POC-TASK09-MARKETPLACE-01 | TASK-09 backend marketplace catalogue, canonical PRODUCT-A/variants/stock, filtered listing API and seller-chat product-reference validation | Architecture / Security / Compliance POC owner | poc/phase0-technical-validation @ `5e1ffd7309ecb5230ceade7ac549b4e7bb34268f` | DONE — backend slice verified; mobile integration pending | Acceptance: canonical product detail and variant availability from PostgreSQL; search/category/sort/offset query support; product-context chat stores only canonical product ID; active seller membership must be present in conversation; unlisted/missing product and non-seller conversation rejected; no price/stock/order authority in chat; synthetic-only; no checkout/payment. Verified in POC run #180 (`47762840894`); overall workflow YELLOW due separate Flutter `ValueKey` failure. |
| COORD-001 | Establish and maintain multi-chat coordination protocol | Cross-workstream | phase0/cross-workstream-poc-readiness | DONE | Commit `320a9c170ec2f706bdedf02bbf2fd6f1f966fef2`; PR #3; coordination notice posted to PRs #1–#4 |
| POC-PERF-01 | Equivalent standalone 300-entry Feed Performance Lab; Expo FlatList + Flutter ListView.builder; lazy-list regression tests; no native device claims without traces | Project Lead / POC coordination (single owner for this batch) | poc/phase0-technical-validation @ `e6589962d58c32f7afbfc77c8e42ab284c89ade4` | CLAIMED | Acceptance: same deterministic fixture/order/dimensions and card density; stable keys; lazy construction verified in tests; 200% text layout test where supported; no third-party list dependency; physical-device native profiling reported separately as BLOCKED/UNTESTED until executed. Claimed 2026-12-07T03:16Z. |

## Rules for every handoff

Every chat handoff must state:
1. what was completed and exact commit SHA;
2. what is currently claimed/in progress;
3. files/features being edited;
4. tests and CI status;
5. known blockers and next unclaimed task;
6. explicit instruction to read this document and check latest repository state before editing.

**This register is a coordination aid, not a distributed lock.** GitHub file SHA checks and branch-head checks are still required to catch simultaneous writes. If two chats race to claim a task, the one that observes the other's claim must stop and coordinate; do not assume a claim was exclusive merely because it was committed first locally.


### POC-TASK08-AUTHZ-01 completion record — 2026-12-07

- Backend slice completed at `fbc9bdcf0c72c8545364b044b1891826092f61f9` on `poc/phase0-technical-validation`.
- Changed files: `experiments/poc/backend/src/acting-identity.controller.ts`, `experiments/poc/backend/src/acting-identity.service.ts`, `experiments/poc/backend/src/app.module.ts`, `experiments/poc/backend/src/session.service.ts`, `experiments/poc/backend/test/acting-identity.api.integration.spec.ts`, `experiments/poc/backend/package.json`, `.github/workflows/fynx-poc-validation.yml`, `experiments/poc/evidence/POC_RUN_LOG.md`.
- Verification: POC run #165 (`47761249907`) passed backend typecheck, security tests, dependency-free contracts, fixture parity and the PostgreSQL server-side acting identity/shop-role authorization step. The same run's Expo job passed; Flutter analysis failed on the existing seven `ValueKey` import errors in the POC-PERF-01-owned widget test, so Flutter widget tests were skipped and the full POC workflow is not green.
- Legacy behavior disposition: the old-repository audit/adoption register supports role-based seller permissions as a requirement, but the exact identity-switching runtime behavior was not independently verified from old source in this task; classify it INVESTIGATE. The implementation follows approved TASK-08 and does not copy old UI/code.
- Remaining end-to-end work: connect both mobile task labs to the API, visibly display active identity, invalidate role-scoped cached data on identity/version changes, reopen cached routes after switching, and run the full device/back-stack/privacy checks. No mobile completion claim is made.


### POC-TASK09-MARKETPLACE-01 claim — 2026-12-07

- Starting technical branch head: `ec9a9889eb3db99a4f357d978c418b4adc025443`.
- Scope is backend-only under `experiments/poc/`: canonical synthetic listing and variants, filtered catalogue/detail API, product-linked seller chat validation and PostgreSQL integration tests.
- Will reuse the approved TASK-09 PRODUCT-A / SHOP-A / CONVO-A fixtures. Chat stores a product ID reference only; price, stock, order and payment state remain authoritative elsewhere.
- Will not modify Product/UX or Project Lead-owned documents, nor the active POC-PERF-01 mobile files.
- Existing TASK-10 inventory contention harness remains the source for reservation invariants; no second inventory engine or checkout/payment flow will be introduced.


### POC-TASK09-MARKETPLACE-01 completion record — 2026-12-07

- Backend implementation commit: `cd5babca6226debc804417d1e41fb5e23745bc4c`; buyer-originated product-enquiry regression commit: `5e1ffd7309ecb5230ceade7ac549b4e7bb34268f`; exact tested code head: `5e1ffd7309ecb5230ceade7ac549b4e7bb34268f`.
- Changed files: `experiments/poc/backend/src/marketplace.controller.ts`, `experiments/poc/backend/src/marketplace.service.ts`, `experiments/poc/backend/src/app.module.ts`, `experiments/poc/backend/src/messaging.controller.ts`, `experiments/poc/backend/src/messaging.service.ts`, `experiments/poc/backend/test/marketplace.api.integration.spec.ts`, `experiments/poc/backend/test/messaging.api.integration.spec.ts`, `experiments/poc/backend/sql/marketplace.sql`, `experiments/poc/backend/package.json`, `.github/workflows/fynx-poc-validation.yml`, `experiments/poc/evidence/TASK09_MARKETPLACE_API.md`, `experiments/poc/evidence/POC_RUN_LOG.md`.
- POC workflow run #180 (`47762840894`) at the exact tested code head: backend **PASS**, Expo **PASS**, PostgreSQL/Redis **PASS**, Flutter **FAIL**. The dedicated canonical marketplace/product-context chat step passed; the messaging HTTP API and all earlier PostgreSQL integration steps also passed.
- Product-context test coverage includes a buyer-originated PRODUCT-A enquiry, active seller membership in the conversation, denial when seller is absent, missing listing rejection, idempotent replay, and rejection of client-supplied price/stock/order fields. Catalogue tests cover variants, available stock, filters, price sorting, pagination, and hidden/missing listings.
- Full workflow remains **YELLOW / NOT GREEN** because Flutter static analysis reports seven unresolved `ValueKey` references in the POC-PERF-01-owned `experiments/poc/mobile/flutter/test/widget_test.dart`; widget tests are skipped. That file was not changed.
- Remaining TASK-09 end-to-end work: wire Expo and Flutter screens to these endpoints, preserve search/filter/scroll state across navigation, open seller chat with canonical product context, and verify on supported device profiles. Listing creation/moderation, cart, checkout, payment, order, fulfillment and reservation flows remain out of scope. No production services or live payments were introduced.


### POC-TASK11-SECURITY-01 claim — 2026-12-07

- Owner: Architecture / Security / Compliance POC owner.
- POC branch and starting HEAD: `poc/phase0-technical-validation` @ `b95fcae48afcb2e3c8d9e744ed0a7ec12949f931`.
- Scope: backend-only TASK-11 server-side resource-access revocation contract under `experiments/poc/backend/src/` and matching PostgreSQL/NestJS tests under `experiments/poc/backend/test/`; synthetic fixtures only.
- Acceptance: an initially authorized USER-A can read a synthetic private resource; a committed owner-authorized revocation immediately denies subsequent HTTP reads and any subsequent protected subscription authorization check; USER-B and unrelated resources remain isolated; revocation is durable across service instances; no stale success response or unauthorized side effect; replay/idempotency behavior is explicit.
- Existing session-token revocation is reused, not duplicated. Mobile cache eviction, deep-link UX, and actual WebSocket transport/device behavior remain outside this backend claim and must be marked untested unless separately implemented and evidenced.
- No Product/UX or Project Lead-owned requirements/governance files, no POC-PERF-01 mobile files, no production services, no real customer data, no live payments, and no merge to main.
- Claimed 2026-12-07T08:20Z.


### POC-TASK10-AUDIT-01 claim — 2026-12-07

- Owner: Architecture / Security / Compliance POC owner.
- POC branch and starting HEAD: `poc/phase0-technical-validation` @ `b95fcae48afcb2e3c8d9e744ed0a7ec12949f931`.
- Scope: extend the existing TASK-10 PostgreSQL inventory contention harness to assert durable reservation audit state for the single winner, duplicate replay and failed/rolled-back attempts. No second inventory engine.
- Acceptance: preserve the approved TASK-10 concurrency, idempotency and rollback checks; persist audit evidence transactionally with reservation; exactly one audit record for the winner; no audit record for unavailable/rolled-back attempt or duplicate replay; verify audit/inventory/reservation consistency in PostgreSQL CI. Synthetic local disposable database only.
- Files: `experiments/poc/backend/test/postgres-integration.mjs` and narrowly scoped TASK-10 evidence in `experiments/poc/evidence/`; coordinate workflow changes only if strictly required.
- No Product/UX or Project Lead-owned requirements/governance files, no POC-PERF-01 mobile files, no production services, no real customer data, no live payments, and no merge to main.
- Claimed 2026-12-07T09:18+01:00.

### POC-TASK10-AUDIT-01 completion record — 2026-12-07

- Implementation/test commit: `929a3bf8e2a1fdf615349ea2ce375748a0bfc7b2` on `poc/phase0-technical-validation`.
- Changed file: `experiments/poc/backend/test/postgres-integration.mjs`.
- Added a reservation-audit table to the disposable integration schema and insert audit rows in the same transaction as inventory decrement/reservation commit.
- Regression checks verify one audit row for the sole successful winner, no additional audit row on same-key replay, no audit row for unavailable stock/rolled-back reservation, and audit/reservation join consistency.
- Run #186 (`47780573082`) executed the exact implementation commit and its PostgreSQL transactional/idempotency integration step passed. The overall run failed later in Flutter widget tests, unrelated to this backend change.
- No new inventory engine, checkout, payment, production data or production services were introduced.


### POC-TASK11-SECURITY-01 startup declaration — 2026-12-07

- Workstream: Architecture / Security / Compliance — Phase 0 POC.
- Repository: greyhoundshop073-coder/FYNX-2.0; implementation branch poc/phase0-technical-validation.
- Current implementation HEAD at re-entry: c35333e9c9b82c9b4da46a225c915db057b4db95.
- Governing documents read in full: AGENTS.md, FYNX_READ_FIRST.md, docs/FYNX_MULTI_CHAT_COLLABORATION_RULES.md, docs/FYNX_ENGINEERING_AND_DELIVERY_RULES.md, docs/FYNX_PROFESSIONAL_ENGINEERING_STANDARD.md, docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md, docs/FYNX_SECURITY_PRIVACY_AI_RULES.md, docs/FYNX_2.0_MASTER_SPECIFICATION.md, docs/FYNX_DECISION_LOG.md, docs/FYNX_ROADMAP.md, docs/FYNX_UI_NAVIGATION_INTERACTION_RULES.md, docs/FYNX_FEATURE_REGISTER.md, docs/FYNX_ARCHITECTURE_DECISIONS.md, docs/FYNX_OLD_REPOSITORY_AUDIT.md, docs/FYNX_OLD_RULES_ADOPTION_REGISTER.md.
- Task-specific documents read: approved TASK-11 in docs/research/FYNX_PRODUCT_UX_PHASE0_POC_USER_TASK_SCRIPT.md including approval record; docs/research/FYNX_PHASE0_POC_AUTHORIZATION.md; experiments/poc/README.md; experiments/poc/backend/README.md; current POC_RUN_LOG.md; docs/dashboard/FYNX_VISUAL_DASHBOARD_HANDOFF.md.
- Applicable decisions: DEC-025 isolated synthetic POC only; DEC-026 engineering baseline; DEC-027/028 mandatory read gate; Project Lead-approved PUX-P0-04 TASK-01–TASK-12 baseline.
- Owned scope: backend private-resource grant authorization/revocation and regression tests only. No POC-PERF-01 files, Product/UX acceptance, canonical Project Lead documents or dashboard manifest.
- Dependencies: existing hashed synthetic sessions and PostgreSQL service; owner/grantee relationship fixtures.
- Acceptance: owner can revoke a previously granted view; subsequent HTTP and explicit realtime-authorization checks reject access; unrelated users/resources remain isolated; database revocation persists across service instances; no unauthorized side effect; replay is safe. Actual socket teardown and mobile cache/deep-link UX remain explicitly untested.
- Conflicts/blockers at opening: POC-PERF-01 owns Flutter feed files; its owner has added the missing ValueKey import in commit c35333e9c9b82c9b4da46a225c915db057b4db95. Exact-head CI run #186 (47780573082) is in progress; no pass claimed yet.
- Confirmation: current FYNX governing and task-specific documents have been read and will be followed.


### POC-PERF-01 Flutter CI defect remediation — delegated takeover — 2026-12-07T09:00Z

- Direction: Project Lead/user explicitly instructed the coordinating chat to fix discovered defects rather than merely report them and wait for another chat.
- Existing POC-PERF-01 ownership remains with Project Lead / POC coordination; this is a delegated continuation of that same workstream, not a second implementation.
- Scope: diagnose and repair the two failing Flutter Feed Performance Lab widget tests on `poc/phase0-technical-validation`; preserve the 300-entry lazy-build and 200% text-scale acceptance assertions; do not weaken tests or alter Expo/backend behavior.
- Starting branch HEAD: `881bfc6743e3f3de03d25eb3f3f96e5af09d5119`. Observed failing run #191 (`47782636310`): Flutter analyze PASS; 3 widget tests PASS, 2 FAIL because the bundled feed fixture FutureBuilder never reached data state in the test harness, leaving the indeterminate progress indicator active.
- Files permitted for this remediation: `experiments/poc/mobile/flutter/lib/feed_performance_lab.dart`, `experiments/poc/mobile/flutter/lib/main.dart`, `experiments/poc/mobile/flutter/test/widget_test.dart`.
- Acceptance: deterministically load and inject the canonical checked-in 300-entry fixture for widget tests while retaining a production/default asset-loading path; verify the asset path itself; verify lazy construction and FEED-0300 scroll; verify 200% text scale without waiting on an infinite animation; Flutter analyze and full Flutter tests pass; then full POC CI passes on the exact pushed commit.
- Coordination notice: remediation is being applied by the delegated POC coordination chat under the Project Lead's explicit instruction; no other POC-PERF-01 implementation or fixture is being replaced.


### POC-PERF-01 Flutter CI remediation progress — 2026-12-07T09:04Z

- Delegated remediation commits on `poc/phase0-technical-validation`: fixture-loader injection `7918323a9815da8896d0fdffd221f1b91430773a`; app route injection `7209a7ea0ade65ea1d78e11b70384430b814c6db`; deterministic asset-loading test `b40942e64c7e01e5e4d65187573054228e00342c`; removal of fixed test delays `bedc67c6a21293426e46135f301813de54e7bddc`; responsive 200% feed geometry `c5d773d4e2dd2efb2b67292e807e6d0401254e39`; explicit responsive-height assertion `27042153e3ef75686374c62907b7f303a53f530b`.
- Root cause 1: the Flutter widget-test fake-async zone did not complete the asset-backed fixture FutureBuilder; tests now load and validate the actual bundled 300-entry asset through `tester.runAsync` and inject that completed fixture future into the screen. The app retains its normal bundled-asset loader by default.
- Root cause 2: the fixed 232dp list extent and 220dp card could not contain 200%-scaled text. The feed now keeps 232dp geometry at normal scale and expands to 280dp with lazy variable-height rows at 200% scale; the test asserts the expanded geometry and no rendering exception.
- Flutter job in POC run #197 (`47785982848`), exact code head `c5d773d4e2dd2efb2b67292e807e6d0401254e39`: `flutter analyze` PASS and all five widget tests PASS. This is partial Flutter evidence only; full workflow was still running and the later explicit geometry assertion/docs were not yet included in this run.
- Added a Phase 0 Actions run name in workflow commit `90dfc0b7c26bbda4f0dbf9752f5ce7507adf8e5f`; confirmed visible on runs #197–#200.
- Added `experiments/poc/evidence/TOOLCHAIN_COMPATIBILITY_ASSESSMENT_2026-12-07.md` and refreshed `experiments/poc/README.md`. Latest stable candidate matrix identified; upgrade intentionally not applied pending minimum Android/iOS baseline confirmation and missing committed lockfiles.
- Latest integrated exact-head validation at `f1ed05d816e039925c8ae924a294d0d85cff6bbb`, POC run #200 (`47786151553`), is still IN_PROGRESS. Do not mark the overall task green until all jobs complete successfully on that exact head.


### POC-PERF-01 Flutter CI defect remediation — completion record — 2026-12-07

- Delegated remediation subtask is **DONE**. The parent POC-PERF-01 claim remains **CLAIMED / IN PROGRESS** because current-stable SDK upgrade, committed lockfiles, native builds and physical-device profiling remain open.
- Final integrated implementation/evidence head: `f1ed05d816e039925c8ae924a294d0d85cff6bbb` on `poc/phase0-technical-validation`.
- Exact full POC workflow run #200 (`47786151553`) completed SUCCESS on that exact head: backend PASS, Expo PASS, PostgreSQL/Redis PASS, Flutter PASS.
- Flutter evidence: `flutter analyze` no issues; all five widget tests passed. The two formerly failing POC-PERF-01 tests now verify the canonical 300-entry lazy feed/scroll and responsive 200% text-scale layout.
- Root causes corrected: fake-async asset loading prevented FutureBuilder completion in widget tests; fixed card geometry caused a 27px RenderFlex overflow at 200% text scale. Tests now load the real fixture through `tester.runAsync` and inject the completed future; production retains its normal rootBundle loader. Cards grow from 232dp to 280dp at 200% text scale and remain lazy.
- Additional scope completed: workflow run-name now identifies Phase 0, and toolchain assessment plus POC README and performance evidence were refreshed. Final evidence commits after run #200 are `9fa21fa251edfe2d586d4d42cf596c1a207c0679` (POC run log) and `c336bfd876f65a7bab1cdfa214465a78ac63b963` (scroll validation update); their exact-head CI runs must complete before reporting those later documentation commits as validated.
- Toolchain upgrade is **NOT DONE**: current latest stable candidates are recorded, but Expo SDK 58 platform requirements need the minimum Android/iOS policy confirmed. No npm package-lock or Flutter pubspec.lock is committed yet.
- Native Android/iOS builds, physical-device frame/jank/memory/thermal traces, media decode/transfer profiling and screenshot comparison remain UNTESTED/BLOCKED. No framework selection or production performance claim is made.


### POC-PERF-01 dependency reproducibility remediation — implementation complete, CI verification pending — 2026-12-07

- Closed the previously recorded missing-lockfile gap by committing actual CI-resolved dependency lockfiles:
  - Backend npm: `experiments/poc/backend/package-lock.json` — `9a79d81421b7e7bee91fae9aa1083ac46545fa81`.
  - Expo npm: `experiments/poc/mobile/expo/package-lock.json` — `23a5ae611aa25ac7a8fc2274a8b7a01947972c5b`.
  - Flutter: `experiments/poc/mobile/flutter/pubspec.lock` — `bc629504f112ff3a7b64d21ddbd53cd9f84a9643`.
- Updated CI to use `npm ci` in backend, Expo and PostgreSQL/Redis jobs and `flutter pub get --enforce-lockfile` for Flutter. Workflow commit: `f200915ad8015e339cd4a2f3c2a27929b0607583`.
- Updated POC README, toolchain assessment and run log to reflect committed lockfiles and enforcement.
- Latest integrated branch head after these changes: `6bb0eaff16b53073ae2f6785acfdb85d75078663`; its exact-head POC CI must pass before the lockfile remediation is marked validated.
- Current-stable SDK upgrade remains not applied pending minimum Android/iOS platform policy confirmation. Native device profiling remains untested.


### POC-PERF-01 remediation and reproducibility — final exact-head verification — 2026-12-07

- Latest technical branch head: `6bb0eaff16b53073ae2f6785acfdb85d75078663`.
- Exact integrated POC workflow run #210 (`47787356203`) completed **SUCCESS** on that exact head. Backend PASS; Expo PASS; PostgreSQL/Redis PASS; Flutter PASS.
- The previously failing Flutter fixture/lazy-feed and 200% text-scale tests pass. Flutter analyzer reports no issues; all five widget tests pass.
- Dependency lockfiles are now committed and enforced. Run #207 (`47787281503`) passed all four jobs on `f200915ad8015e339cd4a2f3c2a27929b0607583`; logs confirm `npm ci` in all npm jobs and `flutter pub get --enforce-lockfile` in Flutter. Run #210 independently revalidated the latest docs-integrated exact head.
- The workflow now has an identifiable Phase 0 run name. POC run log, performance validation, README and toolchain assessment record the fix and remaining gates.
- **Delegated Flutter defect remediation: DONE. Dependency reproducibility remediation: DONE and CI-VERIFIED.**
- Parent POC-PERF-01 remains **IN PROGRESS**: current-stable SDK upgrade awaits minimum Android/iOS policy confirmation; native Android/iOS builds, physical-device profiler traces, real media decode/transfer profiling and screenshot comparison remain UNTESTED/BLOCKED. No framework recommendation or production performance claim is made.

### POC-TASK11-SECURITY-01 implementation progress — 2026-12-07

FYNX PHASE 0 | FYNX-P0-005 / POC-TASK11-SECURITY-01 | IN_PROGRESS

- Implemented owner-controlled synthetic private-resource VIEW grants and durable revocation under `experiments/poc/backend/src/`.
- Added PostgreSQL grant rows, transactionally updated revocation state, idempotency/audit records and owner authorization.
- Added explicit protected-subscription authorization re-check. This is not a WebSocket server or active socket-termination implementation.
- Added HTTP integration tests for grant access, owner-only revocation, subsequent HTTP/subscription denial, user/resource isolation, replay/conflicting-key behavior, restart durability, in-flight read/revoke locking, session revocation, malformed keys and concurrent same-key revocation retries.
- Implementation commit: `cf1576a7b91901b907cdab28fe1bb6616e548aab`.
- Additional concurrent-idempotency regression test commit: `598103148d382afe3f6d2af80e453523fee29382`.
- Changed files are limited to `experiments/poc/backend/src/private-resource-access.service.ts`, `private-resource-access.controller.ts`, `app.module.ts`, `package.json`, and `test/private-resource-access.api.integration.spec.ts`.
- Exact-head workflow run #241: https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47795273720; tested SHA `598103148d382afe3f6d2af80e453523fee29382`; currently QUEUED. No CI pass is claimed.
- PR #4 current head was verified as `598103148d382afe3f6d2af80e453523fee29382`, open and draft.
- Remaining: inspect every exact-head CI job and fix any backend-owned failure. Actual WebSocket connection/termination and mobile cache/deep-link/cached-re-entry/device acceptance remain UNTESTED and outside this backend-only claim.


### FYNX PHASE 0 | FYNX-P0-006 / POC-PERF-01 | CURRENT STATUS CORRECTION — 2026-12-07T10:57Z

This append-only update supersedes earlier statements that dependency lockfiles and native compilation were still open:

- Backend, Expo and Flutter dependency lockfiles are committed and CI-enforced (npm ci; flutter pub get --enforce-lockfile).
- PR #4 exact implementation head 598103148d382afe3f6d2af80e453523fee29382 passed POC run #241: https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47795273720.
- All six jobs passed: backend, Expo, Flutter, PostgreSQL/Redis, native Android release builds (Expo + Flutter), and native iOS simulator builds (Expo + Flutter).
- Native build evidence is CI compilation only. It does not establish installation, launch, rendering, performance or accessibility on a physical device.
- Parent POC-PERF-01 remains IN_PROGRESS. Outstanding: minimum Android/iOS OS policy decision and controlled current-stable SDK upgrade; install/launch and profile on the agreed OPPO A5 CPH2727 6GB reference device; actual OS/build/dp/density/font-scale/navigation-mode capture; frame/jank/memory/thermal traces; real media decode/transfer profiling; genuine screen captures and visual comparison; equivalent API-backed user journeys.
- No Expo/Flutter framework decision or production performance claim is authorized by this CI result.

### FYNX PHASE 0 | FYNX-P0-005 / POC-TASK11-SECURITY-01 | BACKEND SLICE VERIFIED — 2026-12-07T10:57Z

This append-only update supersedes the earlier QUEUED status:

- Implementation and concurrent same-idempotency-key regression test are on poc/phase0-technical-validation at 598103148d382afe3f6d2af80e453523fee29382.
- Exact-head POC run #241 completed SUCCESS: https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47795273720. All six workflow jobs passed, including backend and PostgreSQL/Redis integration.
- Backend slice status: DONE / CI-VERIFIED. It covers owner-only grant revocation, persistent revocation/audit, idempotent and concurrent replay, HTTP/subscription authorization re-check and cross-user/resource isolation.
- Full TASK-11 remains IN_PROGRESS because actual WebSocket handshake/active socket termination, mobile cache eviction, deep-link/cached re-entry and device-level behavior are not implemented or verified by this backend slice.


### FYNX PHASE 0 | FYNX-P0-008 | RED-CHECK REVIEW OF OWN CORRECTIONS — 2026-12-07T11:07Z

- Readiness correction verified at blob 2cb5235dba1ad0b663f1a61c61270b9e7685891e: section 4 now has one approved TASK-01–TASK-12 UX acceptance source; no second user-task suite remains. Architecture's technical instrumentation and backend-only tests are explicitly separated.
- Dashboard HTML correction verified at blob 2b25066a931b3a25738f84d6b4d21d5a28c7afdb: Phase 0–12 are present, old run #166 claim removed, preview labelled illustrative. Manifest JSON parsed successfully, but its 10:57 snapshot was stale about run #242; corrected in the current dashboard update.
- Exact implementation SHA 598103148d382afe3f6d2af80e453523fee29382 passed run #241 (47795273720), all six jobs.
- Later docs-only SHA e77e310b93b1b32dd03caeb191ca8ea6347a4f24 failed run #242 (47805030274); dashboard HTML SHA 09b54b40999a1a0511d7d602ea98e107fd4cba1c failed run #243 (47805459028); reconciliation SHA eccd9dc3ecbc6d168deea7abb3a1f57952496c1c failed governance run #130 (47805090065).
- Inspected job records: zero steps executed; initial job records show runner_id=0 / empty runner name; log downloads return 404 BlobNotFound. Re-ran failed jobs twice; new attempts again failed before any step and expose no logs.
- Correct classification is CI EXECUTION BLOCKED / SOURCE UNVERIFIED, not green and not a diagnosed source regression. GitHub status page at review time reports Actions operational; no confirmed public incident matches these runs. Do not claim a confirmed outage. No speculative code/workflow edits are made because no workflow command ran and no failure trace exists. Preserve the run IDs for escalation.
- The dashboard manifest and HTML now record the latest status. POC_RUN_LOG.md records exact commit/run evidence. Keep PR #3 and #4 draft, and do not merge/advance Phase 0.


### FYNX PHASE 0 | FYNX-P0-008 | CI red-check and unnecessary matrix-trigger correction — 2026-12-07T11:10Z

- Reconciliation section 4 verified at blob 2cb5235dba1ad0b663f1a61c61270b9e7685891e: the approved Product/UX TASK-01–TASK-12 script is the only user-facing acceptance source; Architecture adds technical instrumentation and separate backend-only technical tasks.
- Dashboard HTML verified at blob 2b25066a931b3a25738f84d6b4d21d5a28c7afdb: Phase 0–12 listed, stale #166 result removed, preview marked illustrative. Dashboard JSON parses; it has been refreshed to record current CI block.
- Run #241 on implementation SHA 598103148d382afe3f6d2af80e453523fee29382 is SUCCESS (all six jobs).
- Later runs #242–#248: #242/#243 dashboard commits, #244–#246 follow-on dashboard/evidence commits, #247/#248 workflow filter commits. Failed jobs expose zero steps and no downloadable logs; #244–#246 also had iOS jobs queued at last inspection. The first attempt's raw job records show runner_id 0 and empty runner_name. Log downloads return 404 BlobNotFound. Failed-job reruns reproduced the same pre-step state.
- PR #3 governance run #130 also failed before steps with no logs.
- Classification: CI EXECUTION BLOCKED / VALIDATION UNVERIFIED. No source/test command ran on these attempts, so this is not a proven source regression. Official GitHub status page showed Actions operational and no matching active public incident; do not state a confirmed outage. No speculative source/test edits made.
- Cost correction: the broad POC `experiments/poc/**` path filters caused dashboard/evidence/README-only changes to launch the full native-build matrix. Workflow commits bb28aeb3cd8288bfab3a1527f0b138f26e0a2be1 and c1f0f0d52aeabfdf1e6d4d4b6a1f8d26569e88bf add ordered negative exclusions for `experiments/poc/dashboard/**`, `experiments/poc/evidence/**` and `experiments/poc/README.md` to both push and pull_request. Workflow-file changes remain included. GitHub docs confirm that negative path patterns after a positive pattern exclude those paths. The workflow commits' own runs #247/#248 failed before steps, so runner-backed validation of the filter is still open.
- Latest exact evidence and limitations are recorded in POC_RUN_LOG.md and dashboard manifest. Keep PR #3/#4 draft and Phase 0 active.


### FYNX PHASE 0 | FYNX-P0-008 | Path-filter behavior verification — 2026-12-07T11:12Z

The CI cost correction is partially verified with direct event evidence:

- After path-filter commits bb28aeb3cd8288bfab3a1527f0b138f26e0a2be1 and c1f0f0d52aeabfdf1e6d4d4b6a1f8d26569e88bf, three docs/evidence-only commits were pushed: manifest 12af0a230b8c9ed1fa87fa3697b16c06f1a92116, dashboard HTML b2799cfaf5094d8e86d776089d6f96e7a80b0564, and POC run log 8417ce338b00c9294c3ccd21a0e0589b045eb721.
- `fetch_commit_workflow_runs(event=push)` returned zero POC workflow runs for all three commits. This directly verifies that dashboard/evidence-only edits no longer launch the expensive native build matrix.
- Workflow-file commits bb28aeb3cd8288bfab3a1527f0b138f26e0a2be1 and c1f0f0d52aeabfdf1e6d4d4b6a1f8d26569e88bf still triggered runs #247/#248, so the workflow changes are not silently excluded.
- Therefore: docs-only path-exclusion behavior is VERIFIED; full runner-backed POC workflow execution remains BLOCKED because runs #247/#248 failed before steps and expose no logs. Keep these statuses separate.


### FYNX PHASE 0 | FYNX-P0-008 | GOVERNANCE READ AND LIVE POC STATUS RECONCILIATION — 2026-12-07T13:10Z

- Project Lead re-entry review completed against current `main` and the active workstream branches. Current governing baseline includes DEC-025 (isolated POC only), DEC-026 (Professional Engineering Standard), DEC-027/028 (mandatory read gate), and DEC-029 (approved Phase 0–12 lifecycle). Phase 0 remains the only active phase; roadmap approval is not Phase 0 exit or production authorization.
- Canonical documents are read from `main`. POC implementation/evidence is read from `poc/phase0-technical-validation`. Cross-workstream coordination documents are maintained on this PR branch. Do not treat the POC branch's older copies of canonical governance documents as authoritative.
- Current PR #4 metadata: open/draft, head `75cbf3eea5d332b79fad9c1f2bb6dd35ec76ecfa`. Latest code/test commit examined: `95a5f848ff2c2eed07c0e96ea65be3da5e6257ac`; the later PR head is evidence-log-only and is not itself covered by run #259.
- Exact code-head workflow run #259 / `47823813728`, attempt 2, was rechecked. Five jobs (PostgreSQL/Redis, backend, native Android, Flutter, Expo) completed as failures with no runner assignment, zero executed steps and no downloadable job logs; native iOS remained queued at the last poll. Rerun job IDs: `146653511297`, `146653511311`, `146653511348`, `146653511392`, `146653511565`; queued iOS job `146653510917`.
- Initial attempt of run #259 also failed before steps. The rerun therefore does not establish a code/test failure or a passing validation. Classification remains **CI RUNNER/JOB INITIALIZATION BLOCKED — SOURCE UNVERIFIED**. Do not call it green, do not attribute it to a confirmed GitHub outage, and do not change tests/workflow speculatively without a diagnostic trace.
- Historical run #241 passed all six jobs on `598103148d382afe3f6d2af80e453523fee29382`; that result is historical and does not validate the later session/outbox changes at `95a5f848...`.
- The backend outbox dispatcher source and PostgreSQL regression tests were inspected. Source review found the one-event claim, token-bound lease renewal/heartbeat, conditional acknowledgement and timer cleanup; PostgreSQL execution of the new cases remains unverified because CI did not execute. No speculative source change was made.
- PR #3 handoff comments posted: #7482908069 (Phase 0 workstream handoff) and #7482929500 (run #259 rerun job IDs and zero-step status). This append makes the repository ledger agree with those comments.
- Next: obtain an actual runner-backed execution or a concrete GitHub job-initialization diagnostic; then execute PostgreSQL-backed outbox regression tests and continue the assigned backend/security matrix. Keep PR #3 and #4 draft/unmerged and Phase 0 active.


 
### FYNX PHASE 0 | FYNX-P0-005 / FYNX-P0-008 | Backend security and exact-head CI update — 2026-12-07T13:23Z

- PR #4 implementation commit: `cf790cbdd7f98e100bd6d7f17fcc82910f350967`; follow-up test/documentation commit: `aa0add5f6edc7857dae312f5d05e389ff6c2edbb`; latest evidence-only POC run-log commit: `21e2f96fc33f3b322764d5720bf19e46f807e6f5`. Current PR #4 branch head is the latest evidence-only commit; CI #261 tested `aa0add5...`.
- Backend changes now include raw-body HMAC-SHA256 verification with constant-time comparison, a synthetic PostgreSQL webhook receipt/idempotency record, safe-integer/BigInt ledger-helper validation, and PostgreSQL BIGINT marketplace price serialization as decimal strings. New tests cover invalid signatures, duplicate/conflicting webhook replays, malformed events and unsafe amounts; marketplace regression covers a price above `Number.MAX_SAFE_INTEGER`.
- Run #260 (`47829529193`, code SHA `cf790cb...`) and run #261 (`47829668030`, code/test SHA `aa0add5...`) each created four normal jobs that failed before runner assignment. All four have `runner_id: 0`, empty runner name, zero steps and no downloadable logs. Native Android and iOS jobs were correctly skipped by the new manual workflow gates.
- Run #261 job IDs: PostgreSQL/Redis `146664935431`; Expo `146664935805`; backend `146664935925`; Flutter `146664936163`; skipped iOS `146664938248`; skipped Android `146664938322`.
- No new source/test command executed in either run. The new webhook, ledger and marketplace tests remain NOT RUN / SOURCE UNVERIFIED. Do not report the commit green.
- The previous run #259 iOS queued job ended cancelled. Native build jobs are now manual milestone checks; this reduces unnecessary macOS/Android hosted compute for backend-only changes.
- The available repository connection does not expose the account Actions billing/usage page or the failure annotation text. Account usage/billing or another account/repository-level runner restriction remains a high-priority hypothesis, not a confirmed cause. No repeated rerun is recommended until that is diagnosed.
- Scope remains DEC-025 isolated synthetic POC. No production services, credentials, real customer data, live payment provider, paid cloud resource or deployment changed.

**Backend POC acceptance crosswalk — current evidence, not Phase 0 completion**

Implemented technical slices:
- Session fixtures, session revocation, transaction-scoped authorization and private-resource grant checks.
- Durable messaging HTTP API, membership enforcement, idempotency and transactional outbox.
- Server-authoritative acting identity/shop-role API.
- Read-only marketplace catalogue and product-context chat checks.
- PostgreSQL double-entry ledger database invariant test harness (not a complete ledger service).
- Synthetic signed webhook receipt and event-ID idempotency (not a payment adapter or settlement engine).

Still absent or not proven:
- Full profile API/persistence and all approved profile journeys.
- Real media upload authorization, object storage lifecycle, moderation and recovery.
- Notification delivery transport/provider, scheduling and end-to-end retry/deduplication.
- Order lifecycle/state machine, payment adapter, settlement/refund integration and actual ledger posting.
- WebSocket authentication/teardown, live realtime delivery, E2EE, offline queue and full reconnect behavior.
- AI tool/capability registry and server-side consequential-action workflow beyond the pure invariant helper.
- Versioned migration/rollback and expand-contract evidence; backup/restore, disaster recovery and multi-instance failover.
- Structured correlated observability, alerting, load/soak testing and a complete threat-model-to-test trace.
- Complete API-backed Expo/Flutter TASK-01–TASK-12 journeys, native build evidence on a manually requested milestone run, and physical-device validation.

The approved Product/UX TASK-01–TASK-12 script remains the only user-facing acceptance baseline. Architecture/Backend may add technical test IDs and instrumentation, but must not invent or replace UX acceptance. Phase 0 remains active and the POC is not production-ready.


 
### FYNX PHASE 0 | FYNX-P0-008 | GitHub runner-usage diagnostic and governance audit handoff — 2026-12-07T13:24Z

- New draft PR #8: `project-lead/phase0-governance-audit-reconciliation` → `main`, head `937a3b895914293d796051eecf5d57fc5ed987cc`. It appends the DEC-029 approval correction to the phased-delivery audit without rewriting its historical proposal. PR #8 is open/draft/unmerged.
- Current POC source/test SHA remains `aa0add5f6edc7857dae312f5d05e389ff6c2edbb`; latest evidence-only POC branch head is `21e2f96fc33f3b322764d5720bf19e46f807e6f5`.
- Runs #260 and #261 show four standard jobs each failing in 1–2 seconds with `runner_id: 0`, no runner name, zero steps and no logs. Native jobs were skipped by the manual gates. This is a pre-run failure, not an application test failure.
- The repository is private. GitHub's current billing documentation states that standard GitHub-hosted runners for private repositories draw from the account's included compute usage; after the included amount is consumed, usage is blocked if no valid payment method is configured. GitHub's current published baseline rates are $0.006/minute for standard Linux 2-core and $0.062/minute for standard macOS. Sources: https://docs.github.com/en/billing/concepts/product-billing/github-actions and https://docs.github.com/en/billing/reference/actions-runner-pricing
- The available GitHub connector cannot read the account's Billing & Licensing usage page or the check-run annotation body. Therefore quota exhaustion is plausible but NOT CONFIRMED; account/repository policy restrictions remain other possibilities. GitHub Status showed Actions operational for 2026-12-07; no public incident is asserted.
- Required owner-side diagnostic: GitHub profile → Settings → Billing & Licensing → Usage → GitHub Actions. Check included compute remaining, any usage cap/budget, payment-method block, and billing-cycle reset date. Do not add a payment method or incur charges just to force a runner; first inspect current usage. If quota is exhausted, wait for reset or agree a no-cost self-hosted-runner approach. Keep the repository private.
- Native Android/iOS jobs are now manual milestone checks; standard backend/mobile tests remain triggered on code changes. This reduces unnecessary native compute but cannot fix a depleted account allowance by itself.
- Dashboard handoff comment #7483378268 asks the Dashboard owner to update only the backend entry and not carry the old run #241 green state forward. No UI changed in this batch; no screenshot is claimed.


 
### FYNX PHASE 0 | FYNX-P0-008 | Read-first link validation and audit PR update — 2026-12-07T13:25Z

- PR #8 remains draft/open/unmerged. It now contains the DEC-029 phased-audit status addendum and the root `FYNX_READ_FIRST.md` relative-link correction. Latest PR #8 head: `4918a5c8758671139c19bb82e521917090720846`.
- A repository-tree link check on the PR #8 head verified that all 10 relative Markdown targets in `FYNX_READ_FIRST.md` resolve (`AGENTS.md` and the nine `docs/FYNX_*.md` governance files); no missing targets remain in that file.
- PR #8 changes are governance/documentation only; no production or POC code changed in that PR.

 
### FYNX PHASE 0 | FYNX-P0-008 | Approved task coverage map — 2026-12-07T13:26Z


 
## Approved POC task coverage map — TASK-01–TASK-12

The shared user-task script is the exact approved baseline on Product/UX PR #1 and is also copied into the POC branch. PR #1 remains draft/open; approval of the task script does not approve the broader route/journey proposal. The script is not yet on `main`; canonical adoption is a separate Project Lead decision. PR #1 handoff comment: #7483465342.

| Task | Approved user task | Current POC evidence | Status |
|---|---|---|---|
| TASK-01 | Sign in and recover session | Synthetic bearer-session fixtures, session lookup/revocation; no real sign-in, recovery or identity provider flow | PARTIAL |
| TASK-02 | Navigate Home to profile and return | No complete API-backed navigation journey or verified route-state evidence | NOT VERIFIED |
| TASK-03 | Open and edit own profile | No profile persistence/API slice found in POC backend | NOT IMPLEMENTED |
| TASK-04 | Select media, preview and recover upload | No media upload authorization, storage lifecycle or recovery API found | NOT IMPLEMENTED |
| TASK-05 | Create and publish a social post | No social-post/feed API slice found | NOT IMPLEMENTED |
| TASK-06 | One-to-one message, reconnect and deduplicate | Authenticated HTTP messaging, membership checks, idempotency and transactional outbox; no live WebSocket reconnect/offline delivery proof | PARTIAL |
| TASK-07 | Deep link to a notification target | No notification delivery/deep-link routing implementation found | NOT IMPLEMENTED |
| TASK-08 | Switch personal/business acting identity | Server-authoritative personal/shop identity selection and role checks; complete mobile journey not verified | PARTIAL |
| TASK-09 | Marketplace product detail and contextual chat | Catalogue search/detail and product-context conversation authorization; no listing write, checkout or order/payment workflow | PARTIAL |
| TASK-10 | Atomic inventory reservation under contention | PostgreSQL reservation/invariant test harness; no order lifecycle API or complete inventory workflow | PARTIAL |
| TASK-11 | Permission denial and revoked access | Session revocation and private-resource authorization/revocation tests; not a complete cross-resource end-to-end proof | PARTIAL |
| TASK-12 | Large text, accessibility and responsive navigation | No complete device/resolution/accessibility evidence for the approved journey | NOT VERIFIED |

This map is a code-and-document inspection result, not a passing test report. Runs #260 and #261 executed zero application steps, so the new/changed tests are still NOT RUN. Product/UX retains ownership of the user-facing acceptance criteria; Architecture/Backend may add technical assertions but must not rewrite the task script.


 
### FYNX PHASE 0 | FYNX-P0-005 | Independent foundation readiness verdict — 2026-12-07T13:28Z


 
## Independent foundation-readiness assessment — 2026-12-07T13:28Z

**Verdict: NOT READY FOR PRODUCTION / NOT YET PROVEN TO CARRY THE COMPLETE FYNX PRODUCT.** The modular-monolith direction and several backend patterns are promising, but the current POC proves only selected technical slices. This is a Phase 0 finding, not a rejection of the project.

### Positive engineering evidence observed

- Session tokens are stored/compared through hashes in the persistent path; session revocation and transaction-scoped authentication have dedicated tests.
- Private-resource access checks bind session identity, resource ownership and viewer grants; revocation is audited and transactionally guarded.
- Messaging verifies conversation membership, supports idempotency and writes message/outbox data transactionally.
- The outbox dispatcher uses row claiming/locking, lease tokens, heartbeat renewal and conditional acknowledgement; PostgreSQL integration cases exist but have not run on the latest code.
- Acting identity is derived from authenticated session identity and shop membership rather than trusting a client-selected role alone.
- Marketplace product-context chat checks membership and seller-shop context.
- The POC now contains a raw-body HMAC-SHA256 webhook receipt, durable event-ID idempotency, safe-integer ledger helper and BIGINT-safe price serialization; these additions are committed but not yet executed by CI.

### High-priority gaps and risks

1. **Acceptance coverage:** the TASK-01–TASK-12 map in Section 15 shows only partial coverage of several tasks and no POC implementation for profile editing, media upload, social publishing or notification deep links. Full mobile journeys and device/accessibility acceptance are not established.
2. **Commerce and money:** the webhook is only a synthetic receipt; it does not implement a payment adapter, order state machine, settlement, refunds, reconciliation or actual ledger posting. The ledger database test harness is not a wallet/ledger service.
3. **Realtime and safety:** messaging is an authenticated HTTP/API plus outbox slice; there is no verified WebSocket lifecycle, offline/reconnect behavior, E2EE or complete notification delivery path. AI consequential-action enforcement is represented by a pure helper, not a full server-side tool/capability registry.
4. **Queue operations:** retry/lease behavior is promising, but poison-event/dead-letter policy, retention, operator replay, alerting and idempotent side-effect behavior under worker crash/database outage are not fully demonstrated. `last_error` and worker stack output need production-grade redaction.
5. **Database/operations:** POC schema is created through service-startup DDL and standalone SQL, not a versioned expand/contract migration system. Backup/restore, point-in-time recovery, disaster recovery, multi-instance failover, connection/TLS policy and least-privilege database roles are not proven.
6. **API security/observability:** no central authorization guard or consistent DTO validation layer is established across the POC; rate limiting, security headers/CORS policy, correlation IDs, structured redacted logs, metrics and alerting are not evidenced.
7. **Marketplace currency correctness:** variant prices are stored as BIGINT, now serialized safely as strings, but price sorting across listings with different currencies is not defined and there is no currency filter/one-currency-per-listing constraint. Keep multi-currency sorting out of acceptance until a currency contract is agreed.
8. **Verification blocker:** runs #260 and #261 failed before runner assignment with zero steps. Source correctness, TypeScript build, PostgreSQL integration and mobile builds therefore remain unverified at the current SHA.

### Readiness decision

- **Architecture direction:** promising; keep modular-monolith and technology choices provisional until the full product journey, data boundaries and workload assumptions are approved.
- **POC readiness:** incomplete; the current POC is not a complete demonstration of TASK-01–TASK-12.
- **Production readiness:** not established; no production implementation or deployment is authorized.
- **Phase gate:** Phase 0 remains ACTIVE. Do not exit Phase 0 until the approved task matrix is covered, exact-head tests execute, threat model and data/vendor compliance are evidenced, device/performance/restore checks are complete, and open decisions are formally recorded.

### Ordered next engineering work

1. Diagnose GitHub runner/account usage without repeated costly reruns; obtain one inspectable runner-backed run.
2. Complete the missing API-backed task slices in priority order: profile, media, social publishing, notification deep links, then full messaging reconnect/realtime and marketplace/order/payment journeys.
3. Define the order/payment/ledger transaction contract, idempotency, settlement/refund and reconciliation before any live-provider work.
4. Close outbox poison-event, dead-letter, retention, replay and operational alerting behavior.
5. Introduce versioned migrations, least-privilege DB roles, TLS/connection policy and tested backup/restore.
6. Add consistent request validation, authorization, rate limiting, redacted structured observability and security/dependency scanning.
7. Complete physical-device, accessibility, large-text, performance/load/soak and recovery evidence.

Scope: static review of the isolated POC and governing documents; not a penetration test, independent legal opinion or production certification. No test pass is claimed.


## Append-only task ownership update — 2026-12-07T16:40Z

### POC-TASK03-PROFILE-API-02 — CLAIMED (user-authorized reassignment)

- **Owner:** This ChatGPT chat, acting as the TASK-03 Profile API executor under direct user reassignment. This is a new ownership record; it does not revive the withdrawn claim POC-TASK03-PROFILE-API-01 or transfer any Architecture chat's other P0-003/P0-005/P0-007 work.
- **Authorization:** The user explicitly instructed this chat to take over TASK-03 Profile API and profile persistence from the prior investigation handoff on 2026-12-07. The Project Lead's PR #3 comment #7489003838 had withdrawn the previous executor's self-assigned claim; this new record reflects the user's later direct reassignment.
- **Branch / starting HEAD:** poc/phase0-technical-validation @ e41ed333c8dc199df400d17eb7429180697cc553 (PR #4 exact head verified before takeover).
- **Scope:** DEC-025 synthetic POC backend implementation of the approved TASK-03 own-profile journey: authenticated profile read/update, server-derived subject identity, strict owner-only mutation, field-specific bio validation, PostgreSQL persistence, authoritative read-back, safe failure behavior, and focused HTTP/PostgreSQL regression tests.
- **Candidate files (reconfirm before edits):** experiments/poc/backend/src/profile.controller.ts, profile.service.ts, app.module.ts (registration only), profile-specific integration/unit tests under experiments/poc/backend/test/, and a narrowly scoped TASK-03 evidence entry. No other workstream-owned files.
- **Explicit exclusions:** Product/UX user-task wording or screen definitions; mobile UI/task-lab and POC-PERF-01 files; profile photo/cover/media, public privacy controls, follows/counts; production architecture or production services; canonical master specification, shared design/navigation docs, dashboard, and unrelated Architecture/security/data-integrity work.
- **Acceptance:** USER-A can read and update only USER-A's synthetic bio; USER-B cannot read or modify USER-A's private profile record; identity comes only from the bearer session (no client owner ID); invalid and oversized bio input returns a stable field-specific error; success is returned only after transaction commit and server read-back; a failed database operation returns a safe error and preserves the client's input by not claiming success; expired/revoked/missing sessions are rejected; SQL/HTML payloads are handled as inert text without SQL injection or unsafe rendering assumptions; concurrent updates have deterministic database semantics and tests; typecheck and focused tests are executed where the runtime permits.
- **Dependencies:** Existing SessionService.authenticateInTransaction, PostgresPoolService, established NestJS controller/service patterns and the approved TASK-03 script. Synthetic fixture users only; DEC-025 remains the governing boundary.
- **Verification rule:** Existing Actions runner admission failures remain NOT RUN / UNVERIFIED. No test may be reported as passing unless the relevant command actually executes and its result is inspectable. No merge or deployment.
- **Claimed:** 2026-12-07T16:40Z. Status: CLAIMED / implementation not yet started; investigation and design handoff inherited from the prior chat.

### POC-TASK03-PROFILE-API-02 — scope addendum — 2026-12-07T16:46Z

- Added CI wiring to the task scope after inspecting the current POC workflow: `.github/workflows/fynx-poc-validation.yml` must explicitly execute `test/profile.api.integration.spec.ts`. The workflow currently runs individual PostgreSQL-backed Jest suites and does not run all `*.spec.ts` tests automatically; without this step, the new TASK-03 suite would be silently omitted.
- The task branch also owns the new isolated evidence note `experiments/poc/evidence/TASK03_PROFILE_API.md`. No change is made to the shared TASK-01–TASK-12 user script or the Architecture chat's webhook/integrity test files.
- This is a narrowly scoped CI/evidence extension required to make the TASK-03 test discoverable and auditable; it does not alter other workstream acceptance or POC workflow behavior.

### POC-TASK03-PROFILE-API-02 — implementation handoff — 2026-12-07T16:54Z

- **Status:** IN PROGRESS / YELLOW — backend files and regression suite added; no test execution or typecheck pass claimed.
- **Task branch / exact HEAD:** `poc/task03-profile-api` @ `3bef8cabb2845c313eb26bc721489029c7a703d8`.
- **Draft integration PR:** https://github.com/greyhoundshop073-coder/FYNX-2.0/pull/9 — base `poc/phase0-technical-validation` at `8517ac149d65bf0a9c4ea61f51da33b0f0ab0168`; PR is open, draft, unmerged. GitHub currently reports it mergeable; this is not a test result or authorization to merge.
- **Files:** `.github/workflows/fynx-poc-validation.yml`; `experiments/poc/backend/src/app.module.ts`; new `profile.controller.ts` and `profile.service.ts`; new `test/profile.api.integration.spec.ts`; new `evidence/TASK03_PROFILE_API.md`.
- **Tests added:** eight integration scenarios covering persistence/read-back, owner derivation and client ID rejection, malformed/oversized/NUL input, Unicode boundary, SQL/HTML-like text, expired/revoked/missing sessions, concurrent updates and simulated DB write failure. The workflow now invokes this test file in the PostgreSQL job.
- **Verification:** TypeScript typecheck NOT RUN; Jest/PostgreSQL suite NOT RUN; exact-head Actions NOT RUN. The existing runner-admission problem remains unresolved. No GREEN claim.
- **Remaining:** obtain an inspectable runner-backed or approved local disposable-PostgreSQL test run; review any failures and fix root causes; Project Lead review/acceptance. Mobile pending-save and failed-draft-retention behavior remains outside this backend PR and must be verified by the appropriate mobile/Product-UX owner.
- **Safety:** DEC-025 synthetic-only. No merge, production code, deployment, paid infrastructure, credentials, real customer data or live financial activity.


---

## FYNX PHASE 0 | FYNX-P0-008 / P0-001–P0-009 | Cross-workstream live reconciliation — 2026-12-08T11:03Z

**Coordinator:** Project Lead integration/acceptance work. This record supersedes prior status snapshots where they conflict with the exact evidence below; prior entries remain historical and are not deleted.

### A. Current source-of-truth and ownership

| Workstream | Owner / source branch | Current finding |
|---|---|---|
| P0-001 legacy requirements audit | Project Lead / canonical main docs | Old Repository Audit and Old Rules Adoption Register exist. Remaining work is feature-by-feature traceability into the existing Feature Register, not a new adoption document. |
| P0-002 Product/UX | Product/UX / workstream/product-ux-phase0-route-journeys @ 6eff20ea9e92c51111e66a828cb6b6f43c4441fb (PR #1) | Owns user intent, user-task wording, journeys, screen and navigation acceptance, visible states and accessibility outcomes. Approved TASK-01–12 script remains sole shared baseline. Broader routes/screens are draft. Product/UX has not yet acknowledged the posted architecture-dependency boundary clarification. |
| P0-003 Architecture/toolchain | Architecture/Security/Compliance / research/architecture-security-compliance-phase0 @ 9ef3088c268936917d1c489cafa056740cb73b9b (PR #2) | Owns technical architecture, toolchain, backend/API mechanisms, security/privacy analysis and technical instrumentation. Section 7 now maps to approved TASK-01–12 and no longer competes with UX acceptance. Decisions remain provisional unless in the canonical approved decision log. |
| P0-004 comparative mobile POC | Mobile/Architecture contributors / poc/phase0-technical-validation @ 8a1dbb49ab8e7bca947a3d4994945b57f5adf465 (PR #4) | Expo/Flutter CI and native builds pass on Run #289. The two clients are still local deterministic mock harnesses with no backend calls; they do not establish end-to-end parity or justify selecting a framework. |
| P0-005 backend/security/reliability | AppJet / poc/task05-backend-security-reliability @ a31392f8d7cd510e05e23b38dc78a4005484d019 | AppJet owns the backend implementation. Run #89 now passes both jobs on exact HEAD, including the Redis rate-limit suite and the TASK-03, TASK-04/05/07 server contract suites. This coordination assignment does not duplicate or reassign backend implementation. |
| P0-006 device/performance/accessibility | Mobile Native Verification / PR #14 branch project-lead/phase0-mobile-native-device-handoff @ b3196d6a97f6df203c499beed86c1dbe0f37596e | Native builds are green; physical-device task-by-task, profiler and OS accessibility evidence remains open. User-provided screenshot is launch-only evidence, without recorded device/OS/build telemetry or test-case results. |
| P0-007 compliance/platform/vendor | Architecture/Security/Compliance / PR #2 | Register and platform research exist. Legal determinations, DPO/DPIA applicability, jurisdiction/age policy, data retention, vendor approvals, app-store operational controls and payment/custody permission remain open. |
| P0-008 integration/coordination | Project Lead / this PR #3 branch | Owns cross-workstream ledger, evidence matrix, source-of-truth control and safe selective integration. No PR #4 wholesale merge or main change is made. |
| P0-009 exit review | Project Lead recommends; Project Owner decides | Current recommendation is HOLD. Only Project Owner may approve Phase 0 transition or closure. |

### B. Exact verified CI evidence

1. **POC/native build:** PR #4 branch poc/phase0-technical-validation @ 8a1dbb49ab8e7bca947a3d4994945b57f5adf465; Run [#289 / 48034477813](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48034477813) — SUCCESS, all six jobs. Android artifact [16155987563](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48034477813/artifacts/16155987563); iOS simulator artifact [16156832646](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48034477813/artifacts/16156832646). Flutter iOS simulator is Debug/no-codesign; Release mode is not used.
2. **AppJet backend:** poc/task05-backend-security-reliability @ a31392f8d7cd510e05e23b38dc78a4005484d019; Run [#89 / 48045244587](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48045244587) — SUCCESS; backend and postgres-redis jobs both completed successfully. The latter includes PostgreSQL transactional/idempotency, messaging/API, acting identity, Marketplace, outbox, sessions, Redis distributed rate limiting, TASK-03 profile, TASK-04/05/07 social contracts, webhook, ledger and queue reliability.
3. **Historical AppJet handoff checkpoint:** PR #12 Section 16's Run #87 / 48041891416 succeeded at older SHA ed8269f3d4cb6ffdbc6457eb2a3d0f08a09bc2dc. Run #89 is the newer exact-head evidence and supersedes its missing rate-limit-step limitation.
4. The POC and backend runs are on different branch heads. Do not use a green run on one branch to certify the other branch's source. No physical iOS-device result is present.

### C. Corrected stale claims and ownership conflicts

- Architecture ownership review: corrected. PR #2 acknowledged the Project Lead ownership instruction and changed its mobile section to consume the approved Product/UX TASK script. The old PR #3/ledger claim that this correction was still outstanding is superseded.
- Product/UX ownership review: still outstanding. The latest reviewed PR #1 comments contain no acknowledgment of the architecture-dependency boundary request. Do not block the UX author from continuing user-facing work, but mechanism statements must be labelled as Architecture dependencies.
- TASK-03 profile API: the earlier POC-TASK03-PROFILE-API-02 handoff correctly preserves its original source branch/PR #9. Its commits were integrated into AppJet's backend branch at merge commit 932341ff30932a8b2f89958c9101a652e4b1d8cb; the Run #89 TASK-03 PostgreSQL step passed. PR #9 remains open/draft and its tests/source provenance remain attributable. Do not merge a duplicate copy into another POC branch.
- Backend handoff duplication: AppJet has removed its duplicate docs/engineering/FYNX_PHASE0_APPJET_FINALISATION_HANDOFF.md. PR #12 on project-lead/phase0-appjet-finalization-handoff remains the sole canonical handoff.
- Backend workflow: AppJet reverted the unnecessary backend-branch trigger from shared fynx-poc-validation.yml, retained the additive TASK-03 profile test step, and added evidence-path triggering plus npm run test:rate-limit to its dedicated P0-005 workflow. Run #89 proves the revised workflow.
- PR #15: proposed Flutter simulator --release command is superseded and invalid for the simulator target. PR #4 Run #289 proves the corrected --debug --no-codesign path. Keep PR #15 unmerged; its branch can be closed by the PR owner after this supersession is acknowledged.
- PR #10 static visual preview remains illustrative only, not native FYNX device UX evidence. PR #11 is AppJet docs-portal hardening, not an app build. PR #14 is the native/device handoff, not device acceptance. PR #16 is a draft planning artifact, not authorization to begin Phase 1.

### D. PR #4 branch graph and integration guard

- main @ 06399cd16cdbcec25925ecf36e278702ca087925.
- PR #4 POC branch compared with main: **214 ahead / 17 behind**, diverged; merge base fc89b6cf358b6eb7d48278ef8102dd9cb1e5bf6c.
- AppJet backend branch compared with main: **356 ahead / 17 behind**, diverged; same main merge base.
- AppJet backend compared with POC: **146 ahead / 4 behind**, diverged; common base 8f1a9edb5f7c8d31edaa85100086687ce20ef611.
- The changed-file comparison includes AppJet's updated backend implementation, migrations, validation/security, profile/social/rate-limit modules, backend workflow and evidence docs. PR #4 includes isolated mobile POC/native build changes plus governance and cross-workstream material.
- **Disposition:** do not merge PR #4 wholesale, do not merge AppJet wholesale into PR #4, do not force-push or rewrite either source branch, and do not touch main. Continue only through a dedicated isolated integration line and a reviewed file/commit provenance map. Retain all source branches and PRs until Project Lead has checked conflicts and retested the selected integrated head.

### E. Consolidated P0 status

| P0 | Current status | Blocking acceptance |
|---|---|---|
| P0-001 | PARTIAL | Feature-by-feature legacy adoption traceability to owner, dependency, release disposition and acceptance evidence in existing Feature Register. |
| P0-002 | PARTIAL | UX dependency acknowledgement, final screen/route decisions, five/six-tab decision, connected journey/usability evidence and owner approval. |
| P0-003 | PARTIAL | Lock or explicitly gate toolchain, module/data ownership, API/event, realtime, queue, media, search and notification architecture; no production selection assumed. |
| P0-004 | PARTIAL | Equivalent API-backed Expo/Flutter journeys, native OS behavior and framework comparison evidence. |
| P0-005 | BACKEND POC CI VERIFIED / INTEGRATION PARTIAL | AppJet exact head green; remaining client integration and non-production operational/acceptance gates stay open. |
| P0-006 | PARTIAL | Exact physical Android and iPhone/device records, task-level screenshots, performance profiler and OS accessibility evidence. |
| P0-007 | PARTIAL | Qualified legal/DPO determinations, privacy/data decisions, moderation ownership, chosen-vendor diligence and written provider/store approvals where applicable. |
| P0-008 | IN PROGRESS / OPEN | Selective branch integration, stale PR descriptions/records, ownership acknowledgements and exact-head consolidated retest. |
| P0-009 | HOLD | No evidence-based GO yet; Project Owner phase-gate approval required. |

### F. Next acceptance handoffs (no backend work duplicated)

1. **Product/UX:** acknowledge the ownership clarification on PR #1 and provide a requirement-to-Architecture-dependency mapping for mechanism-level statements; retain the approved TASK script unchanged.
2. **Architecture/Security/Compliance:** maintain PR #2's corrected technical map; enumerate each open architecture decision and COM-01–COM-12 with accountable decision owner and evidence needed. No legal conclusion is to be invented.
3. **Mobile Native Verification:** use PR #14 standard; record actual device model/OS/build SHA; run the implemented portions of TASK-01–12 on actual installed build; add physical profiler and accessibility evidence. Build-only Run #289 is not this evidence.
4. **AppJet:** no duplicate backend implementation requested. Preserve run #89 and exact branch, provide final handoff pointer/evidence and stay in its P0-005 scope.
5. **Project Lead integration:** produce a reviewed file-level branch/provenance map before any code convergence; update PR #4/PR #9/PR #14 evidence references only after rechecking exact heads. Keep all PRs draft unless a separate approval says otherwise.

**Consolidated recommendation:** **HOLD**. Backend POC CI and native build CI are green on separate exact heads; the approved user-task outcomes are not yet proven end-to-end, physical device/accessibility/performance evidence is incomplete, product/architecture/compliance decisions remain open and PR #4 still requires safe selective integration. Phase 0 remains active and unclosed.


---

## FYNX PHASE 0 | FYNX-P0-008 | Selective integration exact-head result — 2026-12-08T11:14Z

This is the current live-state correction to the 11:03Z reconciliation above. Historical SHA/run values remain as provenance; this section supersedes them for current status.

### 1. Latest exact source heads and CI

| Branch / workstream | Exact head | Run evidence | Result |
|---|---|---|---|
| poc/phase0-technical-validation | 8a1dbb49ab8e7bca947a3d4994945b57f5adf465 | [#289 / 48034477813](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48034477813) | Six jobs passed, including native Android release builds and iOS simulator builds. Artifacts Android [16155987563](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48034477813/artifacts/16155987563), iOS simulator [16156832646](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48034477813/artifacts/16156832646). |
| poc/task05-backend-security-reliability | 47f15c652d9273eb29faef4162aeebdc5a1b12f8 | [#90 / 48045898999](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48045898999) | Backend and PostgreSQL/Redis jobs passed; rate limiting, profile, media/post/notification, webhook, ledger and queue test steps passed. |
| integration/phase0-selective-2026-12-08 | 95f80c0a8e68bbb994869b1f8838ad3a1d1bda1b | POC [#290 / 48047402112](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48047402112); backend [#91 / 48047402273](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48047402273) | Both workflows passed. Run #290: backend, Expo, Flutter, Postgres/Redis and queue benchmark successful; native jobs skipped by their intended branch condition. Run #91: backend and PostgreSQL/Redis both successful. |

### 2. Two-parent integration candidate

- New isolated branch: integration/phase0-selective-2026-12-08.
- Merge commit: 95f80c0a8e68bbb994869b1f8838ad3a1d1bda1b.
- Parent 1 is the POC/native head 8a1dbb49ab8e7bca947a3d4994945b57f5adf465.
- Parent 2 is the latest AppJet backend head 47f15c652d9273eb29faef4162aeebdc5a1b12f8.
- The POC side's unique change since common base is the shared POC workflow only. The integrated workflow preserves the successful iOS simulator Debug/no-codesign command and native build trigger; both existing POC and candidate branch builds are kept controlled. The dedicated P0-005 workflow was extended to validate the candidate push and a PR back to the POC base.
- All AppJet backend code, migrations, tests and evidence remain in the candidate. No Expo/Flutter source, mobile lockfiles, user-task wording or original source branch heads were changed.
- Branch comparison is now 148 AppJet commits ahead / four POC commits ahead from merge base 8f1a9edb5f7c8d31edaa85100086687ce20ef611. Relative to main: POC 214 ahead / 17 behind; AppJet 358 ahead / 17 behind. Both original lines are preserved.
- Main remains unchanged. No PR or branch has been merged or force-pushed. Candidate awaits draft PR review against the POC base, not main.

### 3. Existing governance/evidence docs refreshed

- Existing Feature Register: commit ebf37f908bca74a570ed53e645160f4cbc4777b7; appended legacy-to-feature traceability mapping. P0-001 is IN REVIEW / PARTIAL; Product/UX and Architecture confirmation and Project Owner scope decision remain.
- Readiness matrix: commit 8eaabba3c391c1695ccd8d8537534c0844d5334f; Section 18 gives latest branch heads, runs, P0 matrix, task-layer evidence and HOLD recommendation.
- POC evidence update: commit 99df30a6d3b8c6ca3fe0ed733d30809cc5d525b8; Section 13 refreshes raw exact-head evidence.
- AppJet canonical handoff PR #12: commit c92f55dcc0aed8310535e7652bb74d557b170e3a; Section 16.5 is the latest written addendum at that commit, but the newer AppJet run #90 / 47f15c6 is now captured in the PR #3 readiness/evidence/ledger. A further Section 16.6 update remains to be written to PR #12 to avoid stale latest pointer.

### 4. Task and ownership status

- P0-001: IN REVIEW / PARTIAL after existing Feature Register traceability addition; review/approval open.
- P0-002: PARTIAL; Product/UX boundary acknowledgement still not received in PR #1 comments. Its user journeys/screens remain draft; five/six-tab and related route decisions open.
- P0-003: PARTIAL; Architecture task mapping corrected, but key architecture decisions remain proposals.
- P0-004: PARTIAL; native builds pass, but both clients are local mocks, no API-backed journey or platform UX equivalence is shown.
- P0-005: BACKEND POC CI VERIFIED on branch 47f15c6 and integrated candidate 95f80c0. AppJet retains implementation ownership. No duplicate backend implementation is assigned to this integration task.
- P0-006: native build matrix verified; physical device, task-level screenshots, profiling and OS accessibility remain partial/open.
- P0-007: partial/gated pending qualified privacy/legal/platform/vendor/provider decisions.
- P0-008: integration candidate and both configured workflows green; draft PR review and accepted provenance/conflict review remain.
- P0-009: HOLD, not Phase 0 closure.

TASK-01/03/04/05/06/07/08/09/11 have server-side evidence from AppJet's latest backend run and the integrated candidate run, but client cross-layer journeys remain partial because the Expo/Flutter app still contains no network calls. TASK-02 native navigation/back restoration and TASK-12 OS/device accessibility remain not verified. TASK-10 is a backend database property and its applicable PostgreSQL tests passed.

### 5. Outstanding owners / exact acceptance needed

1. Product/UX (PR #1): acknowledge boundary that UX owns task wording/journeys/screens/states, while mechanism-level API/server/auth/security statements are Architecture dependencies; confirm screen and navigation decisions. The Project Lead comment ID is 7514956939.
2. Architecture/Security/Compliance (PR #2): retain corrected task map; identify named owner/evidence/decision for remaining architecture and COM-01–COM-12 open items. No legal conclusion is inferred.
3. Mobile Native Verification (PR #14): provide real physical device/OS/build data, run task-level installed-build checks, capture screenshots, profile/performance trace and OS accessibility proof. Native build CI is not device acceptance.
4. AppJet: no backend reimplementation requested. Preserve latest exact SHA 47f15c6 and Run #90; cross-workstream evidence only.
5. Project Lead: open draft integration PR to poc/phase0-technical-validation with source provenance and exact runs; keep it unmerged pending review. Retain all source branches.
6. Project Owner: only authority to approve transition; current recommendation is HOLD.

**Current consolidated recommendation: HOLD.** All current backend and POC integration CI checks are green, and original native builds are green. But client journeys are local simulations, device/performance/accessibility evidence is incomplete, Product/UX/Architecture/compliance decisions remain open, and the selective integration PR requires review. Phase 0 is active and not closed.


---

## FYNX PHASE 0 | FYNX-P0-008 | PR #17 review validation complete — 2026-12-08T11:20Z

- Draft PR #17: https://github.com/greyhoundshop073-coder/FYNX-2.0/pull/17
- Target is poc/phase0-technical-validation only. Head commit 95f80c0a8e68bbb994869b1f8838ad3a1d1bda1b is a two-parent commit retaining POC head 8a1dbb49ab8e7bca947a3d4994945b57f5adf465 and AppJet backend head 47f15c652d9273eb29faef4162aeebdc5a1b12f8.
- GitHub API reports mergeable=true; PR is draft and unmerged.
- PR-event POC Run #291 / 48048253504 SUCCESS: backend, Expo, Flutter and PostgreSQL/Redis jobs passed; native Android/iOS jobs skipped by branch policy.
- PR-event P0-005 Run #92 / 48048253515 SUCCESS: backend and PostgreSQL/Redis jobs passed.
- Candidate push runs #290 / 48047402112 and #91 / 48047402273 are also SUCCESS. Native build proof is still Run #289 / 48034477813 on unchanged mobile source.
- PR #3 body was corrected with final PR-event outcomes; its earlier “still executing” line is superseded.
- No original branch was moved or rewritten; main was not changed; no PR was merged.

**Updated P0-008:** INTEGRATION CANDIDATE AND CONFIGURED CI VERIFIED; HUMAN REVIEW OPEN. It is not a Project Owner approval or phase transition. Overall recommendation remains **HOLD**.

---

## FYNX PHASE 0 | FYNX-P0-008 | Live reconciliation refresh — 2026-12-08 21:xx WAT

This addendum supersedes the 11:20Z PR #17 checkpoint where later repository activity is available. It does not close Phase 0 or transfer specialist ownership.

### Current verified project state

- Active roadmap remains **Phase 0 — Product Discovery and Technical Validation** under DEC-029. DEC-025 continues to prohibit production implementation and POC merge to `main`. No Project Owner Phase 0 exit approval or Phase 1 start is recorded.
- PR #1 remains draft/open at `6eff20ea9e92c51111e66a828cb6b6f43c4441fb`; its latest Product/UX ownership acknowledgment and full TASK-to-route/UX crosswalk are still outstanding.
- PR #2 remains draft/open at `9ef3088c268936917d1c489cafa056740cb73b9b`; Architecture/Security has corrected its Section 7 mapping to consume TASK-01–TASK-12. P0-003 decisions and P0-007 external compliance approvals remain open.
- PR #3 remains draft/open at `ebd736a696368af52fe539c8c06dd538ec25b025`; its PR-event governance run #130 / `48048671844` completed successfully on merge ref `f6e7821e8d6e861acacbd8c90d91092afa388656`.
- PR #4 remains draft/open at `8a1dbb49ab8e7bca947a3d4994945b57f5adf465`; exact-head Run #289 / `48034477813` completed all six jobs successfully, including Expo, Flutter, Postgres/Redis, native Android release and iOS simulator builds. It remains a divergent POC branch; no wholesale integration or merge to main.
- PR #8 remains draft/open at `4918a5c8758671139c19bb82e521917090720846`. Its verified diff corrects the broken relative links in `FYNX_READ_FIRST.md` and appends an audit status update. Main is not repaired until Project Lead review and merge.
- PR #9 remains draft/open at `3bef8cabb2845c313eb26bc721489029c7a703d8`; TASK-03 implementation is already represented on the AppJet/backend branch by merge commit `932341ff30932a8b2f89958c9101a652e4b1d8cb`. Do not re-integrate those commits.
- PR #10 visual preview remains draft/open at `c99a4b72b0ec5f9d796e3e7acf98579de3e74391`; it is not native-device evidence.
- PR #11 AppJet documentation hardening remains draft/open at `e8887e3f680146f2de9606467223c168324d05b7`; keep it separate from the one canonical Project Lead AppJet handoff in PR #12.
- PR #12 remains draft/open at `a532bc4b20c7de36d820950bc83ed7ab00f30f46`; it is the sole canonical AppJet handoff. Latest Section 16.7 points to PR #17 exact-head runs.
- PR #14 native/device handoff remains draft/open at `b3196d6a97f6df203c499beed86c1dbe0f37596e`; Run #289 native build success is recorded, but physical device, accessibility and profiler evidence are not supplied.
- PR #15 was converted back to draft in this session. Its Flutter iOS simulator Release-mode workflow proposal is superseded; the corrected POC Debug simulator build is part of Run #289. Keep PR #15 unmerged and as provenance until owner disposition.
- PR #16 is a Phase 1 planning artifact only; its draft status does not activate Phase 1.
- PR #17 remains draft/open against `poc/phase0-technical-validation`, not main, at candidate `95f80c0a8e68bbb994869b1f8838ad3a1d1bda1b`. It preserves POC and AppJet branches as two parents. Runs #290/#91 (push) and #291/#92 (PR event) all succeeded on the candidate; native jobs were skipped on PR-event Run #291 by branch policy, so native success remains Run #289. Mobile clients remain local-only mocks.
- PR #18 remains draft/open and is the Project Lead's connected product/visual-reference/route/Phase 0 exit-register consolidation. Its latest original head `2950fd4d3044afde9685e1ceaa87976567766ccc` passed governance PR-event Run #190 / `48129158914` on merge ref `72f47015d748899649f958038264864c4421be2c`, all five steps successful. That run validated governance/document presence and phase traceability only.

### Project Lead integration completed in this refresh

- The PR #3 legacy-to-feature traceability appendix was missing from PR #18's newer Feature Register, which otherwise included ADM-004/ADM-005 and the new route crosswalk. This overlapping-file conflict has been reconciled on PR #18's existing branch (no main change):
  - Feature Register integration commit: `c79c740af0d14634d442b0b79f58a3a6426e684c`.
  - Preserved ADM-004/ADM-005 and PR #18's route crosswalk.
  - Updated the old Home/Chat/Friends/Marketplace/More legacy navigation disposition to reflect current agreed DEC-010/DEC-030 navigation (Home/Discover/Create/Messages/Me; Marketplace within Discover; Seller Centre within Marketplace).
  - Updated the admin traceability row to include ADM-001–ADM-005 and DEC-039's Owner Admin.
- The existing `docs/research/FYNX_PHASE0_MASTER_DELIVERABLE_AND_EXIT_REGISTER.md` on the same PR #18 branch received a live evidence refresh and task/owner action matrix:
  - Exit register update commit: `17f39ee2bce3c7157996d0e000e316bf5e9b2ec3`.
  - Adds fresh PR dispositions, exact run IDs and skipped-job distinctions, current P0-001–P0-009 statuses, owner-specific acceptance needs, and HOLD recommendation.
  - The newly changed PR #18 files still require their own exact-head governance CI. Prior Run #190 must not be carried forward to these new commits.

### Current task disposition

| Task | Status after this refresh | Key acceptance still open |
|---|---|---|
| P0-001 | PARTIAL | Product/UX and Architecture must confirm legacy/user requirement mapping; ensure all Project Owner corrections map to existing feature IDs/routes; Project Owner scope acceptance. |
| P0-002 | PARTIAL | Product/UX acknowledgment and route/user-task crosswalk; no real usability sessions/device UX evidence. Five-tab decision is now reflected in PR #18. |
| P0-003 | PARTIAL | Explicit evidence-backed mobile/backend/toolchain recommendation or deferral, module/data/API/event ownership, realtime/media/search/notifications and operational decision matrix. |
| P0-004 | PARTIAL | Expo and Flutter remain local mock clients; no completed equivalent API-backed TASK-01–12 mobile journeys, device acceptance, or three consecutive clean platform builds. |
| P0-005 | BACKEND POC CI VERIFIED; ACCEPTANCE PARTIAL | Backend and PostgreSQL/Redis assertions passed on AppJet Run #90 and PR #17 Run #92; inspect remaining DEC-025 reliability gates including process/dependency failures, dead-letter and backup/restore. |
| P0-006 | PARTIAL / DEVICE OPEN | Physical OPPO A5 CPH2727 (or documented representative device), exact OS/build and profiler/runtime screenshots; OS screen-reader, text scale, keyboard/focus, contrast evidence. |
| P0-007 | SCREENING DELIVERED / EXTERNAL GATES OPEN | Named accountable owners and dated evidence for jurisdiction, entity, age, privacy/DCPMI/DPIA/DPO, E2EE, retention/deletion, transfers, store billing, provider/vendor terms, wallet model and moderation operations. External qualified counsel/DPO/provider/store review required. |
| P0-008 | PARTIAL | PR #17 provenance/review, Product/UX acknowledgement, Architecture final handoff, PR #8 link-fix review, PR #9/#15 owner dispositions and exact-head verification of PR #18 updates. |
| P0-009 | OPEN — LAST TASK | Run only after P0-001–008 pass review; publish GO/HOLD/NO-GO; wait for explicit Project Owner approval. |

### Named ownership and exact handoff requests

1. **Product/UX owner — PR #1:** acknowledge that Product/UX owns user-task wording, user goals, route/screen semantics, user-visible states and UX acceptance; API/server/auth/security mechanisms are Architecture dependencies. Provide the TASK-01–12-to-screen/route/UX matrix and update the shared script header to record the Project Lead's approval of the script separately from draft route-proposal status.
2. **Architecture/Security/Compliance owner — PR #2:** provide final P0-003 comparison/decision disposition, exact stable toolchain evidence, module/data/API/event ownership and untested reliability gates. For every remaining COM/CMP obligation, name the accountable owner/role, required evidence, dependency and due date without inventing legal/provider approval.
3. **AppJet/backend owner — PR #12:** preserve the verified backend head/run; close remaining technical failure/recovery evidence in its assigned scope only. Do not repeat already-passing TASK-03 or duplicate code.
4. **Native/mobile verification owner — PR #14:** install and exercise the existing native artifacts on actual devices; supply task ID, commit/build SHA, model, OS/build, screen/density/font/navigation details, raw screenshots/recordings, profiler traces and OS accessibility outcomes. Build-only CI is not device acceptance.
5. **Project Lead — PR #3/#8/#17/#18:** review PR #8 link correction; review PR #17 two-parent provenance and candidate diff; accept/reconcile PR #18 product register with PR #3 legacy appendix; verify exact-head CI. Do not merge POC to main.
6. **Project Owner plus qualified external advisers/providers:** select launch market/entity/audience and approve consequential product/commercial decisions; obtain qualified legal/DPO findings and written provider/store approvals before relevant capability activation; approve Phase 0 exit only after the evidence gate.

**Current recommendation: HOLD.** This addendum preserves history and records actual changes. It does not make any task complete merely because the records are now better organized.

---

## FYNX PHASE 0 | P0-005 / P0-008 | Evidence delta after integrity and benchmark review — 2026-12-08

### Project Lead actions completed on the existing PR #18 branch

- Feature Register reconciliation remains at commit `c79c740af0d14634d442b0b79f58a3a6426e684c`: PR #3 legacy traceability appendix carried into PR #18 without losing current route crosswalk or ADM-004/ADM-005; legacy-tab disposition reconciled to DEC-010/030.
- Existing Phase 0 Master Deliverable and Exit Register has been expanded in-place with:
  - live PR disposition and P0-001–P0-009 owner/evidence matrix (commit `17f39ee2bce3c7157996d0e000e316bf5e9b2ec3`);
  - TASK-01–TASK-12 per-layer evidence matrix (commit `a10c55ca380ecf6c60ccdb417e30f90e563f728b`);
  - exact-head governance verification section (commit `1c4c673d6704f3f6c1ff8aedce494d7f6d545d51`);
  - source-level audit of historic backend red findings with exact Run #92 test steps and remaining migration/personal-selection/realtime/outbox boundaries (commit `891d0175d30c0e1d7e4ba0ba921d09ef86274363`);
  - queue benchmark artifacts and limitations (commit `b06cc8a094284fb872ba07f34cdb9fd6f1d91016`).
- The latest completed governance run verified before this ledger update is PR #18 Run #197 / `48158783029`, success on its then-current head preceding `b06cc8...`. A new check is expected for the newer PR #18 head; do not copy Run #197 onto the newer SHA until exact-head completion is verified.

### Backend findings rechecked against the selected candidate

- PR #17 candidate `95f80c0a8e68bbb994869b1f8838ad3a1d1bda1b`; backend PR-event Run #92 / `48048253515` has both backend and postgres-redis jobs green, including TypeScript typecheck, full dependency-free unit suite, security/domain tests, messaging HTTP, acting identity, Marketplace, outbox retry/crash-recovery, session persistence/rotation, Redis rate limits, TASK-03 profile API, TASK-04/05/07 social API, signed synthetic webhook, double-entry ledger and queue recovery.
- Historic source defects now fixed in current candidate source and exercised by those steps: canonical message idempotency and membership lock; ledger helper uses BigInt/canonical key and currency guard; session persistence test resets USER-A fixture; concurrent webhook duplicate/conflict tests executed.
- Two remaining backend corrections handed to the Architecture/Backend owners in PR #2 and canonical PR #12 comments:
  1. Add the existing `npm run test:migrations` suite to the PR #17 backend validation workflow. The migrations.ts ledger trigger includes the currency invariant, but current Run #92's `test:ledger` builds its own isolated trigger and is not proof of the actual migration.
  2. Resolve or explicitly concurrency-test the read-only personal acting-identity selection that still uses standalone session authentication.
- Private-resource subscription remains `authorization-check-only`, not a live WebSocket; outbox retry/dead-letter/replay uses a durable synthetic inbox with at-least-once semantics, not APNs/FCM or external push; webhook is a signed synthetic receipt only, not a payment/order/ledger effect. P0-005 therefore remains partial.
- Queue benchmark artifacts were inspected: #289 artifact `16154299317` and #291 artifact `16160633879`. Both synthetic 250-job, concurrency-8 comparisons showed PostgreSQL/pg-boss around 15.6 jobs/sec and Redis/BullMQ around 1,488–1,497 jobs/sec. Source notes the pg-boss minimum polling interval is 0.5 sec; the comparison is one smoke run per adapter, no-op work, not capacity/durability/recovery proof. Queue selection remains DEFERRED/OPEN; the raw result must not be turned into a production selection.

### Current blockers and accountability (no ownership transfer)

- **Product/UX — PR #1, P0-001/P0-002:** owner has not acknowledged requested boundary or supplied the TASK-to-route/user-visible acceptance crosswalk; script header still misstates approved baseline status. No UX research/device acceptance.
- **Architecture/Security/Compliance — PR #2, P0-003/P0-007:** final option/defer/decision matrix and COM/ CMP owner/evidence/date table are still required; qualified Nigerian counsel/accredited DPO and provider/store written approval are external blockers.
- **AppJet/backend — PR #12, P0-005:** run the actual migration suite; dispose the personal identity race; update Section 16 with current findings and exact head/run.
- **Native/mobile — PR #14, P0-004/P0-006:** physical-device and platform accessibility/performance task evidence not in the repository. Use OPPO A5 CPH2727 only if the test executor can physically access it; no device access is inferred.
- **Project Lead — PR #8/#17/#18, P0-008:** review PR #8 link fix; complete PR #17 file-level source/provenance review; maintain PR #18 integration and exact-head governance evidence. Keep all open/draft until owner acceptance; no POC merge to main.
- **Project Owner / external advisers — P0-007/P0-009:** resolve scope decisions, obtain specialist findings/approvals and then explicitly approve Phase 0 exit. PR #16 planning content does not activate Phase 1.

**Recommendation remains HOLD.** P0-001–P0-009 are not all accepted. This addendum records evidence and specific work completed, not Phase 0 closure. No production change or main-branch merge was made.

