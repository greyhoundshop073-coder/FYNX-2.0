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


## 10. License policy and artifact provenance — 2026-12-12

A grouped P2-001 implementation is under review on `project-lead/p2-001-license-and-artifact-attestation`.

- Adds a dependency-license policy audit for both committed npm lockfiles. It verifies every package license, uses exact name/version overrides only when upstream package metadata omits the field, and permits `UNLICENSED` only for the exact private first-party `@fynx/design-tokens` package after reading its manifest.
- Known review-required licenses remain explicit and visible: `CC-BY-4.0` (attribution), `MPL-2.0` (file-level copyleft) and `(BSD-3-Clause OR GPL-2.0)` (dual-license selection). The audit does not silently approve these; owner/legal disposition remains open. Unknown, blocked or un-sourced missing licenses fail CI.
- The three current missing npm metadata entries are resolved only by exact-version source overrides for busboy 1.6.0, exit 0.1.2 and streamsearch 1.1.0; their upstream license files are MIT. The overrides include the upstream evidence URL.
- Adds immutable-pinned `actions/attest@v4.2.2` provenance for the exact-head CycloneDX/license audit artifacts, standalone Android preview APK and archived iOS simulator application. The repository is public, so GitHub artifact attestations are available without an Enterprise-only private-repository entitlement.
- Uploads the actual standalone Android APK and iOS simulator app archive as SHA-named workflow artifacts, in addition to the existing screenshot/log evidence.

**Verification boundary:** exact-head CI is required. This attests CI-produced artifacts; it does not constitute an independent security audit, source-code signing for production release, license counsel approval, native OS dependency vulnerability scanning, or GitHub server-side secret-scanning/push-protection activation. Branch protection remains unverified because the connected integration returns 403 for the classic protection endpoint. CODEOWNERS currently names only the repository owner; team/reviewer enforcement still requires Owner confirmation.


### PR #58 — exact-head supply-chain and native provenance verification — 2026-12-12

Source branch head: `558303c6177d491b5ec8a12c87550ce8450e6201`. Pull-request workflow [48983844896](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48983844896) passed all ten jobs, including dependency audit/SBOM, repository-history secret scan, governance, API health, backend/client validation, 59-screen preview, Android standalone APK compilation, Android emulator install/launch and iOS simulator build/install/launch.

Build-provenance attestations signed through Sigstore/Rekor:
- SBOMs and license report: [80276900](https://github.com/greyhoundshop073-coder/FYNX-2.0/attestations/80276900)
- Android arm64/armeabi standalone preview APK: [80280360](https://github.com/greyhoundshop073-coder/FYNX-2.0/attestations/80280360)
- Android x86_64 emulator APK: [80279366](https://github.com/greyhoundshop073-coder/FYNX-2.0/attestations/80279366)
- iOS simulator app archive: [80278348](https://github.com/greyhoundshop073-coder/FYNX-2.0/attestations/80278348)

The supply-chain report contains 1,099 package entries: 1,084 policy-allowed, 15 review-required, zero blocked. Review-required entries are `caniuse-lite@1.0.30001832` (CC-BY-4.0, backend and mobile), `lightningcss@1.33.0` plus 11 optional platform packages (MPL-2.0, mobile), and `node-forge@1.4.4` (BSD-3-Clause OR GPL-2.0, mobile). These remain owner/legal review items, not automated failures or approvals.

**Still open:** Gradle/CocoaPods native dependency vulnerability/license scanning; GitHub server-side secret-scanning/push-protection and branch-protection configuration; CODEOWNERS independent reviewer enforcement; physical OPPO A5 and iOS hardware validation. The exact-head workflow pass does not close those external gates or constitute independent security certification.

## 12. License review dependency paths and install flags — 2026-12-12

A fresh parse of both committed npm lockfiles confirmed the exact 15 review-required entries and their dependency paths. The audit script now preserves the npm lockfile's `dev`, `optional`, `devOptional` and `inBundle` flags in every allowed/review/blocked report item, so legal review does not have to infer scope from package names. A regression test covers both true and default-false flags.

| Lockfile | Package(s) | License | Lockfile flags | Dependency path |
|---|---|---|---|---|
| `platform/apps/backend/package-lock.json` | `caniuse-lite@1.0.30001832` | CC-BY-4.0 | `dev=true`, `optional=false` | `browserslist@4.29.6` |
| `platform/apps/mobile/package-lock.json` | `caniuse-lite@1.0.30001832` | CC-BY-4.0 | `dev=false`, `optional=false` | `browserslist@4.29.6` |
| `platform/apps/mobile/package-lock.json` | `lightningcss@1.33.0` | MPL-2.0 | `dev=false`, `optional=false` | `@expo/metro-config@58.0.26` (also a Vite peer dependency) |
| `platform/apps/mobile/package-lock.json` | `lightningcss-android-arm64`, `lightningcss-darwin-arm64`, `lightningcss-darwin-x64`, `lightningcss-freebsd-x64`, `lightningcss-linux-arm-gnueabihf`, `lightningcss-linux-arm64-gnu`, `lightningcss-linux-arm64-musl`, `lightningcss-linux-x64-gnu`, `lightningcss-linux-x64-musl`, `lightningcss-win32-arm64-msvc`, `lightningcss-win32-x64-msvc` — all `1.33.0` | MPL-2.0 | `dev=false`, `optional=true` for all 11 platform packages | Optional dependencies of `lightningcss@1.33.0` |
| `platform/apps/mobile/package-lock.json` | `node-forge@1.4.4` | `(BSD-3-Clause OR GPL-2.0)` | `dev=false`, `optional=false` | `@expo/code-signing-certificates@0.0.7` and `@expo/cli@58.1.24` |

**Important interpretation:** npm's `dev`/`optional` fields describe lockfile dependency-install metadata; they do not prove that a package is embedded in the shipped Android APK or iOS application. The mobile lockfile marks several build-chain packages as `dev=false`, so do not casually describe all 14 mobile entries as dev-only. Conversely, lockfile presence does not prove that package code is included in the native binary. A separate artifact-content/SBOM review is required before making distribution-scope claims.

### Owner/legal disposition still required

1. **CC-BY-4.0 (`caniuse-lite`):** confirm the required attribution notice and where it must appear in FYNX distribution materials.
2. **MPL-2.0 (`lightningcss` and 11 platform packages):** confirm whether any covered source files are modified or included in distributed artifacts, and satisfy applicable license/source-notice obligations. The 11 platform packages are optional lockfile entries; that flag alone is not a legal exemption.
3. **Dual-license `node-forge`:** select and record one permitted license path (`BSD-3-Clause` or `GPL-2.0`) with counsel/Owner approval. Do not silently select BSD-3-Clause in automation.
4. Confirm the final Android/iOS third-party notices contain the notices and license texts required by the selected distribution scope.

No dependency was removed, upgraded, reclassified as allowed, or added to the policy allowlist by this review. The report remains 1,099 packages / 1,084 allowed / 15 review-required / 0 blocked; the 15 items remain open pending Owner/legal disposition.

## 13. Exact-head CI verification — 2026-12-12

Source head: `46f15d42d78ccb1f99f7adbbe2fd46464f6987aa`  
Workflow: [49022349126](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49022349126)

Completed checks on this exact head:

- License audit job `150786739626`: **7/7 audit-script tests passed**; 1,099 lockfile package entries; 1,084 allowed; 15 review-required; 0 blocked. The backend and mobile lockfiles each reported **0 vulnerabilities at moderate severity or above**.
- CycloneDX SBOM generation and validation passed. Artifact `16637037574` contains the SBOMs and `license-audit.json`. The downloaded JSON report was inspected and confirms the new `dependencyFlags` metadata on every result, including `dev`, `optional`, `devOptional` and `inBundle` values.
- Gitleaks secret scan job `150786739690`: passed with no potential secrets detected.
- Backend validation, product/phase governance, live mobile API/backend health round trip, all 59 screen previews and Expo project generation passed.
- Standalone Android APK job `150786739698`: passed; artifact `16638180469`.
- Android emulator job `150786739656`: passed installation and launch checks; emulator evidence artifact `16637489424`.

**Still pending:** the iOS simulator job was still building at this update. The overall workflow remains in progress; do not call P2-001 fully accepted until iOS and all remaining required checks complete. The 15 third-party licence items remain OWNER/LEGAL REVIEW REQUIRED; the clean vulnerability and secret scans do not approve those licences or constitute legal sign-off.
