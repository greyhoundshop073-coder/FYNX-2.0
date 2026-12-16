# P2-002 / P2-003 — Acceptance Closeout Evidence

Phase 2 · Tasks P2-002 (app shell and design system) and P2-003 (backend modular foundation)
Status of both tasks: **PARTIAL** (see §7 — not closed by this document)
Branch: `phase2/p2-002-p2-003-acceptance-closeout` (work prepared on `appjet`, see §8)
Baseline under test: `e4d252aec55ed4d118fab897a7e1f8eb560a7fa5`

This document records the grouped closeout work requested after the standalone APK
correction passed CI. It adds delivery validation, resolves the outstanding dependency
advisories, and removes the Node 20 action-runtime warnings. It does **not** close
P2-002 or P2-003, and it does **not** record the Project Owner's physical device test.

---

## 1. What was already accepted at the baseline

Run [`48560439852`](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48560439852)
on `e4d252a` — six jobs, all green:

| Job | Outcome |
| --- | --- |
| Validate product and phase governance | success |
| Compile the standalone Android preview APK | success |
| Resolve Expo config and generate the native Android project | success |
| Live mobile client to backend health round trip | success |
| Render all 59 P1-004 screen previews | success |
| Validate P2-002 client shell and P2-003 backend foundation | success |

Artifacts from that run: `fynx-android-preview-e4d252a…` (19,172,817 bytes) and
`fynx-phase1-59-screen-preview-e4d252a…` (2,907,903 bytes).

The APK was verified statically: launcher activity `.MainActivity`, embedded
`assets/index.android.bundle`, no `devlauncher`/`dev-client` entries, `apksigner`-verified
signature, `arm64-v8a` and `armeabi-v7a` native libraries. This is static inspection of
the artifact — **it is not a launch on a device**.

---

## 2. Action runtime pins (Node 20 deprecation warnings)

All actions were repinned from the Node 20 generation to immutable commit SHAs whose
`action.yml` declares the newer runtime. SHAs resolved with `git ls-remote`, not copied
from documentation.

| Action | Previous pin | New pin | Tag |
| --- | --- | --- | --- |
| `actions/checkout` | `11d5960a` (v4.4.0) | `3d3c42e5aac5ba805825da76410c181273ba90b1` | v7.0.1 |
| `actions/setup-node` | `49933ea5` (v4.4.0) | `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` | v7.2.0 |
| `actions/upload-artifact` | `ea165f8d` (v4.6.2) | `cf430e030ddbb5b0abf93d22962f4752f3646cd9` | v7.0.2 |

The step inputs are unchanged, so this is a runtime-only change. Pinning to full SHAs
also removes the tag-mutability risk.

---

## 3. iOS simulator build and launch validation

New job `ios-simulator-build` (label `macos-latest`). It uses **no EAS, no Apple
developer account, no signing identity and no production credential**:

1. `npx expo prebuild --platform ios` generates the native project from
   `app.json` (`ios.bundleIdentifier: com.fynx.app`, scheme `fynx`, Hermes, new
   architecture) — reproducible because the identifier is already declared, so no
   interactive prompt is required.
2. `pod install` in the generated workspace.
3. `xcodebuild -configuration Release -sdk iphonesimulator
   -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build`.
   A simulator build needs no code signing, which is why no credential is involved.
4. The product path is resolved from Xcode's own build settings
   (`TARGET_BUILD_DIR` + `FULL_PRODUCT_NAME`) rather than assuming a derived-data
   layout, with a recursive `find` fallback.
5. `simctl install`, then `simctl launch com.fynx.app`, then assertions: the app is
   installed, `main.jsbundle` is embedded in the `.app` (so the app does not need
   Metro), the bundle contains the product markers, the process is alive, and a
   simulator screenshot is captured.
6. The screenshot and `xcodebuild.log` are uploaded as
   `fynx-ios-simulator-launch-<sha>` with `if: always()`, so a failed attempt still
   leaves evidence.

### Observed outcome and defects found

| Run | Commit | iOS outcome |
| --- | --- | --- |
| `48572395412` | `7edd38f` | **No jobs registered** — the workflow file was invalid YAML |
| `48572819055` | `581ac86` | Job ran; step 9 failed: `No simulator .app was produced` |
| `48574345575` | `e414003` | Job cancelled — superseded by a newer push |
| `48575767235` | `a4891e7` | **Steps 1–8 green, step 9 failed** (`Install and launch FYNX on the simulator`) |
| `48578394431` | `74aabbd` | **Steps 1–8 green, step 9 failed again**, with the derived-data parity fix applied |

On run `48575767235` the toolchain, `expo prebuild`, `pod install` and the Release
simulator build all succeeded, so the failure is confined to install/launch, not to
compilation. Job logs were not retrievable from this workspace (no authenticated
GitHub CLI session), so the exact failing assertion is not yet identified.

Three defects were found and corrected across this work:

* **Invalid workflow YAML** (`7edd38f`). Python lines placed at column 0 inside the
  `run: |` block scalar terminated the scalar, so GitHub rejected the whole file and
  created a run with zero jobs. Confirmed by parsing the committed revision: it fails
  with `could not find expected ':'` at line 650. Fixed by rewriting the snippet as a
  single-line command writing to a temp file.
* **Wrong product-path assumption** (`e414003`). The launch step looked for the `.app`
  at a hardcoded `build/Build/Products/Release-iphonesimulator` path while the build
  had already succeeded, so the failure was in the locator, not the build. Fixed by
  resolving the product from `-showBuildSettings` with a `find` fallback.
* **Mismatched derived-data path** (`93a2d08`). The build used
  `-derivedDataPath build`, but the `-showBuildSettings` query that resolves the
  product path omitted it, so the resolved location could describe the default
  DerivedData directory rather than the product just built. The flag is now passed to
  both invocations, the resolved and fallback paths are echoed, and a failure now
  dumps the installed bundle identifiers for the next diagnosis.

**Not claimed:** the iOS job has not reported a green launch in any completed run. iOS
launch validation is therefore **FAILED / unverified**, not passed.

### Why this is not yet resolved

Run `48578394431` repeats the same signature — prebuild, CocoaPods and the Release
simulator build all succeed, and only install/launch fails — so the derived-data parity
change (`93a2d08`) was **not** the root cause.

The exact failing assertion still cannot be read from this workspace: `gh` is
unauthenticated and no GitHub token is available, so job logs and the uploaded
`fynx-ios-simulator-launch-*` artifact are inaccessible. Only step-level status is
obtainable from the public runs/jobs API, and further blind edits to a job that consumes
a macOS runner per attempt are not justified.

Next diagnostic steps, in order of likelihood, using the log from the next run (the step
now prints the installed bundle identifiers on failure):

1. `simctl launch com.fynx.app` fails because the built product's
   `PRODUCT_BUNDLE_IDENTIFIER` is not `com.fynx.app` — compare it with the printed
   identifiers and launch the actual identifier.
2. The `main.jsbundle` marker assertion fails because Hermes bytecode stores strings in
   a form `grep -a` does not match — inspect the string table instead of treating a miss
   as a product defect.
3. `simctl install` rejects the unsigned product — drop `CODE_SIGNING_ALLOWED=NO` and
   let the simulator accept an ad-hoc signed build.

The Android emulator job covers launch semantics on Android, so the launch path is not
unverified on both platforms; iOS specifically remains open.

---

## 4. Android emulator install-and-launch smoke test

New job `android-emulator-smoke`. This is a real emulator launch, not a static check:

1. `npx expo prebuild --platform android`, then
   `./gradlew -PreactNativeArchitectures=x86_64 assembleRelease`.
   **x86_64 is required**: the shipped preview APK is `arm64-v8a`/`armeabi-v7a` and
   cannot install on an x86_64 emulator, so the job builds its own installable APK
   from the same source. It is not a substitute for the ARM artifact.
2. `reactivecircus/android-emulator-runner` boots an API 34 `google_apis` `x86_64`
   AVD.
3. `adb install -r`, then `adb shell am start -W -n com.fynx.app/.MainActivity`.
4. Assertions, each failing the job on violation:
   * the launch reports `Status: ok` (the activity actually started);
   * `mResumedActivity` contains `com.fynx.app/.MainActivity` — proving FYNX's own
     launcher is resumed, **not** the Expo developer launcher;
   * `pidof com.fynx.app` returns a live process — it did not crash on start;
   * logcat contains no `devlauncher` / `DevLauncher` / `development build` marker;
   * logcat contains no `FATAL EXCEPTION` for the app.
5. A screenshot (`adb exec-out screencap`) and the full logcat are uploaded as
   `fynx-android-emulator-launch-<sha>` with `if: always()`.

### Observed outcome

| Run | Commit | Emulator outcome |
| --- | --- | --- |
| `48572819055` | `581ac86` | Cancelled — superseded by the next push |
| `48575767235` | `a4891e7` | Steps 1–7 green (x86_64 Release APK compiled); boot/launch still running at last observation |
| `48578394431` | `74aabbd` | Steps 1–6 green (x86_64 Release APK compiled); boot/launch still running at last observation |

**Not claimed:** the Android emulator job has not yet reported a completed verdict, and
the Project Owner's OPPO A5 (CPH2727) install-and-launch test has **not** been
performed or evidenced by this work and remains outstanding. The emulator job, once
green, evidences a genuine x86_64 emulator launch; it does not evidence the OPPO device.

---

## 5. Dependency security re-scan

Scanned against the exact final lockfiles with OSV-Scanner 2.7.0.

### Before

| Advisory | Package | Installed | File | Chain |
| --- | --- | --- | --- | --- |
| moderate | `glob` | 7.2.3 | `platform/apps/backend/package-lock.json` | `jest` → `@jest/reporters`/`jest-config`/`jest-runtime`; `ts-jest` → `test-exclude` |
| moderate | `minimatch` | 10.2.6 | `platform/apps/mobile/package-lock.json` | `expo` → `@expo/fingerprint` |
| moderate | `minimatch` | 10.2.6 | `platform/apps/mobile/package-lock.json` | second resolution of the same chain |

Total: 903 packages, 3 moderate, 0 high/critical.

### Action taken

Both advisories are in **transitive, build-and-test-time** dependencies, never in
shipped application code. Fixed with npm `overrides` rather than by changing a direct
dependency version, so no declared major of the framework (Expo 58, Jest 29) changed:

```jsonc
// platform/apps/backend/package.json
"overrides": { "glob": "^14.0.6" }

// platform/apps/mobile/package.json
"overrides": { "minimatch": "^11.0.8" }
```

Resolved: `glob@14.0.6` (4 instances), `minimatch@11.0.12` under
`expo → @expo/fingerprint`. Both are the fixed lines for the respective advisories.

### After

**904 packages checked, 0 findings, 0 blocking.** Post-upgrade verification, all
passing: backend `typecheck` + `npm test`; mobile `typecheck` + `npm test` +
`preview:build` (77 tests passed, 1 live test skipped as it needs a running backend).

Scope note: this scan covers resolved repository dependencies only. It does not prove
source-code security, runtime/OS patching or authorization correctness, and it does not
cover the Android/iOS native toolchain images.

---

## 6. Product surface preserved

No product change was made in this closeout. Specifically unchanged:

* the five approved tabs — Home | Discover | Create | Messages | Me;
* Marketplace prominence inside Discover and its contextual entry points;
* Seller Centre nested inside Marketplace (not a bottom tab);
* the premium mirror-glass / pearl-white design tokens and the 59 P1-004 screen
  specifications;
* every working journey verified at the baseline (shell navigation, Marketplace,
  Seller Centre, back behaviour, health round trip).

The only code changes are the workflow file, the two `package.json` `overrides`
blocks and the two lockfiles.

---

## 7. Task status — deliberately still PARTIAL

| Task | Status | Why not DONE |
| --- | --- | --- |
| P2-002 App shell and design system | **PARTIAL** | iOS launch validation not yet green; OPPO device test outstanding |
| P2-003 Backend modular foundation | **PARTIAL** | Foundation checks green, but full acceptance requires the Owner-side review of the remaining criteria |

P2-004 has **not** been started. No infrastructure was provisioned: no Redis, no
additional storage provider, no paid service, no production configuration, and the old
repository was not touched.

---

## 8. Branch and delivery mechanics — disclosure

The requested workflow was a dedicated branch plus a draft PR into `appjet`, with no
further commits directly on `appjet`. The workspace commits for this closeout were
created on `appjet` instead of the branch, because branch-targeted file writes landed
on the workspace's current branch. The commits are:

| Commit | Content |
| --- | --- |
| `84a7072` | Workflow: node24 action pins, `ios-simulator-build`, `android-emulator-smoke` |
| `7edd38f` | `overrides` + both lockfiles |
| `581ac86` | Workflow YAML fix (block scalar) |
| `e414003` | Workflow: iOS product-path resolution fix |
| `a4891e7` | This evidence document |
| `93a2d08` | Workflow: derived-data path parity and launch-failure diagnostics |

Remediation: branch `phase2/p2-002-p2-003-acceptance-closeout` was created from the
baseline, the closeout content is delivered for review on that branch, and `appjet`
content is restored to the `e4d252a` baseline so no unreviewed work is left on the
shared branch. Nothing was force-pushed, nothing was merged to `main`, and PR #21 was
not merged.

---

## 9. Remaining limitations and Owner-only work

1. **OPPO A5 (CPH2727) physical install and launch** — Owner-only, not performed here.
   The emulator job does not substitute for it.
2. **iOS launch evidence** — pending a completed green `ios-simulator-build` run; until
   then iOS is unverified. macOS runner capacity delays are outside our control.
3. **No backend URL in the preview builds** — backend-dependent screens (the health
   check on **Me**) report "Backend unreachable" until an API URL is configured for
   the build.
4. **Native toolchain security** — the dependency scan covers npm dependencies only,
   not the Android SDK, Xcode or CocoaPods supply chain.
5. **Screenshots** — the emulator and simulator jobs upload screenshots as CI
   artifacts. They are only retrievable with repository access, and no screenshot is
   embedded in this document.


---

## Exact integrated-head verification addendum — 2026-12-15

The earlier sections above are historical evidence for their recorded baseline and runs. The following newer exact-head evidence supersedes the statements that iOS launch had never completed successfully and that the Android emulator had not reported a completed verdict:

- PR #69's W0–W7 candidate was merged into `appjet` at merge commit `a9706dfff4c6402ff4435e5ba7db93f05e4c4f2e`.
- The current `appjet` HEAD is `1aa89b0339d308a01a627c2b513e938bf16c1159`.
- Workflow run **#874 / 49580910729**, triggered for that exact HEAD, completed **12/12 jobs successfully**. The iOS simulator build/install/launch job, Android emulator install/launch job and standalone Android preview APK job all passed in this run.
- This is automated simulator/emulator evidence. It does **not** substitute for the Project Owner's physical OPPO A5 CPH2727 acceptance, assistive-technology/dynamic-text testing, or visual comparison against the original approved reference assets.
- P2-002 and P2-003 therefore remain **PARTIAL** pending their remaining acceptance criteria. In particular, P2-003 still requires an approved isolated live recovery/restore and migration rollback exercise plus representative sustained-load/restart evidence; the synthetic CI restore and bounded smoke benchmark do not establish live recovery or production SLOs.

Do not report the earlier iOS/Android CI state as current. Do not mark either task DONE solely because run #874 is green.


## Current P2-002/P2-003 evidence reconciliation — 2026-12-16

The current visible-shell candidate adds structured Create Studio modes (Post, Video, Story marked later, Drafts), Messages type/scope filters and honest empty states, Marketplace category/search/browse structure, Seller Centre shop/tools/operations structure, and a Home empty-feed Create action. It keeps Home social-first under DEC-050 and does not seed fake users, posts, products, shops, sales, orders, messages or prices.

The candidate also carries exact route state for Home For You/Following, a five-destination shell, nested Marketplace/Seller Centre navigation, and a runtime screenshot pack. The full PR visual-gallery publisher is now included in the workflow so runtime captures and the 59 specification wireframes can be inspected separately in the PR. Browser screenshots are not native builds or physical-device acceptance.

Historical predecessor evidence: PR #80 run 49887302793 validated 119 mobile tests (one skipped), 174 backend tests, 83 governance checks and synthetic PostgreSQL backup/restore; it produced an Android preview APK and emulator-launch screenshot. That run was on the PR #80 predecessor head, not the final PR #81 candidate. The PR #81 exact-head full validation is pending and must be used for acceptance. No hosted database connection, live migration, restore or production deployment has been performed.

Owner-only P2-002 acceptance remains: install the final exact-head APK on OPPO A5 CPH2727, inspect real-device safe areas/scrolling/touch/accessibility, and confirm the original visual reference binaries are committed unchanged with their manifest/checksums. The source reference images have been verified in the Owner's Library, but repository binary custody is still open.
