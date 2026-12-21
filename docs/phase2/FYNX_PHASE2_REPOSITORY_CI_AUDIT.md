# FYNX 2.0 — Phase 2 Repository and CI Foundation Audit

**Phase:** 2 — Core Platform Foundation  
**Task:** FYNX-P2-001 — Repository, CI/CD and supply-chain foundation  
**Status:** PARTIAL — PR #40/#41 validation passed Gitleaks history scan, backend/mobile npm audits and CycloneDX SBOMs; GitHub settings, licence policy, native toolchain scanning and artifact provenance remain open  
**Inspection date:** 2026-12-11  
**Inspected integration branch:** `appjet` at `b8388fc761b34599f588c1027c7977299dfa1320`  
**Fresh work branch:** `project-lead/p2-000-001-fresh-reconciliation`

## 1. Repository and application foundation

The current repository is no longer documentation-only. It contains:
- Expo + React Native + TypeScript application foundation in `platform/apps/mobile`.
- NestJS 11 backend using the Express adapter and PostgreSQL in `platform/apps/backend`.
- Backend migrations, worker entry point, unit/integration tests and package lockfile.
- Mobile navigation/screen foundation, package lockfile and preview tooling.
- Governing product/architecture documents and the 59-screen browser preview.

The root `server.mjs` remains a documentation/preview server, not the FYNX API. The actual backend entry point is under `platform/apps/backend`; do not deploy the documentation server as a duplicate API.

## 2. Existing workflow and current coverage

Workflow: `.github/workflows/fynx-foundation.yml`.

The workflow currently includes:
- Required governance-document and phase/feature/route traceability validation.
- Phase 1 blueprint validation and 59-screen browser rendering/smoke checks with screenshot artifacts.
- Backend `npm ci`, strict TypeScript typecheck, production build and unit/PostgreSQL integration tests against a PostgreSQL 17 service.
- Mobile dependency installation, TypeScript typecheck, unit tests and preview build.
- Expo config resolution and native Android project generation.
- Standalone Android release APK compilation and artifact upload.
- Android emulator install/launch smoke test.
- iOS simulator build/install/launch validation.
- Live mobile-client-to-backend health round trip against PostgreSQL.

The workflow is materially stronger than the earlier documentation-only baseline. A green CI run still does not prove physical-device acceptance, screen-reader acceptance, production secrets/configuration, operational recovery or full product behavior.

## 3. Immutable action references

The inspected workflow uses immutable commit-SHA references for its GitHub Actions:
- `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1` (v7.0.1)
- `actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` (v7.2.0)
- `actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9` (v7.0.2)

Keep immutable pins. Review and verify upstream commit/tag correspondence whenever upgrading an action; do not revert to floating major-version tags.

## 4. Exact workflow evidence and known limitations

On `appjet` SHA `b8388fc761b34599f588c1027c7977299dfa1320`, workflow run `48580678154` reported:
- Governance validation: SUCCESS.
- Backend and mobile tests: SUCCESS.
- Live mobile-to-backend round trip: SUCCESS.
- 59-screen preview/rendering: SUCCESS.
- Expo Android native project generation: SUCCESS.
- Standalone Android APK build: SUCCESS.
- Android emulator boot: FAILED before FYNX installation/launch; this is runner/emulator infrastructure failure, not proof of an app crash.
- iOS simulator: CANCELLED / launch unverified.

A later exact PR validation on the P2-004 branch (head `4afc642db346959b373f58c19934259c910f3ea9`, run `48732251981`) confirmed governance, backend typecheck/build/unit+PostgreSQL integration tests, mobile-backend round trip, Expo native config and 59-screen preview all SUCCESS. Android standalone build and emulator jobs were still running at inspection.

The iOS simulator job exposed a workflow defect: it selected the first workspace scheme, which was the CocoaPods dependency scheme `boost`. Xcode successfully built that dependency but no `FYNX.app` existed for the launch step. This is a CI target-selection error, not evidence that the FYNX app crashed. This PR corrects the workflow to select the explicit `FYNX` application scheme and fail clearly if it is absent. The corrected exact-head iOS build/launch run remains pending; do not report iOS native acceptance until it passes.

## 5. Ownership and branch protection

- `.github/CODEOWNERS` is added in this PR with `* @greyhoundshop073-coder`, assigning the repository owner as final code owner for all paths. This file takes effect only after the PR is accepted into appjet.
- The GitHub rulesets endpoint returned an empty list.
- The connected GitHub integration received HTTP 403 when reading the classic branch-protection endpoint. Therefore classic branch protection for `main` and `appjet` is **UNVERIFIED**; do not claim either protected or unprotected from this result.
- No repository settings, rulesets, branch protections or review requirements were changed.

**Open requirement:** confirm classic branch protection for `main` and `appjet` in GitHub Settings, including required checks, review requirements, force-push/deletion restrictions and administrator bypass. Confirm actual GitHub identities/team ownership before creating CODEOWNERS.

## 6. Supply-chain and security gaps

The workflow currently does not yet provide all of the following:
- Dependency vulnerability scanning across the actual backend/mobile lockfiles.
- Gitleaks history scanning is wired. The first scan reported six matches across 1,245 commits; all six were traced to historical Git commit IDs in the Phase 0 exit register or the descriptive phrase “production key custody” in the Phase 1 E-01 architecture row. Exact path/line-pattern allowlists are now in `.gitleaks.toml`; GitHub server-side secret scanning and push protection remain unverified.
- License-policy checks and an SBOM for release artifacts.
- Artifact provenance/attestation tied to the exact source SHA.
- Explicit formatting/lint gates where not already enforced by package scripts.
- Dependency update policy and reproducible build metadata.

Do not claim these checks pass until implemented and run on an exact commit. Do not add empty placeholder jobs.

## 7. Safety and non-actions

- No branch protection, ruleset or repository setting was changed.
- No Railway, Neon or Cloudflare resource was created, modified or deleted.
- No production database, secret, deployment or old FYNX source was changed.
- No new paid service/provider was introduced.
- No live payment, custody/escrow or customer-fund operation was performed.

## 8. Remaining P2-001 acceptance items

1. Owner verifies classic branch protection and required checks for `main` and `appjet`; the connected API cannot verify classic protection.
2. Review/accept the new CODEOWNERS owner identity and confirm any additional team ownership.
3. Retain exact-head Gitleaks rescans with narrow documentation-only allowlists; add native toolchain scanning and licence-policy checks; verify GitHub server-side secret scanning and push protection.
4. Add artifact provenance and exact-SHA build metadata.
5. Retain governance, browser-preview, backend, mobile, native and live round-trip checks.
6. Keep P2-001 **PARTIAL** until repository settings and supply-chain controls have verifiable evidence.


## 9. Automated dependency audit, secret scan and SBOM evidence

The Phase 2 foundation workflow now includes a dedicated supply-chain job that:

- audits the backend and mobile lockfiles independently with `npm audit --package-lock-only --audit-level=moderate`;
- scans the checked-out Git history with a digest-pinned Gitleaks v8.30.1 container, with full history fetched and findings redacted in command output;
- generates CycloneDX application SBOMs from each committed lockfile using the Node 22/npm toolchain already used by the project;
- validates both SBOM JSON documents and uploads them as a SHA-named GitHub Actions artifact.

This job adds no runtime dependency, external monitoring vendor, paid provider or infrastructure resource. It uses the existing immutable checkout/setup-node/upload-artifact action pins. The audit includes development dependencies represented in each lockfile; a moderate-or-higher advisory fails the job and must be investigated rather than suppressed.

**Evidence boundary:** Gitleaks scans Git history reachable from the checked-out PR merge ref; it is not GitHub's server-side secret-scanning or push-protection feature and does not prove that all repository refs or inaccessible historical objects were scanned. npm audit covers npm lockfiles only; native Android/iOS toolchains and operating-system images are not included. SBOM upload is not cryptographic provenance or an attestation. Licence-policy enforcement, GitHub secret-scanning/push-protection settings and repository branch-protection verification remain open. P2-001 remains PARTIAL until the remaining controls and Owner-controlled repository settings have evidence.


### 9.1 Exact-head result and secret-finding triage

PR #40 head `b93228d9b604a08cb084c31fa0ff9c9c059cddc3` was tested in workflow run
[48939669749](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48939669749).
The backend/mobile npm audit and CycloneDX SBOM job passed. The Gitleaks history scan
failed: **6 potential findings across 1,245 commits**. The initial scan intentionally
emitted only the aggregate count, not secret values or finding metadata.

The scanner step is being adjusted to write its raw report only to ephemeral runner
storage, delete it on completion, and print only rule ID, file, line, commit and
fingerprint. Secret values and raw reports must never be placed in workflow logs or
artifacts. All six matches were traced to four documented Git commit object IDs and two matches on the descriptive E-01 phrase “production key custody”; the inspected lines contain no credential values. `.gitleaks.toml` now has two narrow allowlists: one restricted to the known commit-reference bullet lines in the Phase 0 exit register, and one restricted to the exact E-01 descriptive row in the Phase 1 architecture ADR. No broad baseline, generic key rule disablement or repository-wide hash exception was added. The second exact-head run (48940135491) passed npm audit/SBOM but still reported four historical commit-ID matches because the allowlist pattern did not account for Markdown backticks. The regex now matches only the exact backtick-wrapped commit-reference bullets, and both allowlists are restricted to the `generic-api-key` rule via `targetRules`. The exact-head rescan must pass before the secret-scan gate can be considered green. P2-001 remains PARTIAL.


### 9.2 Native build and Android emulator boot investigation — 2026-12-12

Latest exact-head PR validations show that the safe-area change and the supply-chain
controls are progressing independently of the Android emulator startup issue:

- PR #41 head `de407016e68ec7adc3f6d5252881c05de624239c`, run
  [48940031094](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48940031094):
  governance, P2-002/P2-003 backend/mobile tests, live API health round trip, 59-screen
  preview, Expo Android project generation, standalone Android APK compile and iOS
  simulator build/install/launch all passed. The Android emulator job remains inside
  `Create and boot an Android emulator`; installation/launch has not run.
- PR #40 head `468da178c04e970560b6cf71c34690b1e5581172`, run
  [48940420443](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48940420443):
  dependency audits, CycloneDX SBOM, Gitleaks, governance, backend/mobile foundation,
  API round trip, 59-screen preview, Expo config, standalone Android APK compile and iOS
  simulator launch all passed. Android emulator boot remains the only currently
  uncompleted native job in that run.
- The emulator step called `adb wait-for-device` without a timeout before entering its
  explicit 600-second boot-completion loop. Because that ADB wait can block indefinitely
  when the emulator process fails to register, the configured boot loop and diagnostic
  tail were never reached. This is a CI observability/timeout defect; it is not evidence
  that the FYNX APK crashed.

**Correction in this PR:** the boot step now bounds ADB registration to 120 seconds,
checks that the emulator process remains alive while waiting for `sys.boot_completed`,
and prints the emulator log before failing. The existing ten-minute boot-completion
budget remains explicit. The fix does not weaken the install/launch assertions or turn
a missing emulator into a pass. A fresh exact-head workflow must complete the install,
launch, running-process, resumed-activity, logcat and screenshot checks before Android
emulator runtime acceptance can be called PASS.


### 9.3 Stable screenshot-rendering runner — 2026-12-12

The 59-screen job failed in PR #31's earlier validation run `48931820886` during
Playwright's `install --with-deps chromium` step. The Ubuntu 26.04 runner attempted
to update `packages.microsoft.com/ubuntu/26.04/prod` and received HTTP 403, causing
apt to abort before Chromium installation; the actual screen-rendering and screenshot
upload steps were therefore skipped. This was a runner package-source failure, not a
FYNX UI/test assertion.

The later run `48944329858` on PR #40's head `d63119d303852ad77e02d27a65b2a9fb81b3f2d6`
did complete the 59-screen render successfully on the then-current runner. To remove
reliance on that intermittent Ubuntu 26.04 apt-source condition, the preview job is now
pinned to `ubuntu-24.04` while retaining Playwright's Chromium installation and the
full screenshot/connected-journey assertions. The next exact-head run must prove that
pinned job passes and uploads the screenshots. No preview assertion has been skipped
or weakened.


### 9.4 Android emulator AVD-home root-cause correction — 2026-12-12

PR #40 head `437780a6347f2a8d4fe3f7cec09855a51a7d8cdd`, workflow run
[48944589849](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48944589849),
passed Gitleaks, both npm audits/SBOMs, backend/mobile foundation tests, API health
round trip, 59-screen render, Expo Android generation, standalone release APK compile
and iOS simulator build/install/launch. The Android emulator job failed before app
installation. Its diagnostic log states that the emulator could not find AVD `fynx`
and that `$HOME/.android/avd/fynx.ini` did not exist, even though the prior
`avdmanager create avd` command returned success.

The boot step now sets `ANDROID_AVD_HOME` explicitly to `$HOME/.android/avd`
for both AVD creation and emulator discovery, verifies `fynx.ini` and
`fynx.avd` exist, and prints the AVD list before launching. This is a fail-fast
CI environment correction; it does not bypass emulator startup or app assertions.
A new exact-head run must prove emulator boot, install, launch, process/activity,
logcat and screenshot checks. Android runtime remains NOT VERIFIED until then.


## 9.5 Exact PR #40 / #41 validation results — 2026-12-12

**PR #40 P2-001 source head** `ab13807283ea87c6509ccd513bdbadeca69486cb`, workflow
run [48952650585](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48952650585):
all ten jobs completed successfully. This includes full-history Gitleaks, backend and
mobile npm audit, CycloneDX SBOM validation/upload, governance, backend/mobile
typecheck/build/tests, 59-screen render, live mobile/API health round trip, Expo Android
project generation, standalone APK compilation, Android emulator install/launch and
iOS simulator build/install/launch.

**PR #41 P2-002 source head** `0f41ec15215f6d0a33ca06ab9e8cf090c9090cd7`, workflow
run [48955171518](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48955171518):
all ten jobs completed successfully on the PR validation merge commit, including the
P2-001 supply-chain jobs inherited from its PR #40 base and the safe-area change. This
combined validation passed Android emulator install/launch and iOS simulator
build/install/launch. The separately inspected iOS screenshot artifact from run
48940031094 (artifact 16602838912) showed the Home heading below the status area and
Dynamic Island after the shared header correction.

These successful PR validation runs apply only to those PR source heads. A fresh
workflow run is mandatory after these changes are integrated into the current
P2-007/P2-008 chain.

**Still open:** classic branch-protection settings for `main` and `appjet` remain
unverified by the connected API; CODEOWNERS owner identity/approval remains to be
confirmed; native toolchain scanning, licence-policy enforcement, cryptographic
artifact provenance/attestation and GitHub server-side secret scanning/push protection
remain open. P2-001 remains PARTIAL.

## Exact-head supply-chain verification — 2026-12-12

PR #58, source head f1db94fc03cf9d4dadcd9a7277425be090abc3c3, workflow [48986054953](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48986054953), passed all ten required jobs on the exact source head. The license/SBOM/provenance job reported 1,099 lockfile entries: 1,084 allowed, 15 review-required and zero blocked. CycloneDX artifacts and license reports were attested; Android release/emulator and iOS simulator artifacts were included in the attestation path. This is reproducible CI provenance, not an independent security certification.

The 15 review-required entries remain subject to Owner/legal disposition: CC-BY-4.0 attribution for caniuse-lite, MPL-2.0 obligations for lightningcss/platform variants, and the chosen BSD-3-Clause versus GPL-2.0 option for node-forge. CI does not infer distribution inclusion or grant legal approval.

Repository-admin gates remain NOT VERIFIED: classic branch protection/rulesets and required reviews/status checks, independent CODEOWNERS enforcement, GitHub server-side secret scanning and push protection. The connected API could not read branch-protection settings (403); the repository owner must verify them in GitHub settings. Native Gradle/CocoaPods and Xcode toolchain vulnerability scans also remain open. P2-001 stays PARTIAL.

## Combined candidate supply-chain checks — 2026-12-13

The combined workflow preserves repository-history secret scanning and the dependency/SBOM audit, adds the package licence policy audit and build provenance attestation, and uses the corrected native Android emulator/iOS simulator job definitions. The current package audit inventory reports 1,099 package entries: 1,084 allowed, 15 review-required and zero blocked. The 15 review-required entries still need an owner/legal disposition; automated classification is not legal approval. GitHub server-side branch protection and required-review settings remain unverified because the connected integration lacks repository-administration permission.


## 2026-12-13 native artifact provenance integration

- The supply-chain job already attests the exact-SHA CycloneDX SBOM and licence-audit report.
- The combined workflow now also grants narrowly scoped `id-token: write`, `attestations: write` and `artifact-metadata: write` permissions to the Android ARM preview, Android x86_64 emulator and iOS simulator jobs.
- The Android ARM release APK is attested after signature/bundle validation and before artifact upload.
- The Android x86_64 release APK used by the emulator is attested and uploaded before installation/launch.
- The iOS simulator `.app` is archived, attested and uploaded separately from the simulator launch screenshot/log evidence.
- These are internal CI preview artifacts, not Play Store/App Store production-signed releases. Attestation steps must pass on the latest exact head before P2-001 can claim native artifact provenance.
- P2-001 remains PARTIAL pending Owner/legal disposition of 15 review-required dependency entries and GitHub repository-admin configuration of protected branches/required checks.


## 2026-12-13 PR validation concurrency

- Pull-request runs now cancel only superseded pull-request runs in the same PR concurrency group. This prevents a stale failed preview/native run from blocking validation of the latest source head.
- `workflow_dispatch` and branch push runs are not automatically cancelled. Manual acceptance runs remain available to complete without being superseded by a later PR commit.
- The behavior is scoped to CI orchestration; it does not cancel deployments or mutate any infrastructure.


## 10. Current exact-head P2-001 reconciliation — 2026-12-16

The consolidated PR #75 candidate is currently at source HEAD `afaef74073f14be38317f72678d2e050b1d2eb02`. The immediately preceding candidate source HEAD `823f5d824d6290b9857555956f10b6bf6072ee5f` passed [workflow run #902](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49696098043). Its dependency/supply-chain job completed successfully and recorded:

- 1,099 dependency package records across the backend and mobile lockfiles.
- 1,084 allowed packages.
- 15 review-required package records.
- 0 blocked package records.
- Backend lockfile: 434 allowed, 1 review-required.
- Mobile lockfile: 650 allowed, 14 review-required.
- Backend and mobile npm audit, licence-audit unit tests, CycloneDX SBOM generation and SBOM validation/upload passed.

The 15 review-required records are:
- `caniuse-lite@1.0.30001832` under both backend and mobile lockfiles (CC-BY-4.0): distribution attribution/notice obligations must be checked.
- `lightningcss@1.33.0` and its platform packages (`lightningcss-android-arm64`, `lightningcss-darwin-arm64`, `lightningcss-darwin-x64`, `lightningcss-freebsd-x64`, `lightningcss-linux-arm-gnueabihf`, `lightningcss-linux-arm64-gnu`, `lightningcss-linux-arm64-musl`, `lightningcss-linux-x64-gnu`, `lightningcss-linux-x64-musl`, `lightningcss-win32-arm64-msvc`, `lightningcss-win32-x64-msvc`, all version `1.33.0`, MPL-2.0): confirm file-level source/notice obligations and whether any source modifications or distribution bundling trigger further action.
- `node-forge@1.4.4` (BSD-3-Clause OR GPL-2.0): record the selected BSD-3-Clause alternative and verify notices.

No licence has been silently reclassified as allowed, and the policy does not suppress these packages. The CI gate passes because the packages are explicitly review-required rather than blocked; **Project Owner/legal disposition remains outstanding before release**. Do not change the policy to mark them allowed without documented review.

### Repository settings recheck

A fresh GitHub API recheck on 2026-12-16 returned an empty repository rulesets list. Reads of classic branch protection for `appjet` and `main` returned HTTP 403 (integration lacks access). This does not establish whether classic protection exists. No settings were changed. The Project Owner must inspect GitHub Settings → Branches and verify required checks, approvals/code-owner review, force-push/deletion restrictions and administrator bypass for both branches. GitHub server-side secret scanning and push protection also remain unverified independently of the successful Gitleaks workflow scan.

**Disposition:** P2-001 remains **PARTIAL**. CI dependency audit, licence inventory, SBOM generation and secret-history scan are automated and have exact passing evidence. Owner-controlled repository settings, server-side secret controls, and legal/licence notices are still acceptance gates.


## 11. Exact-head full P2 candidate validation refresh — 2026-12-16

PR #75 source HEAD `922fb4cfe90fe1399c319c16c60c8a43fdc3e476` passed [workflow run #920](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49748964485), **14/14 jobs**. The initial Android emulator attempt was blocked by Maven Central HTTP 429 responses for Kotlin Gradle Plugin 2.2.0; the failed job was retried without changing application code or relaxing validation, and the retry passed. All mandatory jobs, including Android emulator install/launch, iOS simulator build/launch, dependency/SBOM audit, secret-history scan, governance and final required-result summary, completed successfully.

The run produced unexpired artifacts at the time of inspection: Android preview APK, APK manifest, Android emulator launch evidence, iOS simulator app and launch evidence, Home/Discover shell preview, 59-screen preview, Android native SBOM and Phase 2 SBOM. These artifacts belong to the PR candidate source SHA above, not to an accepted `appjet` integration SHA.

### Repository settings observation — 2026-12-16 recheck

- Repository rulesets API returned an empty list.
- The repository has `.github/CODEOWNERS` containing a global owner rule for `@greyhoundshop073-coder`.
- Classic branch-protection reads remain unavailable to this GitHub integration (HTTP 403). Therefore required status checks, approval rules, force-push/deletion restrictions and administrator bypass for `appjet` and `main` remain unverified; do not infer that they are configured or absent from the 403 response.
- No repository settings were changed.

The 15 review-required licence records from run #902 remain unresolved pending Project Owner/legal disposition. The exact package list and per-lockfile counts remain in section 10 above. The successful run #920 dependency/SBOM audit does not itself constitute legal approval or alter their review-required classification.

**P2-001 remains PARTIAL.** Automated audit/SBOM/secret-history checks pass on the exact PR candidate, but server-side repository controls and owner/legal licence dispositions remain open.


## Current CI/governance reconciliation — 2026-12-16

The current candidate is draft PR #81, based on live appjet rather than the divergent PR #75 history. Its workflow is being upgraded to separate backend/mobile validation, exact Android APK and emulator checks, iOS simulator validation, supply-chain/SBOM checks, 59-screen specification preview, app-shell runtime preview and a same-repository visual gallery publisher. The full-validation and native-validation marker files force these checks on the integrated candidate. A gallery job publishes runtime screenshots and the specification wireframes as separate evidence classes in a PR comment and evidence-only branch.

The final exact-head run is pending. Skipped jobs must remain recorded as skipped, not passed. Repository branch-protection/ruleset settings, permissions and license review remain open until directly verified. No merge to appjet or main is authorized while the PR is draft or checks are incomplete.
